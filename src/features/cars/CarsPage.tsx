import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarDays,
  CarFront,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  Gauge,
  Plus,
  Search,
  ShieldCheck,
  Wrench,
  X,
} from 'lucide-react';
import './cars-page.css';

type VehicleTab = 'Geral' | 'Manutenção' | 'Documentos' | 'Despesas' | 'Lembretes';
type Tone = 'blue' | 'mint' | 'violet' | 'amber' | 'coral' | 'slate';

type Vehicle = {
  id: number;
  make: string;
  model: string;
  plate: string;
  year: number;
  mileage: number;
  image: string;
  serviceDueKm: number;
  serviceInterval: number;
  nextServiceDate: string;
  nextInspectionDate: string;
  insuranceCompany: string;
  insuranceDue: string;
  duaUpdated: string;
  iucDue: string;
  expensesEnabled: boolean;
};

type ServiceRecord = { id: number; vehicleId: number; title: string; detail: string; date: string; mileage: number; tone: Tone };

const initialVehicles: Vehicle[] = [
  { id: 1, make: 'BMW', model: 'X1', plate: 'AA-00-BB', year: 2021, mileage: 45000, image: '/images/cars/bmw-x1.jpg', serviceDueKm: 50000, serviceInterval: 15000, nextServiceDate: '15 Jan 2027', nextInspectionDate: '15 Jan 2027', insuranceCompany: 'Fidelidade', insuranceDue: '31 Dez 2027', duaUpdated: '22 Mai 2025', iucDue: 'Até 31 Jan 2027', expensesEnabled: false },
  { id: 2, make: 'Tesla', model: 'Model 3', plate: 'BB-11-CC', year: 2023, mileage: 22000, image: '/images/cars/tesla-model-3.jpg', serviceDueKm: 24000, serviceInterval: 12000, nextServiceDate: '08 Fev 2027', nextInspectionDate: '08 Fev 2027', insuranceCompany: 'Allianz', insuranceDue: '31 Mar 2027', duaUpdated: '03 Ago 2025', iucDue: 'Até 31 Mar 2027', expensesEnabled: false },
];

const initialServices: ServiceRecord[] = [
  { id: 1, vehicleId: 1, title: 'Revisão periódica', detail: 'Óleo, filtros e verificação geral', date: '15 Jan 2026', mileage: 38000, tone: 'mint' },
  { id: 2, vehicleId: 1, title: 'Substituição de pneus', detail: 'Eixo dianteiro', date: '20 Set 2025', mileage: 32000, tone: 'blue' },
  { id: 3, vehicleId: 2, title: 'Verificação de travões', detail: 'Inspeção preventiva', date: '10 Out 2026', mileage: 18000, tone: 'violet' },
];

const expenseHistory = [
  { category: 'Combustível / carregamento', value: '€ 86,40', date: '12 Dez 2026' },
  { category: 'Manutenção', value: '€ 145,00', date: '28 Nov 2026' },
  { category: 'Portagens', value: '€ 23,70', date: '22 Nov 2026' },
];

function formatMileage(value: number) {
  return new Intl.NumberFormat('pt-PT').format(value);
}

function serviceState(vehicle: Vehicle) {
  const remaining = vehicle.serviceDueKm - vehicle.mileage;
  if (remaining <= 0) return { label: 'Revisão pendente', tone: 'coral' as Tone, remaining };
  if (remaining <= 3000) return { label: 'Revisão em breve', tone: 'amber' as Tone, remaining };
  return { label: 'Tudo em dia', tone: 'mint' as Tone, remaining };
}

