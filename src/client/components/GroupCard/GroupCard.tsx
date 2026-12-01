import { memo, useMemo, useRef, type ReactNode } from "react";
import { COMBINATORS } from "@/config/fields";
import { useNodeError, useQueryBuilder, useTreeActions } from "@/state/context";
import type { GroupNode } from "@/types/query";
import { Button } from "@/ui/Button/Button";
import { ToggleGroup } from "@/ui/ToggleGroup/ToggleGroup";
import { RuleRow } from "@/components/RuleRow/RuleRow";
import { GroupContext, useGroup } from "./groupContext";
import "./GroupCard.css";


type GroupCardProps = {
  group: GroupNode;
  depth: number;
  legend: string;
  children: ReactNode;
};

export function GroupCard({ group, depth, legend, children }: GroupCardProps) {
  const childrenRef = useRef<HTMLUListElement>(null);
  const value = useMemo(() => ({ group, depth, childrenRef }), [group, depth]);
  const error = useNodeError(group.id);

  return (
    <GroupContext.Provider value={value}>
      <fieldset
        className={depth === 0 ? "qb-group qb-group--root" : "qb-group"}
        aria-describedby={error ? `${group.id}-error` : undefined}
      >
        <legend className="qb-group__legend">{legend}</legend>
        {children}
      </fieldset>
    </GroupContext.Provider>
  );
}

export function GroupCardHeader({ children }: { children: ReactNode }) {
  return <div className="qb-group__header">{children}</div>;
}

export function GroupCardCombinator() {
  const { group } = useGroup();
  const { setCombinator } = useTreeActions();

  return (
    <ToggleGroup
      name={`combinator-${group.id}`}
      label="Match"
      options={COMBINATORS}
      value={group.combinator}
      onChange={(combinator) => setCombinator(group.id, combinator)}
    />
  );
}

export function GroupCardRemoveButton() {
  const { group, depth } = useGroup();
  const { removeNode } = useTreeActions();

  return (
    <Button variant="ghost" aria-label={`Remove nested group, level ${depth}`} onClick={() => removeNode(group.id)}>
      Remove group
    </Button>
  );
}

export function GroupCardError() {
  const { group } = useGroup();
  const error = useNodeError(group.id);

  if (!error) return null;

  return (
    <p className="qb-error qb-group__error" id={`${group.id}-error`}>
      {error}
    </p>
  );
}

/** The group's rules and nested groups, or an empty-state message. */
export function GroupCardChildren() {
  const { group, depth, childrenRef } = useGroup();

  if (group.children.length === 0) {
    // focusable so a failed submit can move focus to an empty group
    return (
      <p className="qb-group__empty" tabIndex={-1}>
        This group is empty. Add a rule or a group.
      </p>
    );
  }

  return (
    <ul className="qb-group__children" ref={childrenRef}>
      {group.children.map((child, index) => (
        <li key={child.id} className="qb-group__item">
          {child.kind === "rule" ? (
            <RuleRow rule={child} index={index + 1} />
          ) : (
            <NestedGroup group={child} depth={depth + 1} />
          )}
        </li>
      ))}
    </ul>
  );
}

export function GroupCardFooter({ children }: { children: ReactNode }) {
  return <div className="qb-group__footer">{children}</div>;
}

/** Moves focus into the node just appended to the group, after it renders. */
function useFocusLastChild() {
  const { childrenRef } = useGroup();

  return () => {
    window.requestAnimationFrame(() => {
      const last = childrenRef.current?.lastElementChild;
      last?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    });
  };
}

export function GroupCardAddRule() {
  const { group } = useGroup();
  const { addRule } = useTreeActions();
  const focusLastChild = useFocusLastChild();

  return (
    <Button
      variant="secondary"
      onClick={() => {
        addRule(group.id);
        focusLastChild();
      }}
    >
      <span aria-hidden="true">+</span> Add rule
    </Button>
  );
}

export function GroupCardAddGroup() {
  const { group } = useGroup();
  const { addGroup } = useTreeActions();
  const focusLastChild = useFocusLastChild();

  return (
    <Button
      variant="secondary"
      onClick={() => {
        addGroup(group.id);
        focusLastChild();
      }}
    >
      <span aria-hidden="true">+</span> Add group
    </Button>
  );
}


export function RootGroup() {
  const { state } = useQueryBuilder();

  return (
    <GroupCard group={state.root} depth={0} legend="Root group">
      <GroupCardHeader>
        <GroupCardCombinator />
      </GroupCardHeader>
      <GroupCardError />
      <GroupCardChildren />
      <GroupCardFooter>
        <GroupCardAddRule />
        <GroupCardAddGroup />
      </GroupCardFooter>
    </GroupCard>
  );
}

export const NestedGroup = memo(function NestedGroup({ group, depth }: { group: GroupNode; depth: number }) {
  return (
    <GroupCard group={group} depth={depth} legend={`Nested group, level ${depth}`}>
      <GroupCardHeader>
        <GroupCardCombinator />
        <GroupCardRemoveButton />
      </GroupCardHeader>
      <GroupCardError />
      <GroupCardChildren />
      <GroupCardFooter>
        <GroupCardAddRule />
        <GroupCardAddGroup />
      </GroupCardFooter>
    </GroupCard>
  );
});

