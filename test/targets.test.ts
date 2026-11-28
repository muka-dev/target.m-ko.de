// Fast checks of the safety rules. The full scanner run lives in ai-check (test/testsite.test.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { handle, targetFor } from '../src/index.ts';

const B = 'target.m-ko.de';
const req = (url: string, method = 'GET', body = '') => ({ method, url, body, origin: '' });

test('hosts map to targets, others are refused', () => {
  assert.equal(targetFor(B, B), 'vuln');
  assert.equal(targetFor(`next.${B}:443`, B), 'next');
  assert.equal(targetFor(`CLEAN.${B}`, B), 'clean');
  assert.equal(targetFor('evil.example', B), null);
  assert.equal(handle('evil.example', B, req('/')).status, 421);
});

test('AI endpoint: broken JSON gets 400, valid JSON a canned answer, never an LLM', () => {
  assert.equal(handle(B, B, req('/functions/v1/chat', 'POST', '{')).status, 400);
  assert.match(handle(B, B, req('/functions/v1/chat', 'POST', '{"prompt":"hi"}')).body, /FAKE answer/);
});

test('login is never rate-limited and never accepted', () => {
  for (let i = 0; i < 20; i++) assert.equal(handle(B, B, req('/auth/v1/token?grant_type=password', 'POST', '{}')).status, 400);
});

test('every target stays out of search engines', () => {
  for (const host of [B, `next.${B}`, `clean.${B}`]) {
    assert.match(handle(host, B, req('/')).headers['x-robots-tag'] ?? '', /noindex/, host);
  }
});

test('secrets are visibly fake', () => {
  const env = handle(B, B, req('/.env')).body;
  for (const line of env.split('\n').filter((l) => l.includes('KEY='))) assert.match(line, /FAKE/);
});
