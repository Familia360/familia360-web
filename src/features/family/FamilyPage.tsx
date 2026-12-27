import { useEffect, useState, type FormEvent } from 'react';
import { ArrowRight, CalendarDays, Check, FileText, Heart, House, Plus, Stethoscope, UsersRound, X } from 'lucide-react';
import './family-page.css';

type FamilyMember = {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'member';
  phone: string;
  gender: '' | 'male' | 'female' | 'other';
  birthDate: string;
};

const roleLabels = { owner: 'Proprietário', admin: 'Administrador', member: 'Membro' };
const genderLabels = { male: 'Masculino', female: 'Feminino', other: 'Outro' };

const healthRecords = [
  { icon: Stethoscope, title: 'Consulta médica', detail: 'Ana Silva · 18/12/2026', status: 'Agendada', tone: 'blue' },
  { icon: Heart, title: 'Vacinação do Max', detail: 'Max · 20/01/2027', status: 'Pendente', tone: 'green' },
  { icon: Stethoscope, title: 'Consulta dentária', detail: 'Martim · 10/02/2027', status: 'Agendada', tone: 'slate' },
];

const documents = [
  { icon: FileText, title: 'Cartão de Cidadão · Pedro', detail: 'Validade: 14/02/2031' },
  { icon: House, title: 'Seguro do Carro', detail: 'Validade: 30/06/2027' },
];

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
}

export function parseBirthDate(value: string) {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!parts) return null;
  const year = Number(parts[1]);
  const month = Number(parts[2]);
  const day = Number(parts[3]);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

export function nextBirthday(birthDate: Date, today: Date) {
  const occurrence = (year: number) => {
    const month = birthDate.getMonth();
    const lastDay = new Date(year, month + 1, 0).getDate();
    return new Date(year, month, Math.min(birthDate.getDate(), lastDay));
  };
  const thisYear = occurrence(today.getFullYear());
  return thisYear < today ? occurrence(today.getFullYear() + 1) : thisYear;
}

export function FamilyPage({ householdName, householdId, role }: { householdName: string; householdId: string; role: string }) {
  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [members, setMembers] = useState<FamilyMember[] | null>(null);
  const [membersError, setMembersError] = useState(false);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setMembers(null);
    setMembersError(false);
    fetch('/api/households/me/members', { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error('Failed to load members');
      setMembers(await response.json() as FamilyMember[]);
    }).catch(() => {
      if (!controller.signal.aborted) setMembersError(true);
    });
    return () => controller.abort();
  }, [householdId, reload]);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const birthdays = (members || []).flatMap(member => {
    const birthDate = parseBirthDate(member.birthDate);
    return birthDate ? [{ member, date: nextBirthday(birthDate, today) }] : [];
  }).sort((first, second) => first.date.getTime() - second.date.getTime() || first.member.name.localeCompare(second.member.name, 'pt-PT'));

  return (
    <main className="family-page">
      <header className="family-page-header">
        <div className="family-title-wrap">
          <span className="family-title-icon"><UsersRound size={36} fill="currentColor" /></span>
          <div><h1>{householdName || 'Família'}</h1><p>Gerir a sua família, tudo num só lugar.</p></div>
        </div>
        {(role === 'owner' || role === 'admin') && <button className="family-add-button" onClick={() => setAddMemberOpen(true)}><Plus size={16} />Convidar por email</button>}
      </header>

      {membersError ? <div className="family-members-feedback" role="alert">Não foi possível carregar os membros. <button type="button" className="family-panel-action" onClick={() => setReload(value => value + 1)}>Tentar novamente</button></div> : !members ? <p className="family-members-feedback" role="status">A carregar membros...</p> : members.length === 0 ? <p className="family-members-feedback">Ainda não há membros nesta família.</p> : <section className="member-grid" aria-label="Membros da família">
        {members.map(member => { const birthDate = parseBirthDate(member.birthDate); return <article className="member-card" key={member.id}>
          <div className="member-main">
            <span className="member-photo member-initials">{initials(member.name)}</span>
            <div className="member-identity"><strong>{member.name}</strong><span className="relationship-pill">{roleLabels[member.role] || 'Membro'}</span></div>
          </div>
          <div className="member-details">
            <div className="member-email">{member.email}</div>
            {member.phone && <div>Telefone: {member.phone}</div>}
            {member.gender && <div>Género: {genderLabels[member.gender]}</div>}
            {birthDate && <div>Data de nascimento: {new Intl.DateTimeFormat('pt-PT').format(birthDate)}</div>}
          </div>
        </article>; })}
      </section>}

      <div className="family-panels-grid">
        <section className="family-panel birthday-panel">
          <FamilyPanelHeading icon={CalendarDays} title="Aniversários" />
          {membersError ? <p className="family-empty-state">Não foi possível carregar os aniversários.</p> : !members ? <p className="family-empty-state" role="status">A carregar aniversários...</p> : birthdays.length ? <div className="birthday-list">{birthdays.map(({ member, date }) => <div className="birthday-row" key={member.id}>
            <span className="birthday-photo member-initials">{initials(member.name)}</span>
            <span className="birthday-copy"><strong>{member.name}</strong><span>{new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }).format(date)}</span></span>
            {date.getTime() === today.getTime() && <span className="birthday-countdown">Hoje</span>}
          </div>)}</div> : <p className="family-empty-state">Ainda não há datas de aniversário registadas.</p>}
        </section>

        <section className="family-panel health-panel">
          <FamilyPanelHeading icon={Heart} title="Saúde da Família" action="Ver todos" heart />
          <p className="family-empty-state">Dados de exemplo</p>
          <div className="health-list">{healthRecords.map(({ icon: Icon, title, detail, status, tone }) => <div className="health-row" key={title}>
            <span className={`health-record-icon ${tone}`}><Icon size={20} /></span>
            <span className="health-record-copy"><strong>{title}</strong><small>{detail}</small></span>
            <span className={`record-status ${tone}`}>{status}</span>
          </div>)}</div>
        </section>

        <section className="family-panel documents-panel">
          <FamilyPanelHeading icon={FileText} title="Documentos Importantes" action="Ver todos" />
          <p className="family-empty-state">Dados de exemplo</p>
          <div className="documents-list">{documents.map(({ icon: Icon, title, detail }) => <div className="document-row" key={title}>
            <span className="document-icon"><Icon size={18} /></span><span className="document-copy"><strong>{title}</strong><small>{detail}</small></span><span className="document-ok" aria-label="Documento válido"><Check size={12} /></span>
          </div>)}</div>
        </section>

        <aside className="family-organized-card">
          <div className="organized-art" aria-hidden="true"><div className="organized-hill" /><House size={74} /><Heart size={24} fill="currentColor" /></div>
          <div><h2>Tudo em ordem!</h2><p>A sua família está bem organizada.</p><span className="organized-smile" /></div>
        </aside>
      </div>

      {addMemberOpen && <AddMemberDialog householdId={householdId} onClose={() => setAddMemberOpen(false)} />}
    </main>
  );
}

