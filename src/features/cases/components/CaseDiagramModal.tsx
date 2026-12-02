import { useState } from "react";
import { API_BASE_URL } from "../../../shared/api/client";
import { Modal } from "../../../shared/components/Modal";
import type { CaseRecord } from "../../../shared/types";

interface Props {
  item: CaseRecord;
  onClose: () => void;
}

export function CaseDiagramModal({ item, onClose }: Props) {
  const [loadError, setLoadError] = useState(false);
  const imageUrl = item.database_image_url ? `${API_BASE_URL}${item.database_image_url}` : "";

  return (
    <Modal title="Esquema do banco" eyebrow={`CASO #${String(item.id).padStart(3, "0")}`} onClose={onClose} size="wide">
      <div className="diagram-viewer">
        {loadError ? <p role="alert">Não foi possível carregar o esquema deste caso.</p> : <img src={imageUrl} alt={`Esquema do banco de dados: ${item.name}`} onError={() => setLoadError(true)} />}
        <span>{item.name}{item.database_image_path ? ` · ${item.database_image_path.split(/[\\/]/).pop()}` : ""}</span>
      </div>
      <footer className="modal__footer"><button className="button button--quiet" type="button" onClick={onClose}>Fechar</button></footer>
    </Modal>
  );
}
