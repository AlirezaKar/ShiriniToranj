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
  dir?: "rtl" | "ltr" | "auto";
  type?: "text" | "url" | "email";
};

export function ManageTextInput({
  id,
  label,
  value,
  onChange,
  required,
  hint,
  error,
  disabled,
  placeholder,
  dir = "auto",
  type = "text",
}: Props) {
  return (
    <ManageFormField label={label} htmlFor={id} required={required} hint={hint} error={error}>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        placeholder={placeholder}
        dir={dir}
        required={required}
        className={manageInputClass}
      />
    </ManageFormField>
  );
}
