// Password strength estimation, with no dependencies.
// The model is deliberately simple and explainable: we estimate how many guesses an
// attacker who knows common patterns would need, then convert that into crack times.

const COMMON = new Set(`
123456 password 12345678 qwerty 123456789 12345 1234 111111 1234567 dragon 123123 baseball abc123
football monkey letmein 696969 shadow master 666666 qwertyuiop 123321 mustang 1234567890 michael
654321 superman 1qaz2wsx 7777777 121212 000000 qazwsx 123qwe killer trustno1 jordan jennifer zxcvbnm
asdfgh hunter buster soccer harley batman andrew tigger sunshine iloveyou 2000 charlie robert thomas
hockey ranger daniel starwars klaster 112233 george computer michelle jessica pepper 1111 zxcvbn
555555 11111111 131313 freedom 777777 pass maggie 159753 aaaaaa ginger princess joshua cheese amanda
summer love ashley nicole chelsea biteme matthew access yankees 987654321 dallas austin thunder taylor
matrix admin welcome login azerty soleil bonjour motdepasse doudou loulou chouchou marseille nicolas
`.trim().split(/\s+/));

const LEET = { '4': 'a', '@': 'a', '3': 'e', '1': 'i', '!': 'i', '0': 'o', '$': 's', '5': 's', '7': 't' };
const KEYBOARD_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm', 'azertyuiop', 'qsdfghjklm', 'wxcvbn', '1234567890'];
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

/** Size of the character pool the password draws from. */
export function charsetSize(pw) {
  let size = 0;
  if (/[a-z]/.test(pw)) size += 26;
  if (/[A-Z]/.test(pw)) size += 26;
  if (/[0-9]/.test(pw)) size += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) size += 33;
  return size;
}

export function unleet(pw) {
  return pw.toLowerCase().replace(/[4@31!0$57]/g, (c) => LEET[c]);
}

/** Longest run of characters that follow each other in an alphabet or keyboard row. */
function longestSequence(pw) {
  const s = pw.toLowerCase();
  const tracks = [ALPHABET, ...KEYBOARD_ROWS];
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    for (const track of tracks) {
      for (const dir of [1, -1]) {
        let len = 1;
        let pos = track.indexOf(s[i]);
        if (pos < 0) continue;
        while (i + len < s.length && track[pos + dir] === s[i + len]) { pos += dir; len++; }
        best = Math.max(best, len);
      }
    }
  }
  return best;
}

/** Returns the list of weaknesses found, each with an id the UI translates. */
export function findPatterns(pw) {
  const found = [];
  const lower = pw.toLowerCase();
  const plain = unleet(pw);
  const core = plain.replace(/[^a-z]/g, '');

  if (COMMON.has(lower)) found.push({ id: 'common', factor: 0 });
  else if (COMMON.has(plain) || (core.length >= 4 && COMMON.has(core))) found.push({ id: 'commonVariant', factor: 0 });

  if (/(.)\1{2,}/.test(pw)) found.push({ id: 'repeat', factor: 0.5 });
  if (longestSequence(pw) >= 4) found.push({ id: 'sequence', factor: 0.5 });
  if (/(19|20)\d{2}/.test(pw)) found.push({ id: 'year', factor: 0.75 });
  if (/^[A-Z][a-z]+\d{1,4}[!?.]?$/.test(pw)) found.push({ id: 'shape', factor: 0.4 });
  if (pw.length > 0 && pw.length < 8) found.push({ id: 'short', factor: 1 });
  if (pw.length >= 8 && charsetSize(pw) <= 10) found.push({ id: 'digitsOnly', factor: 1 });
  return found;
}

/** log10 of the estimated number of guesses. */
export function estimateLog10Guesses(pw) {
  if (!pw) return 0;
  const patterns = findPatterns(pw);
  if (patterns.some((p) => p.factor === 0)) return Math.log10(COMMON.size * 50);

  // Brute force over the pool, but count runs of repeated characters only once.
  const effectiveLength = pw.replace(/(.)\1+/g, '$1$1').length;
  let bits = effectiveLength * Math.log2(Math.max(charsetSize(pw), 1));
  for (const p of patterns) bits *= p.factor;
  return Math.max(bits * Math.LOG10E * Math.LN2, 0);
}

export const SCENARIOS = [
  { id: 'onlineThrottled', perSecond: 100 / 3600 },
  { id: 'onlineFast', perSecond: 10 },
  { id: 'offlineSlow', perSecond: 1e4 },
  { id: 'offlineFast', perSecond: 1e10 },
];

/** Seconds needed, on average, to find the password (half the space). */
export function crackSeconds(log10Guesses, perSecond) {
  return Math.pow(10, log10Guesses) / 2 / perSecond;
}

/** 0 (very weak) to 4 (very strong). */
export function score(log10Guesses) {
  const thresholds = [3, 6, 8, 12];
  return thresholds.filter((t) => log10Guesses >= t).length;
}

export function analyze(pw) {
  const log10 = estimateLog10Guesses(pw);
  return {
    length: pw.length,
    charset: charsetSize(pw),
    log10Guesses: log10,
    bits: log10 / Math.log10(2),
    score: pw ? score(log10) : 0,
    patterns: findPatterns(pw).map((p) => p.id),
    times: SCENARIOS.map((s) => ({ id: s.id, seconds: crackSeconds(log10, s.perSecond) })),
  };
}
