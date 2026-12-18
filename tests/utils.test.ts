import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isValidPhone, normalizePhoneValue, sanitizePhoneInput } from '../src/lib/phoneValidation.ts';

test('phone validation', () => {
  assert.equal(normalizePhoneValue('+91 98765 43210'), '9876543210');
  assert.equal(normalizePhoneValue('098765 43210'), '9876543210');
  assert.equal(sanitizePhoneInput('5876543210'), '');
  assert.equal(sanitizePhoneInput('98765432109'), '9876543210');
  assert.ok(isValidPhone(' 9876543210 '));
  assert.ok(!isValidPhone('987654321'));
});

test('avatar initials skip number-only words', async () => {
  const { getInitials } = await import('../src/lib/initials.ts');
  assert.equal(getInitials('MR Test 01'), 'MT');
  assert.equal(getInitials('Amit Shah'), 'AS');
  assert.equal(getInitials('  anita  '), 'A');
  assert.equal(getInitials('123'), '1');
  assert.equal(getInitials(''), '?');
});
