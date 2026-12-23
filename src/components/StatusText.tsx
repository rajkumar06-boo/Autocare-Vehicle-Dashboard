import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { MaintenanceStatus, SeverityLevel } from '../types/autocare';

interface SeverityStatusProps {
  status: SeverityLevel;
  className?: string;
}

export function SeverityStatus({ status, className = '' }: SeverityStatusProps) {
  if (status === 'critical') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs font-medium text-red-400 whitespace-nowrap shrink-0 ${className}`}
      >
        <AlertOctagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Critical
      </span>
    );
  }
  if (status === 'warning') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 whitespace-nowrap shrink-0 ${className}`}
      >
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Warning
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 whitespace-nowrap shrink-0 ${className}`}
    >
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      Normal
    </span>
  );
}

interface MaintenanceStatusTextProps {
  status: MaintenanceStatus;
}

export function MaintenanceStatusText({ status }: MaintenanceStatusTextProps) {
  if (status === 'overdue') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-400 whitespace-nowrap shrink-0">
        <AlertOctagon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Overdue
      </span>
    );
  }
  if (status === 'due_soon') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 whitespace-nowrap shrink-0">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Due Soon
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 whitespace-nowrap shrink-0">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      On Track
    </span>
  );
}
