import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Bell,
  CalendarDays,
  CarFront,
  CheckCheck,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardCheck,
  FileText,
  Heart,
  House,
  Menu,
  PawPrint,
  Search,
  Settings2,
  ShoppingBasket,
  Sparkles,
  UsersRound,
  Utensils,
  X,
} from 'lucide-react';
import { Account, type User } from '../account/Account';
import { CarsPage } from '../cars/CarsPage';
import { CalendarPage, type CalendarItem } from '../calendar/CalendarPage';
import { initialEvents, type CalendarCategory, type CalendarEvent } from '../calendar/calendarData';
import { FamilyPage } from '../family/FamilyPage';
import { FoodPage } from '../food/FoodPage';
import { HealthPage } from '../health/HealthPage';
import { HomePage } from '../home/HomePage';
import { PetsPage } from '../pets/PetsPage';
import { TasksPage } from '../tasks/TasksPage';
import { formatTaskDue, initialTasks, type FamilyTask } from '../tasks/taskData';
import { HouseholdSetup, type Household } from '../household/HouseholdSetup';
import './dashboard.css';

type Section = 'Início' | 'Família' | 'Saúde' | 'Casa' | 'Carros' | 'Animais' | 'Alimentação' | 'Documentos' | 'Tarefas' | 'Calendário' | 'Conta';

const navigation: { label: Exclude<Section, 'Conta'>; icon: typeof House }[] = [
  { label: 'Início', icon: House },
  { label: 'Família', icon: UsersRound },
  { label: 'Saúde', icon: Heart },
  { label: 'Casa', icon: House },
  { label: 'Carros', icon: CarFront },
  { label: 'Animais', icon: PawPrint },
  { label: 'Alimentação', icon: Utensils },
  { label: 'Documentos', icon: FileText },
  { label: 'Tarefas', icon: ClipboardCheck },
  { label: 'Calendário', icon: CalendarDays },
];

const areaMeta: Record<Exclude<Section, 'Início' | 'Conta'>, { description: string; icon: typeof House; accent: string; prompt: string }> = {
  Família: { description: 'As pessoas que fazem da sua casa uma família.', icon: UsersRound, accent: 'blue', prompt: 'Adicione membros, contactos de emergência e datas importantes.' },
  Saúde: { description: 'Informação importante para cuidar de todos.', icon: Heart, accent: 'rose', prompt: 'Organize consultas, exames, medicação e informação de saúde.' },
  Casa: { description: 'Cuidados da casa, sem perder nada de vista.', icon: House, accent: 'green', prompt: 'Acompanhe manutenção, equipamentos e rotinas domésticas.' },
  Carros: { description: 'Tudo o que mantém a família em movimento.', icon: CarFront, accent: 'violet', prompt: 'Registe veículos, inspeções, seguros e revisões.' },
  Animais: { description: 'Os cuidados dos membros de quatro patas.', icon: PawPrint, accent: 'amber', prompt: 'Guarde vacinas, consultas, medicação e rotinas.' },
  Alimentação: { description: 'Refeições e despensa em sintonia.', icon: ShoppingBasket, accent: 'orange', prompt: 'Planeie refeições e mantenha a lista de compras partilhada.' },
  Documentos: { description: 'Documentos importantes, organizados e acessíveis.', icon: FileText, accent: 'blue', prompt: 'Registe documentos e acompanhe as respetivas validades.' },
  Tarefas: { description: 'Pequenas tarefas, divididas por todos.', icon: ClipboardCheck, accent: 'green', prompt: 'Crie tarefas, atribua responsáveis e acompanhe prazos.' },
  Calendário: { description: 'Os próximos dias da família, num só lugar.', icon: CalendarDays, accent: 'orange', prompt: 'Veja aniversários, consultas e compromissos da família.' },
};

