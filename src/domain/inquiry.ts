import type { Locale } from "./content";

export const INQUIRY_STORAGE_KEY = "pesh:v1:inquiry-drafts";

export type InquiryLocale = Locale;
export type InquiryKind = "commission" | "product";

export interface InquiryContact {
  name: string;
  email: string;
  phone: string;
}

export interface InquiryDraft {
  kind: InquiryKind;
  contact: InquiryContact;
  selectedProductId: string | null;
  selectedWorkSlug: string | null;
  projectType: string;
  location: string;
  dimensions: string;
  budget: string;
  timeline: string;
  message: string;
  createdAt: string;
  updatedAt: string;
}

export type InquiryField =
  | "contactName"
  | "email"
  | "selectedProductId"
  | "projectType"
  | "location"
  | "message";

export type InquiryValidationError = "required" | "invalid-email";
export type InquiryValidationErrors = Partial<
  Record<InquiryField, InquiryValidationError>
>;

export type InquiryPersistence = "persistent" | "memory";
export type InquiryRepositoryIssue =
  | "storage-unavailable"
  | "corrupt-storage";

export interface InquiryRepositoryResult<T> {
  value: T;
  persistence: InquiryPersistence;
  issue?: InquiryRepositoryIssue;
}

export interface InquiryRepository {
  load(): InquiryRepositoryResult<InquiryDraft | null>;
  save(draft: InquiryDraft): InquiryRepositoryResult<InquiryDraft>;
  clear(): InquiryRepositoryResult<null>;
}

interface CreateInquiryDraftOptions {
  kind?: InquiryKind;
  productId?: string | null;
  workSlug?: string | null;
  now?: string;
}

export function createEmptyInquiryDraft(
  options: CreateInquiryDraftOptions = {},
): InquiryDraft {
  const timestamp = options.now ?? new Date().toISOString();

  return {
    kind: options.kind ?? (options.productId ? "product" : "commission"),
    contact: {
      name: "",
      email: "",
      phone: "",
    },
    selectedProductId: options.productId ?? null,
    selectedWorkSlug: options.workSlug ?? null,
    projectType: "",
    location: "",
    dimensions: "",
    budget: "",
    timeline: "",
    message: "",
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}

export function validateInquiryDraft(
  draft: InquiryDraft,
): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};

  if (!draft.contact.name.trim()) {
    errors.contactName = "required";
  }

  const email = draft.contact.email.trim();
  if (!email) {
    errors.email = "required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "invalid-email";
  }

  if (draft.kind === "product" && !draft.selectedProductId?.trim()) {
    errors.selectedProductId = "required";
  }

  if (draft.kind === "commission") {
    if (!draft.projectType.trim()) {
      errors.projectType = "required";
    }
    if (!draft.location.trim()) {
      errors.location = "required";
    }
  }

  if (!draft.message.trim()) {
    errors.message = "required";
  }

  return errors;
}

export function isInquiryDraft(value: unknown): value is InquiryDraft {
  if (!isRecord(value) || !isRecord(value.contact)) {
    return false;
  }

  return (
    (value.kind === "commission" || value.kind === "product") &&
    isString(value.contact.name) &&
    isString(value.contact.email) &&
    isString(value.contact.phone) &&
    isNullableString(value.selectedProductId) &&
    isNullableString(value.selectedWorkSlug) &&
    isString(value.projectType) &&
    isString(value.location) &&
    isString(value.dimensions) &&
    isString(value.budget) &&
    isString(value.timeline) &&
    isString(value.message) &&
    isIsoDate(value.createdAt) &&
    isIsoDate(value.updatedAt)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isNullableString(value: unknown): value is string | null {
  return value === null || isString(value);
}

function isIsoDate(value: unknown): value is string {
  return isString(value) && !Number.isNaN(Date.parse(value));
}
