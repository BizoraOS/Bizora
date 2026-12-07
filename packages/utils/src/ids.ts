const ALPHABET =
  "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
// Largest multiple of 62 that fits in a byte; rejecting bytes above it avoids modulo bias.
const UNBIASED_LIMIT = 248;

/**
 * Random id: 20 characters by default (~119 bits), URL-safe and Firestore-safe, so it
 * satisfies BusinessIdSchema/UserIdSchema. Uses Web Crypto, available in browsers,
 * Node and edge runtimes.
 */
export function createId(length = 20): string {
  let id = "";
  while (id.length < length) {
    for (const byte of crypto.getRandomValues(new Uint8Array(length * 2))) {
      if (byte < UNBIASED_LIMIT && id.length < length) {
        id += ALPHABET.charAt(byte % ALPHABET.length);
      }
    }
  }
  return id;
}
