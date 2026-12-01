import type { Combinator, FieldName, Operation } from "@/config/fields";

/** What the user is typing; each widget decides its own draft shape. */
export type MoneyDraft = { amount: string; currency: string };
export type DraftValue = string | MoneyDraft;

export type RuleNode = {
  kind: "rule";
  id: string;
  fieldName: FieldName;
  operation: Operation;
  value: DraftValue;
};

export type GroupNode = {
  kind: "group";
  id: string;
  combinator: Combinator;
  children: QueryNode[];
};

export type QueryNode = RuleNode | GroupNode;

// Backend schema
export type PayloadValue = string | number | { amount: number; currency: string };

export type PayloadRule = {
  fieldName: FieldName;
  operation: Operation;
  value: PayloadValue;
};

export type PayloadSubGroup = {
  combinator: Combinator;
  subConditions: PayloadCondition[];
};

export type PayloadCondition = PayloadRule | PayloadSubGroup;

export type QueryPayload = {
  combinator: Combinator;
  conditions: PayloadCondition[];
};

