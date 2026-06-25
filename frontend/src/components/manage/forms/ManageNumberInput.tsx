import { ManageFormField } from "./ManageFormField";
import { manageInputClass } from "./formStyles";

type Props = {
  id: string;
  label: string;
  value: number | "";
  onChange: (value: number | "") => void;
  required?: boolean;
  hint?: string;
  error?: string;
  disabled?: boolean;
  min?: number;
  max?: number;
  step?: number;
};

export function ManageNumberInput({
  id,
  label,
  value,
  onChange,
  required,
  hint,
  error,
  disabled,
  min,
  max,
  step = 1,
}: Props) {
  return (
    <ManageFormField label={label} htmlFor={id} required={required} hint={hint} error={error}>
      <input
        id={id}
        type="number"
        value={value}
        onChange={(event) => {
          const next = event.target.value;
          onChange(next === "" ? "" : Number(next));
        }}
        disabled={disabled}
        required={required}
        min={min}
        max={max}
        step={step}
        dir="ltr"
        className={manageInputClass}
      />
    </ManageFormField>
  );
}
