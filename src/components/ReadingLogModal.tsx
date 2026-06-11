import { FormEvent, useEffect, useState } from "react";
import { readingLogService } from "../services/readingLogService";
import type { Book, ReadingLog, ReadingLogPayload, ReadingMood, ReadingStatus } from "../services/types";
import { formatRating, moodOptions, statusOptions } from "../utils/labels";
import { BookCover } from "./BookCover";
import { Button } from "./Button";
import { Input } from "./Input";
import { Modal } from "./Modal";
import { Select } from "./Select";
import { Stars } from "./Stars";
import { Textarea } from "./Textarea";

type Props = {
  open: boolean;
  book?: Book | null;
  log?: ReadingLog | null;
  onClose: () => void;
  onSaved: (log: ReadingLog) => void;
};

export function ReadingLogModal({ open, book, log, onClose, onSaved }: Props) {
  const activeBook = book ?? log?.book ?? null;
  const [form, setForm] = useState<ReadingLogPayload>({
    bookPublicId: "",
    status: "WANT_TO_READ",
    rating: undefined,
    mood: "INSPIRED",
    startedAt: new Date().toISOString().slice(0, 10),
    finishedAt: "",
    review: "",
    favorite: false
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!activeBook) return;
    setError("");
    setForm({
      bookPublicId: activeBook.publicId,
      status: log?.status ?? "WANT_TO_READ",
      rating: log?.rating ?? undefined,
      mood: log?.mood ?? "INSPIRED",
      startedAt: log?.startedAt ?? new Date().toISOString().slice(0, 10),
      finishedAt: log?.finishedAt ?? "",
      review: log?.review ?? "",
      favorite: Boolean(log?.favorite)
    });
  }, [activeBook, log, open]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = { ...form, finishedAt: form.finishedAt || undefined, startedAt: form.startedAt || undefined, review: form.review?.trim() || undefined };
      const saved = log ? await readingLogService.update(log.publicId, payload) : await readingLogService.create(payload);
      window.dispatchEvent(new CustomEvent("bookboxd:data-changed", { detail: { scope: "reading-logs" } }));
      onSaved(saved);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar a leitura.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open && Boolean(activeBook)} onClose={onClose} title={log ? "Editar Leitura" : "Salvar Leitura"} subtitle="Registre sua leitura e acompanhe sua jornada." wide>
      {activeBook && (
        <form className="modal-form two-columns reading-form" onSubmit={submit}>
          <div className="form-stack">
            <Select label="Status da leitura *" value={form.status} options={statusOptions} onChange={(e) => setForm({ ...form, status: e.target.value as ReadingStatus })} />
            <label className="field">
              <span>Nota</span>
              <div className="rating-box"><Stars value={form.rating} onChange={(rating) => setForm({ ...form, rating })} /><b>{formatRating(form.rating)}</b></div>
            </label>
            <Select label="Humor da leitura" value={form.mood} options={moodOptions} onChange={(e) => setForm({ ...form, mood: e.target.value as ReadingMood })} />
            <div className="grid-two">
              <Input label="Data de início" type="date" value={form.startedAt ?? ""} onChange={(e) => setForm({ ...form, startedAt: e.target.value })} />
              <Input label="Data de término" type="date" value={form.finishedAt ?? ""} onChange={(e) => setForm({ ...form, finishedAt: e.target.value })} />
            </div>
            <Textarea label="Resenha" maxCount={1000} value={form.review} onChange={(e) => setForm({ ...form, review: e.target.value })} maxLength={1000} placeholder="Escreva suas impressões..." />
            <label className="toggle-row">
              <span>Marcar como favorito</span>
              <input type="checkbox" checked={form.favorite} onChange={(e) => setForm({ ...form, favorite: e.target.checked })} />
            </label>
            {error && <p className="form-error">{error}</p>}
          </div>
          <aside className="selected-book">
            <span>Livro</span>
            <BookCover src={activeBook.coverUrl} title={activeBook.title} large />
            <h3>{activeBook.title}</h3>
            <p>{activeBook.author}</p>
            <small>ISBN: {activeBook.isbn || "não informado"}</small>
          </aside>
          <footer className="modal-actions">
            <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar leitura"}</Button>
          </footer>
        </form>
      )}
    </Modal>
  );
}
