"use client";

import { animated, useSpring } from "@react-spring/web";
import { useEffect, useMemo, useState, type FormEvent } from "react";

import {
  createEmptyInquiryDraft,
  validateInquiryDraft,
  type InquiryField,
  type InquiryKind,
  type InquiryLocale,
  type InquiryRepositoryIssue,
  type InquiryValidationErrors,
} from "@/domain/inquiry";

import { INQUIRY_COPY } from "./copy";
import { InquiryFieldControl } from "./InquiryFieldControl";
import { createBrowserInquiryRepository } from "./repository";
import styles from "./InquiryForm.module.scss";

interface InquiryFormProps {
  locale: InquiryLocale;
  initialProductId?: string;
  initialWorkSlug?: string;
  className?: string;
}

export function InquiryForm({
  locale,
  initialProductId,
  initialWorkSlug,
  className,
}: InquiryFormProps) {
  const copy = INQUIRY_COPY[locale];
  const repository = useMemo(() => createBrowserInquiryRepository(), []);
  const normalizedInitialProductId = normalizeSelection(initialProductId);
  const normalizedInitialWorkSlug = normalizeSelection(initialWorkSlug);
  const [draft, setDraft] = useState(() =>
    createEmptyInquiryDraft({
      productId: normalizedInitialProductId,
      workSlug: normalizedInitialWorkSlug,
    }),
  );
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [announcement, setAnnouncement] = useState("");
  const [storageIssue, setStorageIssue] =
    useState<InquiryRepositoryIssue | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setReduceMotion(mediaQuery.matches);
    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);
    return () => mediaQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const queryProduct = normalizeSelection(
        new URLSearchParams(window.location.search).get("product"),
      );
      const requestedProduct = normalizedInitialProductId ?? queryProduct;

      const result = repository.load();
      const restored = result.value;
      const nextDraft = restored ??
        createEmptyInquiryDraft({
          productId: requestedProduct,
          workSlug: normalizedInitialWorkSlug,
        });

      setDraft({
        ...nextDraft,
        ...(requestedProduct
          ? { kind: "product" as const, selectedProductId: requestedProduct }
          : {}),
        ...(normalizedInitialWorkSlug
          ? { selectedWorkSlug: normalizedInitialWorkSlug }
          : {}),
      });

      if (result.issue) {
        setStorageIssue(result.issue);
      } else if (restored) {
        setAnnouncement(copy.restored);
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [copy.restored, normalizedInitialProductId, normalizedInitialWorkSlug, repository]);

  const statusSpring = useSpring({
    opacity: announcement ? 1 : 0,
    transform: announcement ? "translateY(0px)" : "translateY(6px)",
    immediate: reduceMotion,
    config: { tension: 260, friction: 24 },
  });

  const setKind = (kind: InquiryKind) => {
    setDraft((current) => ({ ...current, kind }));
    setErrors((current) => ({
      ...current,
      selectedProductId: undefined,
      projectType: undefined,
      location: undefined,
    }));
    setAnnouncement("");
  };

  const setValue = (
    field:
      | "selectedProductId"
      | "selectedWorkSlug"
      | "projectType"
      | "location"
      | "dimensions"
      | "budget"
      | "timeline"
      | "message",
    value: string,
  ) => {
    setDraft((current) => ({
      ...current,
      [field]:
        field === "selectedProductId" || field === "selectedWorkSlug"
          ? normalizeSelection(value)
          : value,
    }));
    const validationField: InquiryField | undefined =
      field === "selectedProductId" ||
      field === "projectType" ||
      field === "location" ||
      field === "message"
        ? field
        : undefined;
    clearFieldError(validationField);
    setAnnouncement("");
  };

  const setContactValue = (
    field: "name" | "email" | "phone",
    value: string,
  ) => {
    setDraft((current) => ({
      ...current,
      contact: { ...current.contact, [field]: value },
    }));
    clearFieldError(
      field === "name" ? "contactName" : field === "email" ? "email" : undefined,
    );
    setAnnouncement("");
  };

  const clearFieldError = (field: InquiryField | undefined) => {
    if (!field) {
      return;
    }
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateInquiryDraft(draft);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      setAnnouncement(copy.invalidSummary);
      const firstInvalidField = Object.keys(validationErrors)[0] as
        | InquiryField
        | undefined;
      window.requestAnimationFrame(() => {
        if (firstInvalidField) {
          document.getElementById(firstInvalidField)?.focus();
        }
      });
      return;
    }

    const savedDraft = {
      ...draft,
      updatedAt: new Date().toISOString(),
    };
    const result = repository.save(savedDraft);
    setDraft(savedDraft);
    setStorageIssue(result.issue ?? null);
    setAnnouncement(
      result.persistence === "persistent" ? copy.saved : copy.savedInMemory,
    );
  };

  const handleClear = () => {
    const result = repository.clear();
    const queryProduct = normalizeSelection(
      new URLSearchParams(window.location.search).get("product"),
    );
    setDraft(
      createEmptyInquiryDraft({
        productId: normalizedInitialProductId ?? queryProduct,
        workSlug: normalizedInitialWorkSlug,
      }),
    );
    setErrors({});
    setStorageIssue(result.issue ?? null);
    setAnnouncement(copy.cleared);
  };

  const errorText = (field: InquiryField) => {
    const error = errors[field];
    if (!error) {
      return undefined;
    }
    return error === "invalid-email" ? copy.invalidEmail : copy.required;
  };

  const fieldErrorProps = (field: InquiryField) => {
    const message = errorText(field);
    return {
      "aria-invalid": message ? (true as const) : undefined,
      "aria-describedby": message ? `${field}-error` : undefined,
    };
  };

  const rootClassName = [styles.form, className].filter(Boolean).join(" ");
  const storageNotice = storageIssue
    ? storageIssue === "corrupt-storage"
      ? copy.corruptStorage
      : copy.storageUnavailable
    : null;

  return (
    <form
      className={rootClassName}
      dir={locale === "he" ? "rtl" : "ltr"}
      noValidate
      onSubmit={handleSubmit}
    >
      <header className={styles.intro}>
        <p className={styles.eyebrow}>{copy.eyebrow}</p>
        <h2 className={styles.title}>{copy.title}</h2>
        <p className={styles.lede}>{copy.lede}</p>
        <p className={styles.privacy} id="inquiry-privacy-note">
          {copy.privacy}
        </p>
        {storageNotice ? (
          <p className={styles.storageNotice} role="status">
            {storageNotice}
          </p>
        ) : null}
      </header>

      <fieldset className={styles.fieldset}>
        <legend className={styles.legend}>{copy.kindLegend}</legend>
        <div className={styles.kindOptions}>
          {(["commission", "product"] as const).map((kind) => (
            <div className={styles.kindOption} key={kind}>
              <input
                checked={draft.kind === kind}
                className={styles.kindInput}
                id={`inquiry-kind-${kind}`}
                name="kind"
                onChange={() => setKind(kind)}
                type="radio"
                value={kind}
              />
              <label
                className={styles.kindLabel}
                htmlFor={`inquiry-kind-${kind}`}
              >
                {kind === "commission" ? copy.commission : copy.product}
              </label>
            </div>
          ))}
        </div>
      </fieldset>

      <div className={styles.grid}>
        <InquiryFieldControl
          error={errorText("contactName")}
          id="contactName"
          label={copy.contactName}
        >
          <input
            {...fieldErrorProps("contactName")}
            autoComplete="name"
            className={styles.input}
            dir="auto"
            id="contactName"
            name="contactName"
            onChange={(event) => setContactValue("name", event.target.value)}
            required
            type="text"
            value={draft.contact.name}
          />
        </InquiryFieldControl>

        <InquiryFieldControl error={errorText("email")} id="email" label={copy.email}>
          <input
            {...fieldErrorProps("email")}
            autoComplete="email"
            className={styles.input}
            dir="ltr"
            id="email"
            inputMode="email"
            name="email"
            onChange={(event) => setContactValue("email", event.target.value)}
            required
            type="email"
            value={draft.contact.email}
          />
        </InquiryFieldControl>

        <InquiryFieldControl id="phone" label={copy.phone}>
          <input
            autoComplete="tel"
            className={styles.input}
            dir="ltr"
            id="phone"
            name="phone"
            onChange={(event) => setContactValue("phone", event.target.value)}
            type="tel"
            value={draft.contact.phone}
          />
        </InquiryFieldControl>

        {draft.kind === "product" ? (
          <InquiryFieldControl
            error={errorText("selectedProductId")}
            id="selectedProductId"
            label={copy.selectedProduct}
          >
            <input
              {...fieldErrorProps("selectedProductId")}
              className={styles.input}
              dir="ltr"
              id="selectedProductId"
              name="selectedProductId"
              onChange={(event) =>
                setValue("selectedProductId", event.target.value)
              }
              required
              type="text"
              value={draft.selectedProductId ?? ""}
            />
          </InquiryFieldControl>
        ) : (
          <>
            <InquiryFieldControl
              error={errorText("projectType")}
              id="projectType"
              label={copy.projectType}
            >
              <input
                {...fieldErrorProps("projectType")}
                className={styles.input}
                dir="auto"
                id="projectType"
                name="projectType"
                onChange={(event) => setValue("projectType", event.target.value)}
                required
                type="text"
                value={draft.projectType}
              />
            </InquiryFieldControl>

            <InquiryFieldControl
              error={errorText("location")}
              id="location"
              label={copy.location}
            >
              <input
                {...fieldErrorProps("location")}
                autoComplete="address-level2"
                className={styles.input}
                dir="auto"
                id="location"
                name="location"
                onChange={(event) => setValue("location", event.target.value)}
                required
                type="text"
                value={draft.location}
              />
            </InquiryFieldControl>
          </>
        )}

        <InquiryFieldControl id="selectedWorkSlug" label={copy.selectedWork}>
          <input
            className={styles.input}
            dir="ltr"
            id="selectedWorkSlug"
            name="selectedWorkSlug"
            onChange={(event) =>
              setValue("selectedWorkSlug", event.target.value)
            }
            type="text"
            value={draft.selectedWorkSlug ?? ""}
          />
        </InquiryFieldControl>

        <InquiryFieldControl id="dimensions" label={copy.dimensions}>
          <input
            className={styles.input}
            dir="auto"
            id="dimensions"
            name="dimensions"
            onChange={(event) => setValue("dimensions", event.target.value)}
            type="text"
            value={draft.dimensions}
          />
        </InquiryFieldControl>

        <InquiryFieldControl id="budget" label={copy.budget}>
          <input
            className={styles.input}
            dir="auto"
            id="budget"
            name="budget"
            onChange={(event) => setValue("budget", event.target.value)}
            type="text"
            value={draft.budget}
          />
        </InquiryFieldControl>

        <InquiryFieldControl id="timeline" label={copy.timeline}>
          <input
            className={styles.input}
            dir="auto"
            id="timeline"
            name="timeline"
            onChange={(event) => setValue("timeline", event.target.value)}
            type="text"
            value={draft.timeline}
          />
        </InquiryFieldControl>

        <InquiryFieldControl
          error={errorText("message")}
          id="message"
          label={copy.message}
          wide
        >
          <textarea
            {...fieldErrorProps("message")}
            className={styles.textarea}
            dir="auto"
            id="message"
            name="message"
            onChange={(event) => setValue("message", event.target.value)}
            required
            value={draft.message}
          />
        </InquiryFieldControl>
      </div>

      <div className={styles.actions}>
        <button
          aria-describedby="inquiry-privacy-note"
          className={styles.primary}
          type="submit"
        >
          {copy.save}
        </button>
        <button className={styles.secondary} onClick={handleClear} type="button">
          {copy.clear}
        </button>
      </div>

      <animated.p
        aria-live="polite"
        className={styles.status}
        role="status"
        style={statusSpring}
      >
        {announcement}
      </animated.p>
    </form>
  );
}

function normalizeSelection(value: string | null | undefined): string | null {
  const normalized = value?.trim();
  return normalized ? normalized : null;
}

export default InquiryForm;
