import { Plus } from "lucide-react";
import type { Book } from "../services/types";
import { Button } from "./Button";
import { BookCover } from "./BookCover";
import { Stars } from "./Stars";

export function BookCard({ book, onAdd }: { book: Book; onAdd: (book: Book) => void }) {
  return (
    <article className="book-card">
      <BookCover src={book.coverUrl} title={book.title} />
      <div className="book-card-body">
        <h3>{book.title}</h3>
        <p>{book.author}</p>
        <div className="book-meta">
          <Stars value={Math.round(book.averageRating || 0)} />
          <span>{book.averageRating ? book.averageRating.toFixed(1).replace(".", ",") : "Sem nota"}</span>
        </div>
        <p className="book-description">{book.description || "Sem descrição cadastrada."}</p>
      </div>
      <Button variant="secondary" onClick={() => onAdd(book)}>
        <Plus size={16} /> Adicionar aos meus livros
      </Button>
    </article>
  );
}
