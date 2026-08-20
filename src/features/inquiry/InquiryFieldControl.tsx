import type { ReactNode } from "react";

import styles from "./InquiryForm.module.scss";

interface InquiryFieldControlProps {
  children: ReactNode;
  error?: string;
  id: string;
  label: string;
  wide?: boolean;
}

export function InquiryFieldControl({
  children,
  error,
  id,
  label,
  wide = false,
}: InquiryFieldControlProps) {
  return (
    <div className={`${styles.field} ${wide ? styles.wide : ""}`}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? (
        <p className={styles.error} id={`${id}-error`}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
