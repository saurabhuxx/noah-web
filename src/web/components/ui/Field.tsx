import React, { useId } from "react";
import { AlertCircle, X } from "lucide-react";

import { cx } from "./cx";

interface FieldShellProps {
  label: string;
  /** Rendered under the control when there is no error. */
  hint?: React.ReactNode;
  error?: string;
  /** Marks the field required both visually and for assistive tech. */
  required?: boolean;
  optionalNote?: boolean;
  /** Right-aligned counter or helper next to the label. */
  adornment?: React.ReactNode;
  children: (ids: { id: string; describedBy: string | undefined; invalid: boolean }) => React.ReactNode;
}

/**
 * Every form control goes through this shell so labels are always real
 * <label for>, errors are wired via aria-describedby, and invalid state is
 * announced rather than being colour-only. Placeholders are never the label.
 */
export function Field({
  label,
  hint,
  error,
  required,
  optionalNote,
  adornment,
  children,
}: FieldShellProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const invalid = Boolean(error);
  const describedBy = invalid ? errorId : hint ? hintId : undefined;

  return (
    <div className="field">
      <div className="field__row">
        <label className="field__label" htmlFor={id}>
          {label}
          {optionalNote && <span className="field__optional"> (optional)</span>}
          {required && (
            <>
              <span aria-hidden="true" style={{ color: "var(--danger-text)" }}>
                {" *"}
              </span>
              <span className="sr-only"> (required)</span>
            </>
          )}
        </label>
        {adornment}
      </div>

      {children({ id, describedBy, invalid })}

      {invalid ? (
        <p className="field__error" id={errorId} role="alert">
          <AlertCircle size={13} aria-hidden="true" />
          {error}
        </p>
      ) : hint ? (
        <p className="field__hint" id={hintId}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "id"> & {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  optionalNote?: boolean;
  adornment?: React.ReactNode;
  icon?: React.ReactNode;
};

export function TextField({
  label,
  hint,
  error,
  optionalNote,
  adornment,
  icon,
  className,
  required,
  ...rest
}: InputProps) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      optionalNote={optionalNote}
      adornment={adornment}
    >
      {({ id, describedBy, invalid }) =>
        icon ? (
          <div className="input-group">
            <span className="input-group__icon" aria-hidden="true">
              {icon}
            </span>
            <input
              id={id}
              className={cx("input", className)}
              aria-describedby={describedBy}
              aria-invalid={invalid || undefined}
              required={required}
              {...rest}
            />
          </div>
        ) : (
          <input
            id={id}
            className={cx("input", className)}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            required={required}
            {...rest}
          />
        )
      }
    </Field>
  );
}

type TextAreaProps = Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "id"> & {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  optionalNote?: boolean;
  adornment?: React.ReactNode;
  valid?: boolean;
};

export function TextAreaField({
  label,
  hint,
  error,
  optionalNote,
  adornment,
  valid,
  className,
  required,
  ...rest
}: TextAreaProps) {
  return (
    <Field
      label={label}
      hint={hint}
      error={error}
      required={required}
      optionalNote={optionalNote}
      adornment={adornment}
    >
      {({ id, describedBy, invalid }) => (
        <textarea
          id={id}
          className={cx("textarea", valid && !invalid && "input--valid", className)}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          required={required}
          {...rest}
        />
      )}
    </Field>
  );
}

type SelectProps = Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "id"> & {
  label: string;
  hint?: React.ReactNode;
  error?: string;
  optionalNote?: boolean;
  children: React.ReactNode;
};

/** Native <select> — the accessible, keyboard-complete web equivalent of the
 *  mobile app's native picker wheels. */
export function SelectField({
  label,
  hint,
  error,
  optionalNote,
  className,
  required,
  children,
  ...rest
}: SelectProps) {
  return (
    <Field label={label} hint={hint} error={error} required={required} optionalNote={optionalNote}>
      {({ id, describedBy, invalid }) => (
        <select
          id={id}
          className={cx("select", className)}
          aria-describedby={describedBy}
          aria-invalid={invalid || undefined}
          required={required}
          {...rest}
        >
          {children}
        </select>
      )}
    </Field>
  );
}

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder?: string;
  icon?: React.ReactNode;
  className?: string;
  /** Optional id for the list this search controls (aria-controls). */
  controls?: string;
}

/** Search box with a visible label option, a clear button, and type="search"
 *  so browsers offer their own clear affordance and history. */
export function SearchInput({
  value,
  onChange,
  label,
  placeholder,
  icon,
  className,
  controls,
}: SearchInputProps) {
  const id = useId();
  return (
    <div className={cx("searchbox", className)}>
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <div className="input-group">
        {icon && (
          <span className="input-group__icon" aria-hidden="true">
            {icon}
          </span>
        )}
        <input
          id={id}
          type="search"
          className="input"
          value={value}
          placeholder={placeholder}
          autoComplete="off"
          aria-controls={controls}
          onChange={(e) => onChange(e.target.value)}
          style={value ? { paddingRight: "44px" } : undefined}
        />
        {value && (
          <button
            type="button"
            className="input-group__clear"
            aria-label="Clear search"
            onClick={() => onChange("")}
          >
            <X size={16} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

interface SwitchProps {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  disabled?: boolean;
}

/** role="switch" button — reachable by Tab, toggled by Enter/Space natively. */
export function SwitchRow({ label, description, checked, onChange, disabled }: SwitchProps) {
  const id = useId();
  return (
    <div className="switch-row">
      <span className="switch-row__text">
        <span className="switch-row__label" id={id}>
          {label}
        </span>
        {description && <span className="switch-row__desc">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        className="switch"
        disabled={disabled}
        onClick={() => onChange(!checked)}
      />
    </div>
  );
}

interface ChipGroupProps<T extends string> {
  label: string;
  options: readonly { value: T; label: string; count?: number }[];
  value: T | T[];
  onChange: (value: T) => void;
  /** multiple → checkbox semantics; single → radio semantics. */
  multiple?: boolean;
  tone?: "ink" | "accent" | "trust";
  error?: string;
  hint?: string;
  /** Hide the group label visually (when a heading already names it). */
  hideLabel?: boolean;
}

/**
 * Chip pickers replace the mobile app's tap-chip rows. They are rendered as a
 * labelled group of toggle buttons so screen readers announce both the group
 * name and each chip's pressed state.
 */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  multiple,
  tone = "ink",
  error,
  hint,
  hideLabel,
}: ChipGroupProps<T>) {
  const id = useId();
  const selected = Array.isArray(value) ? value : [value];
  const errorId = `${id}-error`;

  return (
    <div className="field">
      <div className="field__row">
        <span className={cx("field__label", hideLabel && "sr-only")} id={id}>
          {label}
        </span>
        {error && (
          <span className="field__error" id={errorId} role="alert">
            {error}
          </span>
        )}
      </div>
      <div
        className="chip-set"
        role="group"
        aria-labelledby={id}
        aria-describedby={error ? errorId : undefined}
      >
        {options.map((opt) => {
          const active = selected.includes(opt.value);
          return (
            <button
              key={opt.value}
              type="button"
              className={cx("chip", tone !== "ink" && `chip--${tone}`)}
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
            >
              {opt.label}
              {opt.count !== undefined && <span className="chip__count">{opt.count}</span>}
            </button>
          );
        })}
      </div>
      {hint && !error && <p className="field__hint">{hint}</p>}
      {multiple && <span className="sr-only">Select one or more options.</span>}
    </div>
  );
}
