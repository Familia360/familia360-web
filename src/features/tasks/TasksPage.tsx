import { useMemo, useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import {
  Bell,
  CalendarDays,
  CarFront,
  Check,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock3,
  Ellipsis,
  Heart,
  House,
  Lightbulb,
  PawPrint,
  Play,
  Plus,
  Repeat2,
  ShoppingCart,
  UsersRound,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react';
import { formatTaskDue, localDateKey, type FamilyTask, type TaskRecurrence, type TaskReminder, type TaskStatus } from './taskData';
import './tasks-page.css';

type TaskFilter = 'Todas' | TaskStatus;

const filters: { label: TaskFilter; icon: LucideIcon }[] = [
  { label: 'Todas', icon: CheckCheck },
  { label: 'Pendente', icon: Clock3 },
  { label: 'Em curso', icon: Play },
  { label: 'Concluída', icon: CheckCircle2 },
];

const familyMembers = [
  { name: 'Ana', photo: '/images/family/ana.jpg' },
  { name: 'Pedro', photo: '/images/family/pedro.jpg' },
  { name: 'Beatriz', photo: '/images/family/beatriz.jpg' },
  { name: 'Martim', photo: '/images/family/martim.jpg' },
];

const weekDays = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const categories = ['Casa', 'Carros', 'Animais', 'Compras', 'Saúde', 'Família'];

function dateOffset(days: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}

function iconForCategory(category: string): LucideIcon {
  if (category === 'Casa') return House;
  if (category === 'Carros') return CarFront;
  if (category === 'Animais') return PawPrint;
  if (category === 'Compras') return ShoppingCart;
  if (category === 'Saúde') return Heart;
  return UsersRound;
}

function TaskAvatar({ owner }: { owner: string }) {
  const member = familyMembers.find(item => item.name === owner);
  return member ? <img className="task-avatar" src={member.photo} alt={owner} title={owner} /> : <span className="task-avatar task-avatar-fallback" title={owner}>{owner.slice(0, 1).toLocaleUpperCase('pt-PT')}</span>;
}

export function TasksPage({ tasks, onTasksChange, searchQuery }: { tasks: FamilyTask[]; onTasksChange: Dispatch<SetStateAction<FamilyTask[]>>; searchQuery: string }) {
  const [filter, setFilter] = useState<TaskFilter>('Todas');
  const [addTaskOpen, setAddTaskOpen] = useState(false);
  const [calendarView, setCalendarView] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);
  const [expandedWeek, setExpandedWeek] = useState(false);
  const [expandedUpcoming, setExpandedUpcoming] = useState(false);
  const [selectedDate, setSelectedDate] = useState(localDateKey(new Date()));
  const [month, setMonth] = useState(() => { const date = new Date(); return new Date(date.getFullYear(), date.getMonth(), 1); });

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('pt-PT');
  const matchingTasks = useMemo(() => tasks.filter(task => {
    const matchesStatus = filter === 'Todas' || task.status === filter;
    const matchesQuery = `${task.title} ${task.owner} ${task.category} ${task.status}`.toLocaleLowerCase('pt-PT').includes(normalizedQuery);
    return matchesStatus && matchesQuery;
  }), [filter, normalizedQuery, tasks]);

  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - 6);
  const weekStartKey = localDateKey(weekStart);
  const weekEnd = new Date(today);
  weekEnd.setDate(today.getDate() + 3);
  const weekEndKey = localDateKey(weekEnd);
  const sortTasks = (first: FamilyTask, second: FamilyTask) => {
    const firstDone = first.status === 'Concluída';
    const secondDone = second.status === 'Concluída';
    if (firstDone !== secondDone) return firstDone ? 1 : -1;
    return firstDone ? second.dueDate.localeCompare(first.dueDate) : first.dueDate.localeCompare(second.dueDate);
  };
  const weekTasks = matchingTasks.filter(task => task.dueDate >= weekStartKey && task.dueDate <= weekEndKey).sort(sortTasks);
  const upcomingTasks = matchingTasks.filter(task => task.dueDate > weekEndKey).sort((first, second) => first.dueDate.localeCompare(second.dueDate));
  const visibleWeekTasks = expandedWeek ? weekTasks : weekTasks.slice(0, 5);
  const visibleUpcomingTasks = expandedUpcoming ? upcomingTasks : upcomingTasks.slice(0, 2);
  const completedCount = tasks.filter(task => task.status === 'Concluída').length;
  const pendingCount = tasks.filter(task => task.status === 'Pendente').length;
  const inProgressCount = tasks.filter(task => task.status === 'Em curso').length;
  const progress = tasks.length ? Math.round(completedCount / tasks.length * 100) : 0;
  const suggestedTaskExists = tasks.some(task => task.autoSuggested);
  const selectedTasks = matchingTasks.filter(task => task.dueDate === selectedDate);

  function updateTaskStatus(id: number, status: TaskStatus) {
    onTasksChange(current => current.map(task => task.id === id ? { ...task, status, done: status === 'Concluída', due: status === 'Concluída' ? 'Concluída' : formatTaskDue(task.dueDate) } : task));
    setOpenMenuId(null);
  }

  function addTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const title = String(form.get('title') || '').trim();
    const owner = String(form.get('owner') || 'Ana');
    const category = String(form.get('category') || 'Família');
    const dueDate = String(form.get('dueDate') || localDateKey(new Date()));
    const recurrence = String(form.get('recurrence') || 'Não se repete') as TaskRecurrence;
    const reminder = String(form.get('reminder') || 'No dia') as TaskReminder;
    if (!title) return;
    onTasksChange(current => [...current, { id: Date.now(), title, owner, category, dueDate, due: formatTaskDue(dueDate), status: 'Pendente', done: false, recurrence, reminder }]);
    setFilter('Todas');
    setAddTaskOpen(false);
  }

  function addSuggestedTask() {
    if (suggestedTaskExists) return;
    const dueDate = dateOffset(7);
    onTasksChange(current => [...current, { id: Date.now(), title: 'Agendar inspeção do Peugeot 308', owner: 'Ana', category: 'Carros', dueDate, due: formatTaskDue(dueDate), status: 'Pendente', done: false, recurrence: 'Não se repete', reminder: '1 dia antes', autoSuggested: true }]);
    setFilter('Todas');
  }

  function changeMonth(amount: number) {
    setMonth(current => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  }

  function changeTaskAssignee(id: number, owner: string) {
    onTasksChange(current => current.map(task => task.id === id ? { ...task, owner } : task));
    setOpenMenuId(null);
  }

  function removeTask(id: number) {
    onTasksChange(current => current.filter(task => task.id !== id));
    setOpenMenuId(null);
  }

  return (
    <main className="tasks-page">
      <header className="tasks-heading">
        <div className="tasks-heading-copy"><span className="tasks-heading-mark"><Check size={34} strokeWidth={3} /></span><div><h1>Tarefas</h1><p>Organize as tarefas da sua família</p></div></div>
        <div className="tasks-heading-actions"><button className="tasks-primary-button" onClick={() => setAddTaskOpen(true)}><Plus size={17} />Nova tarefa</button><button className={`tasks-calendar-button${calendarView ? ' active' : ''}`} onClick={() => setCalendarView(current => !current)}><CalendarDays size={16} />{calendarView ? 'Ver tarefas' : 'Ver calendário'}</button></div>
      </header>

      <div className="tasks-filter-row" role="tablist" aria-label="Filtrar tarefas">{filters.map(({ label, icon: Icon }) => {
        const count = label === 'Todas' ? tasks.length : tasks.filter(task => task.status === label).length;
        return <button key={label} role="tab" aria-selected={filter === label} className={`tasks-filter${filter === label ? ' active' : ''} ${label === 'Todas' ? 'all' : label === 'Pendente' ? 'pending' : label === 'Em curso' ? 'progress' : 'completed'}`} onClick={() => { setFilter(label); setExpandedWeek(false); setExpandedUpcoming(false); }}><Icon size={16} /><span>{label === 'Pendente' ? 'Pendentes' : label === 'Concluída' ? 'Concluídas' : label === 'Todas' ? 'Todas' : label}</span><b>{count}</b></button>;
      })}</div>

      <div className="tasks-layout">
        <div className="tasks-main-column">
          {calendarView ? <section className="tasks-full-calendar"><header className="tasks-list-heading"><div><span className="tasks-section-icon"><CalendarDays size={19} /></span><span><h2>Calendário de tarefas</h2><small>Selecione um dia para ver o que está marcado.</small></span></div></header><CalendarWidget tasks={tasks} month={month} selectedDate={selectedDate} onSelectDate={setSelectedDate} onChangeMonth={changeMonth} large /><div className="tasks-selected-day"><h3>{new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(`${selectedDate}T12:00:00`))}</h3>{selectedTasks.length ? selectedTasks.map(task => <TaskRow key={task.id} task={task} openMenuId={openMenuId} onToggleMenu={id => setOpenMenuId(current => current === id ? null : id)} onSetStatus={updateTaskStatus} onSetAssignee={changeTaskAssignee} onRemove={removeTask} onToggleComplete={() => updateTaskStatus(task.id, task.status === 'Concluída' ? 'Pendente' : 'Concluída')} />) : <p className="tasks-empty-day">Sem tarefas neste dia.</p>}</div></section> : <>
            <section className="tasks-list-section"><header className="tasks-list-heading"><div><span className="tasks-section-icon"><CalendarDays size={19} /></span><span><h2>{filter === 'Concluída' ? 'Concluídas recentemente' : 'Esta Semana'}</h2><small>{weekTasks.length} tarefas</small></span></div><button onClick={() => setCalendarView(true)}>Ver semana<ArrowForward /></button></header><div className="tasks-list">{weekTasks.length ? visibleWeekTasks.map(task => <TaskRow key={task.id} task={task} openMenuId={openMenuId} onToggleMenu={id => setOpenMenuId(current => current === id ? null : id)} onSetStatus={updateTaskStatus} onSetAssignee={changeTaskAssignee} onRemove={removeTask} onToggleComplete={() => updateTaskStatus(task.id, task.status === 'Concluída' ? 'Pendente' : 'Concluída')} />) : <p className="tasks-empty-day">Sem tarefas para este filtro nesta semana.</p>}{weekTasks.length > 5 && <button className="tasks-view-more" onClick={() => setExpandedWeek(current => !current)}>{expandedWeek ? 'Mostrar menos' : `Ver todas as ${weekTasks.length} tarefas`}<ChevronRight size={14} className={expandedWeek ? 'rotate-up' : ''} /></button>}</div></section>
            {upcomingTasks.length > 0 && <section className="tasks-list-section upcoming-tasks-section"><header className="tasks-list-heading"><div><span className="tasks-section-icon"><CalendarDays size={19} /></span><span><h2>Próximas Tarefas</h2><small>Depois desta semana · {upcomingTasks.length}</small></span></div><button onClick={() => setCalendarView(true)}>Ver calendário<ArrowForward /></button></header><div className="tasks-list">{visibleUpcomingTasks.map(task => <TaskRow key={task.id} task={task} openMenuId={openMenuId} onToggleMenu={id => setOpenMenuId(current => current === id ? null : id)} onSetStatus={updateTaskStatus} onSetAssignee={changeTaskAssignee} onRemove={removeTask} onToggleComplete={() => updateTaskStatus(task.id, task.status === 'Concluída' ? 'Pendente' : 'Concluída')} />)}{upcomingTasks.length > 2 && <button className="tasks-view-more" onClick={() => setExpandedUpcoming(current => !current)}>{expandedUpcoming ? 'Mostrar menos' : `Ver todas as ${upcomingTasks.length} tarefas`}<ChevronRight size={14} className={expandedUpcoming ? 'rotate-up' : ''} /></button>}</div></section>}
          </>}
        </div>

        <aside className="tasks-side-column">
          <section className="tasks-summary-panel"><header><span><ChartIcon /></span><h2>Resumo das Tarefas</h2></header><div className="tasks-progress-summary"><div className="tasks-progress-ring" style={{ background: `conic-gradient(#42bf6d ${progress}%, #dce8ff ${progress}% 100%)` }}><strong>{progress}%</strong></div><div className="tasks-progress-legend"><p><i className="done-dot" />Concluídas <b>{completedCount}</b></p><p><i className="pending-dot" />Pendentes <b>{pendingCount}</b></p><p><i className="progress-dot" />Em curso <b>{inProgressCount}</b></p><strong className="tasks-total">Total <b>{tasks.length}</b></strong></div></div></section>
          <section className="tasks-tip-panel"><span><Lightbulb size={21} /></span><div><strong>Dica da Familia360</strong><p>Divida tarefas maiores por etapas para facilitar o cumprimento.</p></div><i aria-hidden="true">🌱</i></section>
          <section className="tasks-mini-calendar"><header><h2><CalendarDays size={17} />Calendário de Tarefas</h2><button onClick={() => setCalendarView(true)} aria-label="Abrir calendário completo"><ChevronRight size={17} /></button></header><CalendarWidget tasks={tasks} month={month} selectedDate={selectedDate} onSelectDate={setSelectedDate} onChangeMonth={changeMonth} /></section>
          <section className="tasks-suggestion-panel"><span className="tasks-suggestion-icon"><Wrench size={17} /></span><div><strong>Sugestão para a família</strong><p>A inspeção do Peugeot 308 aproxima-se. Criar uma tarefa para agendar?</p><button disabled={suggestedTaskExists} onClick={addSuggestedTask}>{suggestedTaskExists ? 'Tarefa adicionada' : 'Criar tarefa'}<ChevronRight size={14} /></button></div></section>
        </aside>
      </div>

      {addTaskOpen && <AddTaskDialog onClose={() => setAddTaskOpen(false)} onSubmit={addTask} />}
    </main>
  );
}

