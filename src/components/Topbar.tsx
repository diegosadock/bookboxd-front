import { Bell, Search } from "lucide-react";
import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Topbar() {
  const [q, setQ] = useState("");
  const navigate = useNavigate();
  const { user } = useAuth();

  function submit(event: FormEvent) {
    event.preventDefault();
    navigate(`/explore${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
  }

  return (
    <header className="topbar">
      <form className="top-search" onSubmit={submit}>
        <Search size={18} />
        <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Buscar livros, autores, estantes..." />
      </form>
      <button type="button" className="icon-button" onClick={() => alert("Nenhuma notificação nova.")} aria-label="Notificações">
        <Bell size={19} />
        <span />
      </button>
      <button type="button" className="avatar" onClick={() => navigate("/profile")} aria-label="Abrir perfil">
        {user?.name?.[0]?.toUpperCase() || "L"}
      </button>
    </header>
  );
}
