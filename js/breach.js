// Have I Been Pwned "range" API with k-anonymity: only the first 5 hex characters of
// the SHA-1 hash leave the browser, never the password or its full hash.

export async function sha1Hex(text) {
  const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export function countInRange(body, suffix) {
  for (const line of body.split('\n')) {
    const [s, count] = line.trim().split(':');
    if (s === suffix) return Number(count);
  }
  return 0;
}

export async function breachCount(password, fetchImpl = fetch) {
  const hash = await sha1Hex(password);
  const prefix = hash.slice(0, 5);
  const res = await fetchImpl(`https://api.pwnedpasswords.com/range/${prefix}`, {
    headers: { 'Add-Padding': 'true' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return countInRange(await res.text(), hash.slice(5));
}
