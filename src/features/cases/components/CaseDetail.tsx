import { useState } from "react";
import type { CaseRecord, LevelRecord } from "../../../shared/types";
import { Icon } from "../../../shared/components/Icon";
import { DifficultyBadge } from "../../../shared/components/DifficultyBadge";
import { LevelCard } from "../../levels/components/LevelCard";
import { CaseDiagramModal } from "./CaseDiagramModal";
import { SqlConsole } from "./SqlConsole";

interface Props {
  item: CaseRecord;
  onBack: () => void;
  levels: LevelRecord[];
  loadingLevels: boolean;
  levelsError: string;
  onEditCase: () => void;
  onDeleteCase: () => void;
  onCreateLevel: () => void;
  onEditLevel: (level: LevelRecord) => void;
  onDeleteLevel: (level: LevelRecord) => void;
  onRetryLevels: () => void;
}

function dateLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function CaseDetail({
  item,
  onBack,
  levels,
  loadingLevels,
  levelsError,
  onEditCase,
  onDeleteCase,
  onCreateLevel,
  onEditLevel,
  onDeleteLevel,
  onRetryLevels,
}: Props) {
  const [showDiagram, setShowDiagram] = useState(false);
  return (
    <main className="content-area">
      <div className="breadcrumb">
        <button type="button" onClick={onBack} className="breadcrumb__back">
          <Icon name="arrow" size={14} /> Repositório
        </button>
        <Icon name="chevron" size={14} />
        <strong>{item.name}</strong>
      </div>
      <section className="case-heading">
        <div className="case-heading__copy">
          <div className="case-heading__badges">
            <span className="case-id">
              CASO #{String(item.id).padStart(3, "0")}
            </span>
            <DifficultyBadge value={item.difficulty} />
          </div>
          <h1>{item.name}</h1>
          <p>
            {item.description ||
              "Sem descrição. Adicione um resumo para contextualizar esta investigação."}
          </p>
        </div>
        <div className="case-heading__actions">
          <button
            className="button button--outline"
            type="button"
            onClick={onEditCase}
            style={{
              border: "2px solid #9C9C9C",
              borderRadius: ".8rem",
            }}
          >
            <Icon name="edit" size={16} /> Editar caso
          </button>
          <button
            className="button button--outline"
            type="button"
            onClick={() => setShowDiagram(true)}
            style={{
              border: "2px solid #9C9C9C",
              borderRadius: ".8rem",
            }}
            disabled={!item.database_image_url}
            title={
              item.database_image_url
                ? "Visualizar esquema do banco"
                : "Este caso não tem um esquema anexado"
            }
          >
            <Icon name="database" size={16} /> Ver esquema
          </button>
          <button
            className="button button--icon-danger"
            type="button"
            onClick={onDeleteCase}
            style={{
              color: "#9C9C9C",
              border: "2px solid #9C9C9C",
              borderRadius: ".8rem",
            }}
            aria-label="Excluir caso"
            title="Excluir caso"
          >
            <Icon name="trash" size={17} style={{ color: "#56596d" }} />
          </button>
        </div>
      </section>

      <section className="case-facts" aria-label="Resumo do caso">
        <div className="fact-card">
          <span className="fact-card__icon fact-card__icon--blue">
            <Icon name="layers" />
          </span>
          <div>
            <small>Etapas</small>
            <strong>
              {item.level_count.toString().padStart(2, "0")} <span>níveis</span>
            </strong>
          </div>
        </div>
        <div className="fact-card">
          <span className="fact-card__icon fact-card__icon--purple">
            <Icon name="database" />
          </span>
          <div>
            <small>Banco de dados</small>
            <strong className="fact-card__file" title={item.database_file_path}>
              {item.database_file_path?.split(/[\\/]/).pop() || "Não informado"}
            </strong>
          </div>
        </div>
        <div className="fact-card">
          <span className="fact-card__icon fact-card__icon--yellow">
            <Icon name="briefcase" />
          </span>
          <div>
            <small>Criado em</small>
            <strong>{dateLabel(item.created_at)}</strong>
          </div>
        </div>
      </section>

      <SqlConsole key={item.id} caseId={item.id} />

      <section className="levels-section">
        <header className="section-header">
          <div>
            <h2>Níveis do caso </h2>
          </div>
          <button
            className="button button--outline"
            type="button"
            onClick={onCreateLevel}
            style={{
              border: "2px solid #9C9C9C",
              borderRadius: ".8rem",
            }}
          >
            <Icon name="plus" size={17} /> Novo nível
          </button>
        </header>
        {loadingLevels && (
          <div className="loading-panel">
            <span className="spinner" /> Carregando níveis deste caso...
          </div>
        )}
        {!loadingLevels && levelsError && (
          <div className="inline-error" role="alert">
            <Icon name="warning" /> <span>{levelsError}</span>
            <button type="button" onClick={onRetryLevels}>
              Tentar de novo
            </button>
          </div>
        )}
        {!loadingLevels && !levelsError && levels.length === 0 && (
          <div className="empty-levels">
            <span className="empty-illustration">
              <Icon name="layers" size={27} />
            </span>
            <h3>Este caso ainda não tem níveis</h3>
            <p>Crie a primeira etapa para começar a montar a investigação.</p>
            <button
              className="button button--outline"
              type="button"
              onClick={onCreateLevel}
            >
              <Icon name="plus" size={17} /> Criar primeiro nível
            </button>
          </div>
        )}
        {!loadingLevels && !levelsError && levels.length > 0 && (
          <div className="level-list">
            {[...levels]
              .sort((a, b) => a.number - b.number)
              .map((level) => (
                <LevelCard
                  key={level.id}
                  item={level}
                  onEdit={() => onEditLevel(level)}
                  onDelete={() => onDeleteLevel(level)}
                />
              ))}
          </div>
        )}
      </section>
      {showDiagram && (
        <CaseDiagramModal item={item} onClose={() => setShowDiagram(false)} />
      )}
    </main>
  );
}
