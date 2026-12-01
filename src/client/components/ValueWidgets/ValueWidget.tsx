import type { ReactElement } from "react";
import type { FieldDefinition } from "@/config/fields";
import { typedDraft } from "@/lib/values";
import type { DraftValue } from "@/types/query";
import { MoneyWidget } from "./MoneyWidget";
import { NumberWidget } from "./NumberWidget";
import { SelectWidget } from "./SelectWidget";
import { TextWidget } from "./TextWidget";

/** Widgets render inside a `<Field>`, which supplies their id, label and error wiring. */
export type WidgetProps<D> = {
  value: D;
  onChange: (value: D) => void;
  field: FieldDefinition;
};

/** Picks the value input for a field. */
export function ValueWidget({ field, value: draft, onChange }: WidgetProps<DraftValue>): ReactElement {
  const { widget, value } = typedDraft(field, draft);
  switch (widget) {
    case "text":
    case "ip":
      return <TextWidget field={field} value={value} onChange={onChange} />;
    case "integer":
      return <NumberWidget field={field} value={value} onChange={onChange} />;
    case "money":
      return <MoneyWidget field={field} value={value} onChange={onChange} />;
    case "select":
      return <SelectWidget field={field} value={value} onChange={onChange} />;
  }
}