export function CarsPage() {
  const [vehicles, setVehicles] = useState(initialVehicles);
  const [services] = useState(initialServices);
  const [selectedVehicleId, setSelectedVehicleId] = useState<number | null>(null);
  const [vehicleTab, setVehicleTab] = useState<VehicleTab>('Geral');
  const [query, setQuery] = useState('');
  const [addVehicleOpen, setAddVehicleOpen] = useState(false);
  const selectedVehicle = vehicles.find(vehicle => vehicle.id === selectedVehicleId);
  const normalizedQuery = query.trim().toLocaleLowerCase('pt-PT');
  const filteredVehicles = useMemo(() => vehicles.filter(vehicle => `${vehicle.make} ${vehicle.model} ${vehicle.plate} ${vehicle.year}`.toLocaleLowerCase('pt-PT').includes(normalizedQuery)), [vehicles, normalizedQuery]);
  const pendingMaintenance = vehicles.filter(vehicle => serviceState(vehicle).tone !== 'mint').length;
  const activeInsurance = vehicles.length;
  const upcomingInspections = vehicles.filter(vehicle => vehicle.nextInspectionDate).length;

  function updateMileage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedVehicle) return;
    const data = new FormData(event.currentTarget);
    const mileage = Number(data.get('mileage'));
    if (!Number.isInteger(mileage) || mileage < selectedVehicle.mileage) return;
    setVehicles(current => current.map(vehicle => vehicle.id === selectedVehicle.id ? { ...vehicle, mileage } : vehicle));
  }

  function addVehicle(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const make = String(data.get('make') || '').trim();
    const model = String(data.get('model') || '').trim();
    const plate = String(data.get('plate') || '').trim().toUpperCase();
    const year = Number(data.get('year'));
    const mileage = Number(data.get('mileage'));
    if (!make || !model || !plate || !Number.isInteger(year) || !Number.isInteger(mileage)) return;
    const newVehicle: Vehicle = { id: Date.now(), make, model, plate, year, mileage, image: '', serviceDueKm: mileage + 15000, serviceInterval: 15000, nextServiceDate: 'A definir', nextInspectionDate: 'A definir', insuranceCompany: 'Por registar', insuranceDue: 'Por registar', duaUpdated: 'Por registar', iucDue: 'Por registar', expensesEnabled: false };
    setVehicles(current => [...current, newVehicle]);
    setSelectedVehicleId(newVehicle.id);
    setVehicleTab('Geral');
    setAddVehicleOpen(false);
  }

  return (
    <main className="cars-page">
      {selectedVehicle ? <VehicleDetail vehicle={selectedVehicle} services={services.filter(service => service.vehicleId === selectedVehicle.id)} tab={vehicleTab} onTab={setVehicleTab} onBack={() => setSelectedVehicleId(null)} onMileageSubmit={updateMileage} onExpensesToggle={() => setVehicles(current => current.map(vehicle => vehicle.id === selectedVehicle.id ? { ...vehicle, expensesEnabled: !vehicle.expensesEnabled } : vehicle))} /> : <>
        <header className="cars-hero"><div className="cars-hero-copy"><CarFront size={54} strokeWidth={1.8} /><div><h1>Carros</h1><p>Tudo sobre os seus veículos num só lugar.</p></div></div><img src="/images/cars/cars-banner.jpg" alt="Automóvel numa estrada costeira" /></header>
        <label className="cars-search"><Search size={15} /><input value={query} onChange={event => setQuery(event.target.value)} aria-label="Pesquisar veículos" placeholder="Pesquisar por marca, modelo ou matrícula..." />{query && <button aria-label="Limpar pesquisa" onClick={() => setQuery('')}><X size={13} /></button>}</label>
        <section className="cars-summary" aria-label="Resumo dos veículos">
          <CarSummaryCard icon={CarFront} value={String(vehicles.length)} label="Veículos" tone="blue" onClick={() => document.getElementById('cars-list')?.scrollIntoView({ behavior: 'smooth' })} />
          <CarSummaryCard icon={Wrench} value={String(pendingMaintenance)} label="Manutenção pendente" tone="mint" onClick={() => setSelectedVehicleId(vehicles.find(vehicle => serviceState(vehicle).tone !== 'mint')?.id ?? vehicles[0]?.id ?? null)} />
          <CarSummaryCard icon={ShieldCheck} value={String(activeInsurance)} label="Seguros ativos" tone="violet" onClick={() => setSelectedVehicleId(vehicles[0]?.id ?? null)} />
          <CarSummaryCard icon={CalendarDays} value={String(upcomingInspections)} label="Próximas inspeções" tone="amber" onClick={() => setSelectedVehicleId(vehicles[0]?.id ?? null)} />
        </section>

        <div className="cars-overview-grid">
          <section className="cars-panel vehicles-panel" id="cars-list"><CarPanelHeading icon={CarFront} title="Os seus veículos" action="Adicionar veículo" onAction={() => setAddVehicleOpen(true)} /><div className="vehicle-list">{filteredVehicles.map(vehicle => <VehicleListRow key={vehicle.id} vehicle={vehicle} onOpen={() => { setSelectedVehicleId(vehicle.id); setVehicleTab('Geral'); }} />)}{!filteredVehicles.length && <p className="cars-empty">Nenhum veículo encontrado.</p>}</div></section>
          <section className="cars-panel upcoming-service-panel"><CarPanelHeading icon={Wrench} title="Manutenção" action="Ver todas" onAction={() => { const vehicle = vehicles.find(item => serviceState(item).tone !== 'mint') || vehicles[0]; if (vehicle) { setSelectedVehicleId(vehicle.id); setVehicleTab('Manutenção'); } }} />{vehicles.filter(vehicle => serviceState(vehicle).tone !== 'mint').slice(0, 2).map(vehicle => <button className="upcoming-service-card" key={vehicle.id} onClick={() => { setSelectedVehicleId(vehicle.id); setVehicleTab('Manutenção'); }}><span className="service-date-icon"><CalendarDays size={21} /></span><span className="upcoming-service-copy"><strong>Revisão anual</strong><span>Em {serviceState(vehicle).remaining.toLocaleString('pt-PT')} km · {vehicle.nextServiceDate}</span><small>{vehicle.make} {vehicle.model}</small></span><span className="outlined-action">Ver detalhes</span></button>)}{pendingMaintenance === 0 && <p className="cars-empty">Sem manutenções pendentes.</p>}</section>
          <section className="cars-panel docs-panel"><CarPanelHeading icon={ShieldCheck} title="Seguros e Documentos" action="Ver todos" onAction={() => { if (vehicles[0]) { setSelectedVehicleId(vehicles[0].id); setVehicleTab('Documentos'); } }} /><div className="car-doc-list">{vehicles.flatMap(vehicle => [
            { key: `${vehicle.id}-insurance`, icon: ShieldCheck, title: `Seguro ${vehicle.make} ${vehicle.model}`, detail: `Válido até: ${vehicle.insuranceDue}`, status: 'Ativo', tone: 'mint' as Tone, vehicleId: vehicle.id },
            { key: `${vehicle.id}-inspection`, icon: CalendarDays, title: 'Inspeção Periódica', detail: `${vehicle.make} ${vehicle.model} · Próxima: ${vehicle.nextInspectionDate}`, status: 'Agendada', tone: 'blue' as Tone, vehicleId: vehicle.id },
          ]).slice(0, 4).map(({ key, icon: Icon, title, detail, status, tone, vehicleId }) => <button className="car-doc-row" key={key} onClick={() => { setSelectedVehicleId(vehicleId); setVehicleTab('Documentos'); }}><Icon size={20} /><span><strong>{title}</strong><small>{detail}</small></span><span className={`car-doc-status ${tone}`}>{status}</span></button>)}</div></section>
          <section className="cars-panel optional-expenses-panel"><CarPanelHeading icon={FileText} title="Despesas (opcional)" action={vehicles.some(vehicle => vehicle.expensesEnabled) ? 'Ver histórico' : 'Ativar registo'} onAction={() => setVehicles(current => current.map(vehicle => ({ ...vehicle, expensesEnabled: true })))} />{vehicles.some(vehicle => vehicle.expensesEnabled) ? <div className="expense-record-list">{expenseHistory.map(item => <div key={item.category}><span><strong>{item.category}</strong><small>{item.date}</small></span><b>{item.value}</b></div>)}</div> : <div className="expenses-opt-in"><span className="expense-opt-icon"><FileText size={19} /></span><span><strong>Registo opcional de custos</strong><small>Combustível, manutenção, seguros e portagens. Só aparece se decidir acompanhar despesas.</small></span><button onClick={() => setVehicles(current => current.map(vehicle => ({ ...vehicle, expensesEnabled: true })))}>Ativar<ChevronRight size={14} /></button></div>}</section>
        </div>
        {addVehicleOpen && <AddVehicleDialog onClose={() => setAddVehicleOpen(false)} onSubmit={addVehicle} />}
      </>}
    </main>
  );
}

