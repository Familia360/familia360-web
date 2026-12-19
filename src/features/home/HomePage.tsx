import { useMemo, useState, type FormEvent, type ReactNode } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  FileText,
  House,
  Package,
  Plus,
  Search,
  ShieldCheck,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import './home-page.css';

type HomeView = 'Resumo' | 'Equipamentos' | 'Inventário' | 'Manutenção';

type Equipment = {
  id: number;
  name: string;
  category: string;
  brand: string;
  model: string;
  image: string;
  bought: string;
  warranty: string;
  lastService: string;
  nextService: string;
  serviceContact: string;
};

type InventoryItem = { id: number; name: string; quantity: number; unit: string; image: string; status: 'Disponível' | 'Repor em breve' | 'Repor'; };
type Maintenance = { id: number; title: string; equipment: string; date: string; status: string; tone: 'blue' | 'amber' | 'mint'; };

const initialEquipment: Equipment[] = [
  { id: 1, name: 'Ar condicionado', category: 'Climatização', brand: 'Daikin', model: 'Perfera FTXM35', image: '/images/home/air-conditioner.jpg', bought: '12 Mar 2023', warranty: 'Até 12 Mar 2028', lastService: '15 Jan 2026', nextService: '15 Jan 2027', serviceContact: 'ClimaCasa · 210 555 014' },
  { id: 2, name: 'Esquentador', category: 'Água quente', brand: 'Bosch', model: 'Therm 5600 S', image: '/images/home/water-heater.jpg', bought: '20 Jun 2022', warranty: 'Até 20 Jun 2027', lastService: '20 Jun 2026', nextService: '20 Jun 2027', serviceContact: 'Assistência Bosch · 211 234 500' },
  { id: 3, name: 'Máquina de lavar', category: 'Eletrodoméstico', brand: 'Samsung', model: 'EcoBubble 8kg', image: '/images/home/washer.jpg', bought: '08 Set 2024', warranty: 'Até 08 Set 2026', lastService: 'Sem intervenções', nextService: 'A definir', serviceContact: 'Assistência Samsung · 808 200 128' },
];

const initialInventory: InventoryItem[] = [
  { id: 1, name: 'Lanterna', quantity: 2, unit: 'un.', image: '/images/home/flashlight.jpg', status: 'Disponível' },
  { id: 2, name: 'Papel higiénico', quantity: 6, unit: 'un.', image: '/images/home/toilet-paper.jpg', status: 'Repor em breve' },
  { id: 3, name: 'Água', quantity: 12, unit: 'garrafas', image: '/images/home/water.jpg', status: 'Disponível' },
  { id: 4, name: 'Pilhas', quantity: 8, unit: 'un.', image: '/images/home/batteries.jpg', status: 'Disponível' },
];

const initialMaintenance: Maintenance[] = [
  { id: 1, title: 'Revisão anual', equipment: 'Ar condicionado · Daikin', date: '15 Jan 2027', status: 'Em breve', tone: 'blue' },
  { id: 2, title: 'Manutenção preventiva', equipment: 'Esquentador · Bosch', date: '20 Jun 2027', status: 'Agendada', tone: 'amber' },
];

const serviceRecords = [
  { name: 'Eletricidade', provider: 'Luz & Casa', renewal: 'Renova em 12 Abr 2027', record: 'Fatura disponível · Nov 2026', tone: 'amber' },
  { name: 'Água', provider: 'Serviços Municipalizados', renewal: 'Sem renovação pendente', record: 'Fatura disponível · Nov 2026', tone: 'blue' },
  { name: 'Internet', provider: 'NetCasa', renewal: 'Renova em 03 Mar 2027', record: 'Contrato atualizado · Out 2026', tone: 'mint' },
];

const reminders = [
  { title: 'Verificar filtro do aquecedor', due: 'Hoje', tone: 'amber' },
  { title: 'Pagar fatura da eletricidade', due: 'Em 7 dias', tone: 'blue' },
  { title: 'Limpar a garagem', due: 'Em 14 dias', tone: 'slate' },
];

