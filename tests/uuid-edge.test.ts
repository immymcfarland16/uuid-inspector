import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectUuid, isUuid, normalizeUuid } from '../src/uuid.ts';

test('accepts urn prefixes and uppercase input', () => {
  const value = 'urn:uuid:550E8400-E29B-41D4-A716-446655440000';
  assert.equal(normalizeUuid(value), '550e8400-e29b-41d4-a716-446655440000');
  assert.equal(inspectUuid(value).version, 4);
});

test('reports unknown version labels without throwing', () => {
  const info = inspectUuid('00000000-0000-9000-8000-000000000000');
  assert.equal(info.version, 9);
  assert.equal(info.versionLabel, 'unknown');
});

test('isUuid rejects malformed values', () => {
  assert.equal(isUuid('550e8400e29b41d4a716446655440000'), false);
  assert.equal(isUuid('550e8400-e29b-41d4-a716-44665544000z'), false);
});
