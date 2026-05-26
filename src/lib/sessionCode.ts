// Alfanumeriskt, exklusive O/0/I/1 för läsbarhet (spec sektion 8).
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateCode(length = 6): string {
  let out = '';
  const random = new Uint32Array(length);
  crypto.getRandomValues(random);
  for (let i = 0; i < length; i++) {
    out += ALPHABET[random[i] % ALPHABET.length];
  }
  return out;
}
