import { Input } from "@/ui/Input/Input";
import type { WidgetProps } from "./ValueWidget";

export function NumberWidget({ value, onChange, field }: WidgetProps<string>) {
  return (
    <Input
      type="number"
      inputMode="numeric"
      min={0}
      step={1}
      placeholder={field.placeholder}
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

