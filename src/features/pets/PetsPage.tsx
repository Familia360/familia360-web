import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowDownToLine,
  AlertCircle,
  Bell,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  FileText,
  Heart,
  PawPrint,
  Pill,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBasket,
  X,
} from 'lucide-react';
import './pets-page.css';

type PetTab = 'Resumo' | 'Veterinário' | 'Rotinas' | 'Alimentação' | 'Documentos';
type PetTone = 'blue' | 'mint' | 'violet' | 'amber' | 'rose' | 'slate';

type Pet = {
  id: number;
  name: string;
  species: string;
  breed: string;
  age: string;
  photo: string;
  sex: string;
  weight: string;
  chip: string;
  nextAppointment: string;
  nextVaccine: string;
  food: string;
  foodStock: number;
};

type VetRecord = { id: number; petId: number; title: string; clinic: string; date: string; status: string; tone: PetTone };
type CareRoutine = { id: number; petId: number; title: string; cadence: string; next: string; tone: PetTone };

function dateInDays(daysAhead: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + daysAhead);
  return new Intl.DateTimeFormat('pt-PT', { day: '2-digit', month: 'short', year: 'numeric' }).format(date).replace(/\./g, '');
}

const maxVaccineDate = dateInDays(2);

const initialPets: Pet[] = [
  { id: 1, name: 'Max', species: 'Cão', breed: 'Golden Retriever', age: '4 anos', photo: '/images/pets/max.jpg', sex: 'Macho', weight: '28 kg', chip: 'PT 620 098 100 284', nextAppointment: maxVaccineDate, nextVaccine: maxVaccineDate, food: 'Ração adulto · frango', foodStock: 3 },
  { id: 2, name: 'Luna', species: 'Gato', breed: 'Europeu comum', age: '2 anos', photo: '/images/pets/luna.jpg', sex: 'Fêmea', weight: '4,2 kg', chip: 'PT 620 078 410 129', nextAppointment: '12 Fev 2027', nextVaccine: '12 Fev 2027', food: 'Ração esterilizada', foodStock: 1 },
];

const initialVetRecords: VetRecord[] = [
  { id: 1, petId: 1, title: 'Vacina polivalente', clinic: 'Clínica Veterinária da Vila', date: `${maxVaccineDate} · 10:00`, status: 'Pendente', tone: 'amber' },
  { id: 2, petId: 1, title: 'Consulta de rotina', clinic: 'Clínica Veterinária da Vila', date: '05 Out 2026 · 11:30', status: 'Concluída', tone: 'mint' },
  { id: 3, petId: 2, title: 'Vacina da raiva', clinic: 'VetAmigo', date: '12 Fev 2027 · 15:00', status: 'Agendada', tone: 'blue' },
];

const initialRoutines: CareRoutine[] = [
  { id: 1, petId: 1, title: 'Desparasitação interna', cadence: 'A cada 3 meses', next: '20 Jan 2027', tone: 'amber' },
  { id: 2, petId: 1, title: 'Banho e escovagem', cadence: 'A cada 6 semanas', next: 'Em 12 dias', tone: 'blue' },
  { id: 3, petId: 2, title: 'Desparasitação externa', cadence: 'Mensal', next: '05 Jan 2027', tone: 'violet' },
  { id: 4, petId: 2, title: 'Corte de unhas', cadence: 'A cada 8 semanas', next: 'Em 3 semanas', tone: 'mint' },
];

const petDocuments = [
  { id: 1, petId: 1, title: 'Boletim de vacinas', detail: 'Atualizado em 05 Out 2026' },
  { id: 2, petId: 1, title: 'Registo do microchip', detail: 'Chip PT 620 098 100 284' },
  { id: 3, petId: 1, title: 'Seguro de saúde animal', detail: 'Válido até 30 Jun 2027' },
  { id: 4, petId: 2, title: 'Boletim de vacinas', detail: 'Atualizado em 12 Fev 2026' },
];

