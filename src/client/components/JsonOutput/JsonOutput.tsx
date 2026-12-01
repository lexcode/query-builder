import { useMemo } from "react";
import { useCopyToClipboard } from "@/hooks/useCopyToClipboard";
import { useQueryBuilder } from "@/state/context";
import { Button } from "@/ui/Button/Button";
import "./JsonOutput.css";

export function JsonOutput() {
  const { submitted } = useQueryBuilder().state;
  const json = useMemo(() => (submitted ? JSON.stringify(submitted, null, 2) : ""), [submitted]);
  const { copyState, copy } = useCopyToClipboard(json);

  return (
    <section className="qb-preview" aria-labelledby="qb-preview-heading">
      <div className="qb-preview__header">
        <div>
          <h2 id="qb-preview-heading">Query JSON</h2>
          <p className="qb-preview__endpoint">POST /api/save-rules</p>
        </div>
        <Button variant="ghost" onClick={copy} disabled={!submitted}>
          {copyState === "copied" ? "Copied" : "Copy JSON"}
        </Button>
      </div>

      {submitted ? (
        <pre className="qb-json">
          <code>{json}</code>
        </pre>
      ) : (
        <p className="qb-preview__empty">Submit a valid query to see the exact JSON payload sent to the backend.</p>
      )}

      <p className="qb-copy-status" role="status">
        {copyState === "copied" && "Copied to clipboard."}
        {copyState === "error" && "Copy failed — select the JSON manually."}
      </p>
    </section>
  );
}

