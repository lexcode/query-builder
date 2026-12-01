import { useCallback, useMemo, useReducer, useState, type ReactNode } from "react";
import { useSaveRules } from "@/hooks/useSaveRules";
import { buildPayload, type ValidationErrors } from "@/lib/buildPayload";
import type { QueryPayload } from "@/types/query";
import {
  NO_ERRORS,
  NodeErrorsContext,
  QueryBuilderContext,
  TreeActionsContext,
  type QueryBuilderContextValue,
  type TreeActions,
} from "./context";
import { createGroup, treeActions, treeReducer } from "./reducer";

export function QueryBuilderProvider({ children }: { children: ReactNode }) {
  const [root, dispatch] = useReducer(treeReducer, undefined, () => createGroup());
  const [showErrors, setShowErrors] = useState(false);
  const [submitted, setSubmitted] = useState<QueryPayload>();
  const save = useSaveRules();
  const { payload, errors } = useMemo(() => buildPayload(root), [root]);

  const errorsKey = JSON.stringify(showErrors ? errors : NO_ERRORS);
  const shownErrors = useMemo<ValidationErrors>(() => JSON.parse(errorsKey), [errorsKey]);


  const actions = useMemo<TreeActions>(
    () => ({
      addRule: (groupId) => dispatch(treeActions.addRule(groupId)),
      addGroup: (groupId) => dispatch(treeActions.addGroup(groupId)),
      removeNode: (id) => dispatch(treeActions.removeNode(id)),
      setCombinator: (groupId, combinator) => dispatch(treeActions.setCombinator(groupId, combinator)),
      setField: (id, fieldName) => dispatch(treeActions.setField(id, fieldName)),
      setOperation: (id, operation) => dispatch(treeActions.setOperation(id, operation)),
      setValue: (id, value) => dispatch(treeActions.setValue(id, value)),
    }),
    [],
  );

  const { save: send, reset: resetSave } = save;

  const submit = useCallback(() => {
    setShowErrors(true);
    if (Object.keys(errors).length > 0) return false;
    setSubmitted(payload);
    void send(payload);
    return true;
  }, [errors, payload, send]);

  const reset = useCallback(() => {
    dispatch(treeActions.reset());
    setShowErrors(false);
    setSubmitted(undefined);
    resetSave();
  }, [resetSave]);

  const builder = useMemo<QueryBuilderContextValue>(
    () => ({
      state: {
        root,
        errorCount: Object.keys(shownErrors).length,
        submitted,
        saveStatus: save.status,
        saveError: save.error,
      },
      actions: { submit, reset },
    }),
    [root, shownErrors, submitted, save.status, save.error, submit, reset],
  );

  return (
    <QueryBuilderContext.Provider value={builder}>
      <TreeActionsContext.Provider value={actions}>
        <NodeErrorsContext.Provider value={shownErrors}>{children}</NodeErrorsContext.Provider>
      </TreeActionsContext.Provider>
    </QueryBuilderContext.Provider>
  );
}

