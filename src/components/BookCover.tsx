import { BookOpen } from "lucide-react";

export function BookCover({ src, title, large = false }: { src?: string | null; title: string; large?: boolean }) {
  return (
    <div className={`book-cover ${large ? "book-cover-large" : ""}`}>
      {src ? <img src={src} alt={`Capa de ${title}`} /> : <BookOpen size={large ? 42 : 28} />}
    </div>
  );
}
