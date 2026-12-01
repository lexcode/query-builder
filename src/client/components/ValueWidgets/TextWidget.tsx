import { Input } from "@/ui/Input/Input";
import type { WidgetProps } from "./ValueWidget";

export function TextWidget({ value, onChange, field }: WidgetProps<string>) {
  return (
    <Input
      type="text"
      autoComplete="off"
      placeholder={field.placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

