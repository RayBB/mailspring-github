"use strict";
// Looks up GitHub PR state with aggressive caching:
//  - merged: cached forever (persisted), never re-checked
//  - anything else (open/closed/unknown/error): re-checked at most every 10 minutes
const RECHECK_MS = 10 * 60 * 1000;
const STORE_KEY = 'github-state-icons.cache.v1';
const SUBJECT_RE = /\[([\w.-]+\/[\w.-]+)\].*\((PR|Issue) #(\d+)\)\s*$/;

const { execFile } = require('child_process');
const fs = require('fs');

// Token comes from the gh CLI (kept in memory only), else config 'github-state-icons.token'.
let ghToken = null;
let tokenReady = null;
function loadGhToken() {
  const bin = ['/opt/homebrew/bin/gh', '/usr/local/bin/gh', '/usr/bin/gh'].find((b) => fs.existsSync(b));
  tokenReady = new Promise((resolve) => {
    if (!bin) return resolve();
    execFile(bin, ['auth', 'token'], { timeout: 5000 }, (err, stdout) => {
      ghToken = !err && stdout ? stdout.trim() : null;
      resolve();
    });
  });
  return tokenReady;
}
loadGhToken();

let cache = {};
try { cache = JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (e) { cache = {}; }
// Cached states (including open) are shown immediately on startup; stale ones are re-checked
// in the background as their rows render. Only failed lookups are discarded.
for (const k of Object.keys(cache)) if (!cache[k] || cache[k].state === 'unknown') delete cache[k];
const listeners = new Set();
const inflight = new Set();
const queue = [];
let running = 0;
let pausedUntil = 0;
let saveTimer = null;

function save() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try { localStorage.setItem(STORE_KEY, JSON.stringify(cache)); } catch (e) {}
  }, 1000);
}

function parseSubject(subject) {
  const m = SUBJECT_RE.exec(subject || '');
  return m ? { repo: m[1], kind: m[2], number: m[3], key: `${m[1]}#${m[2]}#${m[3]}` } : null;
}

function getState(key) {
  const e = cache[key];
  return e ? e.state : null;
}

async function fetchOne(pr) {
  const headers = { Accept: 'application/vnd.github+json' };
  await tokenReady;
  const token = ghToken || AppEnv.config.get('github-state-icons.token');
  if (token) headers.Authorization = `Bearer ${token}`;
  const path = pr.kind === 'PR' ? 'pulls' : 'issues';
  const res = await fetch(`https://api.github.com/repos/${pr.repo}/${path}/${pr.number}`, { headers });
  if (res.status === 401 && ghToken) {
    ghToken = null;
    loadGhToken();
    throw new Error('bad token');
  }
  if (res.status === 403 || res.status === 429) {
    const reset = Number(res.headers.get('x-ratelimit-reset')) * 1000;
    pausedUntil = reset > Date.now() ? reset : Date.now() + RECHECK_MS;
    throw new Error('rate limited');
  }
  if (!res.ok) return 'unknown';
  const json = await res.json();
  if (pr.kind === 'Issue') {
    if (json.state !== 'closed') return 'open';
    return json.state_reason === 'not_planned' ? 'notplanned' : 'closed';
  }
  if (json.merged || json.merged_at) return 'merged';
  return json.state === 'closed' ? 'closed' : 'open';
}

function pump() {
  while (running < 2 && queue.length && Date.now() >= pausedUntil) {
    const pr = queue.shift();
    running++;
    fetchOne(pr)
      .then((state) => { cache[pr.key] = { state, checked: Date.now() }; })
      .catch(() => { cache[pr.key] = { state: (cache[pr.key] || {}).state || 'unknown', checked: Date.now() }; })
      .finally(() => {
        running--;
        inflight.delete(pr.key);
        save();
        listeners.forEach((fn) => fn(pr.key));
        pump();
      });
  }
  if (queue.length && Date.now() < pausedUntil) setTimeout(pump, pausedUntil - Date.now() + 1000);
}

function request(pr) {
  const e = cache[pr.key];
  if (e && e.state === 'merged') return;
  if (e && Date.now() - e.checked < RECHECK_MS) return;
  if (inflight.has(pr.key)) return;
  inflight.add(pr.key);
  queue.push(pr);
  pump();
}

function setting(key) {
  const v = AppEnv.config.get(`github-state-icons.${key}`);
  return v === undefined || v === null ? true : !!v;
}

function clearCache() {
  cache = {};
  try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  listeners.forEach((fn) => fn(null));
}

module.exports = {
  parseSubject, getState, request, setting, clearCache,
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
};
