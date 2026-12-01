import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Input } from "../Input/Input";
import { Select } from "../Select/Select";
import { Field, FieldError, FieldLabel } from "./Field";

describe("Field", () => {
  it("connects the label to the control by id", () => {
    render(
      <Field id="name">
        <FieldLabel>Name</FieldLabel>
        <Input />
        <FieldError />
      </Field>,
    );

    const input = screen.getByLabelText("Name");
    expect(input).toHaveAttribute("id", "name");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
  });

  it("marks the control invalid and describes it with the error", () => {
    render(
      <Field id="state" error="Pick a state.">
        <FieldLabel>State</FieldLabel>
        <Select>
          <option value="">Select…</option>
        </Select>
        <FieldError />
      </Field>,
    );

    const select = screen.getByLabelText("State");
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toHaveAccessibleDescription("Pick a state.");
  });

  it("leaves a standalone control out of the field wiring", () => {
    render(
      <Field id="amount" error="Enter an amount.">
        <Select standalone aria-label="Currency" />
        <FieldError />
      </Field>,
    );

    const select = screen.getByLabelText("Currency");
    expect(select).not.toHaveAttribute("id");
    expect(select).not.toHaveAttribute("aria-invalid");
    expect(select).not.toHaveAttribute("aria-describedby");
  });

  it("renders plain controls outside a Field", () => {
    render(<Input aria-label="Loose" />);
    expect(screen.getByLabelText("Loose")).not.toHaveAttribute("id");
  });
});

