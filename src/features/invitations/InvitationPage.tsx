import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, MailCheck } from 'lucide-react';
import { type User } from '../account/Account';
import { clearPendingInvitation, getPendingInvitation } from './invitationToken';
import '../email-verification/email-verification.css';

export function InvitationPage({ token }: { token: string }) {
  const [user, setUser] = useState<User | null | undefined>();
  const [sessionError, setSessionError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [invalid, setInvalid] = useState(!token);

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    setSessionError(false);
    setUser(undefined);
    fetch('/api/auth/me', { signal: controller.signal }).then(async response => {
      if (response.status === 401) { setUser(null); return; }
      if (!response.ok) throw new Error();
      setUser(await response.json() as User);
    }).catch(() => { if (!controller.signal.aborted) setSessionError(true); });
    return () => controller.abort();
  }, [token, retry]);

  async function accept() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/households/invitations/accept', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token }),
      });
      if (response.status === 204) { clearPendingInvitation(); setSuccess(true); return; }
      if (response.status === 401) { setUser(null); return; }
      if (response.status === 400) { clearPendingInvitation(); setInvalid(true); return; }
      const errors: Record<number, string> = {
        403: 'Este convite foi enviado para outro email. Entre com a conta convidada.',
        409: 'Esta conta já pertence a uma família.',
      };
      setError(errors[response.status] || 'Não foi possível aceitar o convite. Tente novamente.');
    } catch { setError('Verifique a sua ligação e tente novamente.'); }
    finally { setBusy(false); }
  }

  async function switchAccount() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error();
      setUser(null);
    } catch { setError('Não foi possível terminar a sessão. Tente novamente.'); }
    finally { setBusy(false); }
  }

  function leave() {
    clearPendingInvitation();
    location.assign('/');
  }

  return <main className="email-verification-page"><a href="/" className="email-verification-brand" onClick={event => { event.preventDefault(); leave(); }}>familia360.pt</a><section className="email-verification-content" aria-labelledby="invitation-title">
    <span className="email-verification-icon">{success ? <CheckCircle2 size={32} /> : <MailCheck size={32} />}</span>
    <h1 id="invitation-title">{success ? 'Convite aceite' : invalid ? 'Este convite não é válido' : 'Convite para uma família'}</h1>
    {success ? <><p>Já faz parte da família.</p><a className="button button-primary" href="/">Abrir a Familia360<ArrowRight size={17} /></a></> : invalid ? <><p>O convite pode ter expirado ou já não ser válido. Peça um novo convite à pessoa que o enviou.</p><button className="button plain" onClick={leave}>Voltar ao início<ArrowRight size={16} /></button></> : sessionError ? <><p role="alert">Não foi possível verificar a sessão. Tente novamente.</p><button className="button button-primary" onClick={() => setRetry(value => value + 1)}>Tentar novamente</button></> : user === undefined ? <p role="status">A verificar a sessão...</p> : user === null ? <><p>Entre ou crie uma conta com o email que recebeu o convite.</p>{!getPendingInvitation() && <p role="alert">Não foi possível guardar o convite neste separador. Depois de entrar, abra novamente o link do email.</p>}<a className="button button-primary" href="/">Entrar ou criar conta<ArrowRight size={17} /></a><button className="button plain" onClick={leave}>Voltar ao início</button></> : <><p>Sessão iniciada como <strong>{user.email}</strong>.</p><p>Aceite o convite para entrar na família.</p>{error && <p role="alert">{error}</p>}<button className="button button-primary" disabled={busy} onClick={accept}>{busy ? 'A processar...' : 'Aceitar convite'}<ArrowRight size={17} /></button><button className="button plain" disabled={busy} onClick={switchAccount}>Entrar com outra conta</button><button className="button plain" disabled={busy} onClick={leave}>Voltar ao início</button></>}
  </section></main>;
}