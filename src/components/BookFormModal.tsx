import { FormEvent, useEffect, useState } from "react";
import { bookService } from "../services/bookService";
import type { Book, BookPayload } from "../services/types";
import { Button } from "./Button";
import { Input } from "./Input";
import { Modal } from "./Modal";
import { Textarea } from "./Textarea";

type Props = {
  open: boolean;
  book?: Book | null;
  onClose: () => void;
  onSaved: (book: Book) => void;
};

export function BookFormModal({ open, book, onClose, onSaved }: Props) {
  const [form, setForm] = useState<BookPayload>({ title: "", author: "", isbn: "", publicationYear: undefined, coverUrl: "", description: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (book) {
      setForm({
        title: book.title,
        author: book.author,
        isbn: book.isbn || "",
        publicationYear: book.publicationYear || undefined,
        coverUrl: book.coverUrl || "",
        description: book.description || ""
      });
    } else {
      setForm({ title: "", author: "", isbn: "", publicationYear: undefined, coverUrl: "", description: "" });
    }
  }, [book, open]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      publicationYear: form.publicationYear ? Number(form.publicationYear) : undefined
    };
    try {
      const saved = book ? await bookService.update(book.publicId, payload) : await bookService.create(payload);
      onSaved(saved);
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={book ? "Editar Livro" : "Adicionar Livro"} subtitle="Preencha as informações reais do livro." wide>
      <form className="modal-form two-columns" onSubmit={submit}>
        <div className="form-stack">
          <Input label="Título do livro *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="Ex: O Nome do Vento" />
          <Input label="Autor *" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} required placeholder="Ex: Patrick Rothfuss" />
          <div className="grid-two">
            <Input label="ISBN" value={form.isbn} onChange={(e) => setForm({ ...form, isbn: e.target.value })} placeholder="978..." />
            <Input label="Ano de publicação" type="number" value={form.publicationYear ?? ""} onChange={(e) => setForm({ ...form, publicationYear: e.target.value ? Number(e.target.value) : undefined })} placeholder="2007" />
          </div>
          <Input label="URL da capa" value={form.coverUrl} onChange={(e) => setForm({ ...form, coverUrl: e.target.value })} placeholder="https://exemplo.com/capa.jpg" />
          <Textarea label="Descrição" maxCount={500} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={500} placeholder="Fale um pouco sobre o livro..." />
        </div>
        <aside className="cover-preview">
          <span>Pré-visualização da capa</span>
          {form.coverUrl ? <img src={form.coverUrl} alt="Pré-visualização da capa" /> : <div>A capa será exibida aqui</div>}
        </aside>
        <footer className="modal-actions">
          <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" disabled={saving}>{saving ? "Salvando..." : "Salvar livro"}</Button>
        </footer>
      </form>
    </Modal>
  );
}
