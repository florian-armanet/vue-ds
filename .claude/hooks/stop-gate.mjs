#!/usr/bin/env node
// Stop hook: Claude cannot finish a turn while `npm run check` (typecheck + lint + tests) fails.
// Only runs when source/config files changed (git status), so pure Q&A turns stay instant.
// Loop protection: Claude Code stops overriding this hook after 8 consecutive blocks.
// Escape hatch: start Claude Code with SKIP_STOP_GATE=1 (e.g. during a deliberate TDD "red" phase).
import { spawnSync } from 'node:child_process'

if (process.env.SKIP_STOP_GATE === '1') process.exit(0)

const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()
const git = spawnSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' })
if (git.status !== 0) process.exit(0)

const relevant = /^.. (src\/|index\.html|package\.json|vite\.config|eslint\.config|tsconfig)/m
if (!relevant.test(git.stdout)) process.exit(0)

const check = spawnSync('npm', ['run', 'check', '--silent'], {
  cwd: root,
  encoding: 'utf8',
  env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' },
  shell: process.platform === 'win32',
})
if (check.status === 0) process.exit(0)

const tail = `${check.stdout}${check.stderr}`.trim().split('\n').slice(-60).join('\n')
process.stderr.write(`\`npm run check\` failed. Fix the errors below, then finish:\n\n${tail}\n`)
process.exit(2)
