import { ManageFormField } from "./ManageFormField";
import { manageInputClass } from "./formStyles";

type Props = {
  id: string;
  label: string;
  onChange: (file: File | null) => void;
  accept?: string;
  required?: boolean;
  hint?: string;
  error?: string;
  disabled?: boolean;
};

export function ManageFileInput({
  id,
  label,
  onChange,
  accept,
  required,
  hint,
  error,
  disabled,
}: Props) {
  return (
    <ManageFormField label={label} htmlFor={id} required={required} hint={hint} error={error}>
      <input
        id={id}
        type="file"
        accept={accept}
        disabled={disabled}
        required={required}
        onChange={(event) => onChange(event.target.files?.[0] ?? null)}
        className={`${manageInputClass} file:me-3 file:rounded-md file:border-0 file:bg-primary/10 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-primary`}
      />
    </ManageFormField>
  );
}
