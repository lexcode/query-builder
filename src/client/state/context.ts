import { createContext, useContext } from "react";
import type { SaveStatus } from "@/hooks/useSaveRules";
import type { ValidationErrors } from "@/lib/buildPayload";
import type { Combinator, FieldName, Operation } from "@/config/fields";
import type { DraftValue, GroupNode, QueryPayload } from "@/types/query";

/*
 * State is split across three contexts by how often each one changes.
 * RuleRow and NestedGroup are memoised; if editing one rule changed a context
 * they read, every row would re-render on each keystroke.
 *
 *   QueryBuilderContext  changes on every edit       read by form-level parts
 *   TreeActionsContext   never changes               read by every row and group
 *   NodeErrorsContext    changes only when the set   read by rows and groups
 *                        of shown errors changes
 */

export type QueryBuilderContextValue = {
  state: {
    root: GroupNode;
    errorCount: number;
    submitted?: QueryPayload;
    saveStatus: SaveStatus;
    saveError?: string;
  };
  actions: {
    /** Validates, then shows and sends the payload. Returns false when invalid. */
    submit: () => boolean;
    reset: () => void;
  };
};

export const QueryBuilderContext = createContext<QueryBuilderContextValue | null>(null);

export function useQueryBuilder() {
  const value = useContext(QueryBuilderContext);
  if (!value) throw new Error("useQueryBuilder must be used inside <QueryBuilderProvider>");
  return value;
}


export type TreeActions = {
  addRule: (groupId: string) => void;
  addGroup: (groupId: string) => void;
  removeNode: (id: string) => void;
  setCombinator: (groupId: string, combinator: Combinator) => void;
  setField: (id: string, fieldName: FieldName) => void;
  setOperation: (id: string, operation: Operation) => void;
  setValue: (id: string, value: DraftValue) => void;
};

export const TreeActionsContext = createContext<TreeActions | null>(null);

export function useTreeActions() {
  const value = useContext(TreeActionsContext);
  if (!value) throw new Error("useTreeActions must be used inside <QueryBuilderProvider>");
  return value;
}

export const NO_ERRORS: ValidationErrors = {};

export const NodeErrorsContext = createContext<ValidationErrors>(NO_ERRORS);

/** The error shown for one rule or group, once a submit has failed. */
export function useNodeError(id: string): string | undefined {
  return useContext(NodeErrorsContext)[id];
}

