export const FIELD_NAMES = [
  "amount",
  "name",
  "id",
  "transaction_state",
  "device_ip",
  "installments",
] as const;

export type FieldName = (typeof FIELD_NAMES)[number];

export type WidgetName = "text" | "ip" | "integer" | "money" | "select";

export type FieldType = "text" | "number" | "enum";

export type FieldDefinition = {
  label: string;
  type: FieldType;
  widget: WidgetName;
  options?: readonly string[];
  placeholder?: string;
};

export const COMBINATORS = ["AND", "OR"] as const;

export type Combinator = (typeof COMBINATORS)[number];

export const OPERATIONS = ["EQUAL", "NOT_EQUAL", "LESS_THAN", "GREATER_THAN"] as const;

export type Operation = (typeof OPERATIONS)[number];

export const OPERATIONS_BY_TYPE: Record<FieldType, readonly Operation[]> = {
  text: ["EQUAL", "NOT_EQUAL"],
  number: ["EQUAL", "NOT_EQUAL", "LESS_THAN", "GREATER_THAN"],
  enum: ["EQUAL", "NOT_EQUAL"],
};

export const CURRENCIES = ["USD", "EUR", "GBP"] as const;

export const TRANSACTION_STATES = [
  "SUCCEEDED",
  "REJECTED",
  "ERROR",
  "TIMEOUT",
  "CANCELLED",
  "FAILED",
  "ABORTED",
] as const;

export const FIELDS: Record<FieldName, FieldDefinition> = {
  amount: { label: "Amount", type: "number", widget: "money", placeholder: "100.00" },
  name: { label: "Name", type: "text", widget: "text", placeholder: "Alex Oliveira" },
  id: { label: "ID", type: "text", widget: "text", placeholder: "12345" },
  transaction_state: {
    label: "Transaction state",
    type: "enum",
    widget: "select",
    options: TRANSACTION_STATES,
  },
  device_ip: { label: "Device IP", type: "text", widget: "ip", placeholder: "192.168.1.1" },
  installments: { label: "Installments", type: "number", widget: "integer", placeholder: "12" },
};

export const operationsFor = (fieldName: FieldName) =>
  OPERATIONS_BY_TYPE[FIELDS[fieldName].type];

export const isFieldName = (value: string): value is FieldName =>
  FIELD_NAMES.some((name) => name === value);

export const isOperationFor = (fieldName: FieldName, value: string): value is Operation =>
  operationsFor(fieldName).some((operation) => operation === value);

