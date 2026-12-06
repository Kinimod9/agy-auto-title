'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');

const STATE_INFO_BY_LANG = {
  en: {
    initializing: { emoji: '🚀', label: 'Start' },
    authenticating: { emoji: '🔑', label: 'Login' },
    idle: { emoji: '😴', label: 'idle' },
    thinking: { emoji: '🤔', label: 'thinking' },
    working: { emoji: '🏃', label: 'working' },
    tool_use: { emoji: '🔧', label: 'tool' },
    reviewing: { emoji: '👀', label: 'reviewing' },
    error: { emoji: '❌', label: 'error' },
    confirmPrefix: 'Confirm: ',
    confirmLabel: 'Confirm',
  },
  de: {
    initializing: { emoji: '🚀', label: 'Start' },
    authenticating: { emoji: '🔑', label: 'Login' },
    idle: { emoji: '😴', label: 'bereit' },
    thinking: { emoji: '🤔', label: 'denkt' },
    working: { emoji: '🏃', label: 'arbeitet' },
    tool_use: { emoji: '🔧', label: 'Tool' },
    reviewing: { emoji: '👀', label: 'prüft' },
    error: { emoji: '❌', label: 'Fehler' },
    confirmPrefix: 'Bestätigen: ',
    confirmLabel: 'Bestätigen',
  },
};

const HOME_BASENAME = path.basename(os.homedir()).toLowerCase();