export function PetsPage({ focus }: { focus?: { petName: string; tab: PetTab } } = {}) {
  const [pets, setPets] = useState(initialPets);
  const [vetRecords] = useState(initialVetRecords);
  const [routines] = useState(initialRoutines);
  const [selectedPetId, setSelectedPetId] = useState<number | null>(() => focus ? initialPets.find(pet => pet.name === focus.petName)?.id ?? null : null);
  const [tab, setTab] = useState<PetTab>(() => focus?.tab ?? 'Resumo');
  const [query, setQuery] = useState('');
  const [addPetOpen, setAddPetOpen] = useState(false);
  const [medicationVisible, setMedicationVisible] = useState(true);

  const normalizedQuery = query.trim().toLocaleLowerCase('pt-PT');
  const filteredPets = useMemo(() => pets.filter(pet => `${pet.name} ${pet.species} ${pet.breed}`.toLocaleLowerCase('pt-PT').includes(normalizedQuery)), [pets, normalizedQuery]);
  const selectedPet = pets.find(pet => pet.id === selectedPetId);
  const pendingVetCount = vetRecords.filter(record => record.status === 'Pendente' || record.status === 'Agendada').length;
  const lowFoodCount = pets.filter(pet => pet.foodStock <= 2).length;

  function addPet(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    const species = String(data.get('species') || 'Outro');
    const breed = String(data.get('breed') || '').trim();
    const age = String(data.get('age') || '').trim();
    if (!name || !breed || !age) return;
    const pet: Pet = { id: Date.now(), name, species, breed, age: `${age} anos`, photo: '', sex: 'Por indicar', weight: 'Por registar', chip: 'Por registar', nextAppointment: 'Por agendar', nextVaccine: 'Por confirmar', food: 'Por registar', foodStock: 0 };
    setPets(current => [...current, pet]);
    setSelectedPetId(pet.id);
    setTab('Resumo');
    setAddPetOpen(false);
  }

  return (
    <main className="pets-page">
      {selectedPet ? <PetDetail pet={selectedPet} vetRecords={vetRecords.filter(record => record.petId === selectedPet.id)} routines={routines.filter(routine => routine.petId === selectedPet.id)} tab={tab} onTab={setTab} onBack={() => setSelectedPetId(null)} /> : <>
        <header className="pets-hero"><div className="pets-hero-copy"><PawPrint size={53} strokeWidth={1.8} /><div><h1>Animais</h1><p>Os cuidados dos nossos companheiros, num só lugar.</p></div></div><img src="/images/pets/pets-banner.jpg" alt="Cão de estimação num jardim" /></header>
        <label className="pets-search"><Search size={15} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Pesquisar animais..." aria-label="Pesquisar animais" />{query && <button aria-label="Limpar pesquisa" onClick={() => setQuery('')}><X size={13} /></button>}</label>
        <section className="pets-summary" aria-label="Resumo dos animais"><PetSummaryCard icon={PawPrint} value={String(pets.length)} label="Animais" detail="na família" tone="blue" onClick={() => document.getElementById('pets-list')?.scrollIntoView({ behavior: 'smooth' })} /><PetSummaryCard icon={CalendarDays} value={String(pendingVetCount)} label="Cuidados próximos" detail="consultas e vacinas" tone="amber" onClick={() => { if (pets[0]) { setSelectedPetId(pets[0].id); setTab('Veterinário'); } }} /><PetSummaryCard icon={Pill} value={String(medicationVisible ? 1 : 0)} label="Medicação ativa" detail="prescrita" tone="violet" onClick={() => setMedicationVisible(value => !value)} /><PetSummaryCard icon={ShoppingBasket} value={String(lowFoodCount)} label="Produtos a repor" detail="alimentação e cuidados" tone="mint" onClick={() => { if (pets[0]) { setSelectedPetId(pets[0].id); setTab('Alimentação'); } }} /></section>

        <div className="pets-overview-grid">
          <section className="pets-panel pets-profiles-panel" id="pets-list"><PetsPanelHeading icon={PawPrint} title="Os seus animais" action="Adicionar animal" onAction={() => setAddPetOpen(true)} /><div className="pet-profile-list">{filteredPets.map(pet => <button className="pet-profile-row" key={pet.id} onClick={() => { setSelectedPetId(pet.id); setTab('Resumo'); }}><img src={pet.photo || '/images/pets/pets-banner.jpg'} alt="" /><span className="pet-profile-copy"><strong>{pet.name}</strong><span>{pet.breed} · {pet.age}</span><small>{pet.sex} · {pet.weight}</small></span><span className="pet-species-pill">{pet.species}</span><ChevronRight size={16} className="pet-row-chevron" /></button>)}{!filteredPets.length && <p className="pets-empty">Nenhum animal encontrado.</p>}</div></section>

          <section className="pets-panel pets-vet-panel"><PetsPanelHeading icon={CalendarDays} title="Veterinário e vacinas" action="Ver histórico" onAction={() => { if (pets[0]) { setSelectedPetId(pets[0].id); setTab('Veterinário'); } }} /><div className="pet-record-list">{vetRecords.slice(0, 3).map(record => { const pet = pets.find(item => item.id === record.petId); return <div className="pet-record-row" key={record.id}><span className={`pet-record-icon ${record.tone}`}><Heart size={17} /></span><span className="pet-record-copy"><strong>{record.title}</strong><small>{pet?.name} · {record.date}</small></span><span className={`pet-record-status ${record.tone}`}>{record.status}</span></div>; })}</div></section>

          <section className="pets-panel pets-routines-panel"><PetsPanelHeading icon={Bell} title="Rotinas e medicação" action="Ver rotinas" onAction={() => { if (pets[0]) { setSelectedPetId(pets[0].id); setTab('Rotinas'); } }} /><div className="pet-record-list">{routines.slice(0, 3).map(routine => { const pet = pets.find(item => item.id === routine.petId); return <div className="pet-record-row" key={routine.id}><span className={`pet-record-icon ${routine.tone}`}><ClipboardList size={17} /></span><span className="pet-record-copy"><strong>{routine.title}</strong><small>{pet?.name} · {routine.cadence}</small></span><span className="pet-record-status slate">{routine.next}</span></div>; })}{medicationVisible && <div className="pet-record-row"><span className="pet-record-icon violet"><Pill size={17} /></span><span className="pet-record-copy"><strong>Medicação prescrita</strong><small>Max · 1 comprimido diário</small></span><span className="pet-record-status violet">Ativa</span></div>}</div></section>

          <section className="pets-panel pets-food-panel"><PetsPanelHeading icon={ShoppingBasket} title="Alimentação e produtos" action="Ver todos" onAction={() => { if (pets[0]) { setSelectedPetId(pets[0].id); setTab('Alimentação'); } }} /><div className="pet-food-list">{pets.map(pet => <div className="pet-food-row" key={pet.id}><span className="pet-food-icon"><ShoppingBasket size={17} /></span><span className="pet-record-copy"><strong>{pet.name}</strong><small>{pet.food}</small></span><span className={`food-stock ${pet.foodStock <= 1 ? 'low' : pet.foodStock <= 2 ? 'medium' : ''}`}>{pet.foodStock > 0 ? `${pet.foodStock} un.` : 'A repor'}</span></div>)}</div></section>
        </div>
        {addPetOpen && <AddPetDialog onClose={() => setAddPetOpen(false)} onSubmit={addPet} />}
      </>}
    </main>
  );
}

