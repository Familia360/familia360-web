import { useState, type FormEvent } from 'react';
import {
  ArrowDownToLine,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronRight,
  FileText,
  Heart,
  Pill,
  Plus,
  ShieldCheck,
  Syringe,
} from 'lucide-react';
import './health-page.css';
import './health-modal.css';

type HealthTone = 'blue' | 'mint' | 'violet' | 'coral' | 'amber' | 'slate';

type Appointment = {
  id: number;
  person: string;
  photo: string;
  type: string;
  date: string;
  status: string;
  tone: HealthTone;
};

type Vaccine = {
  id: number;
  person: string;
  photo: string;
  vaccine: string;
  date: string;
  status: string;
  tone: HealthTone;
};

type Medication = {
  id: number;
  person: string;
  photo: string;
  name: string;
  dosage: string;
  frequency: string;
  period: string;
};

const appointments: Appointment[] = [
  { id: 1, person: 'Ana Silva', photo: '/images/family/ana.jpg', type: 'Consulta médica', date: '21 Dez 2026 · 09:30', status: 'Em 3 dias', tone: 'blue' },
  { id: 2, person: 'Pedro Castro', photo: '/images/family/pedro.jpg', type: 'Revisão anual', date: '25 Jan 2027 · 16:00', status: 'Em 1 mês', tone: 'slate' },
];

const startingVaccines: Vaccine[] = [
  { id: 1, person: 'Martim', photo: '/images/family/martim.jpg', vaccine: 'Vacina da gripe', date: '15 Nov 2026', status: 'Aplicada', tone: 'mint' },
  { id: 2, person: 'Beatriz', photo: '/images/family/beatriz.jpg', vaccine: 'Vacina COVID-19', date: '20 Out 2026', status: 'Aplicada', tone: 'mint' },
  { id: 3, person: 'Max', photo: '', vaccine: 'Vacina polivalente', date: '20 Jan 2027', status: 'Pendente', tone: 'amber' },
];

const medications: Medication[] = [
  { id: 1, person: 'Ana Silva', photo: '/images/family/ana.jpg', name: 'Anticoncepcional', dosage: '1 comprimido', frequency: 'Diário', period: 'Em curso' },
  { id: 2, person: 'Pedro Castro', photo: '/images/family/pedro.jpg', name: 'Vitamina D', dosage: '1 comprimido', frequency: 'Diário', period: 'Em curso' },
];

const documents = [
  { id: 1, title: 'Receita Médica', person: 'Ana Silva', validity: 'Validade: 31/12/2026' },
  { id: 2, title: 'Relatório Médico', person: 'Pedro Castro', validity: '12/06/2026' },
];

