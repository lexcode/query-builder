import { createContext, useContext } from "react";

export interface FieldContextValue {
  id: string;
  errorId: string;
  error: string | undefined;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

export function useField(): FieldContextValue | null {
  return useContext(FieldContext);
}

export function useFieldControlProps() {
  const field = useField();
  if (!field) return {};

  return {
    id: field.id,
    "aria-invalid": field.error ? true : undefined,
    "aria-describedby": field.error ? field.errorId : undefined,
  };
}

