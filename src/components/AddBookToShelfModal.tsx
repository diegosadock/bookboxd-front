import { useEffect, useMemo, useState } from "react";
import { bookService } from "../services/bookService";
import { shelfService } from "../services/shelfService";
import type { Book, Shelf } from "../services/types";
import { BookCover } from "./BookCover";
import { Button } from "./Button";
import { EmptyState } from "./EmptyState";
import { Modal } from "./Modal";

export function AddBookToShelfModal({ open, shelf, onClose, onSaved }: { open: boolean; shelf: Shelf | null; onClose: () => void; onSaved: () => void }) {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const shelfBookIds = useMemo(() => new Set(shelf?.books.map((book) => book.publicId)), [shelf]);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    bookService.list(0, 80).then((page) => setBooks(page.content)).finally(() => setLoading(false));
  }, [open]);

  async function add(book: Book) {
    if (!shelf) return;
    await shelfService.addBookToShelf(shelf.publicId, book.publicId);
    onSaved();
  }

  async function remove(book: Book) {
    if (!shelf) return;
    await shelfService.removeBookFromShelf(shelf.publicId, book.publicId);
    onSaved();
  }

  return (
    <Modal open={open && Boolean(shelf)} onClose={onClose} title="Adicionar Livro à Estante" subtitle={shelf?.name} wide>
      <div className="book-picker">
        {loading && <p>Carregando livros...</p>}
        {!loading && books.length === 0 && <EmptyState title="Nenhum livro cadastrado" description="Crie livros em Explorar antes de adicioná-los à estante." />}
        {books.map((book) => {
          const selected = shelfBookIds.has(book.publicId);
          return (
            <article key={book.publicId} className="picker-row">
              <BookCover src={book.coverUrl} title={book.title} />
              <div><strong>{book.title}</strong><span>{book.author}</span></div>
              <Button variant={selected ? "danger" : "secondary"} onClick={() => selected ? void remove(book) : void add(book)}>
                {selected ? "Remover" : "Adicionar"}
              </Button>
            </article>
          );
        })}
      </div>
    </Modal>
  );
}