export function HealthPage() {
  const [showAllAppointments, setShowAllAppointments] = useState(false);
  const [showAllVaccines, setShowAllVaccines] = useState(false);
  const [showAllMedications, setShowAllMedications] = useState(false);
  const [showAllDocuments, setShowAllDocuments] = useState(false);
  const [vaccines, setVaccines] = useState(startingVaccines);
  const [vaccineModalOpen, setVaccineModalOpen] = useState(false);

  const pendingVaccines = vaccines.filter(vaccine => vaccine.status === 'Pendente').length;
  const activeMedicationCount = medications.length;
  const visibleVaccines = showAllVaccines ? vaccines : vaccines.slice(0, 2);

  function addVaccine(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const person = String(formData.get('person') || '').trim();
    const vaccine = String(formData.get('vaccine') || '').trim();
    const date = String(formData.get('date') || '').trim();
    const isPending = formData.get('status') === 'Pendente';
    if (!person || !vaccine || !date) return;
    setVaccines(current => [{
      id: Date.now(),
      person,
      photo: person === 'Ana Silva' ? '/images/family/ana.jpg' : person === 'Pedro Castro' ? '/images/family/pedro.jpg' : person === 'Martim' ? '/images/family/martim.jpg' : person === 'Beatriz' ? '/images/family/beatriz.jpg' : '',
      vaccine,
      date,
      status: isPending ? 'Pendente' : 'Aplicada',
      tone: isPending ? 'amber' : 'mint',
    }, ...current]);
    setShowAllVaccines(true);
    setVaccineModalOpen(false);
  }

  return (
    <main className="health-page">
      <header className="health-hero">
        <div className="health-hero-copy">
          <Heart size={54} strokeWidth={1.8} />
          <div><h1>Saúde</h1><p>Cuide da saúde da sua família, de forma simples.</p></div>
        </div>
        <img src="/images/health/health-banner.jpg" alt="Estetoscópio numa mesa clínica" />
      </header>

      <section className="health-summary" aria-label="Resumo de saúde">
        <HealthSummaryCard icon={CalendarDays} value={String(appointments.length)} label="Consulta próxima" detail="(em 3 dias)" tone="blue" />
        <HealthSummaryCard icon={Syringe} value={String(pendingVaccines)} label="Vacinação pendente" detail="" tone="mint" />
        <HealthSummaryCard icon={Pill} value={String(activeMedicationCount)} label="Medicação ativa" detail="" tone="violet" />
        <div className="health-summary-card health-summary-status"><span className="summary-icon coral"><Heart size={23} fill="currentColor" /></span><span className="summary-status-copy"><strong>Tudo em dia!</strong><small>Sem alertas críticos</small></span><Check className="health-summary-check" size={17} /></div>
      </section>

      <div className="health-content-grid">
        <section className="health-panel appointments-panel">
          <HealthPanelHeading icon={CalendarDays} title="Próximas Consultas" action={showAllAppointments ? 'Ver menos' : 'Ver todas'} onAction={() => setShowAllAppointments(value => !value)} tone="blue" />
          <div className="appointment-list">{(showAllAppointments ? [...appointments, { id: 3, person: 'Martim', photo: '/images/family/martim.jpg', type: 'Consulta dentária', date: '10 Fev 2027 · 11:00', status: 'Agendada', tone: 'violet' as const }] : appointments).map(appointment => <div className="appointment-row" key={appointment.id}>
            <img className="health-person-photo" src={appointment.photo} alt="" />
            <span className="appointment-copy"><strong>{appointment.person}</strong><span>{appointment.type}</span><small>{appointment.date}</small></span>
            <span className={`health-status-chip ${appointment.tone}`}>{appointment.status}</span>
          </div>)}</div>
        </section>

        <section className="health-panel vaccines-panel">
          <HealthPanelHeading icon={Syringe} title="Vacinas" action={showAllVaccines ? 'Ver menos' : 'Ver todas'} onAction={() => setShowAllVaccines(value => !value)} tone="mint" />
          <div className="vaccine-list">{visibleVaccines.map(vaccine => <div className="vaccine-row" key={vaccine.id}>
            {vaccine.photo ? <img className="health-person-photo" src={vaccine.photo} alt="" /> : <span className="health-person-photo pet-avatar">M</span>}
            <span className="vaccine-copy"><strong>{vaccine.person}</strong><span>{vaccine.vaccine}</span><small>{vaccine.date}</small></span>
            <span className={`health-status-chip ${vaccine.tone}`}>{vaccine.status === 'Aplicada' && <Check size={12} />}{vaccine.status}</span>
          </div>)}</div>
          <button className="add-vaccine-row" onClick={() => setVaccineModalOpen(true)}><span><Plus size={19} /></span>Adicionar registo de vacinação</button>
        </section>

        <section className="health-panel medication-panel">
          <HealthPanelHeading icon={Pill} title="Medicação" action={showAllMedications ? 'Ver menos' : 'Ver todas'} onAction={() => setShowAllMedications(value => !value)} tone="blue" />
          <div className="medication-list">{(showAllMedications ? [...medications, { id: 3, person: 'Martim', photo: '/images/family/martim.jpg', name: 'Xarope para a tosse', dosage: '5 ml', frequency: 'De 8 em 8 horas', period: 'Termina a 22/12' }] : medications).map(medication => <div className="medication-row" key={medication.id}>
            <span className="medication-icon"><Pill size={19} /></span><span className="medication-copy"><strong>{medication.person}</strong><span>{medication.name}</span><small>{medication.dosage} · {medication.frequency}</small></span><span className="health-status-chip blue">{medication.period}</span>
          </div>)}</div>
        </section>

        <section className="health-panel health-documents-panel">
          <HealthPanelHeading icon={FileText} title="Documentos de Saúde" action={showAllDocuments ? 'Ver menos' : 'Ver todos'} onAction={() => setShowAllDocuments(value => !value)} tone="blue" />
          <div className="health-documents-list">{(showAllDocuments ? [...documents, { id: 3, title: 'Análise Clínica', person: 'Martim', validity: '03/09/2026' }] : documents).map(document => <div className="health-document-row" key={document.id}>
            <span className="health-document-icon"><FileText size={19} /></span><span className="health-document-copy"><strong>{document.title}</strong><span>{document.person}</span><small>{document.validity}</small></span><button aria-label={`Transferir ${document.title}`} className="download-document"><ArrowDownToLine size={17} /></button>
          </div>)}</div>
        </section>

        <aside className="health-side-column">
          <article className="health-security-card"><span className="security-icon"><ShieldCheck size={28} fill="currentColor" /></span><h2>A sua saúde<br />em segurança</h2><p>Os seus dados estão protegidos e disponíveis apenas para si e para quem autorizou.</p><button onClick={() => window.alert('A gestão de privacidade estará disponível nas definições da família.')}>Saber mais<ArrowRight size={14} /></button></article>
          <article className="health-assistant-card"><span className="health-assistant-bot"><Heart size={25} /></span><h2>Assistente da Casa</h2><p>Quando foi a última consulta da Ana?</p><button onClick={() => window.alert('O Assistente da Casa estará ligado aos dados de saúde numa próxima fase.')}>Pergunte-me algo...<ArrowRight size={15} /></button></article>
        </aside>
      </div>
      {vaccineModalOpen && <VaccineDialog onClose={() => setVaccineModalOpen(false)} onSubmit={addVaccine} />}
    </main>
  );
}

