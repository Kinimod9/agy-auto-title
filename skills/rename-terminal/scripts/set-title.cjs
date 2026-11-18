'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

const cliDir = path.join(os.homedir(), '.gemini', 'antigravity-cli');
const mapPath = path.join(cliDir, 'custom_titles.json');

function usage() {
  console.error('Usage:');
  console.error('  node set-title.cjs <conversation_id> <title>');
  console.error('  node set-title.cjs --clear <conversation_id>');
  process.exit(2);
}

const args = process.argv.slice(2);
if (args.length < 2) usage();

let clearMode = false;
let conversationId = '';
let newTitle = '';

if (args[0] === '--clear') {
  clearMode = true;
  conversationId = String(args[1] || '').trim();
} else {
  conversationId = String(args[0] || '').trim();
  newTitle = args.slice(1).join(' ').replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!newTitle) usage();
}

if (!conversationId) usage();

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

if (clearMode) {
  delete data[conversationId];
} else {
  data[conversationId] = newTitle;
}

fs.mkdirSync(cliDir, { recursive: true });
const tmpPath = `${mapPath}.tmp.${process.pid}`;
fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
fs.renameSync(tmpPath, mapPath);

console.log(clearMode ? `CLEARED ${conversationId}` : `SET ${conversationId} => ${newTitle}`);
