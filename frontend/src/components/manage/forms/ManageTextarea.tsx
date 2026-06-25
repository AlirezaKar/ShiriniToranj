import { ManageFormField } from "./ManageFormField";
import { manageInputClass } from "./formStyles";

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  hint?: string;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
  rows?: number;
};

export function ManageTextarea({
  id,
  label,
  value,
  onChange,
  required,
  hint,
  error,
  disabled,
  placeholder,
  rows = 4,
}: Props) {
  return (
    <ManageFormField label={label} htmlFor={id} required={required} hint={hint} error={error}>
      <textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        required={required}
        rows={rows}
        className={`${manageInputClass} resize-y leading-7`}
      />
    </ManageFormField>
  );
}
