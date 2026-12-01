import { describe, expect, it } from "vitest";
import type { GroupNode } from "@/types/query";
import { buildPayload } from "./buildPayload";

const tree: GroupNode = {
  kind: "group",
  id: "root",
  combinator: "AND",
  children: [
    { kind: "rule", id: "r1", fieldName: "transaction_state", operation: "EQUAL", value: "SUCCEEDED" },
    {
      kind: "group",
      id: "g1",
      combinator: "OR",
      children: [
        { kind: "rule", id: "r2", fieldName: "amount", operation: "GREATER_THAN", value: { amount: "10", currency: "EUR" } },
        { kind: "rule", id: "r3", fieldName: "installments", operation: "EQUAL", value: "12" },
        { kind: "rule", id: "r4", fieldName: "device_ip", operation: "NOT_EQUAL", value: " 192.168.1.1 " },
      ],
    },
  ],
};

describe("buildPayload", () => {
  it("maps the tree to the backend schema, with subConditions for nested groups", () => {
    expect(buildPayload(tree)).toEqual({
      errors: {},
      payload: {
        combinator: "AND",
        conditions: [
          { fieldName: "transaction_state", operation: "EQUAL", value: "SUCCEEDED" },
          {
            combinator: "OR",
            subConditions: [
              { fieldName: "amount", operation: "GREATER_THAN", value: { amount: 10, currency: "EUR" } },
              { fieldName: "installments", operation: "EQUAL", value: 12 },
              { fieldName: "device_ip", operation: "NOT_EQUAL", value: "192.168.1.1" },
            ],
          },
        ],
      },
    });
  });

  it("reports errors by node id for invalid rules and empty groups", () => {
    const { errors } = buildPayload({
      kind: "group",
      id: "root",
      combinator: "AND",
      children: [
        { kind: "rule", id: "r1", fieldName: "name", operation: "EQUAL", value: "  " },
        { kind: "group", id: "g1", combinator: "AND", children: [] },
      ],
    });
    expect(errors).toEqual({ r1: "Value is required", g1: "Add at least one rule or group" });
  });
});