function ArrowForward() { return <ChevronRight size={15} />; }
function ChartIcon() { return <span className="tasks-chart-icon"><span /><span /><span /></span>; }

function TaskRow({ task, openMenuId, onToggleMenu, onSetStatus, onSetAssignee, onRemove, onToggleComplete }: { task: FamilyTask; openMenuId: number | null; onToggleMenu: (id: number) => void; onSetStatus: (id: number, status: TaskStatus) => void; onSetAssignee: (id: number, owner: string) => void; onRemove: (id: number) => void; onToggleComplete: () => void }) {
  const Icon = iconForCategory(task.category);
  const owner = familyMembers.find(member => member.name === task.owner);
  const date = new Date(`${task.dueDate}T12:00:00`);
  const isToday = localDateKey(new Date()) === task.dueDate;
  return <article className={`task-row-card${task.done ? ' is-done' : ''}`}><button className="task-complete-button" aria-label={`${task.done ? 'Reabrir' : 'Concluir'} ${task.title}`} onClick={onToggleComplete}>{task.done ? <CheckCircle2 size={22} fill="currentColor" /> : <Circle size={23} />}</button><span className={`task-category-icon ${task.category.toLocaleLowerCase('pt-PT').replace('á','a')}`}><Icon size={24} fill={task.category === 'Animais' ? 'currentColor' : 'none'} /></span><span className="task-row-copy"><strong>{task.title}</strong><small>{task.category} · {task.due}</small>{task.recurrence !== 'Não se repete' && <em><Repeat2 size={11} />{task.recurrence}</em>}</span><span className={`task-deadline-pill ${task.status === 'Concluída' ? 'done' : isToday ? 'today' : date.getTime() - Date.now() < 3 * 86400000 ? 'soon' : ''}`}>{task.status === 'Concluída' ? 'Concluída' : task.due}</span>{task.reminder !== 'Sem lembrete' && <span className="task-reminder" title={task.reminder}><Bell size={13} /></span>}<TaskAvatar owner={task.owner} /><div className="task-row-menu-wrap"><button className="task-more-button" aria-label={`Opções de ${task.title}`} aria-expanded={openMenuId === task.id} onClick={() => onToggleMenu(task.id)}><Ellipsis size={18} /></button>{openMenuId === task.id && <div className="task-row-menu"><strong>Estado</strong>{(['Pendente', 'Em curso', 'Concluída'] as const).map(status => <button key={status} onClick={() => onSetStatus(task.id, status)}>{status === task.status && <Check size={13} />}{status}</button>)}<strong>Atribuir a</strong>{familyMembers.map(member => <button key={member.name} onClick={() => onSetAssignee(task.id, member.name)}>{owner?.name === member.name && <Check size={13} />}{member.name}</button>)}<button className="remove-task-action" onClick={() => onRemove(task.id)}>Eliminar tarefa</button></div>}</div></article>;
}

