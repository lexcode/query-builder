import { describe, expect, it } from "vitest";
import type { GroupNode, RuleNode } from "@/types/query";
import { appendChild, removeNode, updateNode } from "./tree";

const rule = (id: string): RuleNode => ({ kind: "rule", id, fieldName: "name", operation: "EQUAL", value: "" });

const tree = (): GroupNode => ({
  kind: "group",
  id: "root",
  combinator: "AND",
  children: [
    rule("r1"),
    { kind: "group", id: "g1", combinator: "OR", children: [rule("r2"), { kind: "group", id: "g2", combinator: "AND", children: [rule("r3")] }] },
    { kind: "group", id: "g3", combinator: "AND", children: [rule("r4")] },
  ],
});

describe("updateNode", () => {
  it("updates a deeply nested node and keeps untouched branches identical", () => {
    const root = tree();
    const next = updateNode(root, "r3", (node) => ({ ...node, value: "x" }) as RuleNode);

    const g1 = next.children[1] as GroupNode;
    expect((g1.children[1] as GroupNode).children[0]).toMatchObject({ id: "r3", value: "x" });
    expect(next.children[0]).toBe(root.children[0]);
    expect(next.children[2]).toBe(root.children[2]);
    expect(g1.children[0]).toBe((root.children[1] as GroupNode).children[0]);
  });

  it("returns the same root when the id does not exist or nothing changed", () => {
    const root = tree();
    expect(updateNode(root, "missing", (node) => ({ ...node }))).toBe(root);
    expect(updateNode(root, "r1", (node) => node)).toBe(root);
  });

  it("can update the root group itself", () => {
    const next = updateNode(tree(), "root", (node) => ({ ...node, combinator: "OR" }) as GroupNode);
    expect(next.combinator).toBe("OR");
  });
});

describe("appendChild", () => {
  it("adds the node to the end of the target group", () => {
    const next = appendChild(tree(), "g2", rule("new"));
    const g2 = (next.children[1] as GroupNode).children[1] as GroupNode;
    expect(g2.children.map((child) => child.id)).toEqual(["r3", "new"]);
  });
});

describe("removeNode", () => {
  it("removes rules and groups at any depth", () => {
    let next = removeNode(tree(), "r3");
    expect(((next.children[1] as GroupNode).children[1] as GroupNode).children).toEqual([]);
    next = removeNode(next, "g1");
    expect(next.children.map((child) => child.id)).toEqual(["r1", "g3"]);
  });

  it("returns the same root when nothing was removed", () => {
    const root = tree();
    expect(removeNode(root, "missing")).toBe(root);
    expect(removeNode(root, "root")).toBe(root);
  });
});

