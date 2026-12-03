#!/usr/bin/env node
// PostToolUse hook (matcher: Edit|Write).
// 1. Formats the edited file with Prettier.
// 2. Lints TS and Vue files with ESLint. Errors go to stderr with exit code 2,
//    which Claude Code feeds back to Claude so it fixes them right away.
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'

const readStdin = () =>
  new Promise((resolve) => {
    let data = ''
    process.stdin.on('data', (chunk) => (data += chunk))
    process.stdin.on('end', () => resolve(data || '{}'))
  })

const input = JSON.parse(await readStdin())
const file = input.tool_input?.file_path
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd()

if (!file || !existsSync(file)) process.exit(0)

const rel = path.relative(root, file)
if (rel.startsWith('..') || rel.split(path.sep).includes('node_modules')) process.exit(0)

const run = (bin, args) =>
  spawnSync('npx', ['--no-install', bin, ...args], {
    cwd: root,
    encoding: 'utf8',
    shell: process.platform === 'win32',
  })

if (/\.(vue|[cm]?[jt]s|json|css|md|html)$/.test(file)) run('prettier', ['--write', file])

if (/\.(vue|[cm]?ts)$/.test(file)) {
  const lint = run('eslint', [file])
  if (lint.status !== 0) {
    process.stderr.write(`ESLint errors in ${rel}:\n${lint.stdout}${lint.stderr}`)
    process.exit(2)
  }
}
