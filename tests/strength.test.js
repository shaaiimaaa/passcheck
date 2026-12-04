import { test } from 'node:test';
import assert from 'node:assert/strict';
import { analyze, charsetSize, findPatterns, unleet, score } from '../js/strength.js';
import { passphrase, passphraseBits, randomInt } from '../js/generator.js';
import { countInRange, sha1Hex, breachCount } from '../js/breach.js';
import { formatDuration } from '../js/i18n.js';
import { WORDS } from '../js/wordlist.js';

const ids = (pw) => findPatterns(pw).map((p) => p.id);

test('character pool grows with each character class', () => {
  assert.equal(charsetSize('abc'), 26);
  assert.equal(charsetSize('aB'), 52);
  assert.equal(charsetSize('aB3'), 62);
  assert.equal(charsetSize('aB3!'), 95);
});

test('common passwords and their leetspeak variants are very weak', () => {
  assert.ok(ids('password').includes('common'));
  assert.equal(unleet('P@ssw0rd'), 'password');
  assert.ok(ids('P@ssw0rd').includes('commonVariant'));
  assert.ok(analyze('P@ssw0rd').score <= 1);
});

test('patterns are detected', () => {
  assert.ok(ids('xxabcdxx').includes('sequence'));
  assert.ok(ids('zz4321zz').includes('sequence'));
  assert.ok(ids('qwertzzz').includes('sequence'));
  assert.ok(ids('zzzzk9!x').includes('repeat'));
  assert.ok(ids('Nadia1998x').includes('year'));
  assert.ok(ids('Summer24!').includes('shape'));
  assert.ok(ids('abc').includes('short'));
  assert.ok(ids('48210937').includes('digitsOnly'));
});

test('a long random password is very strong and has no patterns', () => {
  const r = analyze('x7#Kq9!vLm2$Rt');
  assert.equal(r.score, 4);
  assert.deepEqual(r.patterns, []);
});

test('the empty password scores 0', () => {
  const r = analyze('');
  assert.equal(r.score, 0);
  assert.equal(r.bits, 0);
});

test('score thresholds', () => {
  assert.equal(score(2), 0);
  assert.equal(score(7), 2);
  assert.equal(score(20), 4);
});

test('randomInt stays in range and covers it', () => {
  const seen = new Set();
  for (let i = 0; i < 2000; i++) {
    const n = randomInt(6);
    assert.ok(n >= 0 && n < 6);
    seen.add(n);
  }
  assert.equal(seen.size, 6);
});

test('passphrase follows the options', () => {
  const p = passphrase({ words: 4, separator: '.', capitalize: false, addNumber: false });
  const parts = p.split('.');
  assert.equal(parts.length, 4);
  for (const w of parts) assert.ok(WORDS.includes(w));
  assert.match(passphrase({ words: 3, addNumber: true }), /-\d{1,2}$/);
  assert.ok(passphraseBits({ words: 6 }) > 50);
});

test('wordlist has no duplicates', () => {
  assert.equal(new Set(WORDS).size, WORDS.length);
});

test('breach check only sends the 5-character prefix', async () => {
  const hash = await sha1Hex('password');
  assert.equal(hash, '5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8');
  let url;
  const fakeFetch = async (u) => {
    url = u;
    return { ok: true, text: async () => `0018A45C4D1DEF81644B54AB7F969B88D65:1\r\n1E4C9B93F3F0682250B6CF8331B7EE68FD8:42\r\n` };
  };
  assert.equal(await breachCount('password', fakeFetch), 42);
  assert.ok(url.endsWith('/range/5BAA6'));
  assert.ok(!url.includes(hash.slice(5)));
  assert.equal(countInRange('ABC:3\nDEF:4', 'XYZ'), 0);
});

test('durations read naturally in both languages', () => {
  assert.equal(formatDuration(0.2, 'en'), 'instantly');
  assert.equal(formatDuration(7200, 'en'), '2 hours');
  assert.equal(formatDuration(86400, 'fr'), '1 jour');
  assert.equal(formatDuration(5259600, 'fr'), '2 mois');
  assert.equal(formatDuration(1e12, 'en'), 'centuries');
});
