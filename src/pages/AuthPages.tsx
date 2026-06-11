import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Lock, Mail, Star, User } from "lucide-react";
import { Brand } from "../components/Brand";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Textarea } from "../components/Textarea";
import { useAuth } from "../context/AuthContext";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/app", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login não realizado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Bem-vindo de volta" subtitle="Faça login para continuar sua jornada literária.">
      <form className="auth-form" onSubmit={submit}>
        <Input label="E-mail" icon={<Mail size={18} />} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="seu@email.com" />
        <Input label="Senha" icon={<Lock size={18} />} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Digite sua senha" />
        <div className="auth-row"><label><input type="checkbox" /> Lembrar-me</label><button type="button" onClick={() => alert("Recuperação de senha em breve.")}>Esqueci minha senha</button></div>
        {error && <p className="form-error">{error}</p>}
        <Button block disabled={loading}>{loading ? "Entrando..." : "Entrar"}</Button>
        <p className="auth-switch">Ainda não tem uma conta? <Link to="/register">Criar conta</Link></p>
      </form>
    </AuthLayout>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", bio: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate("/app", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cadastro não realizado.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Crie sua conta" subtitle="É rápido e fácil. Vamos começar!">
      <form className="auth-form" onSubmit={submit}>
        <Input label="Nome completo" icon={<User size={18} />} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Digite seu nome completo" />
        <Input label="E-mail" icon={<Mail size={18} />} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="Digite seu melhor e-mail" />
        <Input label="Senha" icon={<Lock size={18} />} type="password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required placeholder="Crie uma senha segura" />
        <Textarea label="Bio" maxCount={160} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} maxLength={160} placeholder="Conte um pouco sobre você" />
        {error && <p className="form-error">{error}</p>}
        <Button block disabled={loading}>{loading ? "Criando..." : "Criar conta"}</Button>
        <p className="auth-switch">Já tem uma conta? <Link to="/login">Já tenho conta</Link></p>
      </form>
    </AuthLayout>
  );
}

function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="auth-page">
      <section className="auth-story">
        <Brand />
        <h1>Sua jornada literária, <span>organizada e inspiradora.</span></h1>
        <p>Acompanhe leituras, defina metas, descubra livros incríveis e transforme o hábito de ler.</p>
        <div className="auth-benefits">
          <div><BookOpen /> <strong>Acompanhe suas leituras</strong><span>Registre o que você lê e veja seu progresso.</span></div>
          <div><Star /> <strong>Alcance suas metas</strong><span>Defina objetivos e mantenha sua constância.</span></div>
        </div>
      </section>
      <section className="auth-card">
        <div className="auth-icon"><BookOpen /></div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
        {children}
      </section>
    </div>
  );
}