export function HomePage() {
  const [view, setView] = useState<HomeView>('Resumo');
  const [equipment] = useState(initialEquipment);
  const [inventory, setInventory] = useState(initialInventory);
  const [maintenance] = useState(initialMaintenance);
  const [query, setQuery] = useState('');
  const [addItemOpen, setAddItemOpen] = useState(false);
  const [expandedEquipment, setExpandedEquipment] = useState<number | null>(null);

  const normalizedQuery = query.trim().toLocaleLowerCase('pt-PT');
  const filteredEquipment = useMemo(() => equipment.filter(item => `${item.name} ${item.category} ${item.brand} ${item.model}`.toLocaleLowerCase('pt-PT').includes(normalizedQuery)), [equipment, normalizedQuery]);
  const filteredInventory = useMemo(() => inventory.filter(item => `${item.name} ${item.status}`.toLocaleLowerCase('pt-PT').includes(normalizedQuery)), [inventory, normalizedQuery]);
  const filteredMaintenance = useMemo(() => maintenance.filter(item => `${item.title} ${item.equipment} ${item.date}`.toLocaleLowerCase('pt-PT').includes(normalizedQuery)), [maintenance, normalizedQuery]);
  const pendingMaintenance = maintenance.filter(item => item.status !== 'Concluída').length;
  const lowStock = inventory.filter(item => item.status !== 'Disponível').length;

  function addInventoryItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    const quantity = Number(data.get('quantity'));
    if (!name || !Number.isInteger(quantity) || quantity < 0) return;
    setInventory(current => [...current, { id: Date.now(), name, quantity, unit: String(data.get('unit') || 'un.'), image: '', status: quantity <= 1 ? 'Repor' : 'Disponível' }]);
    setAddItemOpen(false);
    setView('Inventário');
  }

  return (
    <main className="home-page">
      <header className="home-hero">
        <div className="home-hero-copy"><House size={54} strokeWidth={1.8} /><div><h1>Casa</h1><p>Mantenha a sua casa sempre em ordem.</p></div></div>
        <img src="/images/home/home-banner.jpg" alt="Casa rodeada por árvores ao fim do dia" />
      </header>

      <div className="home-toolbar"><nav className="home-view-tabs" aria-label="Secções da casa">{(['Resumo', 'Equipamentos', 'Inventário', 'Manutenção'] as const).map(item => <button key={item} className={view === item ? 'active' : ''} onClick={() => setView(item)}>{item}</button>)}</nav><label className="home-search"><Search size={15} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Pesquisar nesta área..." aria-label="Pesquisar equipamentos e artigos da casa" />{query && <button aria-label="Limpar pesquisa" onClick={() => setQuery('')}><X size={13} /></button>}</label></div>

      <section className="home-summary" aria-label="Resumo da casa">
        <HomeSummaryCard icon={Wrench} value={String(pendingMaintenance)} label="Manutenções" detail="pendentes" tone="blue" onClick={() => setView('Manutenção')} />
        <HomeSummaryCard icon={Zap} value="1" label="Fatura a vencer" detail="em 7 dias" tone="mint" onClick={() => setView('Resumo')} />
        <HomeSummaryCard icon={AlertTriangle} value="0" label="Alertas na casa" detail="neste momento" tone="coral" onClick={() => setView('Resumo')} />
        <HomeSummaryCard icon={Package} value={String(inventory.reduce((sum, item) => sum + item.quantity, 0))} label="Unidades" detail="no inventário" tone="violet" onClick={() => setView('Inventário')} />
      </section>

      {view === 'Resumo' ? <>
        <div className="home-overview-grid">
          <HomePanel className="maintenance-overview" icon={Wrench} title="Manutenções" action="Ver todas" onAction={() => setView('Manutenção')}>
            <div className="home-list">{filteredMaintenance.slice(0, 3).map(item => <div className="maintenance-row" key={item.id}><img src={equipment.find(device => `${device.name} · ${device.brand}` === item.equipment)?.image || '/images/home/home-banner.jpg'} alt="" /><span className="home-row-copy"><strong>{item.title}</strong><small>{item.equipment} · Vence em {item.date}</small></span><span className={`home-chip ${item.tone}`}>{item.status}</span></div>)}</div>
          </HomePanel>

          <HomePanel className="service-overview" icon={FileText} title="Contratos e faturas" action="Ver registos" onAction={() => setView('Resumo')}>
            <div className="service-record-list">{serviceRecords.map(record => <div className="service-record-row" key={record.name}><span className={`service-record-icon ${record.tone}`}><FileText size={17} /></span><span className="home-row-copy"><strong>{record.name} · {record.provider}</strong><small>{record.renewal} · {record.record}</small></span></div>)}</div>
            <p className="home-finance-note">Registos de contratos e faturas da casa — sem gestão financeira.</p>
          </HomePanel>

          <HomePanel className="inventory-overview" icon={Package} title="Inventário" action="Ver todos" onAction={() => setView('Inventário')}>
            <div className="inventory-preview-grid">{filteredInventory.slice(0, 4).map(item => <button className="inventory-preview-item" key={item.id} onClick={() => setView('Inventário')}>
              {item.image ? <img src={item.image} alt="" /> : <span className="inventory-preview-placeholder"><Package size={23} /></span>}<strong>{item.name}</strong><small>{item.quantity} {item.unit}</small>
            </button>)}</div>
            {lowStock > 0 && <p className="low-stock-note"><AlertTriangle size={13} />{lowStock} artigo(s) precisam de reposição em breve.</p>}
          </HomePanel>

          <HomePanel className="home-reminders" icon={Bell} title="Lembretes" action="Ver todos" onAction={() => setView('Manutenção')}>
            <div className="reminder-list">{reminders.map(reminder => <div className="home-reminder-row" key={reminder.title}><span className={`reminder-dot ${reminder.tone}`} /><strong>{reminder.title}</strong><small>{reminder.due}</small></div>)}</div>
          </HomePanel>
        </div>
        <aside className="home-tip-banner"><img src="/images/home/inventory-tip.jpg" alt="Planta de interior numa casa" /><span className="home-tip-bulb">✦</span><div><strong>Dica da Familia360</strong><p>Mantenha o inventário atualizado para receber lembretes de compras e reposições.</p></div><button onClick={() => setAddItemOpen(true)}>Adicionar item<ArrowRight size={14} /></button></aside>
      </> : view === 'Equipamentos' ? <EquipmentView equipment={filteredEquipment} expanded={expandedEquipment} onExpand={id => setExpandedEquipment(current => current === id ? null : id)} /> : view === 'Inventário' ? <InventoryView items={filteredInventory} onAdd={() => setAddItemOpen(true)} /> : <MaintenanceView maintenance={filteredMaintenance} />}

      {addItemOpen && <AddInventoryDialog onClose={() => setAddItemOpen(false)} onSubmit={addInventoryItem} />}
    </main>
  );
}

