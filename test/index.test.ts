import { describe, it, expect } from "vitest";
import SimpleEncryption from "../src/index";

describe("Simple Encryption", () => {
  describe("Interface", () => {
    it("has encrypt and decrypt functions", async () => {
      const encryption = await SimpleEncryption({ password: "hello" });
      expect(encryption.encrypt).toBeDefined();
      expect(encryption.decrypt).toBeDefined();
    });

    it("has ivInterval property", async () => {
      const encryption = await SimpleEncryption({ password: "hello" });
      expect(encryption.ivInterval).toBeDefined();
    });
  });

  describe("Encrypting and decrypting values", () => {
    it("encrypts and decrypts a string", async () => {
      const encoded = new TextEncoder().encode("some text");
      const encryption = await SimpleEncryption({ password: "hello" });
      const encrypted = await encryption.encrypt(encoded);
      const decrypted = await encryption.decrypt(encrypted);
      expect(decrypted).toEqual(encoded);
    });

    it("encrypts and decrypts an empty string", async () => {
      const encoded = new TextEncoder().encode("");
      const encryption = await SimpleEncryption({ password: "hello" });
      const encrypted = await encryption.encrypt(encoded);
      const decrypted = await encryption.decrypt(encrypted);
      expect(decrypted).toEqual(encoded);
    });

    it("encrypts and decrypts an Uint8Array of numbers", async () => {
      const encoded = Uint8Array.from([1, 2, 3, 4, 5]);
      const encryption = await SimpleEncryption({ password: "hello" });
      const encrypted = await encryption.encrypt(encoded);
      const decrypted = await encryption.decrypt(encrypted);
      expect(decrypted).toEqual(encoded);
    });

    it("throws an error if data to be encrypted is not a TypedArray", async () => {
      const encryption = await SimpleEncryption({ password: "hello" });
      // @ts-expect-error intentional invalid input
      await expect(encryption.encrypt(123)).rejects.toThrow(
        "Data to encrypt must be a TypedArray"
      );
    });

    it("throws an error if data to be encrypted is null", async () => {
      const encryption = await SimpleEncryption({ password: "hello" });
      // @ts-expect-error intentional invalid input
      await expect(encryption.encrypt(null)).rejects.toThrow(
        "Data to encrypt must be a TypedArray"
      );
    });

    it("throws an error if data to be encrypted is undefined", async () => {
      const encryption = await SimpleEncryption({ password: "hello" });
      // @ts-expect-error intentional invalid input
      await expect(encryption.encrypt(undefined)).rejects.toThrow(
        "Data to encrypt must be a TypedArray"
      );
    });

    it("throws an error if data to be decrypted is not a TypedArray", async () => {
      const encryption = await SimpleEncryption({ password: "hello" });
      // @ts-expect-error intentional invalid input
      await expect(encryption.decrypt(123)).rejects.toThrow(
        "Data to decrypt must be a TypedArray"
      );
    });

    it("throws an error if data to be decrypted is null", async () => {
      const encryption = await SimpleEncryption({ password: "hello" });
      // @ts-expect-error intentional invalid input
      await expect(encryption.decrypt(null)).rejects.toThrow(
        "Data to decrypt must be a TypedArray"
      );
    });

    it("throws an error if data to be decrypted is undefined", async () => {
      const encryption = await SimpleEncryption({ password: "hello" });
      // @ts-expect-error intentional invalid input
      await expect(encryption.decrypt(undefined)).rejects.toThrow(
        "Data to decrypt must be a TypedArray"
      );
    });
  });

  describe("Encryption password", () => {
    it("can be a string", async () => {
      const encoded = new TextEncoder().encode("some text");
      const encryption = await SimpleEncryption({ password: "hello" });
      const encrypted = await encryption.encrypt(encoded);
      const decrypted = await encryption.decrypt(encrypted);
      expect(decrypted).toEqual(encoded);
    });

    it("can be an empty string", async () => {
      const encoded = new TextEncoder().encode("some text");
      const encryption = await SimpleEncryption({ password: "" });
      const encrypted = await encryption.encrypt(encoded);
      const decrypted = await encryption.decrypt(encrypted);
      expect(decrypted).toEqual(encoded);
    });

    it("can be a TypedArray", async () => {
      const encoded = new TextEncoder().encode("some text");
      const encryption = await SimpleEncryption({
        password: Uint8Array.from([1, 2, 3, 4, 5]),
      });
      const encrypted = await encryption.encrypt(encoded);
      const decrypted = await encryption.decrypt(encrypted);
      expect(decrypted).toEqual(encoded);
    });

    it("can be an empty TypedArray", async () => {
      const encoded = new TextEncoder().encode("some text");
      const encryption = await SimpleEncryption({
        password: Uint8Array.from([]),
      });
      const encrypted = await encryption.encrypt(encoded);
      const decrypted = await encryption.decrypt(encrypted);
      expect(decrypted).toEqual(encoded);
    });

    it("cannot be a number", async () => {
      const encoded = new TextEncoder().encode("some text");
      // cast password to any to bypass TS
      await expect(
        SimpleEncryption({ password: 123 as any }).then((enc) =>
          enc.encrypt(encoded)
        )
      ).rejects.toThrow("password must be a String or a TypedArray");
    });

    it("cannot be an object", async () => {
      const encoded = new TextEncoder().encode("some text");
      await expect(
        SimpleEncryption({ password: { abc: "hello" } as any }).then((enc) =>
          enc.encrypt(encoded)
        )
      ).rejects.toThrow("password must be a String or a TypedArray");
    });

    it("cannot be an array", async () => {
      const encoded = new TextEncoder().encode("some text");
      await expect(
        SimpleEncryption({ password: ["a", "b", "c"] as any }).then((enc) =>
          enc.encrypt(encoded)
        )
      ).rejects.toThrow("password must be a String or a TypedArray");
    });

    it("cannot be a boolean", async () => {
      const encoded = new TextEncoder().encode("some text");
      await expect(
        SimpleEncryption({ password: true as any }).then((enc) =>
          enc.encrypt(encoded)
        )
      ).rejects.toThrow("password must be a String or a TypedArray");
    });

    it("cannot be undefined", async () => {
      const encoded = new TextEncoder().encode("some text");
      await expect(
        SimpleEncryption({ password: undefined as any }).then((enc) =>
          enc.encrypt(encoded)
        )
      ).rejects.toThrow("password must be a String or a TypedArray");
    });

    it("cannot be null", async () => {
      const encoded = new TextEncoder().encode("some text");
      await expect(
        SimpleEncryption({ password: null as any }).then((enc) =>
          enc.encrypt(encoded)
        )
      ).rejects.toThrow("password must be a String or a TypedArray");
    });
  });
});
