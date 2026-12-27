import { useState, type FormEvent } from 'react';
import { ArrowRight, CalendarDays, Check, FileText, Heart, House, Plus, Stethoscope, UsersRound, X } from 'lucide-react';
import './family-page.css';

type FamilyMember = {
  id: number;
  name: string;
  relationship: string;
  age: number;
  photo?: string;
};

type Birthday = {
  id: number;
  name: string;
  photo: string;
  month: number;
  day: number;
  accent: string;
};

const startingMembers: FamilyMember[] = [
  { id: 1, name: 'Pedro Castro', relationship: 'Pai', age: 40, photo: '/images/family/pedro.jpg' },
  { id: 2, name: 'Ana Silva', relationship: 'Mãe', age: 38, photo: '/images/family/ana.jpg' },
  { id: 3, name: 'Martim', relationship: 'Filho', age: 8, photo: '/images/family/martim.jpg' },
  { id: 4, name: 'Beatriz', relationship: 'Filha', age: 6, photo: '/images/family/beatriz.jpg' },
];

const birthdays: Birthday[] = [
  { id: 1, name: 'Beatriz', photo: '/images/family/beatriz.jpg', month: 11, day: 21, accent: 'rose' },
  { id: 2, name: 'Pedro Castro', photo: '/images/family/pedro.jpg', month: 11, day: 26, accent: 'blue' },
  { id: 3, name: 'Ana Silva', photo: '/images/family/ana.jpg', month: 0, day: 8, accent: 'violet' },
];

const healthRecords = [
  { icon: Stethoscope, title: 'Consulta médica', detail: 'Ana Silva · 18/12/2026', status: 'Agendada', tone: 'blue' },
  { icon: Heart, title: 'Vacinação do Max', detail: 'Max · 20/01/2027', status: 'Pendente', tone: 'green' },
  { icon: Stethoscope, title: 'Consulta dentária', detail: 'Martim · 10/02/2027', status: 'Agendada', tone: 'slate' },
];

const documents = [
  { icon: FileText, title: 'Cartão de Cidadão · Pedro', detail: 'Validade: 14/02/2031' },
  { icon: House, title: 'Seguro do Carro', detail: 'Validade: 30/06/2027' },
];

function birthdayDate(month: number, day: number) {
  const today = new Date();
  const todayAtNoon = new Date(today.getFullYear(), today.getMonth(), today.getDate(), 12);
  let date = new Date(today.getFullYear(), month, day, 12);
  if (date < todayAtNoon) date = new Date(today.getFullYear() + 1, month, day, 12);
  const daysUntil = Math.round((date.getTime() - todayAtNoon.getTime()) / 86_400_000);
  return {
    date: new Intl.DateTimeFormat('pt-PT', { day: 'numeric', month: 'long' }).format(date),
    countdown: daysUntil === 0 ? 'Hoje' : `Daqui a ${daysUntil} ${daysUntil === 1 ? 'dia' : 'dias'}`,
  };
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
}

