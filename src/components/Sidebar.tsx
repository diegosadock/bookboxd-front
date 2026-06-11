import { BarChart3, BookOpen, Compass, Home, Layers3, LogOut, Settings, Star, User, Library, Crown } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { readingLogService } from "../services/readingLogService";
import type { ReadingLog } from "../services/types";
import { Brand } from "./Brand";
import { BookCover } from "./BookCover";
import { Button } from "./Button";

const links = [
  { to: "/app", label: "Início", icon: Home },
  { to: "/my-books", label: "Meus Livros", icon: BookOpen },
  { to: "/shelves", label: "Estantes", icon: Library },
  { to: "/reviews", label: "Avaliações", icon: Star },
  { to: "/explore", label: "Explorar", icon: Compass },
  { to: "/insights", label: "Insights", icon: BarChart3 },
  { to: "/profile", label: "Perfil", icon: User }
];

export function Sidebar() {
  const { logout } = useAuth();
  const [reading, setReading] = useState<ReadingLog | null>(null);

  async function loadReadingNow() {
    try {
      const logs = await readingLogService.myBooks();
      setReading(logs.find((log) => log.status === "READING") ?? null);
    } catch {
      setReading(null);
    }
  }

  useEffect(() => {
    void loadReadingNow();
    const handler = () => void loadReadingNow();
    window.addEventListener("bookboxd:data-changed", handler);
    return () => window.removeEventListener("bookboxd:data-changed", handler);
  }, []);

  return (
    <aside className="sidebar">
      <Brand compact />
      <nav>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => (isActive ? "active" : "")}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}
      </nav>

      <div className="reading-now">
        <strong>Lendo no momento</strong>
        <div className="mini-book">
          {reading ? <BookCover src={reading.book.coverUrl} title={reading.book.title} /> : <div className="mini-cover"><BookOpen size={20} /></div>}
          <div>
            <span>{reading?.book.title ?? "Continue sua leitura"}</span>
            <small>{reading?.book.author ?? "Atualize seu progresso"}</small>
          </div>
        </div>
        <NavLink to="/my-books" className="small-action">Atualizar progresso</NavLink>
      </div>

      <div className="premium-card">
        <Crown size={20} />
        <h3>Seja Premium</h3>
        <p>Desbloqueie insights avançados e estantes personalizadas.</p>
        <Button onClick={() => alert("Premium em breve.")}>Upgrade agora</Button>
      </div>

      <div className="sidebar-bottom">
        <button type="button" onClick={() => alert("Configurações em breve.")}>
          <Settings size={18} /> Configurações
        </button>
        <button type="button" onClick={() => void logout()}>
          <LogOut size={18} /> Sair
        </button>
      </div>
    </aside>
  );
}
