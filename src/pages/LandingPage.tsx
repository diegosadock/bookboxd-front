import { ArrowRight, BookOpen, CheckCircle2, Library, Star, TrendingUp } from "lucide-react";
import { Link } from "react-router-dom";
import { Brand } from "../components/Brand";
import { Button } from "../components/Button";

export function LandingPage() {
  return (
    <div className="public-page landing">
      <header className="landing-header">
        <Brand />
        <nav>
          <a href="#recursos">Recursos</a>
          <a href="#funcionalidades">Funcionalidades</a>
          <a href="#planos">Planos</a>
          <a href="#sobre">Sobre</a>
          <a href="#blog">Blog</a>
        </nav>
        <div>
          <Link to="/login"><Button variant="secondary">Entrar</Button></Link>
          <Link to="/register"><Button>Criar conta</Button></Link>
        </div>
      </header>

      <main className="landing-main">
        <section className="hero">
          <div>
            <span className="eyebrow"><Star size={14} /> Feito para leitores apaixonados</span>
            <h1>Organize suas leituras, avalie livros e monte sua biblioteca pessoal.</h1>
            <p>O Bookboxd é o seu espaço para registrar cada livro, acompanhar seu progresso e transformar leitura em hábito.</p>
            <div className="hero-actions">
              <Link to="/register"><Button>Começar agora <ArrowRight size={18} /></Button></Link>
              <Link to="/explore"><Button variant="secondary">Explorar plataforma</Button></Link>
            </div>
            <ul className="hero-trust">
              <li><CheckCircle2 size={17} /> 100% gratuito</li>
              <li><CheckCircle2 size={17} /> Sessão segura</li>
              <li><CheckCircle2 size={17} /> Web responsivo</li>
            </ul>
          </div>

          <div className="dashboard-preview" aria-label="Prévia do dashboard">
            <div className="preview-top"><span /> <span /> <span /></div>
            <div className="preview-grid">
              <article><BookOpen /> <strong>Lendo atualmente</strong><p>Atualize status, nota e resenha.</p></article>
              <article><TrendingUp /> <strong>Meta de leitura</strong><p>Acompanhe estatísticas reais.</p></article>
              <article><Library /> <strong>Estantes</strong><p>Crie coleções personalizadas.</p></article>
              <article><Star /> <strong>Avaliações</strong><p>Registre suas impressões.</p></article>
            </div>
          </div>
        </section>

        <section id="recursos" className="feature-strip">
          <article><BookOpen /> <h3>Organize suas leituras</h3><p>Acompanhe lidos, desejados, pausados e releituras.</p></article>
          <article><Star /> <h3>Avalie e escreva resenhas</h3><p>Compartilhe notas, humores e pensamentos.</p></article>
          <article><Library /> <h3>Monte suas estantes</h3><p>Separe livros por tema, objetivo ou momento.</p></article>
          <article><TrendingUp /> <h3>Acompanhe insights</h3><p>Veja estatísticas conforme registra leituras reais.</p></article>
        </section>

        <section className="final-cta">
          <BookOpen size={54} />
          <div>
            <h2>Pronto para transformar sua experiência de leitura?</h2>
            <p>Comece registrando seu primeiro livro e deixe o Bookboxd cuidar da organização.</p>
          </div>
          <Link to="/register"><Button>Começar agora <ArrowRight size={18} /></Button></Link>
        </section>
      </main>
    </div>
  );
}
