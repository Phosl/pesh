import { describe, expect, it } from "vitest";

import {
  INQUIRY_STORAGE_KEY,
  createEmptyInquiryDraft,
  validateInquiryDraft,
} from "@/domain/inquiry";
import {
  createMemoryInquiryRepository,
  createStorageInquiryRepository,
} from "@/features/inquiry/repository";

class FakeStorage implements Storage {
  private readonly values = new Map<string, string>();

  get length() {
    return this.values.size;
  }

  clear() {
    this.values.clear();
  }

  getItem(key: string) {
    return this.values.get(key) ?? null;
  }

  key(index: number) {
    return [...this.values.keys()][index] ?? null;
  }

  removeItem(key: string) {
    this.values.delete(key);
  }

  setItem(key: string, value: string) {
    this.values.set(key, value);
  }
}

class ThrowingStorage implements Storage {
  get length(): number {
    throw new Error("Storage blocked");
  }

  clear(): void {
    throw new Error("Storage blocked");
  }

  getItem(): string | null {
    throw new Error("Storage blocked");
  }

  key(): string | null {
    throw new Error("Storage blocked");
  }

  removeItem(): void {
    throw new Error("Storage blocked");
  }

  setItem(): void {
    throw new Error("Storage blocked");
  }
}

const NOW = "2026-08-20T10:00:00.000Z";

function validDraft() {
  return {
    ...createEmptyInquiryDraft({ now: NOW }),
    contact: {
      name: "Ari",
      email: "ari@example.com",
      phone: "",
    },
    projectType: "Exterior wall",
    location: "Rome",
    message: "A public mural for a courtyard.",
  };
}

describe("inquiry repository", () => {
  it("stores and restores a versioned draft under the public key", () => {
    const storage = new FakeStorage();
    const repository = createStorageInquiryRepository(storage);
    const draft = validDraft();

    expect(repository.save(draft)).toEqual({
      value: draft,
      persistence: "persistent",
    });
    expect(storage.getItem(INQUIRY_STORAGE_KEY)).toContain('"version":1');
    expect(repository.load()).toEqual({
      value: draft,
      persistence: "persistent",
    });
  });

  it("clears both persistent and in-memory copies", () => {
    const storage = new FakeStorage();
    const repository = createStorageInquiryRepository(storage);
    repository.save(validDraft());

    expect(repository.clear()).toEqual({
      value: null,
      persistence: "persistent",
    });
    expect(storage.getItem(INQUIRY_STORAGE_KEY)).toBeNull();
    expect(repository.load().value).toBeNull();
  });

  it("falls back to memory when browser storage throws", () => {
    const repository = createStorageInquiryRepository(new ThrowingStorage());
    const draft = validDraft();

    expect(repository.save(draft)).toEqual({
      value: draft,
      persistence: "memory",
      issue: "storage-unavailable",
    });
    expect(repository.load()).toEqual({
      value: draft,
      persistence: "memory",
      issue: "storage-unavailable",
    });
  });

  it("ignores and removes corrupt persisted data", () => {
    const storage = new FakeStorage();
    storage.setItem(INQUIRY_STORAGE_KEY, "{not-json");
    const repository = createStorageInquiryRepository(storage);

    expect(repository.load()).toEqual({
      value: null,
      persistence: "persistent",
      issue: "corrupt-storage",
    });
    expect(storage.getItem(INQUIRY_STORAGE_KEY)).toBeNull();
  });

  it("rejects an incompatible or incomplete stored schema", () => {
    const storage = new FakeStorage();
    storage.setItem(
      INQUIRY_STORAGE_KEY,
      JSON.stringify({ version: 1, draft: { kind: "commission" } }),
    );

    const result = createStorageInquiryRepository(storage).load();
    expect(result.issue).toBe("corrupt-storage");
    expect(result.value).toBeNull();
  });

  it("offers an explicit memory-only repository without reporting an error", () => {
    const repository = createMemoryInquiryRepository();
    const draft = validDraft();

    expect(repository.save(draft)).toEqual({
      value: draft,
      persistence: "memory",
    });
    expect(repository.load().value).toEqual(draft);
  });
});

describe("inquiry validation", () => {
  it("requires common fields and commission context", () => {
    expect(validateInquiryDraft(createEmptyInquiryDraft({ now: NOW }))).toEqual({
      contactName: "required",
      email: "required",
      projectType: "required",
      location: "required",
      message: "required",
    });
  });

  it("requires a selected product and validates email", () => {
    const draft = {
      ...validDraft(),
      kind: "product" as const,
      selectedProductId: null,
      contact: { name: "Ari", email: "not-an-email", phone: "" },
    };

    expect(validateInquiryDraft(draft)).toEqual({
      email: "invalid-email",
      selectedProductId: "required",
    });
  });
});
