import { manageErrorClass, manageHintClass } from "./formStyles";

type Props = {
  id: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
  error?: string;
  disabled?: boolean;
};

export function ManageCheckbox({ id, label, checked, onChange, hint, error, disabled }: Props) {
  return (
    <div>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-sm">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          disabled={disabled}
          className="mt-0.5 h-4 w-4 rounded border-border text-primary focus:ring-primary/30"
        />
        <span>{label}</span>
      </label>
      {hint ? <p className={`${manageHintClass} ms-7`}>{hint}</p> : null}
      {error ? <p className={`${manageErrorClass} ms-7`}>{error}</p> : null}
    </div>
  );
}
