import { RootGroup } from "./components/GroupCard/GroupCard";
import { JsonOutput } from "./components/JsonOutput/JsonOutput";
import {
  QueryBuilderForm,
  QueryBuilderFormActions,
  ResetButton,
  SubmissionStatus,
  SubmitButton,
} from "./components/QueryBuilderForm/QueryBuilderForm";
import { QueryBuilderProvider } from "./state/QueryBuilderProvider";
import "./App.css";

function App() {
  return (
    <QueryBuilderProvider>
      <main className="qb-page">
        <header className="qb-header">
          <h1>Query Builder</h1>
          <p className="qb-lede">
            Combine rules into groups with AND / OR logic. The query is sent to <code>POST /api/save-rules</code>.
          </p>
        </header>

        <div className="qb-layout">
          <QueryBuilderForm>
            <RootGroup />
            <QueryBuilderFormActions>
              <SubmitButton />
              <ResetButton />
            </QueryBuilderFormActions>
            <SubmissionStatus />
          </QueryBuilderForm>

          <JsonOutput />
        </div>
      </main>
    </QueryBuilderProvider>
  );
}

export default App;

