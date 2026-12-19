import { useState } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import './account.css';

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  created_at: string;
};

export function Account({ user, onBack }: { user: User; onBack?: () => void }) {
  const [users, setUsers] = useState<User[] | null>(null);
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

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
        <p>{user.email}</p>
        {user.role === 'admin' && <button className="button button-primary" disabled={busy} onClick={openDirectory}>
          <ShieldCheck size={18}/> Aceder à administração <ArrowRight size={16}/>
        </button>}
      </>}
    </main>
  );
}
