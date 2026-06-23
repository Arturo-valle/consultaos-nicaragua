import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: string = 'NIO'): string {
  return `C$${amount.toLocaleString('es-NI')}`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-NI', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'America/Managua',
  });
}

export function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString('es-NI', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Managua',
  });
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('es-NI', {
    month: 'short',
    day: 'numeric',
    timeZone: 'America/Managua',
  });
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    confirmed: 'bg-emerald-100 text-emerald-700',
    completed: 'bg-blue-100 text-blue-700',
    cancelled: 'bg-red-100 text-red-700',
    requested: 'bg-amber-100 text-amber-700',
    checked_in: 'bg-purple-100 text-purple-700',
    in_consultation: 'bg-indigo-100 text-indigo-700',
    no_show: 'bg-gray-100 text-gray-700',
    rescheduled: 'bg-orange-100 text-orange-700',
    pending: 'bg-amber-100 text-amber-700',
    paid: 'bg-emerald-100 text-emerald-700',
    verified: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
    suspended: 'bg-gray-100 text-gray-700',
    published: 'bg-emerald-100 text-emerald-700',
    draft: 'bg-gray-100 text-gray-700',
    archived: 'bg-slate-100 text-slate-700',
    signed: 'bg-blue-100 text-blue-700',
  };
  return colors[status] || 'bg-gray-100 text-gray-700';
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    confirmed: 'Confirmada',
    completed: 'Completada',
    cancelled: 'Cancelada',
    requested: 'Solicitada',
    checked_in: 'En sala',
    in_consultation: 'En consulta',
    no_show: 'No asistió',
    rescheduled: 'Reprogramada',
    pending: 'Pendiente',
    paid: 'Pagado',
    verified: 'Verificado',
    rejected: 'Rechazado',
    suspended: 'Suspendido',
    published: 'Publicado',
    draft: 'Borrador',
    archived: 'Archivado',
    signed: 'Firmada',
  };
  return labels[status] || status;
}
