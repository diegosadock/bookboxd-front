import { ChevronLeft, ChevronRight, Filter, Plus, Search } from "lucide-react";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { BookCard } from "../components/BookCard";
import { BookFormModal } from "../components/BookFormModal";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { ReadingLogModal } from "../components/ReadingLogModal";
import { Select } from "../components/Select";
import { Toast } from "../components/Toast";
import { bookService } from "../services/bookService";
import type { Book, Page, ReadingLog } from "../services/types";

const sortOptions = [
  { value: "createdAt,desc", label: "Mais recentes" },
  { value: "title,asc", label: "Título A-Z" },
  { value: "author,asc", label: "Autor A-Z" },
  { value: "publicationYear,desc", label: "Publicação recente" }
];

const sizeOptions = [
  { value: "8", label: "8 por página" },
  { value: "12", label: "12 por página" },
  { value: "24", label: "24 por página" }
];

export function ExplorePage() {
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [pageData, setPageData] = useState<Page<Book> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookModalOpen, setBookModalOpen] = useState(false);
  const [readingBook, setReadingBook] = useState<Book | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const page = Number(params.get("page") ?? 0);
  const size = Number(params.get("size") ?? 12);
  const sort = params.get("sort") ?? "createdAt,desc";
  const q = params.get("q") ?? "";
  const books = pageData?.content ?? [];

  const resultLabel = useMemo(() => {
    const total = pageData?.totalElements ?? 0;
    if (!q) return `${total} livro(s) encontrado(s)`;
    return `${total} livro(s) encontrado(s) para "${q}"`;
  }, [pageData?.totalElements, q]);

  async function load(nextQ = q, nextPage = page, nextSize = size, nextSort = sort) {
    setLoading(true);
    setError("");
    try {
      const result = await bookService.explore(nextQ, nextPage, nextSize, nextSort);
      setPageData(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível buscar livros.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setQuery(q);
    void load(q, page, size, sort);
  }, [q, page, size, sort]);

  function updateParams(values: { q?: string; page?: number; size?: number; sort?: string }) {
    const next = new URLSearchParams(params);
    const nextQ = values.q ?? q;
    const nextPage = values.page ?? page;
    const nextSize = values.size ?? size;
    const nextSort = values.sort ?? sort;

    next.delete("q");
    if (nextQ.trim()) next.set("q", nextQ.trim());
    next.set("page", String(Math.max(0, nextPage)));
    next.set("size", String(nextSize));
    next.set("sort", nextSort);
    setParams(next);
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    updateParams({ q: query, page: 0 });
  }

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 2800);
  }

  return (
    <section className="page-content">
      <Toast message={toast} />
      <div className="page-heading">
        <div><h1>Explorar</h1><p>Descubra novos livros, autores e histórias para sua jornada.</p></div>
        <Button onClick={() => setBookModalOpen(true)}><Plus size={16} /> Adicionar livro</Button>
      </div>

      <form className="explore-toolbar" onSubmit={submit}>
        <div className="wide-search"><Search size={18} /><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por livro ou autor..." /></div>
        <Button type="button" variant="secondary" onClick={() => setFiltersOpen((open) => !open)}><Filter size={16} /> Filtros</Button>
      </form>

      {filtersOpen && (
        <div className="explore-filters">
          <Select label="Ordenar por" value={sort} options={sortOptions} onChange={(event) => updateParams({ sort: event.target.value, page: 0 })} />
          <Select label="Resultados" value={String(size)} options={sizeOptions} onChange={(event) => updateParams({ size: Number(event.target.value), page: 0 })} />
          <Button variant="secondary" onClick={() => { setQuery(""); setParams({ page: "0", size: "12", sort: "createdAt,desc" }); }}>Limpar filtros</Button>
        </div>
      )}

      {!loading && !error && <div className="explore-summary"><strong>{resultLabel}</strong><span>Página {(pageData?.number ?? 0) + 1} de {Math.max(1, pageData?.totalPages ?? 1)}</span></div>}

      {loading && <LoadingState />}
      {error && <ErrorState message={error} onRetry={() => void load(q, page, size, sort)} />}
      {!loading && !error && books.length === 0 && (
        <EmptyState title="Nenhum livro encontrado" description="Cadastre o primeiro livro ou ajuste os filtros da busca." action={<Button onClick={() => setBookModalOpen(true)}>Adicionar livro</Button>} />
      )}
      {!loading && !error && books.length > 0 && (
        <>
          <div className="book-grid">{books.map((book) => <BookCard key={book.publicId} book={book} onAdd={setReadingBook} />)}</div>
          <div className="pagination">
            <Button variant="secondary" disabled={page <= 0} onClick={() => updateParams({ page: page - 1 })}><ChevronLeft size={16} /> Anterior</Button>
            <span>{(pageData?.number ?? 0) + 1} / {Math.max(1, pageData?.totalPages ?? 1)}</span>
            <Button variant="secondary" disabled={(pageData?.totalPages ?? 1) <= page + 1} onClick={() => updateParams({ page: page + 1 })}>Próxima <ChevronRight size={16} /></Button>
          </div>
        </>
      )}

      <BookFormModal open={bookModalOpen} onClose={() => setBookModalOpen(false)} onSaved={() => { void load(q, page, size, sort); showToast("Livro salvo com sucesso."); }} />
      <ReadingLogModal open={Boolean(readingBook)} book={readingBook} onClose={() => setReadingBook(null)} onSaved={(_: ReadingLog) => showToast("Leitura salva nos seus livros.")} />
    </section>
  );
}
