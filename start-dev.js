#!/usr/bin/env node
/**
 * start-dev.js — يشغل backend + frontend في نفس الوقت
 * Run: node start-dev.js
 */
const { spawn } = require('child_process');
const path = require('path');

const ROOT = __dirname;

function run(cmd, args, cwd, label, color) {
  const proc = spawn(cmd, args, { cwd, stdio: 'pipe', shell: true });
  proc.stdout.on('data', d =>
    process.stdout.write(`\x1b[${color}m[${label}]\x1b[0m ${d}`));
  proc.stderr.on('data', d =>
    process.stderr.write(`\x1b[${color}m[${label}]\x1b[0m ${d}`));
  proc.on('exit', code => {
    if (code !== 0) console.log(`\x1b[31m[${label}] exited with code ${code}\x1b[0m`);
  });
  return proc;
}

console.log('\n🚀 Starting Diet App...\n');
console.log('  Backend  → http://localhost:3001');
console.log('  Frontend → http://localhost:5173');
console.log('  Press Ctrl+C to stop\n');

// Backend (in-memory, no DB needed)
run('node', ['dev-server.js'],
  path.join(ROOT, 'backend'), 'BACKEND', '33');

// Frontend (Vite dev server with HMR)
setTimeout(() =>
  run('npx', ['vite', '--host'],
    path.join(ROOT, 'frontend'), 'FRONTEND', '36')
, 500);

process.on('SIGINT', () => {
  console.log('\n👋 Shutting down...');
  process.exit(0);
});
