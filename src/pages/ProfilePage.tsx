import { BookOpen, CalendarDays, Edit3, Heart, MapPin, Share2, ShieldCheck, Star } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { BookCover } from "../components/BookCover";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { KpiCard } from "../components/KpiCard";
import { LoadingState } from "../components/LoadingState";
import { ProfileEditModal } from "../components/ProfileEditModal";
import { Stars } from "../components/Stars";
import { Toast } from "../components/Toast";
import { profileService } from "../services/profileService";
import { readingLogService } from "../services/readingLogService";
import { formatDate } from "../utils/labels";
import { shelfTitle } from "../utils/shelves";
import { useAsync } from "../utils/useAsync";

export function ProfilePage() {
  const profileQuery = useAsync(() => profileService.getProfile(), []);
  const logsQuery = useAsync(() => readingLogService.myBooks(), []);
  const [editOpen, setEditOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  if (profileQuery.loading || logsQuery.loading) return <LoadingState />;
  if (profileQuery.error) return <ErrorState message={profileQuery.error} onRetry={profileQuery.reload} />;

  const profile = profileQuery.data!;
  const logs = logsQuery.data ?? [];
  const evaluated = logs.filter((log) => log.rating || log.review?.trim());
  const favorite = logs.find((log) => log.favorite) ?? logs.find((log) => log.rating) ?? logs[0];

  async function reloadAll() {
    await Promise.all([profileQuery.reload(), logsQuery.reload()]);
  }

  return (
    <section className="page-content">
      <Toast message={toast} />
      <div className="page-heading">
        <div>
          <h1>Meu perfil</h1>
          <p>Seu espaço pessoal no Bookboxd.</p>
        </div>
      </div>

      <section className="profile-hero panel">
        <div className="profile-avatar-wrap">
          <div className="profile-avatar">{profile.user.name[0]?.toUpperCase()}</div>
          <span><ShieldCheck size={15} /> Premium</span>
        </div>
        <div className="profile-copy">
          <h2>{profile.user.name}</h2>
          <p className="profile-handle">@{profile.user.email.split("@")[0]} · {profile.user.email}</p>
          <p>{profile.user.bio || "Adicione uma bio para contar um pouco sobre sua vida de leitor."}</p>
          <div className="profile-facts">
            <span><CalendarDays size={16} /> Membro desde {formatDate(profile.user.createdAt)}</span>
            <span><MapPin size={16} /> Brasil</span>
            <span><BookOpen size={16} /> Leitor em evolução</span>
          </div>
        </div>
        <aside className="profile-featured-book">
          <div className="quote-mark">“</div>
          <p>Um livro bem escolhido pode mudar o destino de uma alma.</p>
          <span>Livro em destaque</span>
          {favorite ? (
            <div className="featured-book-row">
              <BookCover src={favorite.book.coverUrl} title={favorite.book.title} />
              <div>
                <strong>{favorite.book.title}</strong>
                <small>{favorite.book.author}</small>
                <Stars value={favorite.rating} />
              </div>
            </div>
          ) : <small>Nenhum livro salvo ainda.</small>}
        </aside>
        <div className="profile-actions">
          <Button onClick={() => setEditOpen(true)}><Edit3 size={16} /> Editar perfil</Button>
          <Button variant="secondary" onClick={() => navigator.clipboard?.writeText(window.location.href).then(() => setToast("Link do perfil copiado."))}><Share2 size={16} /> Compartilhar perfil</Button>
        </div>
      </section>

      <div className="kpi-grid">
        <KpiCard icon={<BookOpen />} label="Livros lidos" value={profile.stats.booksRead} />
        <KpiCard icon={<Edit3 />} label="Avaliações feitas" value={evaluated.length} />
        <KpiCard icon={<Star />} label="Nota média" value={profile.stats.averageRating.toFixed(1).replace(".", ",")} />
        <KpiCard icon={<Heart />} label="Favoritos" value={profile.stats.favoriteBooks} />
      </div>

      <div className="profile-lower-grid">
        <section className="panel profile-reviews">
          <header><h2>Avaliações recentes</h2><Link to="/reviews">Ver todas</Link></header>
          {evaluated.length ? (
            <div className="profile-review-grid">
              {evaluated.slice(0, 3).map((log) => (
                <article key={log.publicId}>
                  <BookCover src={log.book.coverUrl} title={log.book.title} />
                  <div>
                    <strong>{log.book.title}</strong>
                    <small>{log.book.author}</small>
                    <Stars value={log.rating} />
                    <p>{log.review?.trim() || "Avaliado sem resenha escrita."}</p>
                  </div>
                </article>
              ))}
            </div>
          ) : <EmptyState title="Sem avaliações" description="Suas notas e resenhas recentes aparecerão aqui." />}
        </section>

        <section className="panel shelf-list-panel">
          <header><h2>Estantes favoritas</h2><Link to="/shelves">Ver todas</Link></header>
          {profile.shelves.length ? profile.shelves.slice(0, 5).map((shelf) => (
            <article className="profile-shelf-row" key={shelf.publicId}>
              <div><BookOpen size={20} /></div>
              <p><strong>{shelfTitle(shelf.name)}</strong><span>{shelf.bookCount} livro(s)</span></p>
              <div className="profile-shelf-covers">{shelf.books.slice(0, 3).map((book) => <BookCover key={book.publicId} src={book.coverUrl} title={book.title} />)}</div>
            </article>
          )) : <EmptyState title="Sem estantes" description="Crie estantes para destacar suas coleções." />}
        </section>
      </div>

      <ProfileEditModal open={editOpen} onClose={() => setEditOpen(false)} onSaved={async () => { setToast("Perfil atualizado."); await reloadAll(); }} />
    </section>
  );
}
