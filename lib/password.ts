import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const SCRYPT = {
  N: 16384,
  r: 16,
  p: 1,
  dkLen: 64,
} as const;

function generateKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password.normalize("NFKC"),
      salt,
      SCRYPT.dkLen,
      {
        N: SCRYPT.N,
        r: SCRYPT.r,
        p: SCRYPT.p,
        maxmem: 128 * SCRYPT.N * SCRYPT.r * 2,
      },
      (error, key) => {
        if (error) reject(error);
        else resolve(key);
      },
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = await generateKey(password, salt);
  return `${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(
  hash: string,
  password: string,
): Promise<boolean> {
  const [salt, key] = hash.split(":");
  if (!salt || !key) return false;

  const expected = Buffer.from(key, "hex");
  const actual = await generateKey(password, salt);

  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}