function HealthSummaryCard({ icon: Icon, value, label, detail, tone }: { icon: typeof Heart; value: string; label: string; detail: string; tone: HealthTone }) {
  return <button className="health-summary-card" type="button"><span className={`summary-icon ${tone}`}><Icon size={22} /></span><span className="health-summary-copy"><strong>{value}</strong><span>{label}</span>{detail && <small>{detail}</small>}</span><ChevronRight size={16} className="summary-card-arrow" /></button>;
}

function HealthPanelHeading({ icon: Icon, title, action, onAction, tone }: { icon: typeof Heart; title: string; action: string; onAction: () => void; tone: HealthTone }) {
  return <div className="health-panel-heading"><h2><Icon className={tone} size={20} />{title}</h2><button onClick={onAction}>{action}<ArrowRight size={14} /></button></div>;
}

function VaccineDialog({ onClose, onSubmit }: { onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="health-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}>
    <section className="health-modal" role="dialog" aria-modal="true" aria-labelledby="vaccine-dialog-title">
      <button className="health-modal-close" onClick={onClose} aria-label="Fechar"><ChevronRight size={18} /></button>
      <span className="health-modal-icon"><Syringe size={21} /></span>
      <p className="health-modal-eyebrow">REGISTO DE SAÚDE</p>
      <h2 id="vaccine-dialog-title">Adicionar vacinação</h2>
      <p className="health-modal-description">Guarde a vacina administrada ou uma próxima dose pendente.</p>
      <form className="health-vaccine-form" onSubmit={onSubmit}>
        <label>Pessoa ou animal<input name="person" placeholder="Ex.: Ana Silva" required /></label>
        <label>Vacina<input name="vaccine" placeholder="Ex.: Vacina da gripe" required /></label>
        <div className="health-vaccine-form-row"><label>Data<input name="date" type="date" required /></label><label>Estado<select name="status" defaultValue="Aplicada"><option>Aplicada</option><option>Pendente</option></select></label></div>
        <div className="health-modal-actions"><button type="button" className="health-modal-cancel" onClick={onClose}>Cancelar</button><button type="submit" className="health-modal-submit"><Plus size={15} />Guardar registo</button></div>
      </form>
    </section>
  </div>;
}