function CarSummaryCard({ icon: Icon, value, label, tone, onClick }: { icon: typeof CarFront; value: string; label: string; tone: Tone; onClick: () => void }) {
  return <button className="car-summary-card" onClick={onClick}><span className={`car-summary-icon ${tone}`}><Icon size={22} /></span><span><strong>{value}</strong><small>{label}</small></span><ChevronRight size={16} className="car-summary-arrow" /></button>;
}

function CarPanelHeading({ icon: Icon, title, action, onAction }: { icon: typeof CarFront; title: string; action: string; onAction: () => void }) {
  return <div className="car-panel-heading"><h2><Icon size={19} />{title}</h2><button onClick={onAction}>{action}<ArrowRight size={14} /></button></div>;
}

function VehicleListRow({ vehicle, onOpen }: { vehicle: Vehicle; onOpen: () => void }) {
  const service = serviceState(vehicle);
  return <article className="vehicle-list-row"><button className="vehicle-open" onClick={onOpen} aria-label={`Abrir ${vehicle.make} ${vehicle.model}`}><img src={vehicle.image || '/images/cars/cars-banner.jpg'} alt="" /><span className="vehicle-main-copy"><strong>{vehicle.make} {vehicle.model}</strong><span>{vehicle.plate}</span><small>Ano: {vehicle.year} · {formatMileage(vehicle.mileage)} km</small></span></button><span className={`vehicle-health ${service.tone}`}><Check size={12} />{service.label}</span><button className="vehicle-more" onClick={onOpen} aria-label={`Mais detalhes de ${vehicle.make} ${vehicle.model}`}><ChevronDown size={16} /></button></article>;
}

