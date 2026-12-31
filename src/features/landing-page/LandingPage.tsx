import { type User } from '../account/Account';
import { Dashboard } from '../dashboard/Dashboard';
import { Turnstile } from '../turnstile/Turnstile';
import { getPendingInvitation } from '../invitations/invitationToken';
import { useEffect, useState, useRef, type FormEvent } from 'react';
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
  MailCheck,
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
  initialError: string;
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

function LoginDialog({ mode, initialError, onClose, onModeChange }: LoginDialogProps) {
  const [error, setError] = useState(initialError);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [verificationEmail, setVerificationEmail] = useState('');
  const [awaitingVerification, setAwaitingVerification] = useState(false);
  const [registrationToken, setRegistrationToken] = useState('');
  const [resendToken, setResendToken] = useState('');
  const [registrationVersion, setRegistrationVersion] = useState(0);
  const [resendVersion, setResendVersion] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const isRegister = mode === 'register';

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    if (isRegister && !registrationToken) { setError('Complete a verificação de segurança antes de continuar.'); return; }
    setBusy(true);
    setError('');
    setNotice('');
    setVerificationEmail('');
    try {
      const response = await fetch('/api/auth/' + mode, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isRegister ? { ...data, turnstileToken: registrationToken } : data),
      });
      if (isRegister && response.status === 202) {
        setVerificationEmail(String(data.email));
        setAwaitingVerification(true);
        setNotice('');
        return;
      }
      if (response.status === 403 && !isRegister) setVerificationEmail(String(data.email));
      if (response.status === 422 && isRegister) {
        setError('A verificação de segurança expirou ou falhou. Tente novamente.');
        return;
      }
      if (response.status === 409 && isRegister) {
        setVerificationEmail(String(data.email));
        setError('Este email já está registado. Entre na sua conta ou, se ainda não confirmou o email, peça um novo link abaixo.');
        return;
      }
      if (response.status === 503 && isRegister) {
        setVerificationEmail(String(data.email));
        setError('Não foi possível concluir o envio. Se a conta foi criada, pode reenviar o email de confirmação abaixo.');
        return;
      }
      if (response.ok) return location.replace('/');
      const errors: Record<number, string> = {
        400: 'Verifique o nome, o email e a palavra-passe (8 caracteres no mínimo e 72 bytes no máximo).',
        401: 'Email ou palavra-passe incorretos.',
        403: 'Confirme o seu email antes de entrar. Pode pedir um novo link abaixo.',
        409: 'Este email já está em uso. Tente entrar com a sua conta.',
        429: 'Demasiadas tentativas. Tente novamente dentro de um minuto.',
      };
      setError(errors[response.status] || 'Serviço indisponível. Tente novamente.');
    } catch {
      setError('Verifique a sua ligação e tente novamente.');
    } finally {
      if (isRegister) { setRegistrationToken(''); setRegistrationVersion(value => value + 1); }
      setBusy(false);
    }
  }

  async function resendVerification() {
    if (!resendToken) { setError('Complete a verificação de segurança antes de reenviar.'); return; }
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/auth/resend-verification', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: verificationEmail, turnstileToken: resendToken }) });
      if (!response.ok) throw new Error();
      setNotice('Se existir uma conta por verificar, enviámos um novo link. Consulte também a pasta de spam.');
    } catch {
      setError('Não foi possível reenviar. Tente novamente mais tarde.');
    } finally { setResendToken(''); setResendVersion(value => value + 1); setBusy(false); }
  }

  return (
    <dialog ref={dialog} className="login-dialog" aria-labelledby="login-title" onCancel={onClose}>
        <button className="icon-button dialog-close" type="button" onClick={onClose} aria-label="Fechar">
          <X size={20} />
        </button>
        <div className="dialog-brand"><Brand /></div>
        {awaitingVerification ? <section className="verification-confirmation" aria-labelledby="login-title">
          <div className="dialog-icon"><MailCheck size={26} /></div>
          <p className="eyebrow">Falta só confirmar o email</p>
          <h2 id="login-title" tabIndex={-1}>Consulte a sua caixa de entrada</h2>
          <p className="dialog-copy">Pedimos o envio de um link de confirmação para <strong className="verification-address">{verificationEmail}</strong>.</p>
          <p className="verification-help">Abra o email da Familia360 e confirme a sua conta. O link é válido durante 24 horas. Se ainda não chegou, aguarde alguns minutos e consulte a pasta de spam.</p>
          {notice && <p className="verification-feedback" role="status">{notice}</p>}
          {error && <p className="verification-feedback" role="alert">{error}</p>}
          <button className="button button-primary form-submit" type="button" onClick={() => { setAwaitingVerification(false); setNotice(''); setError(''); onModeChange('login'); }}>Já confirmei, entrar<ArrowRight size={17} /></button>
          <Turnstile key={`resend-${resendVersion}`} action="resend" onToken={setResendToken} />
          <button className="button plain verification-resend" type="button" disabled={busy} onClick={resendVerification}>{busy ? 'A pedir novo envio...' : 'Não recebeu? Reenviar email'}</button>
          <button className="button plain verification-resend" type="button" onClick={onClose}>Voltar ao início</button>
        </section> : <>
        <div className="dialog-icon"><UsersRound size={23} /></div>
        <p className="eyebrow">A sua família, mais perto</p>
        <h2 id="login-title">{isRegister ? 'Comece por aqui.' : 'Que bom ter-te de volta.'}</h2>
        <p className="dialog-copy">{isRegister ? 'Crie a sua conta e organize a vida familiar num só lugar.' : 'Entre para continuar a cuidar do que importa.'}</p>
        {notice && <p role="status" className="dialog-copy">{notice}</p>}
        {verificationEmail && <><Turnstile key={`resend-${resendVersion}`} action="resend" onToken={setResendToken} /><button className="button plain" type="button" disabled={busy} onClick={resendVerification}>Reenviar email de confirmação</button></>}
        <form className="login-form" onSubmit={submit}>
          {isRegister && <label>Nome<input name="name" autoComplete="name" placeholder="O seu nome" maxLength={100} required /></label>}
          <label>Email<input name="email" type="email" autoComplete="username" placeholder="nome@email.com" maxLength={254} required /></label>
          <label>Palavra-passe<input name="password" type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} placeholder={isRegister ? 'Pelo menos 8 caracteres' : 'A sua palavra-passe'} minLength={isRegister ? 8 : undefined} required /></label>
          {isRegister && <Turnstile key={`register-${registrationVersion}`} action="register" onToken={setRegistrationToken} />}
          {error && <span role="alert">{error}</span>}
          <button className="button button-primary form-submit" type="submit" disabled={busy}>{isRegister ? 'Criar conta' : 'Entrar'}<ArrowRight size={17} /></button>
        </form>
        <div className="separator">ou</div>
        <a className="button google" href="/api/auth/google">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.6h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.2 3.5-8.9Z"/>
            <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.8l-3.9-3a7.2 7.2 0 0 1-10.9-3.9h-4v3.1A12 12 0 0 0 12 24Z"/>
            <path fill="#FBBC05" d="M5.2 14.3a7 7 0 0 1 0-4.6V6.6h-4a12 12 0 0 0 0 10.8Z"/>
            <path fill="#EA4335" d="M12 4.7c1.8 0 3.4.6 4.6 1.8L20 3.1A12 12 0 0 0 1.2 6.6l4 3.1A7.2 7.2 0 0 1 12 4.7Z"/>
          </svg>
          Continuar com Google
        </a>
        <p className="dialog-switch">
          {isRegister ? 'Já tem conta?' : 'Ainda não tem conta?'}{' '}
          <button type="button" onClick={() => { onModeChange(isRegister ? 'login' : 'register'); }}>{isRegister ? 'Entrar' : 'Criar conta'}</button>
        </p>
        <p className="privacy-note"><ShieldCheck size={14} /> Os dados da sua família são tratados de forma segura</p>
        </>}
    </dialog>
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
  const [user, setUser] = useState<User | null | undefined>();
  const [sessionError, setSessionError] = useState(false);
  const [emailVerified] = useState(() => new URLSearchParams(location.search).get('email_verified') === '1');
  const [googleError, setGoogleError] = useState(() => new URLSearchParams(location.search).get('error'));
  const [dialog, setDialog] = useState<LoginMode | null>(googleError || getPendingInvitation() ? 'login' : null);

  useEffect(() => {
    if (location.search.includes('error=') || location.search.includes('email_verified=')) history.replaceState(null, '', '/');
    const controller = new AbortController();
    fetch('/api/auth/me', { signal: controller.signal }).then(async response => {
      if (response.status === 401) return setUser(null);
      if (!response.ok) throw new Error();
      const currentUser = await response.json();
      if (getPendingInvitation()) { location.replace('/invite'); return; }
      setUser(currentUser);
    }).catch(() => {
      if (!controller.signal.aborted) {
        setUser(null);
        setSessionError(true);
      }
    });
    return () => controller.abort();
  }, []);
  const [menuOpen, setMenuOpen] = useState(false);
  if (user === undefined) return <p className="section-wrap" role="status">A carregar…</p>;
  if (user) return <Dashboard user={user} onUserNameChange={name => setUser(current => current ? { ...current, name } : current)} />;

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
          </nav>
          <div className="nav-auth">
            <button className="button plain" type="button" onClick={() => { setDialog('login'); setMenuOpen(false); }}>Entrar</button>
            <button className="button button-login" type="button" onClick={() => { setDialog('register'); setMenuOpen(false); }}>Criar conta</button>
          </div>
        </div>
      </header>

      {sessionError && <p className="section-wrap" role="alert">Não foi possível verificar a sessão. Atualize a página para tentar novamente.</p>}
      {emailVerified && <p className="section-wrap" role="status">Email confirmado. Já pode entrar na sua conta.</p>}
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
      {dialog && <LoginDialog key={dialog} mode={dialog} initialError={googleError === 'config' ? 'O acesso com Google ainda não está configurado. Utilize email e palavra-passe.' : googleError ? 'Não foi possível entrar com Google. Se já tem uma conta com este email, utilize a palavra-passe.' : ''}
        onClose={() => { setGoogleError(null); setDialog(null); }}
        onModeChange={mode => { setGoogleError(null); setDialog(mode); }} />}
    </div>
  );
}