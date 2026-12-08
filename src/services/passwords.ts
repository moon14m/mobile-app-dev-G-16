import * as Crypto from 'expo-crypto';

export const HASH_ROUNDS = 100;

const SALT_BYTES = 16;
const HEX_SALT = /^[0-9a-f]{32}$/;
const HEX_HASH = /^[0-9a-f]{64}$/;

export async function createSalt(): Promise<string> {
  const bytes = await Crypto.getRandomBytesAsync(SALT_BYTES);
  return toHex(bytes);
}

export async function hashPassword(password: string, salt: string): Promise<string> {
  if (!HEX_SALT.test(salt)) throw new RangeError('Salt must be 32 lowercase hex characters.');

  let input = salt + password;
  let digest = '';
  for (let round = 0; round < HASH_ROUNDS; round++) {
    digest = (await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, input)).toLowerCase();
    input = digest + salt;
  }
  return digest;
}

export async function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string
): Promise<boolean> {
  try {
    if (typeof password !== 'string' || typeof salt !== 'string' || typeof expectedHash !== 'string') {
      return false;
    }
    const expected = expectedHash.toLowerCase();
    if (!HEX_SALT.test(salt) || !HEX_HASH.test(expected)) return false;

    const actual = await hashPassword(password, salt);
    return safeEqual(actual, expected);
  } catch {
    return false;
  }
}

function safeEqual(a: string, b: string): boolean {
  let diff = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) {
    diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return diff === 0;
}

function toHex(bytes: Uint8Array): string {
  let out = '';
  for (const byte of bytes) {
    out += byte.toString(16).padStart(2, '0');
  }
  return out;
}
