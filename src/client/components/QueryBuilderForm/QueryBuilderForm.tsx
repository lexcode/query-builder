import type { FormEvent, ReactNode } from "react";
import { flushSync } from "react-dom";
import { useQueryBuilder } from "@/state/context";
import { Button } from "@/ui/Button/Button";
import "./QueryBuilderForm.css";

/** The query form. Submitting validates, then shows and saves a valid query. */
export function QueryBuilderForm({ children }: { children: ReactNode }) {
  const { actions } = useQueryBuilder();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    // render the error state synchronously so the first invalid control can take focus
    const valid = flushSync(() => actions.submit());
    if (!valid) form.querySelector<HTMLElement>('[aria-invalid="true"], .qb-group__empty')?.focus();
  };

  return (
    <form className="qb-form" noValidate aria-label="Query builder" onSubmit={handleSubmit}>
      {children}
    </form>
  );
}

export function QueryBuilderFormActions({ children }: { children: ReactNode }) {
  return <div className="qb-form__actions">{children}</div>;
}

export function SubmitButton() {
  const { state } = useQueryBuilder();
  const saving = state.saveStatus === "saving";

  return (
    <Button type="submit" variant="primary" disabled={saving}>
      {saving ? "Saving…" : "Submit query"}
    </Button>
  );
}

export function ResetButton() {
  const { state, actions } = useQueryBuilder();

  return (
    <Button variant="ghost" onClick={actions.reset} disabled={state.saveStatus === "saving"}>
      Reset
    </Button>
  );
}

export function SubmissionStatus() {
  const { state: { errorCount, saveStatus, saveError } } = useQueryBuilder();

  return (
    <>
      {errorCount > 0 && (
        <p className="qb-alert" role="alert">
          Fix {errorCount} {errorCount === 1 ? "problem" : "problems"} before submitting.
        </p>
      )}
      {saveStatus === "saving" && (
        <p className="qb-status" role="status">
          Sending query…
        </p>
      )}
      {saveStatus === "saved" && (
        <p className="qb-status qb-status--success" role="status">
          Query saved to the server.
        </p>
      )}
      {saveStatus === "error" && (
        <p className="qb-status qb-status--error" role="alert">
          Could not save the query: {saveError}. The JSON is still shown so you can copy it.
        </p>
      )}
    </>
  );
}

