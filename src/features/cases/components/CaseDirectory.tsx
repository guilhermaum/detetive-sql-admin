import { useMemo, useState } from "react";
import type { CaseRecord } from "../../../shared/types";
import { DifficultyBadge } from "../../../shared/components/DifficultyBadge";
import { Icon } from "../../../shared/components/Icon";

interface Props {
  cases: CaseRecord[];
  loading: boolean;
  onSelect: (id: number) => void;
  onCreate: () => void;
}

const PAGE_SIZE = 9;

export function CaseDirectory({ cases, loading, onSelect, onCreate }: Props) {
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase("pt-BR");
    return cases.filter((item) => {
      const matchesName =
        !term || item.name.toLocaleLowerCase("pt-BR").includes(term);
      const matchesDifficulty =
        difficulty === "all" || item.difficulty.toLowerCase() === difficulty;
      return matchesName && matchesDifficulty;
    });
  }, [cases, difficulty, search]);

  const levelCount = cases.reduce((sum, item) => sum + item.level_count, 0);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(currentPage, pageCount);
  const visibleCases = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const firstVisible = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const lastVisible = Math.min(page * PAGE_SIZE, filtered.length);
  const firstPageButton = Math.max(1, Math.min(page - 2, pageCount - 4));
  const pageButtons = Array.from(
    { length: Math.min(5, pageCount) },
    (_, index) => firstPageButton + index,
  );

  return (
    <main className="content-area directory-page">
      <section className="directory-hero">
        <div className="directory-hero__copy">
          <span className="eyebrow">CENTRAL DE CONTROLE</span>
          <h1>Repositório de casos</h1>
          <p>
            Neste espaço você pode visualizar, editar, criar e deletar os casos
            que formentam a aplicação Detetive SQL.
          </p>
        </div>
        <div className="directory-stats">
          <div>
            <strong>{String(cases.length).padStart(2, "0")}</strong>
            <span>casos</span>
          </div>
          <i />
          <div>
            <strong>{String(levelCount).padStart(2, "0")}</strong>
            <span>níveis</span>
          </div>
        </div>
      </section>

      <section
        className="directory-toolbar"
        aria-label="Buscar e filtrar casos"
      >
        <div className="directory-search-group">
          <div className="directory-search">
            <Icon name="search" size={18} />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setCurrentPage(1);
              }}
              placeholder="Buscar pelo nome do caso..."
              aria-label="Buscar pelo nome do caso"
            />
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCurrentPage(1);
                }}
                aria-label="Limpar busca"
              >
                <Icon name="close" size={15} />
              </button>
            )}
          </div>
        </div>
        <label className="difficulty-filter">
          <span>Dificuldade</span>
          <select
            value={difficulty}
            onChange={(event) => {
              setDifficulty(event.target.value);
              setCurrentPage(1);
            }}
            aria-label="Filtrar por dificuldade"
          >
            <option value="all">Todas</option>
            <option value="easy">Fácil</option>
            <option value="medium">Médio</option>
            <option value="hard">Difícil</option>
          </select>
        </label>
        <button
          type="button"
          className="button button--outline directory-create"
          onClick={onCreate}
          style={{
            border: "2px solid #9C9C9C",
            borderRadius: ".8rem",
          }}
        >
          <Icon name="plus" size={16} /> Novo caso
        </button>
        <span className="directory-result-count">
          {filtered.length} {filtered.length === 1 ? "caso" : "casos"}
        </span>
      </section>

      {loading && (
        <div className="directory-loading">
          <span className="spinner" /> Carregando investigações...
        </div>
      )}
      {!loading && cases.length === 0 && (
        <div className="directory-empty">
          <span className="empty-illustration">
            <Icon name="briefcase" size={27} />
          </span>
          <h2>Seu repositório está vazio</h2>
          <p>
            Use o botão “Novo caso” ao lado da busca para começar uma
            investigação.
          </p>
        </div>
      )}
      {!loading && cases.length > 0 && filtered.length === 0 && (
        <div className="directory-empty directory-empty--compact">
          <span className="empty-illustration">
            <Icon name="search" size={25} />
          </span>
          <h2>Nenhum caso encontrado</h2>
          <p>Experimente outro nome ou altere o filtro de dificuldade.</p>
          <button
            type="button"
            className="button button--outline"
            onClick={() => {
              setSearch("");
              setDifficulty("all");
              setCurrentPage(1);
            }}
          >
            Limpar filtros
          </button>
        </div>
      )}

      {!loading && visibleCases.length > 0 && (
        <div className="case-grid">
          {visibleCases.map((item) => (
            <article
              className="directory-case"
              key={item.id}
              onClick={() => onSelect(item.id)}
              style={{ cursor: "pointer" }}
            >
              <div
                className={`directory-case__stripe directory-case__stripe--${item.difficulty}`}
              />
              <div className="directory-case__top">
                <span className="case-id">
                  CASO #{String(item.id).padStart(3, "0")}
                </span>
                <DifficultyBadge value={item.difficulty} />
              </div>
              <h2>{item.name}</h2>
              <p className="directory-case__description">
                {item.description ||
                  "Sem descrição cadastrada para esta investigação."}
              </p>
              <div className="directory-case__meta">
                <span>
                  <Icon name="layers" size={15} /> {item.level_count}{" "}
                  {item.level_count === 1 ? "nível" : "níveis"}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && pageCount > 1 && (
        <nav className="pagination" aria-label="Paginação de casos">
          <span>
            Exibindo{" "}
            <strong>
              {firstVisible}–{lastVisible}
            </strong>{" "}
            de <strong>{filtered.length}</strong> casos
          </span>
          <div className="pagination__buttons">
            <button
              type="button"
              className="pagination__arrow"
              onClick={() => setCurrentPage(Math.max(1, page - 1))}
              disabled={page === 1}
              aria-label="Página anterior"
            >
              <Icon name="chevron" size={15} />
            </button>
            {pageButtons.map((number) => (
              <button
                key={number}
                type="button"
                className={`pagination__page ${number === page ? "is-current" : ""}`}
                onClick={() => setCurrentPage(number)}
                aria-label={`Página ${number}`}
                aria-current={number === page ? "page" : undefined}
              >
                {number}
              </button>
            ))}
            <button
              type="button"
              className="pagination__arrow pagination__arrow--next"
              onClick={() => setCurrentPage(Math.min(pageCount, page + 1))}
              disabled={page === pageCount}
              aria-label="Próxima página"
            >
              <Icon name="chevron" size={15} />
            </button>
          </div>
        </nav>
      )}
    </main>
  );
}
