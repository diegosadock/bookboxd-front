import { BookOpen, CheckCircle2, Edit3, Eye, Plus, Star, Trash2, Bookmark } from "lucide-react";
import { useState } from "react";
import { AddBookToShelfModal } from "../components/AddBookToShelfModal";
import { BookCover } from "../components/BookCover";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { Modal } from "../components/Modal";
import { ShelfFormModal } from "../components/ShelfFormModal";
import { Toast } from "../components/Toast";
import { shelfService } from "../services/shelfService";
import type { Shelf } from "../services/types";
import { useAsync } from "../utils/useAsync";
import { shelfDescription, shelfTitle } from "../utils/shelves";

export function ShelvesPage() {
  const { data, loading, error, reload, setData } = useAsync(() => shelfService.list(), []);
  const [editing, setEditing] = useState<Shelf | null>(null);
  const [viewing, setViewing] = useState<Shelf | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [addingBooks, setAddingBooks] = useState<Shelf | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const shelves = data ?? [];

  async function remove(shelf: Shelf) {
    if (!window.confirm(`Excluir a estante "${shelf.name}"?`)) return;
    await shelfService.remove(shelf.publicId);
    setToast("Estante excluída.");
    await reload();
  }

  async function removeBookFromShelf(shelf: Shelf, bookId: string) {
    await shelfService.removeBookFromShelf(shelf.publicId, bookId);
    setToast("Livro removido da estante.");
    setViewing((current) => current ? { ...current, books: current.books.filter((book) => book.publicId !== bookId), bookCount: Math.max(0, current.bookCount - 1) } : current);
    await reload();
  }

  async function refreshShelves(focusShelfId?: string) {
    const updated = await shelfService.list();
    setData(updated);
    if (focusShelfId) {
      setViewing(updated.find((shelf) => shelf.publicId === focusShelfId) ?? null);
      setAddingBooks(updated.find((shelf) => shelf.publicId === focusShelfId) ?? null);
    }
  }

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <section className="page-content">
      <Toast message={toast} />
      <div className="page-heading">
        <div><h1>Estantes</h1><p>Organize seus livros nas suas estantes personalizadas.</p></div>
        <Button onClick={() => { setEditing(null); setFormOpen(true); }}><Plus size={16} /> Criar nova estante</Button>
      </div>

      {shelves.length === 0 ? (
        <EmptyState title="Nenhuma estante criada" description="Crie sua primeira coleção para organizar seus livros." action={<Button onClick={() => setFormOpen(true)}>Criar estante</Button>} />
      ) : (
        <div className="shelf-grid">
          {shelves.map((shelf) => (
            <article className="shelf-card" key={shelf.publicId}>
              <header><div className="shelf-icon"><ShelfIcon name={shelf.name} /></div><div><h2>{shelfTitle(shelf.name)}</h2><p>{shelfDescription(shelf.name, shelf.description)}</p></div></header>
              <span>{shelf.bookCount} livro(s)</span>
              <div className="cover-row">
                {shelf.books.slice(0, 4).map((book) => <BookCover key={book.publicId} src={book.coverUrl} title={book.title} />)}
                {shelf.bookCount > 4 && <div className="more-books">+{shelf.bookCount - 4}</div>}
              </div>
              <footer>
                <Button variant="secondary" onClick={() => setViewing(shelf)}><Eye size={15} /> Ver livros</Button>
                <Button variant="secondary" onClick={() => setAddingBooks(shelf)}><Plus size={15} /> Adicionar livro</Button>
                <Button variant="secondary" onClick={() => { setEditing(shelf); setFormOpen(true); }}><Edit3 size={15} /> Editar</Button>
                <Button variant="danger" onClick={() => void remove(shelf)}><Trash2 size={15} /> Excluir</Button>
              </footer>
            </article>
          ))}
        </div>
      )}

      <ShelfFormModal open={formOpen} shelf={editing} onClose={() => setFormOpen(false)} onSaved={async () => { setToast("Estante salva."); await refreshShelves(); }} />
      <AddBookToShelfModal open={Boolean(addingBooks)} shelf={addingBooks} onClose={() => setAddingBooks(null)} onSaved={async () => { setToast("Estante atualizada."); await refreshShelves(addingBooks?.publicId); }} />
      <Modal open={Boolean(viewing)} title={viewing ? shelfTitle(viewing.name) : "Estante"} subtitle={viewing ? shelfDescription(viewing.name, viewing.description) : undefined} onClose={() => setViewing(null)} wide>
        {viewing && (
          <div className="shelf-detail">
            <div className="shelf-detail-head">
              <strong>{viewing.bookCount} livro(s) nesta estante</strong>
              <Button onClick={() => setAddingBooks(viewing)}><Plus size={16} /> Adicionar livro</Button>
            </div>
            {viewing.books.length === 0 ? (
              <EmptyState title="Estante vazia" description="Adicione livros para montar esta coleção." action={<Button onClick={() => setAddingBooks(viewing)}>Adicionar livro</Button>} />
            ) : (
              <div className="shelf-book-grid">
                {viewing.books.map((book) => (
                  <article key={book.publicId}>
                    <BookCover src={book.coverUrl} title={book.title} large />
                    <div>
                      <h3>{book.title}</h3>
                      <p>{book.author}</p>
                      <small>{book.publicationYear ?? "Ano não informado"}</small>
                    </div>
                    <Button variant="danger" onClick={() => void removeBookFromShelf(viewing, book.publicId)}><Trash2 size={15} /> Remover</Button>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </section>
  );
}

function ShelfIcon({ name }: { name: string }) {
  const normalized = name.trim().toLowerCase();
  if (normalized.includes("favor")) return <Star size={28} />;
  if (normalized.includes("want") || normalized.includes("quero")) return <Bookmark size={28} />;
  if (normalized.includes("reading") || normalized.includes("lendo")) return <BookOpen size={28} />;
  if (normalized.includes("finished") || normalized.includes("finalizado")) return <CheckCircle2 size={28} />;
  return <BookOpen size={28} />;
}
