import type { InputHTMLAttributes } from "react";
import { useFieldControlProps } from "../Field/fieldContext";
import "../Field/Field.css";

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  const fieldProps = useFieldControlProps();

  return (
    <input
      {...fieldProps}
      className={["qb-input", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}

