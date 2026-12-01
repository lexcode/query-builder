import type { ReactNode } from "react";
import { Button, type ButtonProps } from "../Button/Button";
import "./IconButton.css";

interface IconButtonProps
  extends Omit<ButtonProps, "children" | "aria-label" | "title"> {
  label: string;
  icon: ReactNode;
}

export function IconButton({ label, icon, className, ...props }: IconButtonProps) {
  return (
    <Button
      aria-label={label}
      title={label}
      className={["qb-icon-button", className].filter(Boolean).join(" ")}
      {...props}
    >
      <span aria-hidden="true">{icon}</span>
    </Button>
  );
}

