import { useState, type KeyboardEvent } from "react";
import { api } from "../../../shared/api/client";
import { Icon } from "../../../shared/components/Icon";
import type { QueryResponse } from "../../../shared/types";

interface Props {
  caseId: number;
}

function displayValue(value: unknown) {
  if (value === null || value === undefined)
    return <span className="sql-null">NULL</span>;
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export function SqlConsole({ caseId }: Props) {
  const [query, setQuery] = useState(
    "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name;",
  );
  const [result, setResult] = useState<QueryResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState<number | null>(null);

  async function execute() {
    if (!query.trim() || loading) return;
    setLoading(true);
    setError("");
    setResult(null);
    const startedAt = performance.now();
    try {
      const response = await api.queryCase(caseId, query);
      setResult(response);
      setDuration(Math.round(performance.now() - startedAt));
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível executar a consulta.",
      );
      setDuration(Math.round(performance.now() - startedAt));
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      void execute();
    }
  }

  return (
    <section className="sql-console" aria-labelledby="sql-console-title">
      <header className="sql-console__header">
        <div className="sql-console__title">
          <span className="sql-console__icon">
            <Icon name="database" size={18} />
          </span>
          <div>
            <span className="eyebrow">EXPLORAR O BANCO DE DADOS</span>
            <h2 id="sql-console-title">Console SQL</h2>
          </div>
        </div>
        <span className="read-only-tag">
          <span /> SOMENTE LEITURA
        </span>
      </header>
      <p className="sql-console__description">
        Consulte tabelas e dados deste caso. São aceitas instruções{" "}
        <code>SELECT</code>.
      </p>
      <div className="sql-editor">
        <div className="sql-editor__gutter"></div>
        <textarea
          aria-label="Consulta SQL"
          spellCheck={false}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="SELECT * FROM nome_da_tabela LIMIT 50;"
        />
        <button
          className="button button--outline sql-run"
          type="button"
          onClick={() => void execute()}
          style={{}}
          disabled={loading || !query.trim()}
        >
          {loading ? (
            <>
              <span className="spinner spinner--light" /> Executando
            </>
          ) : (
            <>
              <Icon name="arrow" size={16} /> Executar consulta
            </>
          )}
        </button>
      </div>
      <div className="sql-console__hint">
        <span>
          Atalho <kbd>Ctrl</kbd> + <kbd>Enter</kbd>
        </span>
        <span>Os resultados são limitados a 200 linhas.</span>
      </div>
      {(result || error) && (
        <div className="query-output">
          <div className="query-output__bar">
            <span className="eyebrow">RESULTADO</span>
            {result && (
              <span className="query-output__stats">
                {result.row_count} {result.row_count === 1 ? "linha" : "linhas"}
                {duration !== null && ` · ${duration} ms`}
              </span>
            )}
            {error && duration !== null && (
              <span className="query-output__stats">{duration} ms</span>
            )}
          </div>
          {error && (
            <p className="query-error" role="alert">
              <Icon name="warning" size={16} />
              {error}
            </p>
          )}
          {result && result.rows.length === 0 && (
            <p className="query-empty">
              Consulta executada sem retornar linhas.
            </p>
          )}
          {result && result.rows.length > 0 && (
            <div className="result-table-wrap">
              <table className="result-table">
                <thead>
                  <tr>
                    <th className="result-row-number">#</th>
                    {Object.keys(result.rows[0]).map((column) => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      <td className="result-row-number">{rowIndex + 1}</td>
                      {Object.keys(result.rows[0]).map((column) => (
                        <td key={column}>{displayValue(row[column])}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {result?.truncated && (
            <p className="query-truncated">
              Exibindo as primeiras 200 linhas de {result.row_count} retornadas.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
