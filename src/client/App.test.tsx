import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from "vitest";
import axios, { AxiosError } from "axios";
import App from "./App";
import type { QueryPayload } from "./types/query";

let postMock: MockInstance<(url: string, data: QueryPayload) => Promise<unknown>>;

beforeEach(() => {
  postMock = vi.spyOn(axios, "post").mockResolvedValue({ status: 200 });
});

afterEach(() => {
  vi.restoreAllMocks();
});

const sentBody = () => postMock.mock.calls[0][1];
const rootGroup = () => screen.getByRole("group", { name: "Root group" });
const shownJson = () => JSON.parse(screen.getByRole("region", { name: "Query JSON" }).querySelector("code")!.textContent!);
const options = (select: HTMLElement) => within(select).getAllByRole("option").map((option) => option.textContent);

/** Clicks an Add button and waits for the new node to take focus, so later typing lands where intended. */
async function add(user: ReturnType<typeof userEvent.setup>, scope: HTMLElement, name: "Add rule" | "Add group") {
  await user.click(within(scope).getByRole("button", { name }));
  await vi.waitFor(() => expect(document.activeElement).toHaveAttribute("data-autofocus"));
}

describe("Query builder", () => {
  it("builds the nested example query, shows the JSON and posts it to the backend", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(within(rootGroup()).getByLabelText("Value"), "alex");

    await add(user, rootGroup(), "Add group");
    const group = screen.getByRole("group", { name: "Nested group, level 1" });
    await user.selectOptions(within(group).getByLabelText("Field name"), "id");
    await user.type(within(group).getByLabelText("Value"), "123");

    await add(user, group, "Add rule");
    const amountRule = within(group).getByRole("group", { name: "Rule 2" });
    await user.selectOptions(within(amountRule).getByLabelText("Field name"), "amount");
    await user.type(within(amountRule).getByLabelText("Value"), "10");
    await user.selectOptions(within(amountRule).getByLabelText("Currency"), "EUR");

    await user.click(screen.getByRole("button", { name: "Submit query" }));

    const expected = {
      combinator: "AND",
      conditions: [
        { fieldName: "name", operation: "EQUAL", value: "alex" },
        {
          combinator: "AND",
          subConditions: [
            { fieldName: "id", operation: "EQUAL", value: "123" },
            { fieldName: "amount", operation: "EQUAL", value: { amount: 10, currency: "EUR" } },
          ],
        },
      ],
    };
    expect(postMock).toHaveBeenCalledWith("/api/save-rules", expected);
    expect(shownJson()).toEqual(expected);
    expect(await screen.findByText("Query saved to the server.")).toBeInTheDocument();
  });

  it("puts the combinator at the top of each group and the add buttons below the rules", () => {
    render(<App />);
    const group = rootGroup();
    const combinator = within(group).getByRole("group", { name: "Match" });
    const rule = within(group).getByRole("group", { name: "Rule 1" });
    const addRule = within(group).getByRole("button", { name: "Add rule" });

    expect(combinator.compareDocumentPosition(rule) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(rule.compareDocumentPosition(addRule) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("lets each group choose its own combinator", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(within(rootGroup()).getByLabelText("Value"), "alex");
    await add(user, rootGroup(), "Add group");
    const group = screen.getByRole("group", { name: "Nested group, level 1" });
    await user.type(within(group).getByLabelText("Value"), "jane");

    await user.click(within(group).getByRole("radio", { name: "OR" }));
    expect(within(group).getByRole("radio", { name: "OR" })).toBeChecked();
    expect(within(rootGroup()).getAllByRole("radio", { name: "AND" })[0]).toBeChecked();

    await user.click(screen.getByRole("button", { name: "Submit query" }));
    expect(sentBody()).toMatchObject({ combinator: "AND", conditions: [{}, { combinator: "OR" }] });
  });

  it("lists the operations from the spec for each field type", async () => {
    const user = userEvent.setup();
    render(<App />);
    const field = screen.getByLabelText("Field name");
    const operation = () => screen.getByLabelText("Operation");

    for (const name of ["name", "id", "device_ip", "transaction_state"]) {
      await user.selectOptions(field, name);
      expect(options(operation())).toEqual(["EQUAL", "NOT_EQUAL"]);
    }
    for (const name of ["amount", "installments"]) {
      await user.selectOptions(field, name);
      expect(options(operation())).toEqual(["EQUAL", "NOT_EQUAL", "LESS_THAN", "GREATER_THAN"]);
    }
  });

  it("switches the value widget with the field", async () => {
    const user = userEvent.setup();
    render(<App />);
    const field = screen.getByLabelText("Field name");

    expect(screen.getByLabelText("Value")).toHaveAttribute("type", "text");

    await user.selectOptions(field, "installments");
    expect(screen.getByLabelText("Value")).toHaveAttribute("type", "number");

    await user.selectOptions(field, "amount");
    expect(screen.getByLabelText("Value")).toHaveAttribute("type", "number");
    expect(options(screen.getByLabelText("Currency"))).toEqual(["USD", "EUR", "GBP"]);

    await user.selectOptions(field, "transaction_state");
    expect(options(screen.getByLabelText("Value"))).toEqual([
      "SUCCEEDED",
      "REJECTED",
      "ERROR",
      "TIMEOUT",
      "CANCELLED",
      "FAILED",
      "ABORTED",
    ]);
  });

  it("sends numbers for installments and amount", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.selectOptions(screen.getByLabelText("Field name"), "installments");
    await user.selectOptions(screen.getByLabelText("Operation"), "GREATER_THAN");
    await user.type(screen.getByLabelText("Value"), "12");
    await user.click(screen.getByRole("button", { name: "Submit query" }));

    expect(sentBody().conditions[0]).toEqual({ fieldName: "installments", operation: "GREATER_THAN", value: 12 });
  });

  it("focuses a new rule's field after Add rule", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Add rule" }));
    const rule = await screen.findByRole("group", { name: "Rule 2" });
    await vi.waitFor(() => expect(within(rule).getByLabelText("Field name")).toHaveFocus());
  });

  it("removes rules and nested groups", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Add group" }));
    const group = screen.getByRole("group", { name: "Nested group, level 1" });

    await user.click(within(group).getByRole("button", { name: "Remove rule 1" }));
    expect(within(group).getByText("This group is empty. Add a rule or a group.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Remove nested group, level 1" }));
    expect(screen.queryByRole("group", { name: "Nested group, level 1" })).not.toBeInTheDocument();
  });

  it("blocks submit, shows errors and describes the empty group", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Add group" }));
    const group = screen.getByRole("group", { name: "Nested group, level 1" });
    await user.click(within(group).getByRole("button", { name: "Remove rule 1" }));
    await user.click(screen.getByRole("button", { name: "Submit query" }));

    expect(postMock).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Fix 2 problems");
    expect(group).toHaveAccessibleDescription("Add at least one rule or group");
    expect(screen.getByText("Submit a valid query to see the exact JSON payload sent to the backend.")).toBeInTheDocument();
  });

  it("focuses and describes the first invalid value", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Submit query" }));

    const value = screen.getByLabelText("Value");
    expect(value).toHaveAttribute("aria-invalid", "true");
    expect(value).toHaveFocus();
    expect(value).toHaveAccessibleDescription("Value is required");
  });

  it("clears an error once the value is fixed", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "Submit query" }));
    await user.type(screen.getByLabelText("Value"), "alex");

    expect(screen.getByLabelText("Value")).not.toHaveAttribute("aria-invalid");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows a server error and keeps the JSON", async () => {
    postMock.mockRejectedValue(new AxiosError("Request failed with status code 500"));
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("Value"), "alex");
    await user.click(screen.getByRole("button", { name: "Submit query" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save the query: Request failed with status code 500");
    expect(shownJson()).toMatchObject({ conditions: [{ value: "alex" }] });
  });

  it("disables Submit and Reset until the save resolves", async () => {
    let finishSave!: (value: unknown) => void;
    postMock.mockReturnValue(new Promise((resolve) => (finishSave = resolve)));
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("Value"), "alex");
    await user.click(screen.getByRole("button", { name: "Submit query" }));

    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Reset" })).toBeDisabled();

    await act(async () => finishSave({ status: 200 }));
    expect(screen.getByRole("button", { name: "Submit query" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Reset" })).toBeEnabled();
  });


  it("resets to a single empty rule and clears the JSON", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText("Value"), "alex");
    await user.click(screen.getByRole("button", { name: "Submit query" }));
    await user.click(screen.getByRole("button", { name: "Add rule" }));
    expect(screen.getAllByLabelText("Field name")).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Reset" }));
    expect(screen.getAllByLabelText("Field name")).toHaveLength(1);
    expect(screen.getByLabelText("Value")).toHaveValue("");
    expect(screen.getByText("Submit a valid query to see the exact JSON payload sent to the backend.")).toBeInTheDocument();
  });
});

