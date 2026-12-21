export type CalendarCategory = 'Tarefas' | 'Saúde' | 'Casa' | 'Carros' | 'Animais' | 'Família' | 'Alimentação';

export type CalendarEvent = {
  id: number;
  title: string;
  category: CalendarCategory;
  date: string;
  time: string;
  detail: string;
  allDay: boolean;
  accent: string;
  targetPetName?: string;
};

export function calendarDateOffset(daysAhead: number) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + daysAhead);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export const initialEvents: CalendarEvent[] = [
  { id: 1, title: 'Consulta médica', category: 'Saúde', date: calendarDateOffset(-17), time: '09:30', detail: 'Ana', allDay: false, accent: 'blue' },
  { id: 2, title: 'Compras', category: 'Alimentação', date: calendarDateOffset(-14), time: '', detail: 'Lista da família', allDay: true, accent: 'mint' },
  { id: 3, title: 'Revisão do carro', category: 'Carros', date: calendarDateOffset(-11), time: '15:00', detail: 'Peugeot 308', allDay: false, accent: 'amber' },
  { id: 4, title: 'Aniversário da Maria', category: 'Família', date: calendarDateOffset(-8), time: '', detail: 'Família Silva', allDay: true, accent: 'violet' },
  { id: 5, title: 'Limpar filtros', category: 'Tarefas', date: calendarDateOffset(-4), time: '', detail: 'Casa · Ana', allDay: true, accent: 'blue' },
  { id: 6, title: 'Vacinação do Max', category: 'Animais', date: calendarDateOffset(2), time: '10:00', detail: 'Max · Clínica Veterinária da Vila', allDay: false, accent: 'green', targetPetName: 'Max' },
  { id: 7, title: 'Jantar com amigos', category: 'Família', date: calendarDateOffset(2), time: '20:00', detail: 'Família Silva', allDay: false, accent: 'violet' },
  { id: 8, title: 'Pagar seguro', category: 'Carros', date: calendarDateOffset(-1), time: '', detail: 'Peugeot 308', allDay: true, accent: 'mint' },
  { id: 9, title: 'Fazer compras', category: 'Alimentação', date: calendarDateOffset(0), time: '10:00', detail: 'Lista da família', allDay: false, accent: 'mint' },
  { id: 10, title: 'Visita à família', category: 'Família', date: calendarDateOffset(1), time: '15:00', detail: 'Família Silva', allDay: false, accent: 'violet' },
  { id: 11, title: 'Ir às compras', category: 'Alimentação', date: calendarDateOffset(4), time: '11:00', detail: 'Lista da família', allDay: false, accent: 'amber' },
  { id: 12, title: 'Natal', category: 'Família', date: calendarDateOffset(6), time: '', detail: 'Dia de Natal', allDay: true, accent: 'rose' },
];