export type TaskStatus = 'Pendente' | 'Em curso' | 'Concluída';
export type TaskRecurrence = 'Não se repete' | 'Semanal' | 'Mensal';
export type TaskReminder = 'Sem lembrete' | 'No dia' | '1 dia antes';

export type FamilyTask = {
  id: number;
  title: string;
  owner: string;
  due: string;
  dueDate: string;
  done: boolean;
  status: TaskStatus;
  category: string;
  recurrence: TaskRecurrence;
  reminder: TaskReminder;
  autoSuggested?: boolean;
};

export function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatTaskDue(dateKey: string) {
  const date = new Date(`${dateKey}T12:00:00`);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const daysUntil = Math.round((date.getTime() - today.getTime()) / 86400000);
  if (daysUntil === 0) return 'Hoje';
  if (daysUntil === 1) return 'Amanhã';
  return new Intl.DateTimeFormat('pt-PT', { weekday: 'short', day: 'numeric', month: 'short' }).format(date).replace('.', '');
}

function makeTask(id: number, title: string, owner: string, dueDate: string, status: TaskStatus, category: string, recurrence: TaskRecurrence = 'Não se repete', reminder: TaskReminder = 'No dia'): FamilyTask {
  return { id, title, owner, dueDate, status, done: status === 'Concluída', due: status === 'Concluída' ? 'Concluída' : formatTaskDue(dueDate), category, recurrence, reminder };
}

export const initialTasks: FamilyTask[] = [
  makeTask(1, 'Limpar o filtro da cozinha', 'Ana', '2026-12-19', 'Pendente', 'Casa', 'Mensal', '1 dia antes'),
  makeTask(2, 'Revisão do carro', 'Ana', '2026-12-19', 'Concluída', 'Carros'),
  makeTask(3, 'Levar o cão ao veterinário', 'Pedro', '2026-12-21', 'Pendente', 'Animais', 'Não se repete', '1 dia antes'),
  makeTask(4, 'Comprar fruta e legumes', 'Beatriz', '2026-12-21', 'Pendente', 'Compras', 'Semanal', 'No dia'),
  makeTask(5, 'Agendar consulta médica', 'Pedro', '2026-12-22', 'Em curso', 'Saúde', 'Não se repete', '1 dia antes'),
  makeTask(6, 'Comprar presentes de Natal', 'Martim', '2026-12-24', 'Pendente', 'Família'),
  makeTask(7, 'Rever o aquecimento', 'Pedro', '2027-01-15', 'Pendente', 'Casa', 'Mensal', '1 dia antes'),
  makeTask(8, 'Pagar fatura da luz', 'Ana', '2026-12-18', 'Concluída', 'Casa', 'Mensal'),
  makeTask(9, 'Preparar a mochila da escola', 'Martim', '2026-12-17', 'Concluída', 'Família', 'Semanal'),
  makeTask(10, 'Repor medicação da Luna', 'Beatriz', '2026-12-16', 'Concluída', 'Animais', 'Mensal'),
  makeTask(11, 'Limpar o frigorífico', 'Ana', '2026-12-15', 'Concluída', 'Casa', 'Semanal'),
  makeTask(12, 'Confirmar reserva de férias', 'Pedro', '2026-12-25', 'Em curso', 'Família'),
];