import { memo, type ReactNode } from "react";
import { FIELD_NAMES, FIELDS, isFieldName, isOperationFor, operationsFor } from "@/config/fields";
import { useNodeError, useTreeActions } from "@/state/context";
import type { RuleNode } from "@/types/query";
import { Field, FieldError, FieldLabel } from "@/ui/Field/Field";
import { IconButton } from "@/ui/IconButton/IconButton";
import { Select } from "@/ui/Select/Select";
import { ValueWidget } from "@/components/ValueWidgets/ValueWidget";
import { RuleContext, useRule } from "./ruleContext";
import "./RuleRow.css";

type RuleRowProps = {
  rule: RuleNode;
  index: number;
  children?: ReactNode;
};

/**
 * Memoised so editing one rule leaves its siblings alone.
 */
export const RuleRow = memo(function RuleRow({ rule, index, children }: RuleRowProps) {
  return (
    <RuleContext.Provider value={{ rule, index }}>
      <div className="qb-rule" role="group" aria-label={`Rule ${index}`}>
        {children ?? (
          <>
            <RuleFieldControl />
            <RuleOperationControl />
            <RuleValueControl />
            <RuleRemoveButton />
          </>
        )}
      </div>
    </RuleContext.Provider>
  );
});

export function RuleFieldControl() {
  const { rule, index } = useRule();
  const { setField } = useTreeActions();
  console.log(index, 'value render')
  return (
    <Field id={`${rule.id}-field`} className="qb-rule__control">
      <FieldLabel>Field name</FieldLabel>
      <Select
        data-autofocus
        value={rule.fieldName}
        onChange={(event) => {
          const { value } = event.target;
          if (isFieldName(value)) setField(rule.id, value);
        }}
      >
        {FIELD_NAMES.map((name) => (
          <option key={name} value={name}>
            {FIELDS[name].label}
          </option>
        ))}
      </Select>
    </Field>
  );
}

export function RuleOperationControl() {
  const { rule } = useRule();
  const { setOperation } = useTreeActions();

  return (
    <Field id={`${rule.id}-operation`} className="qb-rule__control">
      <FieldLabel>Operation</FieldLabel>
      <Select
        value={rule.operation}
        onChange={(event) => {
          const { value } = event.target;
          if (isOperationFor(rule.fieldName, value)) setOperation(rule.id, value);
        }}
      >
        {operationsFor(rule.fieldName).map((operation) => (
          <option key={operation} value={operation}>
            {operation}
          </option>
        ))}
      </Select>
    </Field>
  );
}

export function RuleValueControl() {
  const { rule } = useRule();
  const { setValue } = useTreeActions();
  const error = useNodeError(rule.id);
  const field = FIELDS[rule.fieldName];

  return (
    <Field id={`${rule.id}-value`} error={error} className="qb-rule__control qb-rule__control--value">
      <FieldLabel>Value</FieldLabel>
      <ValueWidget field={field} value={rule.value} onChange={(value) => setValue(rule.id, value)} />
      <FieldError />
    </Field>
  );
}

export function RuleRemoveButton() {
  const { rule, index } = useRule();
  const { removeNode } = useTreeActions();

  return (
    <IconButton
      variant="ghost"
      className="qb-rule__remove"
      label={`Remove rule ${index}`}
      icon="×"
      onClick={() => removeNode(rule.id)}
    />
  );
}

