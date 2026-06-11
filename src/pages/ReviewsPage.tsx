import { CalendarDays, CheckCircle2, Filter, MoreHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { BookCover } from "../components/BookCover";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { Stars } from "../components/Stars";
import { readingLogService } from "../services/readingLogService";
import { formatDate, formatRating, statusLabel } from "../utils/labels";
import { useAsync } from "../utils/useAsync";

export function ReviewsPage() {
  const { data, loading, error, reload } = useAsync(() => readingLogService.myBooks(), []);
  const reviews = (data ?? []).filter((log) => Boolean(log.rating) || Boolean(log.review?.trim()));

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <h1>Avaliações</h1>
          <p>Notas e resenhas que você registrou nas suas leituras.</p>
        </div>
        <Button variant="secondary" onClick={reload}><Filter size={16} /> Atualizar</Button>
      </div>

      {reviews.length > 0 && <p className="result-count">Mostrando {reviews.length} avaliação(ões)</p>}

      {reviews.length === 0 ? (
        <EmptyState title="Nenhuma avaliação registrada" description="Dê uma nota ou escreva uma resenha em Meus Livros para aparecer aqui." action={<Link to="/my-books"><Button>Adicionar avaliação</Button></Link>} />
      ) : (
        <div className="review-list">
          {reviews.map((log) => (
            <article className="review-card" key={log.publicId}>
              <BookCover src={log.book.coverUrl} title={log.book.title} large />
              <div className="review-main">
                <h2>{log.book.title}</h2>
                <p>{log.book.author}</p>
                <div className="review-rating"><Stars value={log.rating} /> <b>{formatRating(log.rating)}</b></div>
                <p className="review-text">{log.review?.trim() || "Você avaliou este livro com nota, mas ainda não escreveu uma resenha."}</p>
                <Link to="/my-books">Editar em Meus Livros</Link>
              </div>
              <aside className="review-side">
                <Button variant="ghost" onClick={() => alert("Use Meus Livros para editar esta leitura.")} aria-label="Mais opções"><MoreHorizontal /></Button>
                <span className={`badge status-${log.status.toLowerCase()}`}><CheckCircle2 size={15} /> {statusLabel[log.status]}</span>
                <small><CalendarDays size={17} /> {formatDate(log.updatedAt)}</small>
              </aside>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
