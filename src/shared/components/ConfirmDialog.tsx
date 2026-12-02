import { Icon } from "./Icon";
import { Modal } from "./Modal";

interface Props {
  title: string;
  description: string;
  busy: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({ title, description, busy, error, onCancel, onConfirm }: Props) {
  return (
    <Modal title={title} eyebrow="CONFIRMAR EXCLUSÃO" onClose={onCancel}>
      <div className="confirm-body"><span className="confirm-icon"><Icon name="warning" size={24} /></span><p>{description}</p><small>Esta ação não pode ser desfeita.</small></div>
      {error && <p className="form-error confirm-error" role="alert"><Icon name="warning" size={17} />{error}</p>}
      <footer className="modal__footer"><button className="button button--quiet" type="button" onClick={onCancel} disabled={busy}>Manter conteúdo</button><button className="button button--delete" type="button" onClick={onConfirm} disabled={busy}>{busy ? <><span className="spinner spinner--light" /> Excluindo...</> : <><Icon name="trash" size={16} /> Excluir</>}</button></footer>
    </Modal>
  );
}