function cleanOneLine(value) {
  return String(value || '')
    .replace(/[\x00-\x1f\x7f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(text, maxLen) {
  const chars = Array.from(text);
  if (chars.length <= maxLen) return text;
  return chars.slice(0, maxLen - 1).join('').trimEnd() + '…';
}

function resolveLang() {
  for (let i = 2; i < process.argv.length; i++) {
    const arg = process.argv[i];
    if (arg === '--lang' && process.argv[i + 1]) {
      const val = process.argv[i + 1].toLowerCase();
      if (STATE_INFO_BY_LANG[val]) return val;
    } else if (arg.startsWith('--lang=')) {
      const val = arg.slice('--lang='.length).toLowerCase();
      if (STATE_INFO_BY_LANG[val]) return val;
    }
  }

  const envLang = cleanOneLine(process.env.AGY_TITLE_LANG).toLowerCase();
  if (STATE_INFO_BY_LANG[envLang]) return envLang;

  try {
    const cfgPath = path.join(__dirname, 'title-config.json');
    if (fs.existsSync(cfgPath)) {
      const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
      const cfgLang = cleanOneLine(cfg && cfg.lang).toLowerCase();
      if (STATE_INFO_BY_LANG[cfgLang]) return cfgLang;
    }
  } catch (_) {
    // Ignore missing or malformed title-config.json.
  }

  return 'en';
}

function getWorkspaceName(data) {
  const ws = data && data.workspace ? data.workspace : {};
  const rawDir = cleanOneLine(ws.project_dir || ws.current_dir || (data && data.cwd) || '');
  if (!rawDir) return 'agy';
  const base = path.basename(rawDir);
  if (base) return base;
  return rawDir.replace(/[\\/]+$/, '') || 'agy';
}

function getCustomTitle(conversationId) {
  const id = cleanOneLine(conversationId);
  if (!id) return '';
  try {
    const mapPath = path.join(__dirname, 'custom_titles.json');
    if (!fs.existsSync(mapPath)) return '';
    const map = JSON.parse(fs.readFileSync(mapPath, 'utf8'));
    if (map && typeof map === 'object') {
      const entry = map[id];
      if (typeof entry === 'string') {
        return cleanOneLine(entry);
      }
      if (entry && typeof entry === 'object' && typeof entry.title === 'string') {
        return cleanOneLine(entry.title);
      }
    }
  } catch (_) {
    // Ignore missing or malformed custom_titles.json and fall back to default title.
  }
  return '';
}

function cleanPromptFallback(rawText) {
  let text = cleanOneLine(rawText);
  if (!text) return '';

  // Strip common conversational lead-ins so the initial fallback is cleaner.
  const leadInPatterns = [
    /^(?:hey|hi|hello|hallo|moin|servus)\b[\s,!.:-]*/i,
    /^(?:kannst\s+du|könntest\s+du|k[öo]nnen\s+sie|bitte)\s+(?:mir\s+)?(?:mal\s+)?(?:bitte\s+)?(?:kurz\s+)?/i,
    /^(?:ich\s+(?:möchte|will|würde\s+gerne?|brauche|hätte\s+gerne?)\s+(?:dass\s+du\s+)?)/i,
    /^(?:can\s+you|could\s+you|please|i\s+want\s+to|i'd\s+like\s+to)\s+(?:help\s+me\s+(?:to\s+)?)?/i,
  ];
  for (const rx of leadInPatterns) {
    const stripped = text.replace(rx, '').trim();
    if (stripped.length >= 6) {
      text = stripped;
    }
  }

  if (text.length > 1) {
    text = text[0].toUpperCase() + text.slice(1);
  }
  return text.replace(/[?!.,;:]+$/, '').trim();
}

function getTranscriptFallbackTitle(transcriptPath) {
  const filePath = typeof transcriptPath === 'string' ? transcriptPath.trim() : '';
  if (!filePath) return '';
  let fd;
  try {
    if (!fs.existsSync(filePath)) return '';
    const buf = Buffer.alloc(16384);
    fd = fs.openSync(filePath, 'r');
    const bytesRead = fs.readSync(fd, buf, 0, buf.length, 0);
    if (bytesRead <= 0) return '';
    const chunk = buf.toString('utf8', 0, bytesRead);
    const lines = chunk.split(/\r?\n/);
    for (const line of lines) {
      if (!line.trim()) continue;
      let entry;
      try {
        entry = JSON.parse(line);
      } catch (_) {
        continue;
      }
      if (!entry || entry.type !== 'USER_INPUT' || typeof entry.content !== 'string') continue;
      const m = entry.content.match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/);
      const rawText = m ? m[1] : entry.content;
      const cleaned = cleanPromptFallback(rawText);
      if (cleaned) return cleaned;
    }
  } catch (_) {
    // Ignore unreadable or partial transcript files.
  } finally {
    if (fd !== undefined) {
      try { fs.closeSync(fd); } catch (_) {}
    }
  }
  return '';
}

function shouldShowWorkspace(workspace, convTitle) {
  if (!workspace || workspace === 'agy') return false;
  const wsLower = workspace.toLowerCase();
  if (wsLower === HOME_BASENAME) return false;
  if (convTitle && convTitle.toLowerCase().includes(wsLower)) return false;
  return true;
}

function formatTitle(data, lang) {
  const langTable = STATE_INFO_BY_LANG[lang] || STATE_INFO_BY_LANG.en;
  const stateKey = cleanOneLine(data && data.agent_state) || 'idle';
  const info = langTable[stateKey] || { emoji: '🤖', label: stateKey };
  const needsConfirm = Boolean(data && data.tool_confirmation_pending);
  const emoji = needsConfirm ? '⏳' : info.emoji;

  const workspace = truncate(getWorkspaceName(data), 24);
  const customTitle = getCustomTitle(data && data.conversation_id);
  const convTitle =
    customTitle ||
    cleanOneLine(data && data.conversation_title) ||
    getTranscriptFallbackTitle(data && data.transcript_path);

  if (convTitle) {
    const prefix = needsConfirm ? langTable.confirmPrefix : '';
    const titlePart = truncate(convTitle, 44);
    if (shouldShowWorkspace(workspace, titlePart)) {
      return `${emoji} ${prefix}${titlePart} · ${workspace}`;
    }
    return `${emoji} ${prefix}${titlePart}`;
  }

  const label = needsConfirm ? langTable.confirmLabel : info.label;
  return `${emoji} ${workspace} (${label})`;
}

let raw = '';
try {
  raw = fs.readFileSync(0, 'utf8');
} catch (_) {
  // Ignore stdin read errors and fall back to default title.
}

let data = {};
try {
  if (raw.trim()) {
    data = JSON.parse(raw);
  }
} catch (_) {
  data = {};
}

const lang = resolveLang();
process.stdout.write(formatTitle(data, lang) + '\n');
