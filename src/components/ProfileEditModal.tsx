import { FormEvent, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { profileService } from "../services/profileService";
import type { User } from "../services/types";
import { Button } from "./Button";
import { Input } from "./Input";
import { Modal } from "./Modal";
import { Textarea } from "./Textarea";

export function ProfileEditModal({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: (user: User) => void }) {
  const { user, setUser } = useAuth();
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(user?.name ?? "");
    setBio(user?.bio ?? "");
  }, [user, open]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const saved = await profileService.updateProfile({ name, bio });
      setUser(saved);
      onSaved(saved);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Editar Perfil" subtitle="Atualize suas informações pessoais.">
      <form className="modal-form" onSubmit={submit}>
        <Input label="Nome *" value={name} onChange={(e) => setName(e.target.value)} required />
        <Textarea label="Bio" maxCount={160} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={160} />
        <footer className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar perfil"}</Button>
        </footer>
      </form>
    </Modal>
  );
}
