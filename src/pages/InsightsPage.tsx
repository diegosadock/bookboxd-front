import { BookOpen, CalendarDays, Edit3, FileText, SmilePlus, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { BookCover } from "../components/BookCover";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { KpiCard } from "../components/KpiCard";
import { LoadingState } from "../components/LoadingState";
import { insightService } from "../services/insightService";
import { readingLogService } from "../services/readingLogService";
import { moodLabel, statusLabel } from "../utils/labels";
import { useAsync } from "../utils/useAsync";

const moodIcons: Record<string, string> = {
  EXCITED: "🤩",
  CURIOUS: "🤔",
  REFLECTIVE: "💭",
  EMOTIONAL: "🥹",
  INSPIRED: "✨",
  RELAXED: "😊",
  CONFUSED: "🌀",
  BORED: "😐",
  TENSE: "🎯",
  SAD: "😢",
  HAPPY: "😁",
  SHOCKED: "😮"
};

export function InsightsPage() {
  const insights = useAsync(() => insightService.getInsights(), []);
  const logs = useAsync(() => readingLogService.myBooks(), []);

  if (insights.loading || logs.loading) return <LoadingState />;
  if (insights.error) return <ErrorState message={insights.error} onRetry={insights.reload} />;

  const insight = insights.data!;
  const allLogs = logs.data ?? [];
  const hasData = insight.stats.booksRead || insight.stats.reviewsWritten || Object.keys(insight.statusBreakdown).length || allLogs.length;
  const maxPages = Math.max(1, ...insight.monthlyActivity.map((item) => item.pages));
  const totalStatus = Math.max(1, Object.values(insight.statusBreakdown).reduce((sum, value) => sum + value, 0));
  const statusSlices = Object.entries(insight.statusBreakdown);
  let start = 0;
  const colors = ["#ffc44d", "#4ea4ff", "#6f8dc8", "#a477ff", "#ff5b4e", "#26d4d0"];
  const gradient = statusSlices.length
    ? statusSlices.map(([, value], index) => {
        const percent = (value / totalStatus) * 100;
        const slice = `${colors[index % colors.length]} ${start}% ${start + percent}%`;
        start += percent;
        return slice;
      }).join(", ")
    : "#23364f 0 100%";

  return (
    <section className="page-content">
      <div className="page-heading">
        <div>
          <h1>Insights</h1>
          <p>Explore seus hábitos de leitura e acompanhe sua jornada.</p>
        </div>
        <div className="period-chip"><CalendarDays size={17} /> Este ano</div>
      </div>

      {!hasData ? (
        <EmptyState title="Insights ainda vazios" description="Os gráficos aparecerão conforme você salvar leituras, notas, humores e resenhas." />
      ) : (
        <>
          <div className="kpi-grid insight-kpis">
            <KpiCard icon={<BookOpen />} label="Livros lidos" value={insight.stats.booksRead} hint="+ dados reais" />
            <KpiCard icon={<FileText />} label="Páginas lidas" value={insight.stats.pagesRead} />
            <KpiCard icon={<Edit3 />} label="Resenhas escritas" value={insight.stats.reviewsWritten} />
            <KpiCard icon={<Star />} label="Nota média" value={insight.stats.averageRating.toFixed(1).replace(".", ",")} />
          </div>

          <div className="insight-grid">
            <article className="panel chart-panel monthly-panel">
              <header><h2>Atividade mensal</h2><Link to="/my-books">Ver detalhes</Link></header>
              <div className="chart-legend"><span className="gold-dot" /> Livros lidos <span className="muted-dot" /> Páginas lidas</div>
              <div className="bar-chart">
                {insight.monthlyActivity.map((item) => <div key={item.month}><span style={{ height: `${Math.max(7, (item.pages / maxPages) * 100)}%` }} /><small>{item.month}</small></div>)}
              </div>
            </article>

            <article className="panel status-donut-panel">
              <header><h2>Leitura por status</h2><Link to="/my-books">Ver detalhes</Link></header>
              <div className="donut-layout">
                <div className="donut" style={{ background: `conic-gradient(${gradient})` }}><strong>{allLogs.length}</strong><span>livros</span></div>
                <div className="donut-list">
                  {statusSlices.length ? statusSlices.map(([key, value], index) => (
                    <p key={key}><i style={{ background: colors[index % colors.length] }} /> <span>{statusLabel[key as keyof typeof statusLabel] ?? key}</span><strong>{Math.round((value / totalStatus) * 100)}%</strong></p>
                  )) : <span className="muted">Sem status registrados.</span>}
                </div>
              </div>
            </article>

            <article className="panel mood-panel">
              <header><h2>Leitura por humor</h2><Link to="/reviews">Ver detalhes</Link></header>
              <div className="mood-grid">
                {Object.entries(insight.moodBreakdown).length ? Object.entries(insight.moodBreakdown).map(([key, value]) => (
                  <div className="mood-card" key={key}>
                    <b>{moodIcons[key] ?? "🙂"}</b>
                    <span>{moodLabel[key as keyof typeof moodLabel] ?? key}</span>
                    <strong>{value}</strong>
                    <small>{value === 1 ? "livro" : "livros"}</small>
                  </div>
                )) : <EmptyState title="Sem humores" description="Marque o humor da leitura para enriquecer este painel." />}
              </div>
            </article>

            <article className="panel insight-books-panel">
              <header><h2>Livros recentes nos insights</h2><Link to="/my-books">Ver todos</Link></header>
              {allLogs.length ? (
                <div className="insight-cover-row">
                  {allLogs.slice(0, 6).map((log) => <BookCover key={log.publicId} src={log.book.coverUrl} title={log.book.title} />)}
                </div>
              ) : (
                <div className="insight-empty-icon"><SmilePlus size={42} /><span>Registre leituras para ver capas aqui.</span></div>
              )}
            </article>
          </div>
        </>
      )}
    </section>
  );
}