function VehicleDetail({ vehicle, services, tab, onTab, onBack, onMileageSubmit, onExpensesToggle }: { vehicle: Vehicle; services: ServiceRecord[]; tab: VehicleTab; onTab: (tab: VehicleTab) => void; onBack: () => void; onMileageSubmit: (event: FormEvent<HTMLFormElement>) => void; onExpensesToggle: () => void }) {
  const [showExpenses, setShowExpenses] = useState(vehicle.expensesEnabled);
  const service = serviceState(vehicle);
  const tabs: VehicleTab[] = ['Geral', 'Manutenção', 'Documentos', 'Despesas', 'Lembretes'];
  return <section className="vehicle-detail-page">
    <button className="car-back-link" onClick={onBack}><ArrowLeft size={15} />Os seus veículos</button>
    <header className="vehicle-detail-hero"><img src={vehicle.image || '/images/cars/cars-banner.jpg'} alt="" /><div><span className="car-eyebrow">FICHA DO VEÍCULO</span><h1>{vehicle.make} {vehicle.model}</h1><p>{vehicle.plate} <span>·</span> Ano {vehicle.year}</p></div><span className={`vehicle-health ${service.tone}`}><Check size={12} />{service.label}</span></header>
    <nav className="vehicle-tabs" aria-label="Separadores do veículo">{tabs.map(item => <button className={tab === item ? 'active' : ''} key={item} onClick={() => { onTab(item); if (item === 'Despesas') setShowExpenses(vehicle.expensesEnabled); }}>{item}</button>)}</nav>
    {tab === 'Geral' && <div className="vehicle-detail-grid"><section className="car-panel vehicle-general-panel"><CarPanelHeading icon={Gauge} title="Dados gerais" action="Atualizar km" onAction={() => document.getElementById('mileage-input')?.focus()} /><div className="vehicle-stats"><span><small>Matrícula</small><strong>{vehicle.plate}</strong></span><span><small>Marca e modelo</small><strong>{vehicle.make} {vehicle.model}</strong></span><span><small>Ano</small><strong>{vehicle.year}</strong></span><span><small>Quilometragem atual</small><strong>{formatMileage(vehicle.mileage)} km</strong></span></div><form className="mileage-form" onSubmit={onMileageSubmit}><label htmlFor="mileage-input">Guardar quilometragem atual</label><div><input id="mileage-input" name="mileage" type="number" min={vehicle.mileage} defaultValue={vehicle.mileage} required /><button className="car-primary-button" type="submit">Guardar</button></div><small>A próxima revisão está estimada para {formatMileage(vehicle.serviceDueKm)} km — faltam {formatMileage(service.remaining)} km.</small></form></section><section className="car-panel next-service-panel"><CarPanelHeading icon={Wrench} title="Próxima manutenção" action="Ver histórico" onAction={() => onTab('Manutenção')} /><span className={`service-status-banner ${service.tone}`}><Wrench size={20} /><span><strong>{service.label}</strong><small>Revisão prevista para {vehicle.nextServiceDate}</small></span></span><div className="service-progress"><div><span>Progresso até à revisão</span><strong>{Math.min(100, Math.max(0, Math.round((1 - service.remaining / vehicle.serviceInterval) * 100)))}%</strong></div><span className="service-progress-track"><i style={{ width: `${Math.min(100, Math.max(0, Math.round((1 - service.remaining / vehicle.serviceInterval) * 100)))}%` }} /></span></div></section></div>}
    {tab === 'Manutenção' && <section className="car-panel vehicle-tab-panel"><CarPanelHeading icon={Wrench} title="Histórico de manutenção" action="Adicionar intervenção" onAction={() => window.alert('O registo de intervenções será ligado à API numa próxima fase.')} /><div className="vehicle-history-list">{services.length ? services.map(record => <div className="vehicle-history-row" key={record.id}><span className={`history-icon ${record.tone}`}><Wrench size={17} /></span><span><strong>{record.title}</strong><small>{record.detail}</small></span><span className="history-date"><strong>{record.date}</strong><small>{formatMileage(record.mileage)} km</small></span></div>) : <p className="car-empty-state">Ainda não existem intervenções registadas.</p>}{service.tone !== 'mint' && <div className="vehicle-history-row pending"><span className="history-icon amber"><CalendarDays size={17} /></span><span><strong>Próxima revisão</strong><small>Revisão periódica · estimada por quilometragem</small></span><span className="history-date"><strong>{vehicle.nextServiceDate}</strong><small>Em {formatMileage(service.remaining)} km</small></span></div>}</div></section>}
    {tab === 'Documentos' && <section className="car-panel vehicle-tab-panel"><CarPanelHeading icon={ShieldCheck} title="Seguros e documentos" action="Adicionar documento" onAction={() => window.alert('O arquivo de documentos será ligado à API numa próxima fase.')} /><div className="vehicle-doc-grid"><VehicleDocument title="Seguro automóvel" detail={`${vehicle.insuranceCompany} · válido até ${vehicle.insuranceDue}`} status="Ativo" tone="mint" /><VehicleDocument title="Inspeção periódica" detail={`Próxima inspeção · ${vehicle.nextInspectionDate}`} status="Agendada" tone="blue" /><VehicleDocument title="Documento Único Automóvel" detail={`Atualizado em ${vehicle.duaUpdated}`} status="Guardado" tone="slate" /><VehicleDocument title="IUC" detail={vehicle.iucDue} status="A verificar" tone="amber" /></div></section>}
    {tab === 'Despesas' && <section className="car-panel vehicle-tab-panel"><CarPanelHeading icon={FileText} title="Despesas do veículo" action={showExpenses ? 'Desativar registo' : 'Ativar registo'} onAction={() => { setShowExpenses(value => !value); onExpensesToggle(); }} /><div className="expenses-opt-in detail-expenses">{showExpenses ? <div className="expense-record-list">{expenseHistory.map(item => <div key={item.category}><span><strong>{item.category}</strong><small>{item.date}</small></span><b>{item.value}</b></div>)}</div> : <><span className="expense-opt-icon"><FileText size={19} /></span><span><strong>Registo de custos opcional</strong><small>Ative se quiser registar combustível ou carregamentos, manutenção, seguros e portagens para este veículo.</small></span></>}</div></section>}
    {tab === 'Lembretes' && <section className="car-panel vehicle-tab-panel"><CarPanelHeading icon={Bell} title="Lembretes do veículo" action="Adicionar lembrete" onAction={() => window.alert('Os lembretes serão ligados à API numa próxima fase.')} /><div className="vehicle-reminders"><VehicleReminder title="Revisão periódica" detail={`${vehicle.nextServiceDate} · ${formatMileage(service.remaining)} km restantes`} tone={service.tone} /><VehicleReminder title="Inspeção periódica" detail={vehicle.nextInspectionDate} tone="blue" /><VehicleReminder title="Renovação do seguro" detail={vehicle.insuranceDue} tone="amber" /><VehicleReminder title="Pagamento do IUC" detail={vehicle.iucDue} tone="slate" /></div></section>}
  </section>;
}

