import crypto from "node:crypto";
import { concat } from "uint8arrays/concat";
import { fromString } from "uint8arrays/from-string";

/**
 * Node.js SubtleCrypto instance
 */
const cryptoSubtle = crypto.webcrypto.subtle;

/**
 * Pre-derived key for empty password workaround
 */
export const derivedEmptyPasswordKey: JsonWebKey = {
  alg: "A128GCM",
  ext: true,
  k: "scm9jmO_4BJAgdwWGVulLg",
  key_ops: ["encrypt", "decrypt"],
  kty: "oct",
};

/**
 * AES-GCM PBKDF2 Encryption/Decryption interface
 */
export interface AESInstance {
  /**
   * Encrypts a Uint8Array using AES-GCM with a PBKDF2-derived key
   * Prepends salt and nonce for decryption
   */
  encrypt(
    data: Uint8Array,
    password: string | Uint8Array,
    count?: number
  ): Promise<Uint8Array>;

  /**
   * Decrypts previously encrypted data
   */
  decrypt(data: Uint8Array, password: string | Uint8Array): Promise<Uint8Array>;

  /**
   * Interval after which the IV/nonce should be rotated
   */
  ivInterval: number;
}

/**
 * Convert ArrayBuffer or SharedArrayBuffer to plain ArrayBuffer
 */
function ensureArrayBuffer(buf: ArrayBuffer | SharedArrayBuffer): ArrayBuffer {
  if (buf instanceof SharedArrayBuffer) {
    // Copy bytes into a new ArrayBuffer
    return new Uint8Array(buf).buffer as unknown as ArrayBuffer;
  }
  return buf;
}

/**
 * AES-GCM PBKDF2 Encryption/Decryption
 */
export function AES(): AESInstance {
  const algorithm = "AES-GCM";
  let keyLength = 16; // bytes
  const nonceLength = 12; // bytes
  const digest = "SHA-256";
  const saltLength = 16;
  const iterations = 32767;

  keyLength *= 8; // convert to bits
  const ivInterval = 32000; // rotate IV after this many uses

  let salt: Uint8Array;
  let nonce: Uint8Array;
  let encryptionKey: CryptoKey | null = null;
  let decryptionKey: CryptoKey | null = null;
  let decryptionNonce: Uint8Array | null = null;

  /**
   * Derives a PBKDF2 key using the provided password and salt
   * @param type - "encrypt" or "decrypt"
   * @param password - Password string or byte array
   * @param salt - Salt bytes
   */
  const deriveKey = async (
    type: "encrypt" | "decrypt",
    password: string | Uint8Array,
    salt: Uint8Array
  ): Promise<CryptoKey> => {
    const pwdBytes =
      typeof password === "string" ? fromString(password) : password;

    if (pwdBytes.length === 0) {
      return cryptoSubtle.importKey(
        "jwk",
        derivedEmptyPasswordKey,
        { name: algorithm },
        true,
        [type]
      ) as Promise<CryptoKey>;
    }

    const rawKey = await cryptoSubtle.importKey(
      "raw",
      ensureArrayBuffer(pwdBytes.buffer),
      { name: "PBKDF2" },
      false,
      ["deriveKey"]
    );

    return cryptoSubtle.deriveKey(
      {
        name: "PBKDF2",
        salt: ensureArrayBuffer(salt.buffer),
        iterations,
        hash: digest,
      },
      rawKey,
      { name: algorithm, length: keyLength },
      true,
      [type]
    ) as Promise<CryptoKey>;
  };

  /**
   * Generates a new encryption key and IV/nonce
   */
  const deriveEncryptionKey = async (password: string | Uint8Array) => {
    salt = crypto.getRandomValues(new Uint8Array(saltLength));
    nonce = crypto.getRandomValues(new Uint8Array(nonceLength));
    encryptionKey = await deriveKey("encrypt", password, salt);
  };

  /**
   * Derives a decryption key from a given salt
   */
  const deriveDecryptionKey = async (
    password: string | Uint8Array,
    saltValue: Uint8Array
  ) => {
    decryptionKey = await deriveKey("decrypt", password, saltValue);
  };

  /**
   * Encrypts data
   */
  const encrypt = async (
    data: Uint8Array,
    password: string | Uint8Array,
    count = 0
  ) => {
    if (
      !encryptionKey ||
      !nonce ||
      !salt ||
      (count !== 0 && count % ivInterval === 0)
    ) {
      await deriveEncryptionKey(password);
    }

    // At this point encryptionKey and nonce are guaranteed to exist
    if (!encryptionKey || !nonce) {
      throw new Error("Encryption key or nonce not initialized");
    }

    const ciphertext = await cryptoSubtle.encrypt(
      { name: algorithm, iv: nonce },
      encryptionKey,
      ensureArrayBuffer(data.buffer)
    );

    return concat([salt, nonce, new Uint8Array(ciphertext)]);
  };

  /**
   * Decrypts data
   */
  const decrypt = async (data: Uint8Array, password: string | Uint8Array) => {
    const saltValue = data.subarray(0, saltLength);
    const nonceValue = data.subarray(saltLength, saltLength + nonceLength);
    const ciphertext = data.subarray(saltLength + nonceLength);

    if (
      !decryptionKey ||
      !decryptionNonce ||
      !decryptionNonce.every((v, i) => v === nonceValue[i])
    ) {
      await deriveDecryptionKey(password, saltValue);
      decryptionNonce = nonceValue;
    }

    if (!decryptionKey) {
      throw new Error("Decryption key not initialized");
    }

    const plaintext = await cryptoSubtle.decrypt(
      { name: algorithm, iv: nonceValue },
      decryptionKey,
      ensureArrayBuffer(ciphertext.buffer)
    );
    return new Uint8Array(plaintext);
  };

  return { encrypt, decrypt, ivInterval };
}
