#!/usr/bin/env node
'use strict';
/**
 * BuildProof hook for Claude Code (plugin).
 * Fail open: if BuildProof is not set up on this computer or this project, it never blocks Claude.
 * When it is set up (npx buildproof init), it hands the hook to the BuildProof CLI:
 *   UserPromptSubmit -> start the guard (baseline), Stop -> check; exit 2 sends the reason back to Claude.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const http = require('http');
const { spawn } = require('child_process');

const mode = process.argv[2] === 'check' ? 'check' : 'start';
const pass = () => process.exit(0);

function readStdin() {
  return new Promise((resolve) => {
    let raw = '';
    const t = setTimeout(() => resolve(raw), 3000);
    process.stdin.on('data', (d) => { raw += d; });
    process.stdin.on('end', () => { clearTimeout(t); resolve(raw); });
    process.stdin.on('error', () => { clearTimeout(t); resolve(raw); });
  });
}

function config() {
  const dir = process.env.MGR_DATA_DIR || path.join(os.homedir(), '.buildproof', 'data');
  try { const c = JSON.parse(fs.readFileSync(path.join(dir, 'config.json'), 'utf8')); return { port: Number(process.env.MGR_PORT || c.port || 38700), token: process.env.MGR_TOKEN || c.token }; } catch { return null; }
}

function get(c, p) {
  return new Promise((resolve) => {
    const req = http.request({ host: '127.0.0.1', port: c.port, path: p, method: 'GET', headers: { authorization: `Bearer ${c.token}` }, timeout: 2000 }, (res) => {
      let raw = ''; res.on('data', (d) => { raw += d; }); res.on('end', () => { try { resolve(JSON.parse(raw)); } catch { resolve(null); } });
    });
    req.on('timeout', () => req.destroy());
    req.on('error', () => resolve(null));
    req.end();
  });
}

const same = (a, b) => path.resolve(a).toLowerCase() === path.resolve(b).toLowerCase();

(async () => {
  const raw = await readStdin();
  let input = {}; try { input = JSON.parse(raw || '{}'); } catch { /* keep {} */ }
  const cwd = input.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();

  // The project already has BuildProof's own Claude hook (from "buildproof init"): do not run twice.
  try { const s = fs.readFileSync(path.join(cwd, '.claude', 'settings.local.json'), 'utf8'); if (/buildproof/i.test(s) && /--hook=claude/.test(s)) pass(); } catch { /* none */ }

  const c = config(); if (!c || !c.token) pass();            // BuildProof never set up on this computer
  const st = await get(c, '/api/status'); if (!st || !st.ok) pass(); // service not running
  const pr = await get(c, '/api/projects');
  const list = (pr && pr.projects) || [];
  if (!list.some((p) => p && p.root && (same(p.root, cwd) || path.resolve(cwd).toLowerCase().startsWith(path.resolve(p.root).toLowerCase() + path.sep)))) pass(); // project not added

  const local = process.env.BUILDPROOF_CLI; // optional: path to an installed bin/buildproof.js
  const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const child = local ? spawn(process.execPath, [local, mode, '--hook=claude'], { cwd, stdio: ['pipe', 'inherit', 'inherit'] })
    : spawn(npx, ['-y', 'buildproof@latest', mode, '--hook=claude'], { cwd, stdio: ['pipe', 'inherit', 'inherit'], shell: process.platform === 'win32' });
  child.on('error', pass);
  child.stdin.end(raw);
  child.on('exit', (code) => process.exit(code === 2 ? 2 : 0)); // only a real "not proven" (2) blocks
})().catch(pass);