function FamilyPanelHeading({ icon: Icon, title, action, heart = false }: { icon: typeof House; title: string; action?: string; heart?: boolean }) {
  return <div className="family-panel-heading"><h2><Icon size={21} fill={heart ? 'currentColor' : 'none'} />{title}</h2>{action && <button className="family-panel-action">{action}<ArrowRight size={15} /></button>}</div>;
}

function AddMemberDialog({ householdId, onClose }: { householdId: string; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get('email') || '').trim();
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/households/${encodeURIComponent(householdId)}/invitations`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }),
      });
      if (response.status === 204) { setSent(true); return; }
      const errors: Record<number, string> = {
        400: 'Verifique o endereço de email e tente novamente.',
        403: 'Não tem permissão para convidar membros desta família.',
        409: 'Não foi possível convidar este email porque existe um conflito com a família ou um convite existente.',
        429: 'Demasiados pedidos. Tente novamente mais tarde.',
        503: 'O serviço de convites está indisponível. Tente novamente mais tarde.',
      };
      setError(errors[response.status] || 'Não foi possível enviar o convite. Tente novamente.');
    } catch { setError('Verifique a sua ligação e tente novamente.'); }
    finally { setBusy(false); }
  }

  return <div className="family-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && !busy && onClose()}>
    <section className="family-modal" role="dialog" aria-modal="true" aria-labelledby="add-member-title">
      <button className="family-modal-close" onClick={onClose} disabled={busy} aria-label="Fechar"><X size={19} /></button>
      <span className="family-modal-icon"><UsersRound size={22} /></span>
      <p className="family-modal-eyebrow">A SUA FAMÍLIA</p>
      <h2 id="add-member-title">Convidar membro</h2>
      {sent ? <><p className="family-modal-description" role="status">Convite enviado. A pessoa terá de o aceitar para entrar na família.</p><div className="family-form-actions"><button type="button" className="family-add-button" onClick={onClose}>Concluir</button></div></> : <>
        <p className="family-modal-description">Envie um convite para o email da pessoa que pretende convidar.</p>
        <form className="family-member-form" onSubmit={submit}>
          <label>Email<input name="email" type="email" autoComplete="email" placeholder="nome@email.com" maxLength={254} required autoFocus /></label>
          {error && <p className="family-invite-error" role="alert">{error}</p>}
          <div className="family-form-actions"><button type="button" className="family-cancel-button" onClick={onClose} disabled={busy}>Cancelar</button><button type="submit" className="family-add-button" disabled={busy}><Plus size={15} />{busy ? 'A enviar...' : 'Enviar convite'}</button></div>
        </form>
      </>}
    </section>
  </div>;
}
