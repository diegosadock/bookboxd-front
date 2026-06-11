import { FormEvent, useEffect, useState } from "react";
import { shelfService } from "../services/shelfService";
import type { Shelf } from "../services/types";
import { Button } from "./Button";
import { Input } from "./Input";
import { Modal } from "./Modal";
import { Textarea } from "./Textarea";

export function ShelfFormModal({ open, shelf, onClose, onSaved }: { open: boolean; shelf?: Shelf | null; onClose: () => void; onSaved: (shelf: Shelf) => void }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(shelf?.name ?? "");
    setDescription(shelf?.description ?? "");
  }, [shelf, open]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const saved = shelf ? await shelfService.update(shelf.publicId, { name, description }) : await shelfService.create({ name, description });
      onSaved(saved);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={shelf ? "Editar Estante" : "Criar Estante"} subtitle="Organize seus livros do seu jeito.">
      <form className="modal-form" onSubmit={submit}>
        <Input label="Nome *" value={name} onChange={(e) => setName(e.target.value)} required placeholder="Favoritos" />
        <Textarea label="Descrição" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Livros favoritos de todos os tempos." />
        <footer className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar estante"}</Button>
        </footer>
      </form>
    </Modal>
  );
}
