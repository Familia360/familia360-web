import { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Heart,
  House,
  LockKeyhole,
  Menu,
  PawPrint,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  UsersRound,
  X,
} from 'lucide-react';

type LoginMode = 'login' | 'register';

type LoginDialogProps = {
  mode: LoginMode;
  onClose: () => void;
  onModeChange: (mode: LoginMode) => void;
};

const featureAreas = [
  { label: 'Família', icon: UsersRound, color: 'blue', active: true },
  { label: 'Saúde', icon: Heart, color: 'rose' },
  { label: 'Casa', icon: House, color: 'green' },
  { label: 'Carros', icon: ArrowDownRight, color: 'violet' },
  { label: 'Refeições', icon: ShoppingBasket, color: 'amber' },
  { label: 'Animais', icon: PawPrint, color: 'leaf' },
  { label: 'Documentos', icon: FileText, color: 'blue' },
  { label: 'Tarefas', icon: ClipboardCheck, color: 'mint' },
];

const upcomingItems = [
  { icon: Heart, tint: 'rose', title: 'Consulta da Leonor', detail: 'Hoje, 16:30', tag: 'Hoje' },
  { icon: CalendarDays, tint: 'blue', title: 'Aniversário do Miguel', detail: 'Sábado, 21 de junho', tag: '3 dias' },
  { icon: ClipboardCheck, tint: 'green', title: 'Preparar mochila', detail: 'Atribuída à Ana', tag: 'Tarefa' },
];

function Brand() {
  return (
    <a className="brand" href="#inicio" aria-label="Familia360, início">
      <span className="brand-mark"><House size={24} strokeWidth={2.2} /><Heart size={10} fill="currentColor" /></span>
      <span className="brand-name">familia<span>360</span><small>.pt</small></span>
    </a>
  );
}

function LoginDialog({ mode, onClose, onModeChange }: LoginDialogProps) {
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    function handleEscape(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const isRegister = mode === 'register';

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="login-dialog" role="dialog" aria-modal="true" aria-labelledby="login-title">
        <button className="icon-button dialog-close" type="button" onClick={onClose} aria-label="Fechar">
          <X size={20} />
        </button>
        <div className="dialog-brand"><Brand /></div>
        <div className="dialog-icon"><UsersRound size={23} /></div>
        <p className="eyebrow">A sua família, mais perto</p>
        <h2 id="login-title">{isRegister ? 'Comece por aqui.' : 'Que bom ter-te de volta.'}</h2>
        <p className="dialog-copy">{isRegister ? 'Crie a sua conta e organize a vida familiar num só lugar.' : 'Entre para continuar a cuidar do que importa.'}</p>
        {submitted ? (
          <div className="form-success" role="status">
            <span><Check size={18} /></span>
            <div><strong>Pedido registado</strong><p>A autenticação estará disponível em breve.</p></div>
          </div>
        ) : (
          <form className="login-form" onSubmit={(event) => { event.preventDefault(); setSubmitted(true); }}>
            {isRegister && <label>Nome<input autoComplete="name" placeholder="O seu nome" required /></label>}
            <label>Email<input type="email" autoComplete="email" placeholder="nome@email.com" required /></label>
            <label>Palavra-passe<input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} placeholder="Pelo menos 8 caracteres" minLength={8} required /></label>
            {!isRegister && <button className="forgot-link" type="button" onClick={() => setSubmitted(true)}>Esqueceu-se da palavra-passe?</button>}
            <button className="button button-primary form-submit" type="submit">{isRegister ? 'Criar conta' : 'Entrar'}<ArrowRight size={17} /></button>
          </form>
        )}
        <p className="dialog-switch">
          {isRegister ? 'Já tem conta?' : 'Ainda não tem conta?'}{' '}
          <button type="button" onClick={() => { setSubmitted(false); onModeChange(isRegister ? 'login' : 'register'); }}>{isRegister ? 'Entrar' : 'Criar conta'}</button>
        </p>
        <p className="privacy-note"><ShieldCheck size={14} /> Os dados da sua família são tratados de forma segura</p>
      </section>
    </div>
  );
}

