import { ManageFormField } from "./ManageFormField";
import { manageInputClass } from "./formStyles";

export type ManageSelectOption = {
  value: string;
  label: string;
};

type Props = {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: ManageSelectOption[];
  required?: boolean;
  hint?: string;
  error?: string;
  disabled?: boolean;
  placeholder?: string;
};

export function ManageSelect({
  id,
  label,
  value,
  onChange,
  options,
  required,
  hint,
  error,
  disabled,
  placeholder,
}: Props) {
  return (
    <ManageFormField label={label} htmlFor={id} required={required} hint={hint} error={error}>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
        required={required}
        className={manageInputClass}
      >
        {placeholder ? (
          <option value="" disabled>
            {placeholder}
          </option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </ManageFormField>
  );
}
