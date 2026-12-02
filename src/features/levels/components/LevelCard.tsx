import { useState } from "react";
import { Icon } from "../../../shared/components/Icon";
import type { LevelRecord } from "../../../shared/types";

interface Props {
  item: LevelRecord;
  onEdit: () => void;
  onDelete: () => void;
}

export function LevelCard({ item, onEdit, onDelete }: Props) {
  const [expanded, setExpanded] = useState(false);
  const expectedRows = Object.entries(item.template ?? {});
  return (
    <article className={`level-card ${expanded ? "is-expanded" : ""}`}>
      <div className="level-card__main">
        <span className="level-number">
          {String(item.number).padStart(2, "0")}
        </span>
        <div className="level-card__copy">
          <span className="eyebrow" style={{ color: "black" }}>
            ETAPA {String(item.number).padStart(2, "0")}
          </span>
          <h3 style={{ color: "#3f3d56" }}>
            {item.problems?.trim() || "Objetivo ainda não definido"}
          </h3>
          <p className="level-card__meta"></p>
        </div>
        <div className="level-card__actions">
          <button
            className="icon-button"
            type="button"
            title="Editar nível"
            aria-label={`Editar nível ${item.number}`}
            onClick={onEdit}
          >
            <Icon name="edit" size={17} />
          </button>
          <button
            className="icon-button icon-button--danger"
            type="button"
            title="Excluir nível"
            aria-label={`Excluir nível ${item.number}`}
            onClick={onDelete}
          >
            <Icon name="trash" size={17} />
          </button>
          <button
            className={`icon-button level-expand ${expanded ? "is-open" : ""}`}
            type="button"
            aria-label={expanded ? "Ocultar detalhes" : "Ver detalhes"}
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            <Icon name="chevron" size={18} />
          </button>
        </div>
      </div>
      {expanded && (
        <div className="level-card__details">
          <div className="level-detail-column">
            <span className="eyebrow">PISTAS DO CASO</span>
            <p className="preserve-lines">
              {item.tips || "Nenhuma pista cadastrada."}
            </p>
            <span className="eyebrow detail-subheading">AJUDA DE SQL</span>
            <div className="hint-pills">
              {[
                ["Tabelas", item.helps?.help_table],
                ["Colunas", item.helps?.help_column],
                ["Operadores", item.helps?.help_operation],
              ].map(([label, value]) => (
                <span className="hint-pill" key={label}>
                  <small>{label}</small>
                  <strong>{value || "—"}</strong>
                </span>
              ))}
            </div>
          </div>
          <div className="level-detail-column">
            <span className="eyebrow">RESULTADO ESPERADO</span>
            {expectedRows.length ? (
              <div className="expected-view-wrap">
                <table className="expected-view">
                  <thead>
                    <tr>
                      <th>Coluna</th>
                      <th>Linha</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expectedRows.map(([key, value]) => (
                      <tr key={key}>
                        <td>
                          <code>{key}</code>
                        </td>
                        <td>
                          {String(value ?? "") || (
                            <span className="expected-blank">valor vazio</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="preserve-lines">
                Nenhum resultado esperado cadastrado.
              </p>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
