import { FIELDS, operationsFor, type Combinator, type FieldName, type Operation } from "@/config/fields";
import { initialValue } from "@/lib/values";
import { appendChild, removeNode, updateNode } from "@/lib/tree";
import type { DraftValue, GroupNode, QueryNode, RuleNode } from "@/types/query";

/* Node ids only need to be unique within a session. */
let lastId = 0;
const nextId = (prefix: string) => `${prefix}-${++lastId}`;

/** Default operation and value for a field: its first operation and its widget's empty draft. */
function ruleDefaults(fieldName: FieldName) {
  return { operation: operationsFor(fieldName)[0], value: initialValue(FIELDS[fieldName]) };
}

export function createRule(fieldName: FieldName = "name"): RuleNode {
  return { kind: "rule", id: nextId("rule"), fieldName, ...ruleDefaults(fieldName) };
}

export function createGroup(children: QueryNode[] = [createRule()]): GroupNode {
  return { kind: "group", id: nextId("group"), combinator: "AND", children };
}

export type TreeAction =
  | { type: "add-node"; groupId: string; node: QueryNode }
  | { type: "remove-node"; id: string }
  | { type: "set-combinator"; groupId: string; combinator: Combinator }
  | { type: "set-field"; id: string; fieldName: FieldName }
  | { type: "set-operation"; id: string; operation: Operation }
  | { type: "set-value"; id: string; value: DraftValue }
  | { type: "reset"; root: GroupNode };

/**
 * Action creators own id generation and defaults, so the reducer below stays
 * a pure function of (state, action) and is trivial to test.
 */
export const treeActions = {
  addRule: (groupId: string): TreeAction => ({ type: "add-node", groupId, node: createRule() }),
  addGroup: (groupId: string): TreeAction => ({ type: "add-node", groupId, node: createGroup() }),
  removeNode: (id: string): TreeAction => ({ type: "remove-node", id }),
  setCombinator: (groupId: string, combinator: Combinator): TreeAction => ({
    type: "set-combinator",
    groupId,
    combinator,
  }),
  setField: (id: string, fieldName: FieldName): TreeAction => ({ type: "set-field", id, fieldName }),
  setOperation: (id: string, operation: Operation): TreeAction => ({ type: "set-operation", id, operation }),
  setValue: (id: string, value: DraftValue): TreeAction => ({ type: "set-value", id, value }),
  reset: (): TreeAction => ({ type: "reset", root: createGroup() }),
};

const updateRule = (root: GroupNode, id: string, fn: (rule: RuleNode) => RuleNode) =>
  updateNode(root, id, (node) => (node.kind === "rule" ? fn(node) : node));

export function treeReducer(root: GroupNode, action: TreeAction): GroupNode {
  switch (action.type) {
    case "add-node":
      return appendChild(root, action.groupId, action.node);
    case "remove-node":
      return removeNode(root, action.id);
    case "set-combinator":
      return updateNode(root, action.groupId, (node) =>
        node.kind === "group" ? { ...node, combinator: action.combinator } : node,
      );
    case "set-field":
      return updateRule(root, action.id, (rule) => {
        const defaults = ruleDefaults(action.fieldName);
        // keep the operation when the new field type still supports it
        const operation = operationsFor(action.fieldName).includes(rule.operation)
          ? rule.operation
          : defaults.operation;
        return { ...rule, fieldName: action.fieldName, value: defaults.value, operation };
      });
    case "set-operation":
      return updateRule(root, action.id, (rule) => ({ ...rule, operation: action.operation }));
    case "set-value":
      return updateRule(root, action.id, (rule) => ({ ...rule, value: action.value }));
    case "reset":
      return action.root;
  }
}

