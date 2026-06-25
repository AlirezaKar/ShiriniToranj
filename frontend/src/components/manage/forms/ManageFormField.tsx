import type { ReactNode } from "react";
import { fa } from "@/lib/i18n/fa";
import { manageErrorClass, manageHintClass, manageLabelClass } from "./formStyles";

type Props = {
  label: string;
  htmlFor?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: ReactNode;
};

export function ManageFormField({ label, htmlFor, required, hint, error, children }: Props) {
  return (
    <div>
      <label htmlFor={htmlFor} className={manageLabelClass}>
        {label}
        {required ? (
          <span className="ms-1 text-sale" aria-hidden>
            {fa.manage.forms.requiredMark}
          </span>
        ) : null}
      </label>
      {children}
      {hint ? <p className={manageHintClass}>{hint}</p> : null}
      {error ? <p className={manageErrorClass}>{error}</p> : null}
    </div>
  );
}
