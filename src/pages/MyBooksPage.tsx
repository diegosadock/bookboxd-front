import { Edit3, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookCover } from "../components/BookCover";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { ReadingLogModal } from "../components/ReadingLogModal";
import { Stars } from "../components/Stars";
import { Toast } from "../components/Toast";
import { readingLogService } from "../services/readingLogService";
import type { ReadingLog, ReadingStatus } from "../services/types";
import { formatRating, moodLabel, statusLabel } from "../utils/labels";
import { useAsync } from "../utils/useAsync";

const filters: Array<{ value: "ALL" | ReadingStatus; label: string }> = [
  { value: "ALL", label: "Todos" },
  { value: "WANT_TO_READ", label: "Quero ler" },
  { value: "READING", label: "Lendo" },
  { value: "FINISHED", label: "Finalizados" },
  { value: "PAUSED", label: "Pausados" },
  { value: "DROPPED", label: "Abandonados" },
  { value: "REREADING", label: "Reler" }
];

export function MyBooksPage() {
  const { data, loading, error, reload } = useAsync(() => readingLogService.myBooks(), []);
  const [filter, setFilter] = useState<"ALL" | ReadingStatus>("ALL");
  const [editing, setEditing] = useState<ReadingLog | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const logs = data ?? [];
  const visible = useMemo(() => filter === "ALL" ? logs : logs.filter((log) => log.status === filter), [logs, filter]);

  async function remove(log: ReadingLog) {
    if (!window.confirm(`Remover "${log.book.title}" dos seus livros?`)) return;
    await readingLogService.remove(log.publicId);
    setToast("Leitura removida.");
    await reload();
  }

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <section className="page-content">
      <Toast message={toast} />
      <div className="page-heading">
        <div><h1>Meus Livros</h1><p>Sua biblioteca pessoal. Organize, acompanhe e redescubra suas leituras.</p></div>
        <Link to="/explore"><Button><Plus size={16} /> Adicionar livro</Button></Link>
      </div>

      <div className="filter-pills">{filters.map((item) => <button key={item.value} className={filter === item.value ? "active" : ""} onClick={() => setFilter(item.value)}>{item.label}</button>)}</div>

      {visible.length === 0 ? (
        <EmptyState title="Nenhum livro por aqui" description="Comece adicionando seu primeiro livro para organizar suas leituras." action={<Link to="/explore"><Button>Explorar livros</Button></Link>} />
      ) : (
        <div className="table-card">
          <div className="book-table head"><span>Livro</span><span>Status</span><span>Nota</span><span>Humor</span><span>Ações</span></div>
          {visible.map((log) => (
            <article className="book-table" key={log.publicId}>
              <div className="table-book"><BookCover src={log.book.coverUrl} title={log.book.title} /><div><strong>{log.book.title}</strong><small>{log.book.author}</small></div></div>
              <span className={`badge status-${log.status.toLowerCase()}`}>{statusLabel[log.status]}</span>
              <span>{log.rating ? <><Stars value={log.rating} /> {formatRating(log.rating)}</> : "Sem nota"}</span>
              <span>{log.mood ? moodLabel[log.mood] : "Sem humor"}</span>
              <div className="action-row">
                <Button variant="secondary" onClick={() => setEditing(log)} aria-label="Editar leitura"><Edit3 size={16} /></Button>
                <Button variant="danger" onClick={() => void remove(log)} aria-label="Remover leitura"><Trash2 size={16} /></Button>
              </div>
            </article>
          ))}
        </div>
      )}

      <ReadingLogModal open={Boolean(editing)} log={editing} onClose={() => setEditing(null)} onSaved={async () => { setToast("Leitura atualizada."); await reload(); }} />
    </section>
  );
}
