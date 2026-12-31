import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import './account.css';

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  created_at: string;
};

type Profile = { name: string; phone: string; gender: '' | 'male' | 'female' | 'other'; birthDate: string };

export function Account({ user, onBack, onProfileSaved }: { user: User; onBack?: () => void; onProfileSaved: (profile: Profile) => void }) {
  const [users, setUsers] = useState<User[] | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileError, setProfileError] = useState('');
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileReload, setProfileReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setProfile(null);
    setProfileError('');
    fetch('/api/profile', { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error();
      setProfile(await response.json() as Profile);
    }).catch(() => {
      if (!controller.signal.aborted) setProfileError('Não foi possível carregar o perfil. Tente novamente.');
    });
    return () => controller.abort();
  }, [user.id, profileReload]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || profileBusy) return;
    const updated = { ...profile, name: profile.name.trim(), phone: profile.phone.trim() };
    const today = new Date().toISOString().slice(0, 10);
    if (!updated.name || Array.from(updated.name).length > 100 || /[\u0000-\u001f\u007f-\u009f]/.test(updated.name)) {
      setProfileError('Introduza um nome válido com até 100 caracteres.');
      setProfileSuccess('');
      return;
    }
    if (new TextEncoder().encode(updated.phone).length > 32 || /[\u0000-\u001f\u007f-\u009f]/.test(updated.phone)) {
      setProfileError('Introduza um telefone válido com até 32 bytes.');
      setProfileSuccess('');
      return;
    }
    if (updated.birthDate && (updated.birthDate < '1900-01-01' || updated.birthDate > today)) {
      setProfileError('Introduza uma data de nascimento entre 1900 e hoje.');
      setProfileSuccess('');
      return;
    }
    setProfileBusy(true);
    setProfileError('');
    setProfileSuccess('');
    try {
      const response = await fetch('/api/profile', {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(updated),
      });
      if (!response.ok) throw new Error();
      const saved = await response.json() as Profile;
      setProfile(saved);
      onProfileSaved(saved);
      setProfileSuccess('Perfil atualizado com sucesso.');
    } catch {
      setProfileError('Não foi possível guardar o perfil. Tente novamente.');
    } finally {
      setProfileBusy(false);
    }
  }

  async function openDirectory() {
    setBusy(true);
    setError('');
    try {
      const result = await fetch('/api/users');
      if (result.status === 401 || result.status === 403) return location.reload();
      if (!result.ok) throw new Error();
      setUsers(await result.json());
    } catch {
      setError('Não foi possível carregar os utilizadores. Tente novamente.');
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error();
      location.replace('/');
    } catch {
      setError('Não foi possível terminar a sessão. Tente novamente.');
    }
  }

  const term = query.trim().toLowerCase();
  const matches = users?.filter(item => (item.name + ' ' + item.email).toLowerCase().includes(term));
  return (
    <main className="account section-wrap">
      <div className="account-actions">
        {users ? <button className="button plain" onClick={() => { setUsers(null); setQuery(''); }}>
          <ArrowLeft size={16}/> A minha conta
        </button> : onBack ? <button className="button plain" onClick={onBack}><ArrowLeft size={16}/> Início</button> : <strong>A minha conta</strong>}
        <button className="button plain" onClick={logout}>Terminar sessão</button>
      </div>
      {error && <p role="alert">{error}</p>}
      {matches ? <>
        <p className="eyebrow">Administração</p>
        <h1>Utilizadores</h1>
        <input type="search" aria-label="Pesquisar utilizadores" placeholder="Pesquisar por nome ou email" value={query} onChange={event => setQuery(event.target.value)} />
        <div className="table-scroll">
          <table>
            <thead><tr><th>Nome</th><th>Email</th><th>Perfil</th><th>Data de registo</th></tr></thead>
            <tbody>{matches.map(item => <tr key={item.id}>
              <td>{item.name}</td><td>{item.email}</td>
              <td>{item.role === 'admin' ? 'Administrador' : 'Utilizador'}</td>
              <td>{new Date(item.created_at).toLocaleDateString('pt-PT')}</td>
            </tr>)}</tbody>
          </table>
          {!matches.length && <p>Sem resultados.</p>}
        </div>
      </> : <>
        <h1>Olá, <em>{user.name || user.email}</em></h1>
        <div className="account-email"><strong>Email</strong><span>{user.email}</span></div>
        {profile ? <form className="account-profile-form" onSubmit={saveProfile}>
          <p>O telefone, género e data de nascimento são visíveis para todos os membros da família.</p>
          <label>Nome<input name="name" autoComplete="name" required value={profile.name} onChange={event => { setProfile({ ...profile, name: event.target.value }); setProfileSuccess(''); }} disabled={profileBusy} /></label>
          <label>Telefone (opcional)<input name="phone" type="tel" autoComplete="tel" value={profile.phone} onChange={event => { setProfile({ ...profile, phone: event.target.value }); setProfileSuccess(''); }} disabled={profileBusy} /></label>
          <label>Data de nascimento (opcional)<input name="birthDate" type="date" min="1900-01-01" max={new Date().toISOString().slice(0, 10)} value={profile.birthDate} onChange={event => { setProfile({ ...profile, birthDate: event.target.value }); setProfileSuccess(''); }} disabled={profileBusy} /></label>
          <label>Género (opcional)<select name="gender" value={profile.gender} onChange={event => { setProfile({ ...profile, gender: event.target.value as Profile['gender'] }); setProfileSuccess(''); }} disabled={profileBusy}>
            <option value="">Não indicado</option><option value="male">Masculino</option><option value="female">Feminino</option><option value="other">Outro</option>
          </select></label>
          {profileError && <p className="account-profile-error" role="alert">{profileError}</p>}
          {profileSuccess && <p className="account-profile-success" role="status">{profileSuccess}</p>}
          <button type="submit" className="button button-primary" disabled={profileBusy}>{profileBusy ? 'A guardar...' : 'Guardar alterações'}</button>
        </form> : profileError ? <div role="alert"><p>{profileError}</p><button className="button plain" onClick={() => setProfileReload(value => value + 1)}>Tentar novamente</button></div> : <p role="status">A carregar perfil...</p>}
        {user.role === 'admin' && <button className="button button-primary" disabled={busy} onClick={openDirectory}>
          <ShieldCheck size={18}/> Aceder à administração <ArrowRight size={16}/>
        </button>}
      </>}
    </main>
  );
}
