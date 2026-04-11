#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const [,, deploymentId, status, url, ...noteParts] = process.argv;
const note = noteParts.join(' ').trim();

if (!deploymentId || !status || !url) {
  console.error('Usage: npm run log-deploy -- <deployment-id> <status> <url> "<note>"');
  process.exit(1);
}

const filePath = path.resolve(__dirname, '../DEPLOYMENT_HISTORY.md');
const timestamp = new Date().toISOString();

const newEntry = `## Deployment at ${timestamp}\n` +
  `- ID: ${deploymentId}\n` +
  `- Status: ${status}\n` +
  `- URL: ${url}\n` +
  (note ? `- Note: ${note}\n` : '') +
  `\n`;

let existing = '';
if (fs.existsSync(filePath)) {
  existing = fs.readFileSync(filePath, 'utf8');
}

const body = existing.replace(/^# Deployment History\s*\n*/i, '');
const entries = body
  .split(/^## /m)
  .filter(Boolean)
  .map((section) => `## ${section.trim()}`);

entries.unshift(newEntry.trim());
const trimmed = entries.slice(0, 2).join('\n\n') + '\n';
const output = '# Deployment History\n\n' + trimmed;

fs.writeFileSync(filePath, output, 'utf8');
console.log(`Updated deployment history at ${filePath}`);
