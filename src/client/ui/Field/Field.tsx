import { useMemo, type ReactNode } from "react";
import { FieldContext, useField } from "./fieldContext";
import "./Field.css";

interface FieldProps {
  id: string;
  error?: string;
  className?: string;
  children: ReactNode;
}

export function Field({ id, error, className, children }: FieldProps) {
  const value = useMemo(() => ({ id, errorId: `${id}-error`, error }), [id, error]);

  return (
    <FieldContext.Provider value={value}>
      <div className={className}>{children}</div>
    </FieldContext.Provider>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  const field = useField();
  return (
    <label className="qb-label" htmlFor={field?.id}>
      {children}
    </label>
  );
}

export function FieldError({ className }: { className?: string }) {
  const field = useField();
  if (!field?.error) return null;

  return (
    <p
      className={["qb-error", className].filter(Boolean).join(" ")}
      id={field.errorId}
    >
      {field.error}
    </p>
  );
}