function HomeSummaryCard({ icon: Icon, value, label, detail, tone, onClick }: { icon: typeof House; value: string; label: string; detail: string; tone: string; onClick: () => void }) {
  return <button className="home-summary-card" onClick={onClick}><span className={`home-summary-icon ${tone}`}><Icon size={21} /></span><span className="home-summary-copy"><strong>{value}</strong><span>{label}</span><small>{detail}</small></span><ChevronRight size={16} className="home-summary-arrow" /></button>;
}

function HomePanel({ className, icon: Icon, title, action, onAction, children }: { className: string; icon: typeof House; title: string; action: string; onAction: () => void; children: ReactNode }) {
  return <section className={`home-panel ${className}`}><div className="home-panel-heading"><h2><Icon size={19} />{title}</h2><button onClick={onAction}>{action}<ArrowRight size={14} /></button></div>{children}</section>;
}

function EquipmentView({ equipment, expanded, onExpand }: { equipment: Equipment[]; expanded: number | null; onExpand: (id: number) => void }) {
  return <section className="home-list-page"><div className="home-list-page-heading"><div><p className="home-eyebrow">CASA · EQUIPAMENTOS</p><h2>Fichas dos equipamentos</h2><p>Marca, modelo, compra, garantia e histórico de assistência.</p></div><span className="home-equipment-count">{equipment.length} registados</span></div>
    <div className="equipment-cards">{equipment.map(item => <article className="equipment-card" key={item.id}><img src={item.image} alt="" /><div className="equipment-main"><div className="equipment-heading"><span><strong>{item.name}</strong><small>{item.category}</small></span><button onClick={() => onExpand(item.id)}>{expanded === item.id ? 'Fechar ficha' : 'Abrir ficha'}<ChevronDown size={14} className={expanded === item.id ? 'rotate-chevron' : ''} /></button></div><div className="equipment-meta"><span><small>Marca / modelo</small><strong>{item.brand} · {item.model}</strong></span><span><small>Data de compra</small><strong>{item.bought}</strong></span><span><small>Garantia</small><strong>{item.warranty}</strong></span><span><small>Próxima manutenção</small><strong>{item.nextService}</strong></span></div>{expanded === item.id && <div className="equipment-details"><span><Wrench size={14} />Última intervenção: {item.lastService}</span><span><ShieldCheck size={14} />Assistência: {item.serviceContact}</span><button><FileText size={14} />Ver manual e documentos</button></div>}</div></article>)}</div>
  </section>;
}

