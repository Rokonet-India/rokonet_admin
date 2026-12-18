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