function CalendarWidget({ tasks, month, selectedDate, onSelectDate, onChangeMonth, large = false }: { tasks: FamilyTask[]; month: Date; selectedDate: string; onSelectDate: (date: string) => void; onChangeMonth: (amount: number) => void; large?: boolean }) {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const offset = (firstDay.getDay() + 6) % 7;
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (number | null)[] = [...Array.from({ length: offset }, () => null), ...Array.from({ length: days }, (_, index) => index + 1)];
  while (cells.length % 7 !== 0) cells.push(null);
  const taskDates = new Set(tasks.map(task => task.dueDate));
  const monthLabel = new Intl.DateTimeFormat('pt-PT', { month: 'long', year: 'numeric' }).format(month);

  return <div className={`task-calendar${large ? ' large' : ''}`}><div className="task-calendar-month"><button onClick={() => onChangeMonth(-1)} aria-label="Mês anterior"><ChevronLeft size={17} /></button><strong>{monthLabel}</strong><button onClick={() => onChangeMonth(1)} aria-label="Mês seguinte"><ChevronRight size={17} /></button></div><div className="task-calendar-grid">{weekDays.map(day => <span className="task-calendar-weekday" key={day}>{day}</span>)}{cells.map((day, index) => {
    if (!day) return <span className="task-calendar-empty" key={`empty-${index}`} />;
    const date = new Date(month.getFullYear(), month.getMonth(), day, 12);
    const key = localDateKey(date);
    const isToday = key === localDateKey(new Date());
    return <button key={key} className={`${key === selectedDate ? 'selected' : ''}${isToday ? ' today' : ''}${taskDates.has(key) ? ' has-tasks' : ''}`} onClick={() => onSelectDate(key)} aria-label={`${day} ${monthLabel}${taskDates.has(key) ? ', tem tarefas' : ''}`}><span>{day}</span>{taskDates.has(key) && <i />}</button>;
  })}</div></div>;
}