export function FamilyPage({ householdName }: { householdName?: string } = {}) {
  const [members, setMembers] = useState(startingMembers);
  const [addMemberOpen, setAddMemberOpen] = useState(false);

  function addMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get('name') || '').trim();
    const age = Number(formData.get('age'));
    const relationship = String(formData.get('relationship') || 'Membro');
    if (!name || !Number.isInteger(age) || age < 0 || age > 120) return;
    setMembers(current => [...current, { id: Date.now(), name, age, relationship }]);
    setAddMemberOpen(false);
  }

  return (
    <main className="family-page">
      <header className="family-page-header">
        <div className="family-title-wrap">
          <span className="family-title-icon"><UsersRound size={36} fill="currentColor" /></span>
          <div><h1>{householdName || 'Família'}</h1><p>Gerir a sua família, tudo num só lugar.</p></div>
        </div>
        <button className="family-add-button" onClick={() => setAddMemberOpen(true)}><Plus size={16} />Adicionar membro</button>
      </header>

      <section className="member-grid" aria-label="Membros da família">
        {members.map(member => <article className="member-card" key={member.id}>
          <div className="member-main">
            {member.photo ? <img className="member-photo" src={member.photo} alt="" /> : <span className="member-photo member-initials">{initials(member.name)}</span>}
            <div className="member-identity"><strong>{member.name}</strong><span className={`relationship-pill ${member.relationship === 'Mãe' ? 'pink' : member.relationship === 'Filho' ? 'green' : member.relationship === 'Filha' ? 'violet' : 'blue'}`}>{member.relationship}</span></div>
          </div>
          <div className="member-meta"><span><CalendarDays size={14} />{member.age} anos</span><span><Heart size={14} fill="currentColor" />Saudável</span></div>
        </article>)}
      </section>

      <div className="family-panels-grid">
        <section className="family-panel birthday-panel">
          <FamilyPanelHeading icon={CalendarDays} title="Aniversários" action="Ver todos" />
          <div className="birthday-list">{birthdays.map(birthday => {
            const date = birthdayDate(birthday.month, birthday.day);
            return <div className="birthday-row" key={birthday.id}>
              <img src={birthday.photo} alt="" className="birthday-photo" />
              <div className="birthday-copy"><strong>{birthday.name}</strong><span>{date.date}</span></div>
              <span className={`birthday-countdown ${birthday.accent}`}>{date.countdown}</span>
            </div>;
          })}</div>
        </section>

        <section className="family-panel health-panel">
          <FamilyPanelHeading icon={Heart} title="Saúde da Família" action="Ver todos" heart />
          <div className="health-list">{healthRecords.map(({ icon: Icon, title, detail, status, tone }) => <div className="health-row" key={title}>
            <span className={`health-record-icon ${tone}`}><Icon size={20} /></span>
            <span className="health-record-copy"><strong>{title}</strong><small>{detail}</small></span>
            <span className={`record-status ${tone}`}>{status}</span>
          </div>)}</div>
        </section>

        <section className="family-panel documents-panel">
          <FamilyPanelHeading icon={FileText} title="Documentos Importantes" action="Ver todos" />
          <div className="documents-list">{documents.map(({ icon: Icon, title, detail }) => <div className="document-row" key={title}>
            <span className="document-icon"><Icon size={18} /></span><span className="document-copy"><strong>{title}</strong><small>{detail}</small></span><span className="document-ok" aria-label="Documento válido"><Check size={12} /></span>
          </div>)}</div>
        </section>

        <aside className="family-organized-card">
          <div className="organized-art" aria-hidden="true"><div className="organized-hill" /><House size={74} /><Heart size={24} fill="currentColor" /></div>
          <div><h2>Tudo em ordem!</h2><p>A sua família está bem organizada.</p><span className="organized-smile" /></div>
        </aside>
      </div>

      {addMemberOpen && <AddMemberDialog onClose={() => setAddMemberOpen(false)} onSubmit={addMember} />}
    </main>
  );
}

function FamilyPanelHeading({ icon: Icon, title, action, heart = false }: { icon: typeof House; title: string; action: string; heart?: boolean }) {
  return <div className="family-panel-heading"><h2><Icon size={21} fill={heart ? 'currentColor' : 'none'} />{title}</h2><button className="family-panel-action">{action}<ArrowRight size={15} /></button></div>;
}

function AddMemberDialog({ onClose, onSubmit }: { onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="family-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <section className="family-modal" role="dialog" aria-modal="true" aria-labelledby="add-member-title">
      <button className="family-modal-close" onClick={onClose} aria-label="Fechar"><X size={19} /></button>
      <span className="family-modal-icon"><UsersRound size={22} /></span>
      <p className="family-modal-eyebrow">A SUA FAMÍLIA</p>
      <h2 id="add-member-title">Adicionar membro</h2>
      <p className="family-modal-description">Inclua alguém importante na organização da sua casa.</p>
      <form className="family-member-form" onSubmit={onSubmit}>
        <label>Nome<input name="name" autoComplete="name" placeholder="Nome do membro" maxLength={100} required /></label>
        <div className="family-form-row"><label>Relação<select name="relationship" defaultValue="Membro"><option>Membro</option><option>Pai</option><option>Mãe</option><option>Filho</option><option>Filha</option></select></label><label>Idade<input name="age" type="number" min="0" max="120" placeholder="Idade" required /></label></div>
        <div className="family-form-actions"><button type="button" className="family-cancel-button" onClick={onClose}>Cancelar</button><button type="submit" className="family-add-button"><Plus size={15} />Adicionar</button></div>
      </form>
    </section>
  </div>;
}