const activities = [
  { icon: CarFront, text: 'Revisão do carro adicionada', by: 'Pedro', time: 'Hoje, 14:20', accent: 'blue' },
  { icon: ShoppingBasket, text: 'Lista de compras atualizada', by: 'Ana', time: 'Hoje, 12:10', accent: 'violet' },
  { icon: PawPrint, text: 'Consulta veterinária marcada', by: 'Ana', time: 'Ontem, 18:45', accent: 'orange' },
];

const quickAreas = [
  { label: 'Família', icon: UsersRound, accent: 'blue', note: '4 membros' },
  { label: 'Saúde', icon: Heart, accent: 'rose', note: '1 consulta próxima' },
  { label: 'Casa', icon: House, accent: 'green', note: 'Tudo em ordem' },
  { label: 'Carros', icon: CarFront, accent: 'violet', note: '1 revisão próxima' },
  { label: 'Animais', icon: PawPrint, accent: 'amber', note: 'Max está em dia' },
  { label: 'Alimentação', icon: ShoppingBasket, accent: 'orange', note: '7 produtos na lista' },
] as const;

type DashboardProps = { user: User; onUserNameChange: (name: string) => void };

export function Dashboard({ user, onUserNameChange }: DashboardProps) {
  const [section, setSection] = useState<Section>('Início');
  const [events, setEvents] = useState<CalendarEvent[]>(initialEvents);
  const [tasks, setTasks] = useState<FamilyTask[]>(initialTasks);
  const [petFocus, setPetFocus] = useState<{ petName: string; tab: 'Veterinário' } | null>(null);
  const [query, setQuery] = useState('');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [assistantText, setAssistantText] = useState('');
  const [assistantQuestion, setAssistantQuestion] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [visibleWidgets, setVisibleWidgets] = useState({ events: true, tasks: true, areas: true, activity: true });
  const [household, setHousehold] = useState<Household | null | undefined>(undefined);
  const [householdError, setHouseholdError] = useState(false);
  const [householdReload, setHouseholdReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setHousehold(undefined);
    setHouseholdError(false);
    fetch('/api/households/me', { signal: controller.signal }).then(async response => {
      if (response.status === 404) { setHousehold(null); return; }
      if (!response.ok) throw new Error();
      setHousehold(await response.json() as Household);
      setHouseholdError(false);
    }).catch(() => {
      if (!controller.signal.aborted) {
        setHousehold(undefined);
        setHouseholdError(true);
      }
    });
    return () => controller.abort();
  }, [user.id, householdReload]);

  const firstName = user.name?.trim().split(/\s+/)[0] || user.email.split('@')[0] || 'família';
  const todayLabel = new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: '2-digit', month: 'long' }).format(new Date()).toLocaleUpperCase('pt-PT');
  const normalizedQuery = query.trim().toLocaleLowerCase('pt-PT');
  const matchingEvents = useMemo(() => events.filter(item => `${item.title} ${item.detail} ${item.category}`.toLocaleLowerCase('pt-PT').includes(normalizedQuery)), [events, normalizedQuery]);
  const matchingTasks = useMemo(() => tasks.filter(item => `${item.title} ${item.owner} ${item.due}`.toLocaleLowerCase('pt-PT').includes(normalizedQuery)), [tasks, normalizedQuery]);
  const globalResults = useMemo(() => {
    if (!normalizedQuery) return [];
    const records = [
      { title: 'Pedro Silva', detail: 'Membro da família', section: 'Família' as Section, keywords: 'pedro silva membro família' },
      { title: 'Ana Silva', detail: 'Membro da família', section: 'Família' as Section, keywords: 'ana silva membro família' },
      { title: 'Cartão de cidadão · Pedro', detail: 'Documento pessoal · validade 2028', section: 'Documentos' as Section, keywords: 'cartão cidadão documento pedro validade' },
      { title: 'Peugeot 308', detail: 'Veículo · revisão próxima', section: 'Carros' as Section, keywords: 'peugeot 308 veículo carro revisão' },
      ...events.map(item => ({ title: item.title, detail: `${item.category} · ${item.detail}`, section: item.category as Section, keywords: `${item.title} ${item.category} ${item.detail}` })),
      ...tasks.map(item => ({ title: item.title, detail: `Tarefa · ${item.owner} · ${item.due}`, section: 'Tarefas' as Section, keywords: `${item.title} ${item.owner} ${item.due}` })),
    ];
    return records.filter(item => item.keywords.toLocaleLowerCase('pt-PT').includes(normalizedQuery)).slice(0, 6);
  }, [events, normalizedQuery, tasks]);
  const pendingCount = tasks.filter(task => !task.done).length;

  function selectSection(next: Section) {
    setSection(next);
    if (next !== 'Animais') setPetFocus(null);
    setSidebarOpen(false);
    setProfileOpen(false);
  }

  function openCalendarItem(item: Pick<CalendarItem, 'category' | 'targetPetName'>) {
    if (item.targetPetName) {
      setPetFocus({ petName: item.targetPetName, tab: 'Veterinário' });
      selectSection('Animais');
      return;
    }
    const destinations: Record<CalendarCategory, Section> = {
      Tarefas: 'Tarefas', Saúde: 'Saúde', Casa: 'Casa', Carros: 'Carros', Animais: 'Animais', Família: 'Família', Alimentação: 'Alimentação',
    };
    selectSection(destinations[item.category]);
  }

  function toggleTask(id: number) {
    setTasks(current => current.map(task => {
      if (task.id !== id) return task;
      const done = !task.done;
      return { ...task, done, status: done ? 'Concluída' : 'Pendente', due: done ? 'Concluída' : formatTaskDue(task.dueDate) };
    }));
  }

  function askAssistant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = assistantText.trim();
    if (!question) return;
    setAssistantQuestion(question);
    setAssistantText('');
  }

  const userInitials = user.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase() || user.email[0].toUpperCase();

  return (
    <div className="app-dashboard">
      {sidebarOpen && <button className="dashboard-scrim" aria-label="Fechar menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`dashboard-sidebar${sidebarOpen ? ' sidebar-open' : ''}`}>
        <a className="dashboard-brand" href="#inicio" onClick={event => { event.preventDefault(); selectSection('Início'); }} aria-label="Familia360 início">
          <span className="dashboard-brand-mark"><House size={24} /><Heart size={10} fill="currentColor" /></span>
          <span>familia<span>360</span><small>.pt</small></span>
        </a>
        <nav className="dashboard-navigation" aria-label="Menu principal">
          <p className="dashboard-nav-caption">A SUA FAMÍLIA</p>
          {navigation.map(({ label, icon: Icon }) => (
            <button key={label} className={`dashboard-nav-item${section === label ? ' active' : ''}`} onClick={() => selectSection(label)} aria-current={section === label ? 'page' : undefined}>
              <Icon size={18} strokeWidth={2.1} /><span>{label}</span>
              {label === 'Tarefas' && pendingCount > 0 && <small>{pendingCount}</small>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className={`dashboard-nav-item${section === 'Conta' ? ' active' : ''}`} onClick={() => selectSection('Conta')}>
            <Settings2 size={18} /><span>Definições</span>
          </button>
          <div className="sidebar-family-note"><span className="family-note-icon"><Heart size={15} fill="currentColor" /></span><span><strong>Um dia de cada vez</strong><small>O essencial está organizado.</small></span></div>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <button className="dashboard-icon-button dashboard-mobile-trigger" aria-label="Abrir menu" onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
          <div className="global-search-wrap">
            <label className="global-search">
              <Search size={18} />
              <input aria-label="Pesquisar na sua família" placeholder={section === 'Tarefas' ? 'Pesquisar tarefas...' : 'Pesquisar pessoas, documentos, veículos, tarefas...'} value={query} onChange={event => setQuery(event.target.value)} aria-expanded={Boolean(query)} aria-controls="global-search-results" />
              {query && <button type="button" aria-label="Limpar pesquisa" onClick={() => setQuery('')}><X size={15} /></button>}
              <kbd>⌘ K</kbd>
            </label>
            {query && <div className="global-search-results" id="global-search-results" role="listbox" aria-label="Resultados da pesquisa">
              {globalResults.length ? globalResults.map(result => <button key={`${result.section}-${result.title}`} role="option" aria-selected="false" onClick={() => { selectSection(result.section); setQuery(''); }}><span><strong>{result.title}</strong><small>{result.detail}</small></span><ChevronRight size={15} /></button>) : <p>Sem resultados na família.</p>}
            </div>}
          </div>
          <div className="topbar-actions">
            <button className="dashboard-icon-button notification-button" aria-label="Notificações"><Bell size={19} /><i /></button>
            <div className="profile-wrap">
              <button className="profile-trigger" onClick={() => setProfileOpen(open => !open)} aria-expanded={profileOpen}>
                <span className="profile-avatar">{userInitials}</span><span className="profile-name">{firstName}</span><ChevronDown size={15} />
              </button>
              {profileOpen && <div className="profile-menu">
                <div className="profile-menu-heading"><strong>{user.name || firstName}</strong><span>{user.email}</span></div>
                <button onClick={() => selectSection('Conta')}>A minha conta</button>
                <button onClick={async () => { const response = await fetch('/api/auth/logout', { method: 'POST' }); if (response.ok) location.replace('/'); }}>Terminar sessão</button>
              </div>}
            </div>
          </div>
        </header>

        {section === 'Conta' ? <main className="dashboard-content-area"><Account user={user} onProfileSaved={profile => onUserNameChange(profile.name)} onBack={() => selectSection('Início')} /></main> : householdError ? <main className="dashboard-content-area"><section className="household-loading" role="alert"><span>Não foi possível carregar a sua família.</span><button className="dashboard-link-button" onClick={() => { setHouseholdError(false); setHouseholdReload(value => value + 1); }}>Tentar novamente</button></section></main> : household === undefined ? <main className="dashboard-content-area"><section className="household-loading" role="status">A carregar a sua família…</section></main> : household === null ? <main className="dashboard-content-area"><HouseholdSetup ownerName={user.name || firstName} onCreated={householdValue => { setHousehold(householdValue); setHouseholdError(false); }} /></main> : <main className="dashboard-content-area">
          {section === 'Início' ? <>
            <section className="dashboard-welcome">
              <div><p className="dashboard-overline">{todayLabel} <span className="live-dot" /> PRÓXIMOS DIAS</p><h1>Olá, {firstName}!</h1><p>Tudo o que importa, num só lugar. <Heart size={19} /></p></div>
              <div className="welcome-art" aria-hidden="true"><div className="welcome-sun" /><div className="welcome-hill hill-one" /><div className="welcome-hill hill-two" /><House size={64} /></div>
            </section>

            <div className="dashboard-section-heading summary-heading"><div><p className="dashboard-overline">A SUA FAMÍLIA, EM RESUMO</p><h2>O que precisa de atenção</h2></div><div className="customize-wrap">
              <button className="dashboard-link-button customize-button" onClick={() => setCustomizeOpen(open => !open)} aria-expanded={customizeOpen}><Settings2 size={15} /> Personalizar</button>
              {customizeOpen && <div className="customize-menu"><strong>Mostrar no resumo</strong>{([
                ['events', 'Próximos eventos'], ['tasks', 'Tarefas'], ['areas', 'Acesso rápido'], ['activity', 'Atividade recente'],
              ] as const).map(([key, label]) => <label key={key}><input type="checkbox" checked={visibleWidgets[key]} onChange={() => setVisibleWidgets(current => ({ ...current, [key]: !current[key] }))} />{label}</label>)}</div>}
            </div></div>
            <section className="summary-cards" aria-label="Resumo da família">
              <SummaryCard icon={UsersRound} value="4" label="Membros" detail="na família" accent="blue" onClick={() => selectSection('Família')} />
              <SummaryCard icon={CheckCheck} value={String(pendingCount)} label="Tarefas" detail="pendentes" accent="mint" onClick={() => selectSection('Tarefas')} />
              <SummaryCard icon={CalendarDays} value={String(events.length)} label="Eventos" detail="nos próximos dias" accent="orange" onClick={() => selectSection('Calendário')} />
              <SummaryCard icon={ShoppingBasket} value="7" label="Produtos" detail="na lista de compras" accent="violet" onClick={() => selectSection('Alimentação')} />
            </section>

            <section className="dashboard-primary-grid">
              {visibleWidgets.events && <article className="dashboard-panel">
                <PanelHeading icon={CalendarDays} title="Próximos eventos" action="Ver calendário" onAction={() => selectSection('Calendário')} />
                <div className="upcoming-list">{matchingEvents.length ? matchingEvents.slice(0, 4).map(item => { const eventDate = new Date(`${item.date}T12:00:00`); const monthLabel = new Intl.DateTimeFormat('pt-PT', { month: 'short' }).format(eventDate).replace('.', '').toLocaleUpperCase('pt-PT'); return <button className="upcoming-row" key={item.id} onClick={() => openCalendarItem(item)}>
                  <span className="date-tile"><small>{monthLabel}</small><strong>{String(eventDate.getDate()).padStart(2, '0')}</strong></span><span className={`event-marker ${item.accent}`} /><span className="upcoming-copy"><strong>{item.title}</strong><small>{item.detail}{item.time ? ` · ${item.time}` : ''}</small></span><span className={`category-pill ${item.accent}`}>{item.category}</span>
                </button>; }) : <EmptySearch />}</div>
              </article>}
              {visibleWidgets.tasks && <article className="dashboard-panel">
                <PanelHeading icon={CheckCheck} title="Tarefas" action="Ver todas" onAction={() => selectSection('Tarefas')} />
                <div className="task-list">{matchingTasks.length ? matchingTasks.map(task => <label className={`task-row${task.done ? ' task-done' : ''}`} key={task.id}>
                  <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} aria-label={`${task.done ? 'Reabrir' : 'Concluir'} ${task.title}`} />
                  <span className="task-copy"><strong>{task.title}</strong><small>{task.owner}</small></span><span className={`task-deadline${task.done ? ' completed' : ''}`}>{task.due}</span>
                </label>) : <EmptySearch />}</div>
              </article>}
            </section>

            {visibleWidgets.areas && <section className="quick-access-section">
              <PanelHeading icon={Sparkles} title="Acesso rápido" action="Ver todas" onAction={() => selectSection('Família')} />
              <div className="quick-access-grid">{quickAreas.map(({ label, icon: Icon, accent, note }) => <button className="quick-access-card" key={label} onClick={() => selectSection(label as Section)}>
                <span className={`quick-icon ${accent}`}><Icon size={21} /></span><span className="quick-copy"><strong>{label}</strong><small>{note}</small></span><ChevronRight size={16} className="quick-arrow" />
              </button>)}</div>
            </section>}

            <section className="dashboard-bottom-grid">
              {visibleWidgets.activity && <article className="dashboard-panel activity-panel">
                <PanelHeading icon={CalendarDays} title="Atividade recente" action="Ver mais" onAction={() => selectSection('Família')} />
                <div className="activity-list">{activities.map(({ icon: Icon, text, by, time, accent }) => <div className="activity-row" key={text}><span className={`activity-icon ${accent}`}><Icon size={16} /></span><span><strong>{text}</strong><small>{by} · {time}</small></span></div>)}</div>
              </article>}
              <article className="assistant-nudge">
                <span className="assistant-spark"><Sparkles size={16} /></span><div><strong>Precisa de uma mão?</strong><p>O Assistente da Casa está disponível quando precisar.</p></div>
                <button className="assistant-open-button" onClick={() => setAssistantOpen(true)} aria-label="Abrir Assistente da Casa"><CircleHelp size={20} /></button>
              </article>
            </section>
          </> : section === 'Família' ? <FamilyPage householdName={household.name} householdId={household.id} role={household.role} /> : section === 'Saúde' ? <HealthPage /> : section === 'Casa' ? <HomePage /> : section === 'Carros' ? <CarsPage /> : section === 'Animais' ? <PetsPage focus={petFocus ?? undefined} /> : section === 'Alimentação' ? <FoodPage /> : section === 'Tarefas' ? <TasksPage tasks={tasks} onTasksChange={setTasks} searchQuery={query} /> : section === 'Calendário' ? <CalendarPage events={events} tasks={tasks} onEventsChange={setEvents} onOpenItem={openCalendarItem} /> : <FeaturePage section={section} onBack={() => selectSection('Início')} />}
        </main>}
      </div>

      {assistantOpen && <aside className="assistant-panel" aria-label="Assistente da Casa">
        <div className="assistant-panel-header"><span className="assistant-spark"><Sparkles size={16} /></span><div><strong>Assistente da Casa</strong><small>Ajuda com base na informação da família</small></div><button className="dashboard-icon-button" onClick={() => setAssistantOpen(false)} aria-label="Fechar assistente"><X size={18} /></button></div>
        <div className="assistant-messages"><div className="assistant-welcome"><strong>Olá, {firstName}.</strong><p>Posso ajudar a encontrar informação organizada na Familia360. O assistente ainda não está ligado aos dados reais.</p></div>{assistantQuestion && <><div className="assistant-user-message">{assistantQuestion}</div><div className="assistant-welcome"><p>A pesquisa inteligente estará disponível quando ligarmos o assistente aos dados da sua família.</p></div></>}</div>
        <form className="assistant-form" onSubmit={askAssistant}><input value={assistantText} onChange={event => setAssistantText(event.target.value)} placeholder="Pergunte alguma coisa..." aria-label="Mensagem para o assistente" /><button type="submit" aria-label="Enviar pergunta"><ChevronRight size={18} /></button></form>
      </aside>}
    </div>
  );
}

function SummaryCard({ icon: Icon, value, label, detail, accent, onClick }: { icon: typeof House; value: string; label: string; detail: string; accent: string; onClick: () => void }) {
  return <button className="summary-card" onClick={onClick}><span className={`summary-card-icon ${accent}`}><Icon size={22} /></span><span className="summary-card-text"><strong>{value}</strong><span>{label}</span><small>{detail}</small></span><ChevronRight size={15} className="summary-chevron" /></button>;
}

function PanelHeading({ icon: Icon, title, action, onAction }: { icon: typeof House; title: string; action: string; onAction: () => void }) {
  return <div className="panel-heading"><h2><Icon size={18} />{title}</h2><button className="dashboard-link-button" onClick={onAction}>{action}<ArrowRightIcon /></button></div>;
}

function ArrowRightIcon() {
  return <ChevronRight size={15} />;
}

function EmptySearch() {
  return <p className="empty-search">Sem resultados para esta pesquisa.</p>;
}

function FeaturePage({ section, onBack }: { section: Exclude<Section, 'Início' | 'Conta'>; onBack: () => void }) {
  const meta = areaMeta[section];
  const Icon = meta.icon;
  return <section className="feature-page"><button className="dashboard-link-button feature-back" onClick={onBack}><ChevronRight size={15} className="back-chevron" />Início</button><div className={`feature-page-icon ${meta.accent}`}><Icon size={27} /></div><p className="dashboard-overline">FAMILIA360 · {section.toLocaleUpperCase('pt-PT')}</p><h1>{section}</h1><p className="feature-page-description">{meta.description}</p><div className="feature-empty-state"><span className={`quick-icon ${meta.accent}`}><Icon size={22} /></span><div><strong>Vamos organizar esta área?</strong><p>{meta.prompt} Esta vista será ligada aos dados reais da família no próximo passo.</p></div><button className="dashboard-link-button" onClick={onBack}>Voltar ao resumo<ArrowRightIcon /></button></div></section>;
}
