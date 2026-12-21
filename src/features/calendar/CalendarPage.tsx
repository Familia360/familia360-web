import { useMemo, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import {
  CalendarDays,
  CarFront,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  House,
  PawPrint,
  Plus,
  UsersRound,
  Utensils,
  X,
  type LucideIcon,
} from 'lucide-react';
import { localDateKey, type FamilyTask } from '../tasks/taskData';
import { type CalendarCategory, type CalendarEvent } from './calendarData';
import './calendar-page.css';

type CalendarView = 'Mês' | 'Semana' | 'Dia';
type CategoryOption = { label: CalendarCategory; icon: LucideIcon; accent: string };

export type CalendarItem = CalendarEvent & { key: string; source: 'event' | 'task'; sourceId: number };

const categories: CategoryOption[] = [
  { label: 'Tarefas', icon: Check, accent: 'blue' },
  { label: 'Saúde', icon: Heart, accent: 'rose' },
  { label: 'Casa', icon: House, accent: 'blue' },
  { label: 'Carros', icon: CarFront, accent: 'amber' },
  { label: 'Animais', icon: PawPrint, accent: 'green' },
  { label: 'Família', icon: UsersRound, accent: 'violet' },
  { label: 'Alimentação', icon: Utensils, accent: 'mint' },
];

const weekdays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

function sortDayItems(first: CalendarItem, second: CalendarItem) {
  const sourceOrder = Number(first.source === 'task') - Number(second.source === 'task');
  return sourceOrder || first.time.localeCompare(second.time);
}

function sortUpcomingItems(first: CalendarItem, second: CalendarItem) {
  return first.date.localeCompare(second.date) || sortDayItems(first, second);
}

function categoryAccent(category: CalendarCategory) {
  return categories.find(item => item.label === category)?.accent ?? 'blue';
}

function formatMonth(date: Date) {
  const label = new Intl.DateTimeFormat('pt-PT', { month: 'long', year: 'numeric' }).format(date);
  return `${label.charAt(0).toLocaleUpperCase('pt-PT')}${label.slice(1)}`;
}

function formatDate(dateKey: string, options: Intl.DateTimeFormatOptions = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return new Intl.DateTimeFormat('pt-PT', options).format(new Date(`${dateKey}T12:00:00`)).replace('.', '');
}

function mondayOf(date: Date) {
  const monday = new Date(date);
  monday.setHours(12, 0, 0, 0);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

function EventButton({ item, onOpen, compact = false }: { item: CalendarItem; onOpen: (item: CalendarItem) => void; compact?: boolean }) {
  return <button className={`calendar-event-chip ${item.accent}${compact ? ' compact' : ''}`} onClick={() => onOpen(item)} title={`${item.title}${item.time ? ` · ${item.time}` : ''}`}><i />{item.time && <small>{item.time}</small>}<span>{item.title}</span></button>;
}

export function CalendarPage({ events, tasks, onEventsChange, onOpenItem }: { events: CalendarEvent[]; tasks: FamilyTask[]; onEventsChange: Dispatch<SetStateAction<CalendarEvent[]>>; onOpenItem: (item: CalendarItem) => void }) {
  const [view, setView] = useState<CalendarView>('Mês');
  const [selectedDate, setSelectedDate] = useState(localDateKey(new Date()));
  const [month, setMonth] = useState(() => { const now = new Date(); return new Date(now.getFullYear(), now.getMonth(), 1); });
  const [selectedCategories, setSelectedCategories] = useState<CalendarCategory[]>([]);
  const [addEventOpen, setAddEventOpen] = useState(false);

  const allItems = useMemo<CalendarItem[]>(() => [
    ...events.map(event => ({ ...event, key: `event-${event.id}`, source: 'event' as const, sourceId: event.id })),
    ...tasks.map(task => ({ id: task.id, key: `task-${task.id}`, source: 'task' as const, sourceId: task.id, title: task.title, category: 'Tarefas' as const, date: task.dueDate, time: '', detail: `${task.category} · ${task.owner} · ${task.status}`, allDay: true, accent: 'blue' })),
  ], [events, tasks]);
  const filteredItems = useMemo(() => allItems.filter(item => selectedCategories.length === 0 || selectedCategories.includes(item.category)), [allItems, selectedCategories]);
  const todayKey = localDateKey(new Date());
  const selectedDayItems = filteredItems.filter(item => item.date === selectedDate).sort(sortDayItems);
  const upcomingItems = filteredItems.filter(item => item.date >= todayKey).sort(sortUpcomingItems).slice(0, 6);
  const monthLabel = formatMonth(month);
  const monthDays = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const monthOffset = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7;
  const monthCellCount = Math.ceil((monthOffset + monthDays) / 7) * 7;
  const monthStart = new Date(month.getFullYear(), month.getMonth(), 1 - monthOffset, 12);
  const monthDates = Array.from({ length: monthCellCount }, (_, index) => {
    const date = new Date(monthStart);
    date.setDate(monthStart.getDate() + index);
    return date;
  });
  const weekStart = mondayOf(new Date(`${selectedDate}T12:00:00`));
  const weekDates = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + index);
    return date;
  });

  function selectDate(dateKey: string) {
    setSelectedDate(dateKey);
    const date = new Date(`${dateKey}T12:00:00`);
    setMonth(new Date(date.getFullYear(), date.getMonth(), 1));
  }

  function goToday() {
    const today = new Date();
    selectDate(localDateKey(today));
  }

  function shiftPeriod(amount: number) {
    if (view === 'Mês') {
      const nextMonth = new Date(month.getFullYear(), month.getMonth() + amount, 1);
      setMonth(nextMonth);
      return;
    }
    const nextDate = new Date(`${selectedDate}T12:00:00`);
    nextDate.setDate(nextDate.getDate() + amount * (view === 'Semana' ? 7 : 1));
    selectDate(localDateKey(nextDate));
  }

  function toggleCategory(category: CalendarCategory) {
    setSelectedCategories(current => current.includes(category) ? current.filter(item => item !== category) : [...current, category]);
  }

  function addEvent(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const title = String(data.get('title') || '').trim();
    const category = String(data.get('category') || 'Família') as CalendarCategory;
    const date = String(data.get('date') || selectedDate);
    const allDay = data.get('allDay') === 'on';
    const time = allDay ? '' : String(data.get('time') || '10:00');
    const detail = String(data.get('detail') || '').trim() || 'Família Silva';
    const targetPetName = category === 'Animais' ? String(data.get('petName') || '') || undefined : undefined;
    if (!title || !date) return;
    onEventsChange(current => [...current, { id: Date.now(), title, category, date, time, detail, allDay, accent: categoryAccent(category), targetPetName }]);
    setSelectedCategories([]);
    selectDate(date);
    setAddEventOpen(false);
  }

  return <main className="calendar-page">
    <header className="calendar-page-heading">
      <div className="calendar-heading-copy"><span className="calendar-heading-icon"><CalendarDays size={34} /></span><div><h1>Calendário</h1><p>Todos os eventos da sua família num só lugar</p></div></div>
      <div className="calendar-heading-actions"><div className="calendar-view-switch" role="tablist" aria-label="Vista do calendário">{(['Mês', 'Semana', 'Dia'] as const).map(item => <button key={item} role="tab" aria-selected={view === item} className={view === item ? 'active' : ''} onClick={() => setView(item)}><CalendarDays size={15} />{item}</button>)}</div><button className="calendar-new-event" onClick={() => setAddEventOpen(true)}><Plus size={17} />Novo evento</button></div>
    </header>

    <nav className="calendar-category-filters" aria-label="Filtrar eventos por categoria"><button className={`calendar-filter-chip all${selectedCategories.length === 0 ? ' active' : ''}`} onClick={() => setSelectedCategories([])}><Check size={15} />Todos</button>{categories.map(({ label, icon: Icon, accent }) => <button key={label} className={`calendar-filter-chip ${accent}${selectedCategories.includes(label) ? ' active' : ''}`} aria-pressed={selectedCategories.includes(label)} onClick={() => toggleCategory(label)}><Icon size={15} />{label}</button>)}</nav>

    <div className="calendar-layout">
      <section className="calendar-main-panel">
        <header className="calendar-period-bar"><div className="calendar-period-title"><button aria-label="Período anterior" onClick={() => shiftPeriod(-1)}><ChevronLeft size={20} /></button><h2>{view === 'Mês' ? monthLabel : view === 'Semana' ? `${formatDate(localDateKey(weekDates[0]), { day: 'numeric', month: 'short' })} – ${formatDate(localDateKey(weekDates[6]), { day: 'numeric', month: 'short', year: 'numeric' })}` : formatDate(selectedDate, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</h2><button aria-label="Período seguinte" onClick={() => shiftPeriod(1)}><ChevronRight size={20} /></button></div><button className="calendar-today-button" onClick={goToday}>Hoje</button></header>

        {view === 'Mês' && <div className="calendar-month-view"><div className="calendar-weekday-row">{weekdays.map(day => <span key={day}>{day}</span>)}</div><div className="calendar-month-grid">{monthDates.map(date => { const dateKey = localDateKey(date); const dayItems = filteredItems.filter(item => item.date === dateKey).sort(sortDayItems); const isCurrentMonth = date.getMonth() === month.getMonth(); return <div key={dateKey} className={`calendar-month-cell${isCurrentMonth ? '' : ' outside-month'}${dateKey === selectedDate ? ' selected-day' : ''}${dateKey === todayKey ? ' is-today' : ''}`}><button className="calendar-day-number" onClick={() => selectDate(dateKey)} aria-label={`Selecionar ${formatDate(dateKey, { day: 'numeric', month: 'long', year: 'numeric' })}`}>{date.getDate()}</button><div className="calendar-cell-events">{dayItems.slice(0, 2).map(item => <EventButton key={item.key} item={item} onOpen={onOpenItem} compact />)}{dayItems.length > 2 && <button className="calendar-more-events" onClick={() => selectDate(dateKey)}>+{dayItems.length - 2} mais</button>}</div></div>; })}</div></div>}

        {view === 'Semana' && <div className="calendar-week-view">{weekDates.map((date, index) => { const dateKey = localDateKey(date); const dayItems = filteredItems.filter(item => item.date === dateKey).sort(sortDayItems); return <section className={`calendar-week-day${dateKey === selectedDate ? ' selected' : ''}`} key={dateKey}><button className="calendar-week-day-heading" onClick={() => selectDate(dateKey)}><small>{weekdays[index]}</small><strong>{date.getDate()}</strong></button><div>{dayItems.map(item => <EventButton key={item.key} item={item} onOpen={onOpenItem} compact />)}{!dayItems.length && <span className="calendar-no-events">—</span>}</div></section>; })}</div>}

        {view === 'Dia' && <div className="calendar-day-view"><div className="calendar-day-summary"><span className="calendar-day-number-large">{new Date(`${selectedDate}T12:00:00`).getDate()}</span><span>{formatDate(selectedDate, { weekday: 'long', month: 'long', year: 'numeric' })}</span></div>{selectedDayItems.length ? selectedDayItems.map(item => <button className={`calendar-day-event ${item.accent}`} key={item.key} onClick={() => onOpenItem(item)}><span className="calendar-event-time">{item.allDay ? 'Todo o dia' : item.time}</span><i /><span><strong>{item.title}</strong><small>{item.detail}</small></span><ChevronRight size={16} /></button>) : <p className="calendar-empty">Sem eventos para este dia.</p>}</div>}
      </section>

      <aside className="calendar-side-column"><section className="calendar-upcoming-panel"><header><h2><CalendarDays size={18} />Próximos Eventos</h2><span>{upcomingItems.length}</span></header><div className="calendar-upcoming-list">{upcomingItems.length ? upcomingItems.map(item => <button className="calendar-upcoming-item" key={item.key} onClick={() => onOpenItem(item)}><span className={`calendar-upcoming-dot ${item.accent}`} /><span className="calendar-upcoming-copy"><small>{item.date === todayKey ? 'Hoje' : formatDate(item.date)}</small><strong>{item.title}</strong><span>{item.detail}</span></span><span className="calendar-upcoming-time">{item.time || 'Todo o dia'}</span></button>) : <p className="calendar-empty">Não há eventos próximos nesta categoria.</p>}</div><button className="calendar-see-more" onClick={() => { setView('Mês'); goToday(); }}>Ver calendário<ChevronRight size={14} /></button></section>
        <aside className="calendar-tip-panel"><span className="calendar-tip-icon">💡</span><div><strong>Dica da Familia360</strong><p>Não se esqueça de verificar as validades dos alimentos no frigorífico.</p></div><span className="calendar-tip-art" aria-hidden="true">🧊</span></aside>
      </aside>
    </div>

    {addEventOpen && <AddCalendarEventDialog selectedDate={selectedDate} onClose={() => setAddEventOpen(false)} onSubmit={addEvent} />}
  </main>;
}

function AddCalendarEventDialog({ selectedDate, onClose, onSubmit }: { selectedDate: string; onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  const [category, setCategory] = useState<CalendarCategory>('Família');
  return <div className="calendar-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="calendar-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-event-title"><button className="calendar-modal-close" onClick={onClose} aria-label="Fechar"><X size={18} /></button><span className="calendar-modal-icon"><CalendarDays size={21} /></span><p className="calendar-eyebrow">CALENDÁRIO · FAMÍLIA</p><h2 id="calendar-event-title">Novo evento</h2><form className="calendar-modal-form" onSubmit={onSubmit}><label>Nome do evento<input name="title" placeholder="Ex.: Consulta da Ana" maxLength={100} required autoFocus /></label><div className="calendar-modal-row"><label>Categoria<select name="category" value={category} onChange={event => setCategory(event.target.value as CalendarCategory)}>{categories.map(item => <option key={item.label}>{item.label}</option>)}</select></label><label>Data<input name="date" type="date" defaultValue={selectedDate} required /></label></div>{category === 'Animais' && <label>Animal relacionado<select name="petName" defaultValue="Max"><option>Max</option><option>Luna</option></select></label>}<div className="calendar-modal-row"><label>Hora<input name="time" type="time" defaultValue="10:00" /></label><label>Detalhes<input name="detail" placeholder="Pessoa, local ou nota" maxLength={100} /></label></div><label className="calendar-all-day"><input name="allDay" type="checkbox" />Evento de dia inteiro</label><footer><button type="button" className="calendar-modal-cancel" onClick={onClose}>Cancelar</button><button type="submit" className="calendar-new-event"><Plus size={14} />Guardar evento</button></footer></form></section></div>;
}