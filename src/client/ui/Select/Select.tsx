import type { SelectHTMLAttributes } from "react";
import { useFieldControlProps } from "@/ui/Field/fieldContext";
import "@/ui/Field/Field.css";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  standalone?: boolean;
}

export function Select({ className, standalone = false, ...props }: SelectProps) {
  const fieldProps = useFieldControlProps();

  return (
    <select
      {...(standalone ? {} : fieldProps)}
      className={["qb-select", className].filter(Boolean).join(" ")}
      {...props}
    />
  );
}

