import { describe, expect, it } from "vitest";
import type { GroupNode, RuleNode } from "@/types/query";
import { createGroup, createRule, treeActions, treeReducer } from "./reducer";

const reduce = (root: GroupNode, ...actions: ReturnType<(typeof treeActions)[keyof typeof treeActions]>[]) =>
  actions.reduce(treeReducer, root);

describe("createRule / createGroup", () => {
  it("starts a rule on its field's first operation and the widget's empty draft", () => {
    expect(createRule()).toMatchObject({ fieldName: "name", operation: "EQUAL", value: "" });
    expect(createRule("amount")).toMatchObject({ value: { amount: "", currency: "USD" } });
    expect(createRule("transaction_state")).toMatchObject({ value: "SUCCEEDED" });
  });

  it("gives every node a unique id", () => {
    const ids = [createRule().id, createRule().id, createGroup().id];
    expect(new Set(ids).size).toBe(3);
  });

  it("starts a group with AND and one rule", () => {
    expect(createGroup()).toMatchObject({ combinator: "AND", children: [{ kind: "rule" }] });
  });
});

describe("treeReducer", () => {
  it("appends rules and nested groups to the target group", () => {
    let root = createGroup([]);
    root = reduce(root, treeActions.addRule(root.id), treeActions.addGroup(root.id));
    const nested = root.children[1] as GroupNode;
    root = reduce(root, treeActions.addGroup(nested.id));

    expect(root.children.map((node) => node.kind)).toEqual(["rule", "group"]);
    expect((root.children[1] as GroupNode).children.map((node) => node.kind)).toEqual(["rule", "group"]);
  });

  it("sets the combinator of a nested group only", () => {
    let root = createGroup();
    root = reduce(root, treeActions.addGroup(root.id));
    const nested = root.children[1] as GroupNode;
    root = reduce(root, treeActions.setCombinator(nested.id, "OR"));
    expect(root.combinator).toBe("AND");
    expect((root.children[1] as GroupNode).combinator).toBe("OR");
  });

  it("removes a node at any depth", () => {
    let root = createGroup();
    root = reduce(root, treeActions.addGroup(root.id));
    const nested = root.children[1] as GroupNode;
    root = reduce(root, treeActions.removeNode(nested.children[0].id));
    expect((root.children[1] as GroupNode).children).toEqual([]);
    root = reduce(root, treeActions.removeNode(nested.id));
    expect(root.children).toHaveLength(1);
  });

  it("resets the value on field change and keeps the operation only when still supported", () => {
    let root = createGroup();
    const id = root.children[0].id;
    root = reduce(root, treeActions.setField(id, "amount"), treeActions.setOperation(id, "LESS_THAN"));
    expect(root.children[0]).toMatchObject({ value: { amount: "", currency: "USD" }, operation: "LESS_THAN" });

    root = reduce(root, treeActions.setField(id, "installments"));
    expect(root.children[0]).toMatchObject({ id, value: "", operation: "LESS_THAN" });

    root = reduce(root, treeActions.setField(id, "transaction_state"));
    expect(root.children[0] as RuleNode).toMatchObject({ id, value: "SUCCEEDED", operation: "EQUAL" });
  });

  it("sets a rule's value", () => {
    let root = createGroup();
    const id = root.children[0].id;
    root = reduce(root, treeActions.setValue(id, "john"));
    expect(root.children[0]).toMatchObject({ value: "john" });
  });

  it("leaves sibling nodes identical when one rule changes", () => {
    let root = createGroup();
    root = reduce(root, treeActions.addRule(root.id));
    const [first, second] = root.children;
    const next = reduce(root, treeActions.setValue(first.id, "x"));
    expect(next.children[1]).toBe(second);
  });

  it("replaces the whole tree on reset", () => {
    let root = createGroup();
    root = reduce(root, treeActions.addGroup(root.id));
    const fresh = reduce(root, treeActions.reset());
    expect(fresh.children).toHaveLength(1);
    expect(fresh.id).not.toBe(root.id);
  });
});