function AddTaskDialog({ onClose, onSubmit }: { onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="tasks-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="tasks-modal" role="dialog" aria-modal="true" aria-labelledby="task-add-title"><button className="tasks-modal-close" onClick={onClose} aria-label="Fechar"><X size={18} /></button><span className="tasks-modal-icon"><Check size={21} /></span><p className="tasks-eyebrow">TAREFA PARTILHADA</p><h2 id="task-add-title">Nova tarefa</h2><p className="tasks-modal-copy">Crie, atribua e escolha quando deve ser feita.</p><form className="tasks-modal-form" onSubmit={onSubmit}><label>O que é preciso fazer?<input name="title" placeholder="Ex.: Preparar a mochila da escola" maxLength={120} required autoFocus /></label><div className="tasks-modal-row"><label>Atribuir a<select name="owner" defaultValue="Ana">{familyMembers.map(member => <option key={member.name}>{member.name}</option>)}</select></label><label>Área<select name="category" defaultValue="Casa">{categories.map(category => <option key={category}>{category}</option>)}</select></label></div><div className="tasks-modal-row"><label>Prazo<input name="dueDate" type="date" defaultValue={localDateKey(new Date())} required /></label><label>Repetição<select name="recurrence" defaultValue="Não se repete"><option>Não se repete</option><option>Semanal</option><option>Mensal</option></select></label></div><label>Lembrete<select name="reminder" defaultValue="No dia"><option>No dia</option><option>1 dia antes</option><option>Sem lembrete</option></select></label><div className="tasks-modal-actions"><button type="button" className="tasks-modal-cancel" onClick={onClose}>Cancelar</button><button className="tasks-primary-button" type="submit"><Plus size={15} />Criar tarefa</button></div></form></section></div>;
}