function VehicleDocument({ title, detail, status, tone }: { title: string; detail: string; status: string; tone: Tone }) {
  return <div className="vehicle-document"><span className={`vehicle-document-icon ${tone}`}><FileText size={19} /></span><span><strong>{title}</strong><small>{detail}</small></span><span className={`car-chip ${tone}`}>{status}</span></div>;
}

function VehicleReminder({ title, detail, tone }: { title: string; detail: string; tone: Tone }) {
  return <div className="vehicle-reminder"><span className={`reminder-dot ${tone}`} /><span><strong>{title}</strong><small>{detail}</small></span><ChevronRight size={15} /></div>;
}

function AddVehicleDialog({ onClose, onSubmit }: { onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="car-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="car-modal" role="dialog" aria-modal="true" aria-labelledby="add-vehicle-title"><button className="car-modal-close" onClick={onClose} aria-label="Fechar"><X size={18} /></button><span className="car-modal-icon"><CarFront size={22} /></span><p className="car-eyebrow">CARROS · GARAGEM</p><h2 id="add-vehicle-title">Adicionar veículo</h2><p className="car-modal-copy">Comece por guardar os dados principais do veículo.</p><form className="car-modal-form" onSubmit={onSubmit}><div className="car-form-grid"><label>Marca<input name="make" placeholder="Ex.: BMW" maxLength={50} required /></label><label>Modelo<input name="model" placeholder="Ex.: X1" maxLength={60} required /></label><label>Matrícula<input name="plate" placeholder="AA-00-BB" maxLength={16} required /></label><label>Ano<input name="year" type="number" min="1950" max="2035" defaultValue={new Date().getFullYear()} required /></label><label className="car-form-full">Quilometragem atual<input name="mileage" type="number" min="0" defaultValue="0" required /></label></div><div className="car-modal-actions"><button type="button" className="car-cancel-button" onClick={onClose}>Cancelar</button><button type="submit" className="car-primary-button"><Plus size={14} />Guardar veículo</button></div></form></section></div>;
}