function DashboardPreview() {
  return (
    <div className="dashboard-window" aria-label="Pré-visualização da área familiar">
      <div className="window-bar">
        <div className="window-dots"><i /><i /><i /></div>
        <span className="window-label">familia360.pt / família</span>
        <div className="avatar-stack"><span>A</span><span>M</span><b>+</b></div>
      </div>
      <div className="dashboard-body">
        <aside className="dashboard-sidebar">
          <span className="sidebar-logo"><House size={18} /></span>
          <span className="sidebar-link selected"><UsersRound size={14} /> Família</span>
          <span className="sidebar-link"><CalendarDays size={14} /> Calendário</span>
          <span className="sidebar-link"><ClipboardCheck size={14} /> Tarefas</span>
          <span className="sidebar-link"><FileText size={14} /> Documentos</span>
          <span className="sidebar-link"><LockKeyhole size={14} /> Definições</span>
        </aside>
        <div className="dashboard-content">
          <div className="dashboard-heading">
            <div><span className="dashboard-date">A SUA SEMANA</span><h3>Olá, Ana <span>✦</span></h3><p>Aqui está o que merece a sua atenção.</p></div>
            <span className="greeting-avatar">A</span>
          </div>
          <div className="summary-grid">
            <div className="summary-tile blue-tile"><CalendarDays size={18} /><strong>2</strong><span>Próximos eventos</span></div>
            <div className="summary-tile green-tile"><ClipboardCheck size={18} /><strong>5</strong><span>Tarefas pendentes</span></div>
            <div className="summary-tile peach-tile"><UsersRound size={18} /><strong>4</strong><span>Pessoas em casa</span></div>
          </div>
          <div className="event-list">
            <div className="event-list-title"><strong>Próximos momentos</strong><a href="#familia">Ver calendário <ChevronRight size={13} /></a></div>
            {upcomingItems.map((item) => {
              const Icon = item.icon;
              return <div className="event-row" key={item.title}><span className={`event-icon ${item.tint}`}><Icon size={16} /></span><span className="event-copy"><strong>{item.title}</strong><small>{item.detail}</small></span><span className={`event-tag ${item.tint}`}>{item.tag}</span></div>;
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [dialog, setDialog] = useState<LoginMode | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="site-shell" id="inicio">
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <button className="icon-button mobile-menu" type="button" aria-label={menuOpen ? 'Fechar menu' : 'Abrir menu'} onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
          <nav className={menuOpen ? 'main-nav nav-open' : 'main-nav'} aria-label="Navegação principal">
            <a href="#funcionalidades" onClick={() => setMenuOpen(false)}>Funcionalidades</a>
            <a href="#sobre" onClick={() => setMenuOpen(false)}>Sobre</a>
            <button className="button button-login" type="button" onClick={() => { setDialog('login'); setMenuOpen(false); }}>Entrar<ArrowRight size={15} /></button>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero section-wrap">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="kicker-dot" /> A casa de todos, em sintonia</div>
            <h1>Toda a sua vida familiar, <em>num só lugar.</em></h1>
            <p className="hero-description">Organize a sua casa, cuide de quem ama e mantenha tudo sob controlo, de forma simples.</p>
            <div className="hero-actions">
              <button className="button button-primary" type="button" onClick={() => setDialog('register')}>Começar gratuitamente<ArrowRight size={17} /></button>
              <a className="text-link" href="#funcionalidades">Descobrir a Familia360<ArrowDownRight size={16} /></a>
            </div>
            <div className="trust-note"><span className="trust-avatars"><i>A</i><i>M</i><i>L</i></span><span>Feita para a vida real, em família</span></div>
          </div>
          <div className="hero-visual">
            <div className="hero-photo-wrap">
              <img className="hero-photo" src="/images/familia360-family-hero.jpg" alt="Família reunida num momento descontraído em casa" />
              <div className="photo-wash" />
            </div>
            <div className="photo-note"><span className="note-icon"><Heart size={16} fill="currentColor" /></span><span><strong>O que importa, mais perto.</strong><small>Uma família. Um espaço partilhado.</small></span></div>
            <div className="floating-reminder"><span className="reminder-icon"><CalendarDays size={17} /></span><span><small>PRÓXIMO MOMENTO</small><strong>Jantar em família</strong><small>Hoje, às 19:30</small></span><Check className="reminder-check" size={17} /></div>
          </div>
        </section>

        <section className="feature-ribbon" id="funcionalidades" aria-label="Áreas da Familia360">
          <div className="ribbon-inner">
            {featureAreas.map(({ label, icon: Icon, color, active }) => <div className={`feature-item ${active ? 'feature-active' : ''}`} key={label} aria-current={active ? 'true' : undefined}><span className={`feature-icon ${color}`}><Icon size={20} strokeWidth={2.15} /></span><span>{label}</span>{active && <small>PoC</small>}</div>)}
          </div>
        </section>

        <section className="organize-section section-wrap" id="familia">
          <div className="organize-intro">
            <p className="eyebrow"><span /> PRIMEIRO, A FAMÍLIA</p>
            <h2>Mais tempo para o que <em>importa.</em></h2>
            <p className="section-copy">A Familia360 começa pelo essencial: as pessoas, os momentos e as pequenas tarefas que mantêm uma família ligada.</p>
            <ul className="benefit-list">
              <li><span><Check size={14} /></span> Cada pessoa, com o seu espaço</li>
              <li><span><Check size={14} /></span> Datas importantes, sempre à vista</li>
              <li><span><Check size={14} /></span> Tarefas partilhadas sem confusão</li>
            </ul>
            <a className="inline-link" href="#sobre">Conheça a visão <ArrowRight size={15} /></a>
          </div>
          <DashboardPreview />
        </section>

        <section className="next-section section-wrap" id="sobre">
          <div className="next-copy"><span className="next-spark"><Sparkles size={17} /></span><div><p className="eyebrow">A VIDA MUDA. A FAMILIA360 TAMBÉM.</p><h2>Hoje, a família. <span>Amanhã, tudo o resto.</span></h2><p>Uma base simples para cuidar da casa, da saúde, das rotinas e de tudo o que faz parte da vida em conjunto.</p></div></div>
          <button className="button button-light" type="button" onClick={() => setDialog('register')}>Fazer parte<ArrowRight size={16} /></button>
          <div className="line-art" aria-hidden="true"><House size={72} strokeWidth={1.2} /><Heart size={21} /></div>
        </section>
      </main>

      <footer className="site-footer section-wrap"><Brand /><p>Feita com carinho para a vida em família.</p><span>© familia360.pt</span></footer>
      {dialog && <LoginDialog key={dialog} mode={dialog} onClose={() => setDialog(null)} onModeChange={setDialog} />}
    </div>
  );
}