'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

const cliDir = path.join(os.homedir(), '.gemini', 'antigravity-cli');
const mapPath = path.join(cliDir, 'custom_titles.json');

function usage() {
  console.error('Usage:');
  console.error('  node set-title.cjs [--manual|--force] <conversation_id> <title>');
  console.error('  node set-title.cjs --clear <conversation_id>');
  process.exit(2);
}

function cleanTitle(raw) {
  return String(raw || '')
    .replace(/[\x00-\x1f\x7f]+/g, ' ')
    .replace(/^[\s"'`“”„«»•\-–—:]+/, '')
    .replace(/[\s"'`“”„«».:;!?]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const args = process.argv.slice(2);
if (args.length < 2) usage();

let clearMode = false;
let manualMode = false;
let forceMode = false;
const positional = [];

for (const arg of args) {
  if (arg === '--clear') {
    clearMode = true;
  } else if (arg === '--manual') {
    manualMode = true;
  } else if (arg === '--force') {
    forceMode = true;
  } else {
    positional.push(arg);
  }
}

const conversationId = String(positional[0] || '').trim();
if (!conversationId) usage();

let newTitle = '';
if (!clearMode) {
  newTitle = cleanTitle(positional.slice(1).join(' '));
  if (!newTitle) usage();
}

let data = {};
try {
  if (fs.existsSync(mapPath)) {
    const parsed = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      data = parsed;
    }
  }
} catch (_) {
  data = {};
}

const existing = data[conversationId];
const isLocked = Boolean(existing && typeof existing === 'object' && existing.locked);

if (clearMode) {
  delete data[conversationId];
} else if (isLocked && !manualMode && !forceMode) {
  const lockedTitle = typeof existing.title === 'string' ? existing.title : '';
  console.log(`SKIPPED (locked) ${conversationId} => ${lockedTitle}`);
  process.exit(0);
} else if (manualMode) {
  data[conversationId] = { title: newTitle, locked: true };
} else {
  data[conversationId] = newTitle;
}

fs.mkdirSync(cliDir, { recursive: true });
const tmpPath = `${mapPath}.tmp.${process.pid}`;
fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
fs.renameSync(tmpPath, mapPath);

if (clearMode) {
  console.log(`CLEARED ${conversationId}`);
} else if (manualMode) {
  console.log(`SET (manual) ${conversationId} => ${newTitle}`);
} else {
  console.log(`SET ${conversationId} => ${newTitle}`);
}
