'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

const RULE_START = '<!-- agy-auto-title:start -->';
const RULE_END = '<!-- agy-auto-title:end -->';

function parseArgs(argv) {
  const opts = {
    lang: 'en',
    withRule: false,
    uninstall: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') opts.help = true;
    else if (arg === '--with-rule') opts.withRule = true;
    else if (arg === '--uninstall') opts.uninstall = true;
    else if (arg === '--lang' && argv[i + 1]) opts.lang = argv[++i].toLowerCase();
    else if (arg.startsWith('--lang=')) opts.lang = arg.slice('--lang='.length).toLowerCase();
  }

  if (opts.lang !== 'en' && opts.lang !== 'de') {
    console.error(`Unsupported language "${opts.lang}". Falling back to "en".`);
    opts.lang = 'en';
  }
  return opts;
}

function toForwardSlashes(p) {
  return p.replace(/\\/g, '/');
}

function copyDirRecursive(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function readJsonSafe(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const raw = fs.readFileSync(filePath, 'utf8').trim();
  if (!raw) return {};
  const parsed = JSON.parse(raw);
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
}

function writeJsonAtomic(filePath, obj) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp.${process.pid}`;
  fs.writeFileSync(tmpPath, JSON.stringify(obj, null, 2) + '\n', 'utf8');
  fs.renameSync(tmpPath, filePath);
}

function install(opts) {
  const homeDir = os.homedir();
  const geminiDir = path.join(homeDir, '.gemini');
  const cliDir = path.join(geminiDir, 'antigravity-cli');
  const skillDestDir = path.join(geminiDir, 'config', 'skills', 'rename-terminal');

  const destTitleScript = path.join(cliDir, 'title.cjs');
  const destTitleConfig = path.join(cliDir, 'title-config.json');
  const destSetTitleScript = path.join(skillDestDir, 'scripts', 'set-title.cjs');
  const settingsPath = path.join(cliDir, 'settings.json');
  const geminiMdPath = path.join(geminiDir, 'GEMINI.md');

  // 1. Copy title.cjs and title-config.json
  fs.mkdirSync(cliDir, { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'title.cjs'), destTitleScript);
  writeJsonAtomic(destTitleConfig, { lang: opts.lang });
  console.log(`Installed: ${destTitleScript}`);
  console.log(`Configured language (${opts.lang}): ${destTitleConfig}`);

  // 2. Copy rename-terminal skill
  copyDirRecursive(path.join(__dirname, 'skills', 'rename-terminal'), skillDestDir);
  console.log(`Installed skill: ${skillDestDir}`);

  // 3. Update ~/.gemini/antigravity-cli/settings.json
  if (fs.existsSync(settingsPath)) {
    fs.copyFileSync(settingsPath, `${settingsPath}.bak`);
  }
  const settings = readJsonSafe(settingsPath);
  const quotedTitlePath = destTitleScript.includes(' ') ? `"${destTitleScript}"` : destTitleScript;
  settings.title = {
    type: 'command',
    command: `node ${quotedTitlePath}`,
    enabled: true,
  };

  if (!settings.permissions || typeof settings.permissions !== 'object') {
    settings.permissions = {};
  }
  if (!Array.isArray(settings.permissions.allow)) {
    settings.permissions.allow = [];
  }
  const allowEntry = `command(node ${toForwardSlashes(destSetTitleScript)})`;
  if (!settings.permissions.allow.includes(allowEntry)) {
    settings.permissions.allow.push(allowEntry);
  }
  writeJsonAtomic(settingsPath, settings);
  console.log(`Updated settings: ${settingsPath}`);

  // 4. Optionally append auto-title rule to ~/.gemini/GEMINI.md
  if (opts.withRule) {
    const ruleTemplatePath = path.join(__dirname, 'rules', `auto-title-rule.${opts.lang}.md`);
    const ruleText = fs
      .readFileSync(ruleTemplatePath, 'utf8')
      .replace(/\{\{SET_TITLE_PATH\}\}/g, toForwardSlashes(destSetTitleScript))
      .trim();

    let existingMd = fs.existsSync(geminiMdPath) ? fs.readFileSync(geminiMdPath, 'utf8') : '';
    const blockRegex = new RegExp(`${RULE_START}[\\s\\S]*?${RULE_END}`, 'm');

    if (blockRegex.test(existingMd)) {
      existingMd = existingMd.replace(blockRegex, ruleText);
      console.log(`Updated existing auto-title rule in: ${geminiMdPath}`);
    } else if (existingMd.includes('set-title.cjs')) {
      console.log(`Auto-title rule already referenced in ${geminiMdPath}; left untouched.`);
    } else {
      const separator = existingMd.trim().length > 0 ? '\n\n' : '';
      existingMd = `${existingMd.trimEnd()}${separator}${ruleText}\n`;
      console.log(`Added auto-title rule to: ${geminiMdPath}`);
    }
    fs.writeFileSync(geminiMdPath, existingMd, 'utf8');
  }

  console.log('\nDone! Restart agy (or run /title on inside an active session) to activate.');
}

function uninstall() {
  const homeDir = os.homedir();
  const geminiDir = path.join(homeDir, '.gemini');
  const cliDir = path.join(geminiDir, 'antigravity-cli');
  const skillDestDir = path.join(geminiDir, 'config', 'skills', 'rename-terminal');
  const settingsPath = path.join(cliDir, 'settings.json');
  const geminiMdPath = path.join(geminiDir, 'GEMINI.md');

  for (const file of [path.join(cliDir, 'title.cjs'), path.join(cliDir, 'title-config.json')]) {
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
      console.log(`Removed: ${file}`);
    }
  }

  if (fs.existsSync(skillDestDir)) {
    fs.rmSync(skillDestDir, { recursive: true, force: true });
    console.log(`Removed skill: ${skillDestDir}`);
  }

  if (fs.existsSync(settingsPath)) {
    const settings = readJsonSafe(settingsPath);
    delete settings.title;
    if (settings.permissions && Array.isArray(settings.permissions.allow)) {
      settings.permissions.allow = settings.permissions.allow.filter(
        (entry) => !String(entry).includes('rename-terminal/scripts/set-title.cjs')
      );
    }
    writeJsonAtomic(settingsPath, settings);
    console.log(`Cleaned settings: ${settingsPath}`);
  }

  if (fs.existsSync(geminiMdPath)) {
    const existingMd = fs.readFileSync(geminiMdPath, 'utf8');
    const blockRegex = new RegExp(`\\n*${RULE_START}[\\s\\S]*?${RULE_END}\\n*`, 'm');
    if (blockRegex.test(existingMd)) {
      const cleaned = existingMd.replace(blockRegex, '\n\n').trim();
      fs.writeFileSync(geminiMdPath, cleaned ? `${cleaned}\n` : '', 'utf8');
      console.log(`Removed auto-title rule block from: ${geminiMdPath}`);
    }
  }

  console.log('\nUninstall complete.');
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help) {
  console.log('Usage: node install.cjs [--lang en|de] [--with-rule] [--uninstall]');
  process.exit(0);
}

if (opts.uninstall) {
  uninstall();
} else {
  install(opts);
}
