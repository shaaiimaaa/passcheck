import { WORDS } from './wordlist.js';

/** Uniform random integer in [0, max) using rejection sampling (no modulo bias). */
export function randomInt(max, rng = crypto) {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do rng.getRandomValues(buf); while (buf[0] >= limit);
  return buf[0] % max;
}

export function passphrase({ words = 5, separator = '-', capitalize = true, addNumber = true } = {}, rng = crypto) {
  const parts = Array.from({ length: words }, () => {
    const w = WORDS[randomInt(WORDS.length, rng)];
    return capitalize ? w[0].toUpperCase() + w.slice(1) : w;
  });
  if (addNumber) parts.push(String(randomInt(100, rng)));
  return parts.join(separator);
}

/** Entropy of a generated passphrase, in bits (what the generator actually guarantees). */
export function passphraseBits({ words = 5, addNumber = true } = {}) {
  return words * Math.log2(WORDS.length) + (addNumber ? Math.log2(100) : 0);
}