function InventoryView({ items, onAdd }: { items: InventoryItem[]; onAdd: () => void }) {
  return <section className="home-list-page"><div className="home-list-page-heading"><div><p className="home-eyebrow">CASA · INVENTÁRIO</p><h2>Artigos e consumíveis</h2><p>Quantidades disponíveis e alertas de reposição.</p></div><button className="home-primary-button" onClick={onAdd}><Plus size={15} />Adicionar artigo</button></div>
    <div className="inventory-table">{items.map(item => <div className="inventory-table-row" key={item.id}>{item.image ? <img src={item.image} alt="" /> : <span className="inventory-preview-placeholder"><Package size={22} /></span>}<span className="home-row-copy"><strong>{item.name}</strong><small>Artigo doméstico</small></span><span className="inventory-quantity"><strong>{item.quantity}</strong><small>{item.unit}</small></span><span className={`home-chip ${item.status === 'Disponível' ? 'mint' : item.status === 'Repor em breve' ? 'amber' : 'coral'}`}>{item.status}</span><button className="inventory-row-action" aria-label={`Atualizar ${item.name}`}><ChevronRight size={16} /></button></div>)}</div>
  </section>;
}

function MaintenanceView({ maintenance }: { maintenance: Maintenance[] }) {
  return <section className="home-list-page"><div className="home-list-page-heading"><div><p className="home-eyebrow">CASA · MANUTENÇÃO</p><h2>Intervenções e revisões</h2><p>Histórico, próximas datas, garantias e contactos de assistência.</p></div><span className="home-equipment-count">{maintenance.length} intervenções</span></div>
    <div className="maintenance-table">{maintenance.map(item => <div className="maintenance-table-row" key={item.id}><span className={`maintenance-table-icon ${item.tone}`}><Wrench size={18} /></span><span className="home-row-copy"><strong>{item.title}</strong><small>{item.equipment}</small></span><span className="maintenance-date"><CalendarDays size={14} />{item.date}</span><span className={`home-chip ${item.tone}`}>{item.status}</span><ChevronRight size={15} className="maintenance-chevron" /></div>)}</div>
    <div className="maintenance-note"><ShieldCheck size={18} /><span><strong>Equipamentos com ficha própria</strong><small>Abra Equipamentos para consultar marca, modelo, data de compra, garantia e contacto de assistência.</small></span></div>
  </section>;
}

function AddInventoryDialog({ onClose, onSubmit }: { onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="home-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="home-modal" role="dialog" aria-modal="true" aria-labelledby="home-add-title"><button className="home-modal-close" onClick={onClose} aria-label="Fechar"><X size={18} /></button><span className="home-modal-icon"><Package size={21} /></span><p className="home-eyebrow">CASA · INVENTÁRIO</p><h2 id="home-add-title">Adicionar artigo</h2><p className="home-modal-copy">Registe um artigo doméstico ou consumível e a quantidade disponível.</p><form className="home-modal-form" onSubmit={onSubmit}><label>Nome do artigo<input name="name" placeholder="Ex.: Detergente da roupa" maxLength={100} required /></label><div className="home-modal-row"><label>Quantidade<input name="quantity" type="number" min="0" max="9999" defaultValue="1" required /></label><label>Unidade<select name="unit" defaultValue="un."><option>un.</option><option>caixas</option><option>garrafas</option><option>packs</option><option>kg</option></select></label></div><div className="home-modal-actions"><button type="button" className="home-modal-cancel" onClick={onClose}>Cancelar</button><button type="submit" className="home-primary-button"><Plus size={14} />Guardar artigo</button></div></form></section></div>;
}
