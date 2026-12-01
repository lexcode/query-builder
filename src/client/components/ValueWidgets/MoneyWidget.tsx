import { CURRENCIES } from "@/config/fields";
import type { MoneyDraft } from "@/types/query";
import { useField } from "@/ui/Field/fieldContext";
import { Input } from "@/ui/Input/Input";
import { Select } from "@/ui/Select/Select";
import type { WidgetProps } from "./ValueWidget";
import "./ValueWidget.css";

export function MoneyWidget({ value, onChange, field }: WidgetProps<MoneyDraft>) {
  const control = useField();

  return (
    <span className="money-widget">
      <Input
        type="number"
        inputMode="decimal"
        step="0.01"
        placeholder={field.placeholder}
        value={value.amount}
        onChange={(event) => onChange({ ...value, amount: event.target.value })}
      />
      {/* the Field's id and error belong to the amount; the currency gets its own */}
      <Select
        standalone
        id={control ? `${control.id}-currency` : undefined}
        aria-label="Currency"
        value={value.currency}
        onChange={(event) => onChange({ ...value, currency: event.target.value })}
      >
        {CURRENCIES.map((currency) => (
          <option key={currency} value={currency}>
            {currency}
          </option>
        ))}
      </Select>
    </span>
  );
}

