/**
 * @description
 * Password encryption module encrypts data using AES-GCM PBKDF2.
 */

import { AES } from "./aes-gcm-pbkdf2";

export interface SimpleEncryptionOptions {
  password: string | Uint8Array;
}

export interface SimpleEncryptionInstance {
  encrypt: (data: Uint8Array) => Promise<Uint8Array>;
  decrypt: (data: Uint8Array) => Promise<Uint8Array>;
  ivInterval: number;
}

const SimpleEncryption = async ({
  password,
}: SimpleEncryptionOptions): Promise<SimpleEncryptionInstance> => {
  if (
    password == null ||
    (typeof password !== "string" && !(password instanceof Uint8Array))
  ) {
    throw new Error("password must be a String or a Uint8Array");
  }

  const aes = AES();

  let count = 0;

  const encrypt = async (value: Uint8Array): Promise<Uint8Array> => {
    if (!(value instanceof Uint8Array)) {
      throw new Error("Data to encrypt must be a Uint8Array");
    }
    return aes.encrypt(value, password, count++);
  };

  const decrypt = async (value: Uint8Array): Promise<Uint8Array> => {
    if (!(value instanceof Uint8Array)) {
      throw new Error("Data to decrypt must be a Uint8Array");
    }
    return aes.decrypt(value, password);
  };

  return {
    encrypt,
    decrypt,
    ivInterval: aes.ivInterval,
  };
};

export default SimpleEncryption;
