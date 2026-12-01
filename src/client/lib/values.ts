import { CURRENCIES, type FieldDefinition, type WidgetName } from "@/config/fields";
import type { DraftValue, MoneyDraft, PayloadValue } from "@/types/query";


export type ParseResult = { ok: true; value: PayloadValue } | { ok: false; error: string };

const IPV4 = /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;

export type TypedDraft =
  | { widget: "money"; value: MoneyDraft }
  | { widget: Exclude<WidgetName, "money">; value: string };

export function typedDraft(field: FieldDefinition, value: DraftValue): TypedDraft {
  if (field.widget === "money") {
    if (typeof value !== "string") return { widget: "money", value };
  } else if (typeof value === "string") {
    return { widget: field.widget, value };
  }

  throw new Error(`Draft for the "${field.widget}" widget has the wrong shape`);
}

export function initialValue(field: FieldDefinition): DraftValue {
  switch (field.widget) {
    case "money":
      return { amount: "", currency: CURRENCIES[0] };
    case "select":
      return field.options?.[0] ?? "";
    case "text":
    case "ip":
    case "integer":
      return "";
  }
}

/** Validates a draft and converts it to the value the backend expects. */
export function parseValue(field: FieldDefinition, draft: DraftValue): ParseResult {
  const { widget, value } = typedDraft(field, draft);

  switch (widget) {
    case "text":
      return parseText(value);
    case "ip":
      return parseIp(value);
    case "integer":
      return parseInteger(value);
    case "money":
      return parseMoney(value);
    case "select":
      return parseSelect(value, field);
  }
}

function parseText(draft: string): ParseResult {
  const value = draft.trim();

  return value ? { ok: true, value } : { ok: false, error: "Value is required" };
}

// IPv4
function parseIp(draft: string): ParseResult {
  const result = parseText(draft);

  if (result.ok && !IPV4.test(draft.trim())) {
    return { ok: false, error: "Enter a valid IPv4 address, e.g. 192.168.1.1" };
  }

  return result;
}

function parseInteger(draft: string): ParseResult {
  if (!draft.trim()) return { ok: false, error: "Value is required" };

  const value = Number(draft);

  return Number.isInteger(value) && value >= 0 ? { ok: true, value } : { ok: false, error: "Enter a whole number" };
}

function parseMoney({ amount, currency }: MoneyDraft): ParseResult {
  if (!amount.trim()) return { ok: false, error: "Amount is required" };

  const value = Number(amount);

  if (!Number.isFinite(value)) return { ok: false, error: "Enter a valid amount" };

  if (!currency) return { ok: false, error: "Currency is required" };

  return { ok: true, value: { amount: value, currency } };
}

function parseSelect(draft: string, field: FieldDefinition): ParseResult {
  return field.options?.includes(draft) ? { ok: true, value: draft } : { ok: false, error: "Select a value" };
}

