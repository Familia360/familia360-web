import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, MailCheck } from 'lucide-react';
import { Turnstile } from '../turnstile/Turnstile';
import './email-verification.css';

export function EmailVerificationPage() {
  const [token] = useState(() => new URLSearchParams(location.search).get('token') || '');
  useEffect(() => { history.replaceState(null, '', '/verify-email'); }, []);
  const [status, setStatus] = useState<'ready' | 'success' | 'invalid'>(token ? 'ready' : 'invalid');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [challengeVersion, setChallengeVersion] = useState(0);

  async function confirm() {
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/auth/verify-email', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }) });
      if (response.ok) setStatus('success');
      else if (response.status === 400) setStatus('invalid');
      else setMessage('Não foi possível confirmar agora. Tente novamente.');
    } catch { setMessage('Verifique a sua ligação e tente novamente.'); }
    finally { setBusy(false); }
  }

  async function resend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!challengeToken) { setMessage('Complete a verificação de segurança antes de reenviar.'); return; }
    const email = String(new FormData(event.currentTarget).get('email') || '');
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/auth/resend-verification', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, turnstileToken: challengeToken }) });
      setMessage(response.ok ? 'Se a conta estiver por confirmar, receberá um novo link. Consulte também a pasta de spam.' : 'Não foi possível reenviar. Tente novamente mais tarde.');
    } catch { setMessage('Verifique a sua ligação e tente novamente.'); }
    finally { setChallengeToken(''); setChallengeVersion(value => value + 1); setBusy(false); }
  }

  return <main className="email-verification-page"><a href="/" className="email-verification-brand">familia360.pt</a><section aria-labelledby="verification-title" className="email-verification-content"><span className="email-verification-icon">{status === 'success' ? <CheckCircle2 size={32} /> : <MailCheck size={32} />}</span><h1 id="verification-title">{status === 'success' ? 'Email confirmado' : status === 'invalid' ? 'Este link já não é válido' : 'Confirme o seu email'}</h1><p>{status === 'success' ? 'A sua conta está pronta. Já pode entrar e começar a organizar a vida da sua família.' : status === 'invalid' ? 'O link pode ter expirado, sido usado ou substituído por um novo envio. Peça outro link abaixo.' : 'Falta só este passo para ativar a sua conta Familia360.'}</p>{status === 'ready' && <button className="button button-primary" disabled={busy} onClick={confirm}>{busy ? 'A confirmar...' : 'Confirmar o meu email'}<ArrowRight size={17} /></button>}{status === 'invalid' && <form className="login-form" onSubmit={resend}><label>Email da conta<input type="email" name="email" required autoComplete="email" maxLength={254} /></label><Turnstile key={challengeVersion} action="resend" onToken={setChallengeToken} /><button className="button button-primary" disabled={busy}>{busy ? 'A pedir novo envio...' : 'Reenviar email'}</button></form>}{message && <p role="status">{message}</p>}<a className="button plain" href={status === 'success' ? '/?email_verified=1' : '/'}>{status === 'success' ? 'Entrar na minha conta' : 'Voltar ao início'}<ArrowRight size={16} /></a></section></main>;
}