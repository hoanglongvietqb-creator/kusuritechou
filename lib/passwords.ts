import { z } from "zod";

export const MIN_PASSWORD_LENGTH = 8;

// bcrypt ignores everything after 72 bytes
export const newPasswordSchema = z
  .string()
  .min(MIN_PASSWORD_LENGTH)
  .refine((p) => new TextEncoder().encode(p).length <= 72);

/** Easy to read out: no 0/O, 1/l/I. */
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateTemporaryPassword(length = 10): string {
  const limit = 256 - (256 % ALPHABET.length);
  let out = "";
  while (out.length < length) {
    for (const byte of crypto.getRandomValues(new Uint8Array(length))) {
      // Skipping the tail keeps every character equally likely.
      if (byte < limit && out.length < length) {
        out += ALPHABET[byte % ALPHABET.length];
      }
    }
  }
  return out;
}
