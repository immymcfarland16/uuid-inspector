import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodeVariant,
  generateUuid,
  inspectUuid,
  isUuid,
  normalizeUuid,
  UuidParseError,
} from '../src/uuid.ts';

test('normalizes canonical input', () => {
  const value = '550E8400-E29B-41D4-A716-446655440000';
  assert.equal(normalizeUuid(value), '550e8400-e29b-41d4-a716-446655440000');
});

test('accepts urn uuid prefixes', () => {
  const value = 'urn:uuid:550E8400-E29B-41D4-A716-446655440000';
  assert.equal(normalizeUuid(value), '550e8400-e29b-41d4-a716-446655440000');
});

test('inspects a v4 uuid', () => {
  const info = inspectUuid('550e8400-e29b-41d4-a716-446655440000');
  assert.equal(info.version, 4);
  assert.equal(info.versionLabel, 'random (v4)');
  assert.equal(info.variant, 'RFC 4122');
  assert.equal(info.variantBits, '10xx');
  assert.equal(info.timestamp, null);
});

test('decodes variant nibbles', () => {
  const cases: Array<[string, string]> = [
    ['00000000-0000-0000-0000-000000000000', 'NCS backward compatibility'],
    ['00000000-0000-0000-8000-000000000000', 'RFC 4122'],
    ['00000000-0000-0000-c000-000000000000', 'Microsoft GUID'],
    ['00000000-0000-0000-e000-000000000000', 'future reserved'],
  ];
  for (const [uuid, label] of cases) {
    assert.equal(decodeVariant(uuid).label, label);
  }
});

test('decodes a v1 timestamp', () => {
  const info = inspectUuid('c232ab00-9414-11ec-b3c8-9f6bdeced846');
  assert.equal(info.version, 1);
  assert.match(info.timestamp ?? '', /^[0-9]{4}-/);
});

test('decodes a v7 timestamp', () => {
  const info = inspectUuid('018f3f7e-7a4b-7cc5-98a1-3f5a7c8b9d10');
  assert.equal(info.version, 7);
  assert.notEqual(info.timestamp, null);
});

test('rejects malformed values', () => {
  assert.throws(() => inspectUuid('not-a-uuid'), UuidParseError);
  assert.equal(isUuid('not-a-uuid'), false);
  assert.equal(isUuid('550e8400-e29b-41d4-a716-446655440000'), true);
});

test('generates inspectable v4 values', () => {
  const value = generateUuid();
  assert.match(value, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  const info = inspectUuid(value);
  assert.equal(info.version, 4);
  assert.equal(info.variant, 'RFC 4122');
});
