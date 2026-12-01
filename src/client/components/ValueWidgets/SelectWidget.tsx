import { Select } from "@/ui/Select/Select";
import type { WidgetProps } from "./ValueWidget";

export function SelectWidget({ value, onChange, field }: WidgetProps<string>) {
  return (
    <Select value={value} onChange={(event) => onChange(event.target.value)}>
      {field.options?.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </Select>
  );
}

