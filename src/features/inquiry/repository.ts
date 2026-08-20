import {
  INQUIRY_STORAGE_KEY,
  isInquiryDraft,
  type InquiryDraft,
  type InquiryRepository,
  type InquiryRepositoryIssue,
  type InquiryRepositoryResult,
} from "@/domain/inquiry";

const STORAGE_VERSION = 1;

interface StoredInquiryDraft {
  version: typeof STORAGE_VERSION;
  draft: InquiryDraft;
}

type StorageProvider = () => Storage | null | undefined;

export function createStorageInquiryRepository(
  storage: Storage | null | undefined,
): InquiryRepository {
  return createResilientInquiryRepository(() => storage);
}

export function createMemoryInquiryRepository(): InquiryRepository {
  return createResilientInquiryRepository(() => null, false);
}

export function createBrowserInquiryRepository(): InquiryRepository {
  return createResilientInquiryRepository(() => {
    if (typeof window === "undefined") {
      return null;
    }

    return window.localStorage;
  });
}

function createResilientInquiryRepository(
  getStorage: StorageProvider,
  reportUnavailable = true,
): InquiryRepository {
  let memoryDraft: InquiryDraft | null = null;
  let storageUnavailable = false;

  const unavailableResult = <T>(value: T): InquiryRepositoryResult<T> => ({
    value,
    persistence: "memory",
    ...(reportUnavailable
      ? ({ issue: "storage-unavailable" } satisfies {
          issue: InquiryRepositoryIssue;
        })
      : {}),
  });

  const resolveStorage = (): Storage | null => {
    if (storageUnavailable) {
      return null;
    }

    try {
      return getStorage() ?? null;
    } catch {
      storageUnavailable = true;
      return null;
    }
  };

  return {
    load() {
      const storage = resolveStorage();
      if (!storage) {
        return unavailableResult(memoryDraft);
      }

      let serialized: string | null;
      try {
        serialized = storage.getItem(INQUIRY_STORAGE_KEY);
      } catch {
        storageUnavailable = true;
        return unavailableResult(memoryDraft);
      }

      if (serialized === null) {
        return { value: memoryDraft, persistence: "persistent" };
      }

      try {
        const stored: unknown = JSON.parse(serialized);
        if (!isStoredInquiryDraft(stored)) {
          throw new Error("Invalid inquiry draft payload");
        }

        memoryDraft = stored.draft;
        return { value: memoryDraft, persistence: "persistent" };
      } catch {
        try {
          storage.removeItem(INQUIRY_STORAGE_KEY);
        } catch {
          storageUnavailable = true;
        }

        return {
          value: memoryDraft,
          persistence: storageUnavailable ? "memory" : "persistent",
          issue: "corrupt-storage",
        };
      }
    },

    save(draft) {
      memoryDraft = draft;
      const storage = resolveStorage();
      if (!storage) {
        return unavailableResult(draft);
      }

      const payload: StoredInquiryDraft = {
        version: STORAGE_VERSION,
        draft,
      };

      try {
        storage.setItem(INQUIRY_STORAGE_KEY, JSON.stringify(payload));
        return { value: draft, persistence: "persistent" };
      } catch {
        storageUnavailable = true;
        return unavailableResult(draft);
      }
    },

    clear() {
      memoryDraft = null;
      const storage = resolveStorage();
      if (!storage) {
        return unavailableResult(null);
      }

      try {
        storage.removeItem(INQUIRY_STORAGE_KEY);
        return { value: null, persistence: "persistent" };
      } catch {
        storageUnavailable = true;
        return unavailableResult(null);
      }
    },
  };
}

function isStoredInquiryDraft(value: unknown): value is StoredInquiryDraft {
  return (
    typeof value === "object" &&
    value !== null &&
    "version" in value &&
    value.version === STORAGE_VERSION &&
    "draft" in value &&
    isInquiryDraft(value.draft)
  );
}