function PetSummaryCard({ icon: Icon, value, label, detail, tone, onClick }: { icon: typeof PawPrint; value: string; label: string; detail: string; tone: PetTone; onClick: () => void }) {
  return <button className="pet-summary-card" onClick={onClick}><span className={`pet-summary-icon ${tone}`}><Icon size={21} /></span><span><strong>{value}</strong><small>{label}<br />{detail}</small></span><ChevronRight size={15} className="pet-summary-arrow" /></button>;
}

function PetsPanelHeading({ icon: Icon, title, action, onAction }: { icon: typeof PawPrint; title: string; action: string; onAction: () => void }) {
  return <div className="pets-panel-heading"><h2><Icon size={18} />{title}</h2><button onClick={onAction}>{action}<ArrowRight size={13} /></button></div>;
}

function PetDetail({ pet, vetRecords, routines, tab, onTab, onBack }: { pet: Pet; vetRecords: VetRecord[]; routines: CareRoutine[]; tab: PetTab; onTab: (tab: PetTab) => void; onBack: () => void }) {
  const tabs: PetTab[] = ['Resumo', 'Veterinário', 'Rotinas', 'Alimentação', 'Documentos'];
  return <section className="pet-detail-page"><button className="pet-back-link" onClick={onBack}><ArrowLeft size={14} />Os seus animais</button><header className="pet-detail-hero"><img src={pet.photo || '/images/pets/pets-banner.jpg'} alt="" /><div><span className="pets-eyebrow">PERFIL DO ANIMAL</span><h1>{pet.name}</h1><p>{pet.species} · {pet.breed} · {pet.age}</p></div><span className="pet-species-pill">{pet.species}</span></header><nav className="pet-detail-tabs" aria-label="Separadores do animal">{tabs.map(item => <button key={item} className={tab === item ? 'active' : ''} onClick={() => onTab(item)}>{item}</button>)}</nav>
    {tab === 'Resumo' && <div className="pet-detail-grid"><section className="pets-panel"><PetsPanelHeading icon={PawPrint} title="Perfil" action="Editar perfil" onAction={() => window.alert('A edição do perfil será ligada à API numa próxima fase.')} /><div className="pet-detail-facts"><span><small>Espécie</small><strong>{pet.species}</strong></span><span><small>Raça</small><strong>{pet.breed}</strong></span><span><small>Sexo</small><strong>{pet.sex}</strong></span><span><small>Peso</small><strong>{pet.weight}</strong></span><span><small>Microchip</small><strong>{pet.chip}</strong></span></div></section><section className="pets-panel"><PetsPanelHeading icon={CalendarDays} title="Próximos cuidados" action="Ver veterinário" onAction={() => onTab('Veterinário')} />{vetRecords.map(record => <div className="pet-detail-record" key={record.id}><span className={`pet-record-icon ${record.tone}`}><Heart size={16} /></span><span><strong>{record.title}</strong><small>{record.date} · {record.status}</small></span></div>)}</section></div>}
    {tab === 'Veterinário' && <section className="pets-panel pet-detail-section"><PetsPanelHeading icon={Heart} title="Consultas e vacinação" action="Adicionar registo" onAction={() => window.alert('O registo veterinário será ligado à API numa próxima fase.')} />{vetRecords.map(record => <div className="pet-detail-record" key={record.id}><span className={`pet-record-icon ${record.tone}`}><Heart size={16} /></span><span><strong>{record.title}</strong><small>{record.clinic} · {record.date}</small></span><span className={`pet-record-status ${record.tone}`}>{record.status}</span></div>)}<div className="pet-detail-note"><ShieldCheck size={17} /><span><strong>Identificação</strong><small>Microchip: {pet.chip}</small></span></div></section>}
    {tab === 'Rotinas' && <section className="pets-panel pet-detail-section"><PetsPanelHeading icon={ClipboardList} title="Desparasitação, medicação e higiene" action="Adicionar rotina" onAction={() => window.alert('As rotinas serão ligadas à API numa próxima fase.')} />{routines.map(routine => <div className="pet-detail-record" key={routine.id}><span className={`pet-record-icon ${routine.tone}`}><Bell size={16} /></span><span><strong>{routine.title}</strong><small>{routine.cadence} · Próxima: {routine.next}</small></span></div>)}</section>}
    {tab === 'Alimentação' && <section className="pets-panel pet-detail-section"><PetsPanelHeading icon={ShoppingBasket} title="Alimentação e produtos" action="Atualizar stock" onAction={() => window.alert('A reposição de produtos será ligada à API numa próxima fase.')} /><div className="pet-detail-record"><span className="pet-record-icon blue"><ShoppingBasket size={16} /></span><span><strong>{pet.food}</strong><small>Produto habitual de {pet.name}</small></span><span className="food-stock medium">{pet.foodStock} un.</span></div><div className="pet-detail-note"><AlertCircle size={17} /><span><strong>Lista de reposição</strong><small>{pet.foodStock <= 1 ? 'Adicionar à próxima lista de compras.' : 'Stock suficiente por agora.'}</small></span></div></section>}
    {tab === 'Documentos' && <section className="pets-panel pet-detail-section"><PetsPanelHeading icon={FileText} title="Identificação e documentos" action="Adicionar documento" onAction={() => window.alert('Os documentos serão ligados à API numa próxima fase.')} />{petDocuments.filter(document => document.petId === pet.id).map(document => <div className="pet-detail-record" key={document.id}><span className="pet-record-icon blue"><FileText size={16} /></span><span><strong>{document.title}</strong><small>{document.detail}</small></span><button className="pet-download" aria-label={`Transferir ${document.title}`}><ArrowDownToLine size={16} /></button></div>)}<div className="pet-detail-note"><ShieldCheck size={17} /><span><strong>Microchip</strong><small>{pet.chip}</small></span></div></section>}
  </section>;
}

