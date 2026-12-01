import { FIELDS } from "@/config/fields";
import { parseValue } from "./values";
import type { GroupNode, PayloadCondition, QueryNode, QueryPayload } from "@/types/query";

export type ValidationErrors = Record<string, string>;

export type BuildResult = { payload: QueryPayload; errors: ValidationErrors };

/** Converts the UI tree into the backend schema and collects errors keyed by node id. */
export function buildPayload(root: GroupNode): BuildResult {
  const errors: ValidationErrors = {};

  const toConditions = (group: GroupNode): PayloadCondition[] => {
    if (group.children.length === 0) errors[group.id] = "Add at least one rule or group";
    return group.children.map((node) => toCondition(node));
  };

  const toCondition = (node: QueryNode): PayloadCondition => {
    if (node.kind === "group") {
      return { combinator: node.combinator, subConditions: toConditions(node) };
    }
    const result = parseValue(FIELDS[node.fieldName], node.value);
    if (!result.ok) errors[node.id] = result.error;
    return {
      fieldName: node.fieldName,
      operation: node.operation,
      value: result.ok ? result.value : "",
    };
  };

  return {
    payload: { combinator: root.combinator, conditions: toConditions(root) },
    errors,
  };
}

