import { useState, type FormEvent } from "react";
import { API_BASE_URL } from "../../../shared/api/client";
import type {
  CasePayload,
  CaseRecord,
  Difficulty,
} from "../../../shared/types";
import { Icon } from "../../../shared/components/Icon";
import { Modal } from "../../../shared/components/Modal";

interface Props {
  item: CaseRecord | null;
  busy: boolean;
  error: string;
  onClose: () => void;
  onSave: (payload: CasePayload) => void;
}

export function CaseFormModal({ item, busy, error, onClose, onSave }: Props) {
  const [name, setName] = useState(item?.name ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty>(
    (item?.difficulty as Difficulty) ?? "medium",
  );
  const [databaseFile, setDatabaseFile] = useState<File>();
  const [databaseImage, setDatabaseImage] = useState<File>();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({
      name: name.trim(),
      description: description.trim(),
      difficulty,
      databaseFile,
      databaseImage,
    });
  }

  return (
    <Modal
      title={item ? "Editar caso" : "Novo caso"}
      eyebrow={item ? `CASO #${item.id}` : "NOVO NO REPOSITÓRIO"}
      onClose={onClose}
      size="wide"
    >
      <form className="editor-form" onSubmit={submit}>
        <div className="form-grid">
          <label className="field field--full">
            <span>
              Nome do caso <b>*</b>
            </span>
            <input
              autoFocus
              required
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex.: O mistério do armazém"
            />
          </label>
          <label className="field field--full">
            <span>Descrição</span>
            <textarea
              rows={3}
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Uma breve apresentação para os detetives..."
            />
          </label>
          <label className="field">
            <span>Nível de dificuldade</span>
            <select
              value={difficulty}
              onChange={(event) =>
                setDifficulty(event.target.value as Difficulty)
              }
            >
              <option value="easy">Fácil</option>
              <option value="medium">Médio</option>
              <option value="hard">Difícil</option>
            </select>
          </label>
          <div className="field field--file">
            <span>Banco de dados SQL {item ? "· opcional" : <b>*</b>}</span>
            {item?.database_file_path && (
              <small className="current-file">
                <Icon name="database" size={15} /> Atual:{" "}
                <code>{item.database_file_path.split(/[\\/]/).pop()}</code>
              </small>
            )}
            <label className="file-drop">
              <input
                type="file"
                accept=".sql,text/plain"
                required={!item}
                onChange={(event) => setDatabaseFile(event.target.files?.[0])}
              />
              <Icon name="upload" />
              <span>
                <strong>
                  {databaseFile?.name ?? "Selecionar arquivo .sql"}
                </strong>
                <small>
                  {item
                    ? "Envie apenas se quiser substituir o atual"
                    : "Obrigatório para criar um caso"}
                </small>
              </span>
            </label>
          </div>
          <div className="field field--full">
            <span>Diagrama do banco</span>
            {item?.database_image_url && (
              <img
                className="diagram-preview"
                src={`${API_BASE_URL}${item.database_image_url}`}
                alt={`Diagrama do banco de dados do caso ${item.name}`}
              />
            )}
            <label className="file-drop file-drop--compact">
              <input
                type="file"
                accept="image/png,image/jpeg,image/gif,image/webp"
                onChange={(event) => setDatabaseImage(event.target.files?.[0])}
              />
              <Icon name="upload" />
              <span>
                <strong>
                  {databaseImage?.name ?? "Adicionar imagem de referência"}
                </strong>
                <small>PNG, JPEG, GIF ou WEBP · até 10 MB</small>
              </span>
            </label>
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
            disabled={busy || !name.trim()}
          >
            {busy ? (
              <>
                <span className="spinner spinner--light" /> Salvando...
              </>
            ) : (
              <>
                <Icon name="check" size={17} />{" "}
                {item ? "Salvar alterações" : "Criar caso"}
              </>
            )}
          </button>
        </footer>
      </form>
    </Modal>
  );
}
