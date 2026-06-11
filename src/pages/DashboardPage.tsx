import { BookOpen, Check, Clock3, Edit3, Flame, Heart, Plus, Star, TrendingUp } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { BookCover } from "../components/BookCover";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { KpiCard } from "../components/KpiCard";
import { LoadingState } from "../components/LoadingState";
import { Stars } from "../components/Stars";
import { useAuth } from "../context/AuthContext";
import { insightService } from "../services/insightService";
import { readingLogService } from "../services/readingLogService";
import type { ReadingLog } from "../services/types";
import { firstName, formatDate, formatRating, moodLabel, statusLabel } from "../utils/labels";
import { useAsync } from "../utils/useAsync";

export function DashboardPage() {
  const { user } = useAuth();
  const logs = useAsync(() => readingLogService.myBooks(), []);
  const insights = useAsync(() => insightService.getInsights(), []);

  useEffect(() => {
    const handler = () => {
      void logs.reload();
      void insights.reload();
    };
    window.addEventListener("bookboxd:data-changed", handler);
    return () => window.removeEventListener("bookboxd:data-changed", handler);
  }, [logs.reload, insights.reload]);

  if (logs.loading || insights.loading) return <LoadingState />;
  if (logs.error) return <ErrorState message={logs.error} onRetry={logs.reload} />;

  const allLogs = logs.data ?? [];
  const reading = allLogs.find((log) => log.status === "READING");
  const evaluated = allLogs.filter((log) => log.rating || log.review?.trim()).slice(0, 4);
  const favorites = allLogs.filter((log) => log.favorite).slice(0, 4);
  const wantToRead = allLogs.filter((log) => log.status === "WANT_TO_READ").slice(0, 5);
  const stats = insights.data?.stats;
  const monthlyBooks = insights.data?.monthlyActivity.reduce((sum, item) => sum + item.books, 0) ?? 0;
  const goalPercent = Math.min(100, Math.round(((stats?.booksRead ?? 0) / Math.max(12, stats?.booksRead ?? 0, allLogs.length || 1)) * 100));

  return (
    <section className="page-content dashboard-page">
      <div className="page-heading">
        <div>
          <h1>Bem-vindo de volta, {firstName(user?.name)}</h1>
          <p>Aqui está o que está acontecendo com sua jornada de leitura.</p>
        </div>
        <Link to="/explore"><Button><Plus size={16} /> Adicionar livro</Button></Link>
      </div>

      <div className="dashboard-grid">
        <article className="panel current-reading">
          <header><h2>Lendo atualmente</h2><Link to="/my-books">Ver todos</Link></header>
          {reading ? <ReadingHero log={reading} /> : <EmptyState title="Nenhum livro em leitura" description="Adicione um livro como Lendo para acompanhar aqui." action={<Link to="/explore"><Button variant="secondary">Explorar livros</Button></Link>} />}
        </article>

        <article className="panel goal-panel visual-goal">
          <header><h2>Meta de leitura</h2><Link to="/insights">Ver detalhes</Link></header>
          <div className="goal-ring" style={{ background: `conic-gradient(var(--gold) ${goalPercent}%, rgba(255,255,255,.10) 0)` }}>
            <strong>{stats?.booksRead ?? 0}</strong>
            <span>livros</span>
          </div>
          <p>{goalPercent}% da sua meta visual</p>
        </article>

        <article className="panel streak-panel visual-streak">
          <header><h2>Sequência de leitura</h2><Flame size={18} /></header>
          <strong>{stats?.readingStreak ?? 0}</strong>
          <p>dias consecutivos</p>
          <div className="streak-days">{["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((day, index) => <span key={day} className={index < Math.min(7, stats?.readingStreak ?? 0) ? "done" : ""}>{index < Math.min(7, stats?.readingStreak ?? 0) ? <Check size={12} /> : null}<small>{day}</small></span>)}</div>
        </article>
      </div>

      <div className="kpi-grid">
        <KpiCard icon={<BookOpen />} value={stats?.booksRead ?? 0} label="Livros lidos" hint={`${monthlyBooks} este ano`} />
        <KpiCard icon={<Edit3 />} value={evaluated.length} label="Avaliações feitas" hint="Notas e resenhas" />
        <KpiCard icon={<Star />} value={(stats?.averageRating ?? 0).toFixed(1).replace(".", ",")} label="Nota média" />
        <KpiCard icon={<Clock3 />} value={allLogs.length} label="Total de registros" />
      </div>

      <div className="dashboard-visual-grid">
        <ActivityPanel logs={allLogs.slice(0, 5)} />
        <InsightPanel moods={insights.data?.moodBreakdown ?? {}} />
        <CoverPanel title="Livros favoritos" logs={favorites} empty="Marque livros como favoritos para vê-los aqui." action="/my-books" />
        <WantPanel logs={wantToRead} />
      </div>

      <section className="panel dashboard-reviews-strip">
        <header><h2>Avaliações recentes</h2><Link to="/reviews">Ver todas</Link></header>
        {evaluated.length ? (
          <div className="dashboard-review-grid">
            {evaluated.map((log) => (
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
        ) : <EmptyState title="Sem avaliações por enquanto" description="Dê uma nota ou escreva uma resenha para aparecer aqui." />}
      </section>
    </section>
  );
}

function ReadingHero({ log }: { log: ReadingLog }) {
  return (
    <div className="reading-card">
      <BookCover src={log.book.coverUrl} title={log.book.title} large />
      <div>
        <h3>{log.book.title}</h3>
        <p>{log.book.author}</p>
        <span>{statusLabel[log.status]}</span>
        <div className="reading-progress"><i style={{ width: log.rating ? `${log.rating * 20}%` : "35%" }} /></div>
        <small>{log.rating ? `${formatRating(log.rating)} estrelas registradas` : "Atualize sua nota quando quiser"}</small>
      </div>
    </div>
  );
}

function ActivityPanel({ logs }: { logs: ReadingLog[] }) {
  return (
    <article className="panel dashboard-activity">
      <header><h2>Atividade recente</h2><Link to="/my-books">Ver tudo</Link></header>
      {logs.length ? logs.map((log) => (
        <div className="activity-row" key={log.publicId}>
          <BookCover src={log.book.coverUrl} title={log.book.title} />
          <div><strong>{statusLabel[log.status]}</strong><span>{log.book.title}</span></div>
          <small>{formatDate(log.updatedAt)}</small>
        </div>
      )) : <span className="muted">Suas atividades aparecerão após registrar leituras.</span>}
    </article>
  );
}

function InsightPanel({ moods }: { moods: Record<string, number> }) {
  const entries = Object.entries(moods).slice(0, 4);
  return (
    <article className="panel dashboard-insights">
      <header><h2>Insights de leitura</h2><Link to="/insights">Ver insights completos</Link></header>
      {entries.length ? entries.map(([mood, count]) => (
        <div className="insight-line" key={mood}>
          <TrendingUp size={18} />
          <span>{moodLabel[mood as keyof typeof moodLabel] ?? mood}</span>
          <strong>{count}</strong>
        </div>
      )) : <span className="muted">Os insights aparecerão após registros com humor.</span>}
    </article>
  );
}

function CoverPanel({ title, logs, empty, action }: { title: string; logs: ReadingLog[]; empty: string; action: string }) {
  return (
    <article className="panel dashboard-covers">
      <header><h2>{title}</h2><Link to={action}>Ver todos</Link></header>
      {logs.length ? <div>{logs.map((log) => <BookCover key={log.publicId} src={log.book.coverUrl} title={log.book.title} />)}</div> : <span className="muted">{empty}</span>}
    </article>
  );
}

function WantPanel({ logs }: { logs: ReadingLog[] }) {
  return (
    <article className="panel dashboard-want">
      <header><h2>Quero ler</h2><Link to="/my-books">Ver todos</Link></header>
      {logs.length ? logs.map((log) => (
        <div className="want-row" key={log.publicId}>
          <BookCover src={log.book.coverUrl} title={log.book.title} />
          <div><strong>{log.book.title}</strong><span>{log.book.author}</span></div>
          <Heart size={17} />
        </div>
      )) : <span className="muted">Adicione livros como Quero ler para montar sua fila.</span>}
    </article>
  );
}
