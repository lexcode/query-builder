import { describe, expect, it } from "vitest";
import { FIELDS } from "@/config/fields";
import { initialValue, parseValue } from "./values";

describe("values", () => {
  it("text trims and requires a value", () => {
    expect(parseValue(FIELDS.name, " Alex ")).toEqual({ ok: true, value: "Alex" });
    expect(parseValue(FIELDS.name, "").ok).toBe(false);
  });

  it("ip accepts only valid IPv4 addresses", () => {
    expect(parseValue(FIELDS.device_ip, "192.168.1.1")).toEqual({ ok: true, value: "192.168.1.1" });
    expect(parseValue(FIELDS.device_ip, "256.1.1.1").ok).toBe(false);
    expect(parseValue(FIELDS.device_ip, "abc").ok).toBe(false);
  });

  it("integer returns a whole number", () => {
    expect(parseValue(FIELDS.installments, "12")).toEqual({ ok: true, value: 12 });
    expect(parseValue(FIELDS.installments, "1.5").ok).toBe(false);
    expect(parseValue(FIELDS.installments, "-1").ok).toBe(false);
    expect(parseValue(FIELDS.installments, "").ok).toBe(false);
  });

  it("money returns { amount, currency } with a numeric amount", () => {
    expect(parseValue(FIELDS.amount, { amount: "10.5", currency: "EUR" })).toEqual({
      ok: true,
      value: { amount: 10.5, currency: "EUR" },
    });
    expect(parseValue(FIELDS.amount, { amount: "", currency: "EUR" }).ok).toBe(false);
  });

  it("select only accepts the field's options", () => {
    expect(initialValue(FIELDS.transaction_state)).toBe("SUCCEEDED");
    expect(parseValue(FIELDS.transaction_state, "FAILED")).toEqual({ ok: true, value: "FAILED" });
    expect(parseValue(FIELDS.transaction_state, "NOPE").ok).toBe(false);
  });

  it("throws when a draft does not match its widget", () => {
    expect(() => parseValue(FIELDS.amount, "10")).toThrow('Draft for the "money" widget has the wrong shape');
    expect(() => parseValue(FIELDS.name, { amount: "10", currency: "EUR" })).toThrow(
      'Draft for the "text" widget has the wrong shape',
    );
  });
});

