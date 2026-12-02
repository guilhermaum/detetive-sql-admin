import { useState, type FormEvent } from "react";
import { Icon } from "../../../shared/components/Icon";
import { Modal } from "../../../shared/components/Modal";
import type { LevelPayload, LevelRecord } from "../../../shared/types";

interface Props {
  item: LevelRecord | null;
  nextNumber: number;
  busy: boolean;
  error: string;
  onClose: () => void;
  onSave: (payload: LevelPayload) => void;
}

interface ExpectedRow {
  id: number;
  key: string;
  value: string;
}

function getExpectedRows(item: LevelRecord | null): ExpectedRow[] {
  const entries = Object.entries(item?.template ?? {});
  return entries.length
    ? entries.map(([key, value], index) => ({
        id: index + 1,
        key,
        value: String(value ?? ""),
      }))
    : [{ id: 1, key: "", value: "" }];
}

export function LevelFormModal({
  item,
  nextNumber,
  busy,
  error,
  onClose,
  onSave,
}: Props) {
  const [number, setNumber] = useState(String(item?.number ?? nextNumber));
  const [tips, setTips] = useState(item?.tips ?? "");
  const [problems, setProblems] = useState(item?.problems ?? "");
  const [expectedRows, setExpectedRows] = useState(() => getExpectedRows(item));
  const [nextExpectedId, setNextExpectedId] = useState(
    () => getExpectedRows(item).length + 1,
  );
  const [expectedError, setExpectedError] = useState("");
  const helps = item?.helps;
  const [helpTable, setHelpTable] = useState(helps?.help_table ?? "");
  const [helpColumn, setHelpColumn] = useState(helps?.help_column ?? "");
  const [helpOperation, setHelpOperation] = useState(
    helps?.help_operation ?? "",
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const keys = expectedRows.map((row) => row.key.trim());
    if (keys.some((key) => !key)) {
      setExpectedError("Informe a chave (nome da coluna) de cada resultado.");
      return;
    }
    if (
      new Set(keys.map((key) => key.toLocaleLowerCase("pt-BR"))).size !==
      keys.length
    ) {
      setExpectedError("Cada chave precisa ser única.");
      return;
    }
    setExpectedError("");
    const template = Object.fromEntries(
      expectedRows.map((row) => [row.key.trim(), row.value]),
    );
    onSave({
      number: Number(number),
      tips: tips.trim(),
      problems: problems.trim(),
      template,
      helps: {
        help_table: helpTable.trim(),
        help_column: helpColumn.trim(),
        help_operation: helpOperation.trim(),
      },
    });
  }

  function updateExpectedRow(
    id: number,
    field: "key" | "value",
    value: string,
  ) {
    setExpectedRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row)),
    );
    setExpectedError("");
  }

  return (
    <Modal
      title={item ? "Editar nível" : "Novo nível"}
      eyebrow={item ? `NÍVEL #${item.number}` : "CONSTRUIR INVESTIGAÇÃO"}
      onClose={onClose}
      size="wide"
    >
      <form className="editor-form" onSubmit={submit}>
        <div className="form-grid">
          <label className="field field--number">
            <span>
              Ordem do nível <b>*</b>
            </span>
            <input
              type="number"
              min="1"
              step="1"
              required
              value={number}
              onChange={(event) => setNumber(event.target.value)}
            />
          </label>
          <label className="field field--full">
            <span>Objetivo da investigação</span>
            <textarea
              rows={2}
              value={problems}
              onChange={(event) => setProblems(event.target.value)}
              placeholder="O que o detetive deve descobrir neste nível?"
            />
          </label>
          <label className="field field--full">
            <span>Dicas para o jogador</span>
            <textarea
              rows={3}
              value={tips}
              onChange={(event) => setTips(event.target.value)}
              placeholder="Escreva as pistas que orientam a investigação..."
            />
            <small>
              Você pode separar várias dicas com uma quebra de linha.
            </small>
          </label>
          <div className="field field--full">
            <span>Dicas de SQL</span>
            <div className="form-grid form-grid--nested">
              <label className="field">
                <span>Tabelas</span>
                <input
                  value={helpTable}
                  onChange={(event) => setHelpTable(event.target.value)}
                  placeholder="pessoas, entrevistas"
                />
              </label>
              <label className="field">
                <span>Colunas</span>
                <input
                  value={helpColumn}
                  onChange={(event) => setHelpColumn(event.target.value)}
                  placeholder="nome, data, cidade"
                />
              </label>
              <label className="field">
                <span>Operadores</span>
                <input
                  value={helpOperation}
                  onChange={(event) => setHelpOperation(event.target.value)}
                  placeholder="=, JOIN, LIKE"
                />
              </label>
            </div>
          </div>
          <div className="field field--full expected-editor-field">
            <span>
              Resultado esperado <b>*</b>
            </span>
            <small>
              Cadastre cada coluna retornada pela consulta e o valor esperado
              nessa coluna. A ordem das linhas define a ordem das respostas no
              jogo.
            </small>
            <div className="expected-editor-wrap">
              <table className="expected-editor">
                <thead>
                  <tr>
                    <th>Coluna</th>
                    <th>Linha</th>
                    <th aria-label="Ações" />
                  </tr>
                </thead>
                <tbody>
                  {expectedRows.map((row, index) => (
                    <tr key={row.id}>
                      <td>
                        <input
                          aria-label={`Chave do resultado ${index + 1}`}
                          value={row.key}
                          onChange={(event) =>
                            updateExpectedRow(row.id, "key", event.target.value)
                          }
                          placeholder="ex.: nome"
                        />
                      </td>
                      <td>
                        <input
                          aria-label={`Valor esperado ${index + 1}`}
                          value={row.value}
                          onChange={(event) =>
                            updateExpectedRow(
                              row.id,
                              "value",
                              event.target.value,
                            )
                          }
                          placeholder="Valor que deve aparecer"
                        />
                      </td>
                      <td>
                        <button
                          className="icon-button icon-button--danger"
                          type="button"
                          disabled={expectedRows.length === 1}
                          onClick={() =>
                            setExpectedRows((current) =>
                              current.filter((entry) => entry.id !== row.id),
                            )
                          }
                          aria-label={`Remover resultado ${index + 1}`}
                        >
                          <Icon name="trash" size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button
              className="expected-add"
              type="button"
              onClick={() => {
                setExpectedRows((current) => [
                  ...current,
                  { id: nextExpectedId, key: "", value: "" },
                ]);
                setNextExpectedId((current) => current + 1);
              }}
            >
              <Icon name="plus" size={15} /> Adicionar resultado
            </button>
            {expectedError && (
              <small className="field-error">{expectedError}</small>
            )}
          </div>
        </div>
        {error && (
          <p className="form-error" role="alert">
            <Icon name="warning" size={17} />
            {error}
          </p>
        )}
        <footer className="modal__footer">
          <button
            className="button button--quiet"
            type="button"
            onClick={onClose}
          >
            Cancelar
          </button>
          <button
            className="button button--primary"
            type="submit"
            disabled={busy || !Number(number) || Number(number) < 1}
          >
            {busy ? (
              <>
                <span className="spinner spinner--light" /> Salvando...
              </>
            ) : (
              <>
                <Icon name="check" size={17} />{" "}
                {item ? "Salvar alterações" : "Adicionar nível"}
              </>
            )}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
