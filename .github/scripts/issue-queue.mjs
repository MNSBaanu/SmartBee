// Keeps enough issues open for contributors to pick up: when fewer than TARGET are available,
// posts the next issues from .github/issue-queue/. See .github/issue-queue/README.md.
//
// Environment: GH_TOKEN (posts the issues), GITHUB_REPOSITORY (owner/name), TARGET (default 20),
// DRY_RUN=1 to only print what would be posted.

import { readdirSync, readFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';

const QUEUE_DIR = '.github/issue-queue';
const POOL_LABELS = ['good first issue', 'help wanted'];
const token = process.env.GH_TOKEN;
const repo = process.env.GITHUB_REPOSITORY;
const target = Number(process.env.TARGET || 20);
const dryRun = process.env.DRY_RUN === '1';

if (!token) {
  // Not an error, so the workflow does not fail (and email the maintainer) before setup.
  console.log('::warning::The ISSUE_QUEUE_TOKEN secret is not set, so no issues were posted. See .github/issue-queue/README.md.');
  process.exit(0);
}
if (!repo) { console.error('::error::GITHUB_REPOSITORY is not set.'); process.exit(1); }

async function api(path, options = {}) {
  const res = await fetch('https://api.github.com' + path, {
    ...options,
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'smartbee-issue-queue',
      ...(options.body ? { 'Content-Type': 'application/json' } : {})
    }
  });
  if (!res.ok) throw new Error(`${options.method || 'GET'} ${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

async function all(path) {
  const out = [];
  for (let page = 1; ; page++) {
    const batch = await api(path + (path.includes('?') ? '&' : '?') + 'per_page=100&page=' + page);
    out.push(...batch);
    if (batch.length < 100) return out;
  }
}

// "---\ntitle: ...\nlabels: a, b\n---\nbody"
function parseQueueFile(file) {
  const text = readFileSync(join(QUEUE_DIR, file), 'utf8').replace(/^\uFEFF/, '');
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) throw new Error(file + ': missing the --- header with a title and labels');
  const head = Object.fromEntries(m[1].split(/\r?\n/).filter(Boolean).map(line => {
    const i = line.indexOf(':');
    return [line.slice(0, i).trim(), line.slice(i + 1).trim()];
  }));
  const title = (head.title || '').replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1').trim();
  if (!title) throw new Error(file + ': the title is empty');
  const labels = (head.labels || '').split(',').map(s => s.trim()).filter(Boolean);
  return { file, title, labels, body: m[2].trim() };
}

const [owner] = repo.split('/');
const me = (await api('/user')).login;
const maintainers = new Set([owner.toLowerCase(), me.toLowerCase()]);

// Available: open, in the pool, nobody assigned, and no comment yet from anyone but a maintainer or a bot
// (contributors claim an issue by commenting, as CONTRIBUTING.md asks).
const open = (await all(`/repos/${repo}/issues?state=open`)).filter(i => !i.pull_request);
const pool = open.filter(i => i.labels.some(l => POOL_LABELS.includes(l.name)) && !i.assignees.length);
const available = [];
for (const issue of pool) {
  const comments = issue.comments ? await all(`/repos/${repo}/issues/${issue.number}/comments`) : [];
  const claimed = comments.some(c => c.user.type !== 'Bot' && !maintainers.has(c.user.login.toLowerCase()));
  if (!claimed) available.push(issue);
}

const used = new Set((await all(`/repos/${repo}/issues?state=all`)).map(i => i.title.trim().toLowerCase()));
const queue = readdirSync(QUEUE_DIR)
  .filter(f => f.endsWith('.md') && f !== 'README.md' && !f.startsWith('_'))
  .sort()
  .map(parseQueueFile)
  .filter(q => !used.has(q.title.toLowerCase()));

const need = Math.max(0, target - available.length);
const posting = queue.slice(0, need);
const lines = [
  `Available issues: ${available.length} of ${target}` + (available.length ? ` (${available.map(i => '#' + i.number).join(', ')})` : ''),
  `Waiting in the queue: ${queue.length}`
];

for (const q of posting) {
  if (dryRun) { lines.push(`Would post: ${q.title} [${q.labels.join(', ')}] from ${q.file}`); continue; }
  const issue = await api(`/repos/${repo}/issues`, { method: 'POST', body: JSON.stringify({ title: q.title, body: q.body, labels: q.labels }) });
  lines.push(`Posted #${issue.number}: ${q.title}`);
}

const left = queue.length - posting.length;
if (need > posting.length) lines.push(`::warning::The queue is empty: ${need - posting.length} more issue(s) are needed. Add files to ${QUEUE_DIR}/.`);
else if (left < 3) lines.push(`::warning::Only ${left} issue(s) left in the queue. Add more files to ${QUEUE_DIR}/.`);

console.log(lines.join('\n'));
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, lines.map(l => '- ' + l.replace(/^::warning::/, '⚠️ ')).join('\n') + '\n');