function AddPetDialog({ onClose, onSubmit }: { onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="pets-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="pets-modal" role="dialog" aria-modal="true" aria-labelledby="add-pet-title"><button className="pets-modal-close" onClick={onClose} aria-label="Fechar"><X size={18} /></button><span className="pets-modal-icon"><PawPrint size={21} /></span><p className="pets-eyebrow">ANIMAIS · PERFIL</p><h2 id="add-pet-title">Adicionar animal</h2><p className="pets-modal-copy">Crie uma ficha para acompanhar os cuidados do seu companheiro.</p><form className="pets-form" onSubmit={onSubmit}><label>Nome<input name="name" placeholder="Ex.: Max" maxLength={70} required /></label><div className="pets-form-row"><label>Espécie<select name="species" defaultValue="Cão"><option>Cão</option><option>Gato</option><option>Outro</option></select></label><label>Idade<input name="age" type="number" min="0" max="100" placeholder="Idade" required /></label></div><label>Raça<input name="breed" placeholder="Ex.: Golden Retriever" maxLength={80} required /></label><div className="pets-modal-actions"><button type="button" className="pets-cancel" onClick={onClose}>Cancelar</button><button type="submit" className="pets-primary"><Plus size={14} />Guardar perfil</button></div></form></section></div>;
}

