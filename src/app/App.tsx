import { useEffect, useState } from "react";
import { CaseDetail } from "../features/cases/components/CaseDetail";
import { CaseDirectory } from "../features/cases/components/CaseDirectory";
import { CaseFormModal } from "../features/cases/components/CaseFormModal";
import { LevelFormModal } from "../features/levels/components/LevelFormModal";
import { ConfirmDialog } from "../shared/components/ConfirmDialog";
import { Icon } from "../shared/components/Icon";
import { API_BASE_URL, api } from "../shared/api/client";
import type {
  CasePayload,
  CaseRecord,
  LevelPayload,
  LevelRecord,
} from "../shared/types";

type EditorState =
  | { type: "create" }
  | { type: "edit"; item: CaseRecord }
  | null;
type LevelEditorState =
  | { type: "create" }
  | { type: "edit"; item: LevelRecord }
  | null;
type DeleteTarget =
  | { type: "case"; item: CaseRecord }
  | { type: "level"; item: LevelRecord }
  | null;

export default function App() {
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<number | null>(null);
  const [levels, setLevels] = useState<LevelRecord[]>([]);
  const [loadingCases, setLoadingCases] = useState(true);
  const [loadingLevels, setLoadingLevels] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [levelsError, setLevelsError] = useState("");
  const [connection, setConnection] = useState<
    "checking" | "online" | "offline"
  >("checking");
  const [caseEditor, setCaseEditor] = useState<EditorState>(null);
  const [levelEditor, setLevelEditor] = useState<LevelEditorState>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [saving, setSaving] = useState(false);
  const [savingError, setSavingError] = useState("");
  const [notice, setNotice] = useState("");

  const selectedCase = cases.find((item) => item.id === selectedCaseId) ?? null;

  async function refreshCases() {
    setLoadingCases(true);
    setLoadError("");
    try {
      const result = await api.listCases();
      setCases(result);
      setSelectedCaseId((current) =>
        current && result.some((item) => item.id === current) ? current : null,
      );
      setConnection("online");
    } catch (cause) {
      setLoadError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível carregar os casos.",
      );
      setConnection("offline");
    } finally {
      setLoadingCases(false);
    }
  }

  async function refreshLevels(caseId: number) {
    setLoadingLevels(true);
    setLevelsError("");
    try {
      const result = await api.listLevels(caseId);
      setLevels(result);
      setCases((current) =>
        current.map((item) =>
          item.id === caseId ? { ...item, level_count: result.length } : item,
        ),
      );
    } catch (cause) {
      setLevelsError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível carregar os níveis deste caso.",
      );
    } finally {
      setLoadingLevels(false);
    }
  }

  useEffect(() => {
    void api
      .health()
      .then(() => setConnection("online"))
      .catch(() => setConnection("offline"));
    void refreshCases();
  }, []);

  useEffect(() => {
    let active = true;
    if (selectedCaseId === null) {
      setLevels([]);
      setLoadingLevels(false);
      return () => {
        active = false;
      };
    }
    setLoadingLevels(true);
    setLevelsError("");
    void api
      .listLevels(selectedCaseId)
      .then((result) => {
        if (!active) return;
        setLevels(result);
        setCases((current) =>
          current.map((item) =>
            item.id === selectedCaseId
              ? { ...item, level_count: result.length }
              : item,
          ),
        );
      })
      .catch((cause: unknown) => {
        if (active)
          setLevelsError(
            cause instanceof Error
              ? cause.message
              : "Não foi possível carregar os níveis deste caso.",
          );
      })
      .finally(() => {
        if (active) setLoadingLevels(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCaseId]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(""), 4200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  async function saveCase(payload: CasePayload) {
    setSaving(true);
    setSavingError("");
    try {
      if (caseEditor?.type === "edit") {
        const updated = await api.updateCase(caseEditor.item.id, payload);
        setCases((current) =>
          current.map((item) => (item.id === updated.id ? updated : item)),
        );
        setNotice("Caso atualizado com sucesso.");
      } else {
        const created = await api.createCase(payload);
        setCases((current) => [...current, created]);
        setSelectedCaseId(created.id);
        setNotice("Novo caso adicionado ao repositório.");
      }
      setCaseEditor(null);
    } catch (cause) {
      setSavingError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível salvar este caso.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveLevel(payload: LevelPayload) {
    if (!selectedCase) return;
    setSaving(true);
    setSavingError("");
    try {
      if (levelEditor?.type === "edit") {
        const updated = await api.updateLevel(levelEditor.item.id, payload);
        setLevels((current) =>
          current.map((item) => (item.id === updated.id ? updated : item)),
        );
        setNotice("Nível atualizado com sucesso.");
      } else {
        const created = await api.createLevel(selectedCase.id, payload);
        setLevels((current) => [...current, created]);
        setCases((current) =>
          current.map((item) =>
            item.id === selectedCase.id
              ? { ...item, level_count: item.level_count + 1 }
              : item,
          ),
        );
        setNotice("Novo nível adicionado ao caso.");
      }
      setLevelEditor(null);
    } catch (cause) {
      setSavingError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível salvar este nível.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    setSavingError("");
    try {
      if (deleteTarget.type === "case") {
        const id = deleteTarget.item.id;
        await api.deleteCase(id);
        const remaining = cases.filter((item) => item.id !== id);
        setCases(remaining);
        setSelectedCaseId(null);
        setNotice("Caso removido do repositório.");
      } else {
        const { id } = deleteTarget.item;
        await api.deleteLevel(id);
        setLevels((current) => current.filter((item) => item.id !== id));
        setCases((current) =>
          current.map((item) =>
            item.id === deleteTarget.item.case_id
              ? { ...item, level_count: Math.max(0, item.level_count - 1) }
              : item,
          ),
        );
        setNotice("Nível removido do caso.");
      }
      setDeleteTarget(null);
    } catch (cause) {
      setSavingError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível excluir este conteúdo.",
      );
    } finally {
      setSaving(false);
    }
  }

  function openCaseEditor(editor: EditorState) {
    setSavingError("");
    setCaseEditor(editor);
  }

  function openLevelEditor(editor: LevelEditorState) {
    setSavingError("");
    setLevelEditor(editor);
  }

  function openDelete(target: DeleteTarget) {
    setSavingError("");
    setDeleteTarget(target);
  }

  return (
    <div className="app-shell" id="inicio">
      <div className="workspace">
        <header className="topbar">
          <a
            className="topbar-brand"
            href="#inicio"
            aria-label="Detetive SQL, repositório de casos"
          >
            <img src="/detetive-sql.svg" alt="Detetive SQL" />
            <span>PAINEL DE CONTEÚDO</span>
          </a>
          <div className="topbar__right">
            <span className={`connection connection--${connection}`}>
              <i />
              {connection === "checking"
                ? "Conectando"
                : connection === "online"
                  ? "API conectada"
                  : "API indisponível"}
            </span>
            <span className="topbar__divider" />
            <span className="api-address">
              <Icon name="database" size={15} />{" "}
              {API_BASE_URL.replace(/^https?:\/\//, "")}
            </span>
          </div>
        </header>

        {loadError ? (
          <main className="workspace-message">
            <span className="empty-illustration empty-illustration--error">
              <Icon name="warning" size={27} />
            </span>
            <span className="eyebrow">CONEXÃO COM A API</span>
            <h1>O repositório não abriu</h1>
            <p>{loadError}</p>
            <button
              className="button button--primary"
              onClick={() => void refreshCases()}
              type="button"
            >
              <Icon name="database" size={16} /> Tentar novamente
            </button>
          </main>
        ) : selectedCase ? (
          <CaseDetail
            item={selectedCase}
            onBack={() => setSelectedCaseId(null)}
            levels={levels}
            loadingLevels={loadingLevels}
            levelsError={levelsError}
            onEditCase={() =>
              openCaseEditor({ type: "edit", item: selectedCase })
            }
            onDeleteCase={() =>
              openDelete({ type: "case", item: selectedCase })
            }
            onCreateLevel={() => openLevelEditor({ type: "create" })}
            onEditLevel={(item) => openLevelEditor({ type: "edit", item })}
            onDeleteLevel={(item) => openDelete({ type: "level", item })}
            onRetryLevels={() => void refreshLevels(selectedCase.id)}
          />
        ) : (
          <CaseDirectory
            cases={cases}
            loading={loadingCases}
            onSelect={setSelectedCaseId}
            onCreate={() => openCaseEditor({ type: "create" })}
          />
        )}
      </div>

      {notice && (
        <div className="toast" role="status">
          <span>
            <Icon name="check" size={17} />
          </span>
          {notice}
          <button
            type="button"
            aria-label="Dispensar aviso"
            onClick={() => setNotice("")}
          >
            <Icon name="close" size={15} />
          </button>
        </div>
      )}

      {caseEditor && (
        <CaseFormModal
          item={caseEditor.type === "edit" ? caseEditor.item : null}
          busy={saving}
          error={savingError}
          onClose={() => setCaseEditor(null)}
          onSave={(payload) => void saveCase(payload)}
        />
      )}
      {levelEditor && (
        <LevelFormModal
          item={levelEditor.type === "edit" ? levelEditor.item : null}
          nextNumber={Math.max(0, ...levels.map((item) => item.number)) + 1}
          busy={saving}
          error={savingError}
          onClose={() => setLevelEditor(null)}
          onSave={(payload) => void saveLevel(payload)}
        />
      )}
      {deleteTarget && (
        <ConfirmDialog
          title={
            deleteTarget.type === "case"
              ? `Excluir “${deleteTarget.item.name}”?`
              : `Excluir nível ${deleteTarget.item.number}?`
          }
          description={
            deleteTarget.type === "case"
              ? `O caso e seus ${deleteTarget.item.level_count} ${deleteTarget.item.level_count === 1 ? "nível associado serão removidos" : "níveis associados serão removidos"} permanentemente.`
              : "Este nível será removido permanentemente do caso."
          }
          busy={saving}
          error={savingError}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={() => void confirmDelete()}
        />
      )}
    </div>
  );
}
