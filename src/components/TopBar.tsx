import { Bell, Menu, Pause, Play } from 'lucide-react';
import { NavSection } from '../types/autocare';
import { formatTimeShort } from '../utils/formatters';

interface TopBarProps {
  activeSection: NavSection;
  isSimulating: boolean;
  onToggleSimulation: () => void;
  activeAlertCount: number;
  criticalAlertCount: number;
  onOpenNotifications: () => void;
  onOpenMobileMenu: () => void;
  lastUpdated: number;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  live: 'Live Monitoring',
  diagnostics: 'Diagnostics',
  maintenance: 'Maintenance',
  analytics: 'Analytics',
  settings: 'Settings',
};

export function TopBar({
  activeSection,
  isSimulating,
  onToggleSimulation,
  activeAlertCount,
  criticalAlertCount,
  onOpenNotifications,
  onOpenMobileMenu,
  lastUpdated,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-white/[0.08] bg-[#0D0D0D]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Mobile menu + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden flex h-10 w-10 items-center justify-center rounded-lg border border-white/[0.08] bg-[#171717] text-neutral-300 hover:bg-[#1E1E1E] hover:text-white transition-colors shrink-0"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-neutral-500 whitespace-nowrap">AutoCare</span>
          <span className="hidden sm:inline text-neutral-600" aria-hidden="true">
            /
          </span>
          <h1 className="font-display text-base font-semibold text-white truncate whitespace-nowrap">
            {SECTION_TITLES[activeSection]}
          </h1>
        </div>
      </div>

      {/* Right: Last sync time + Simulation toggle + Notification trigger */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        <span className="hidden md:inline-flex items-center gap-2 text-xs text-neutral-400 whitespace-nowrap">
          <span
            className={`h-2 w-2 rounded-full ${
              isSimulating ? 'bg-emerald-500' : 'bg-neutral-500'
            }`}
            aria-hidden="true"
          />
          <span>{isSimulating ? 'Simulation Active' : 'Simulation Paused'}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums text-neutral-500">
            {formatTimeShort(lastUpdated)}
          </span>
        </span>

        <button
          type="button"
          onClick={onToggleSimulation}
          className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 min-h-[38px] border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7BFF] ${
            isSimulating
              ? 'border-white/[0.12] bg-[#171717] text-neutral-200 hover:bg-[#222222]'
              : 'border-[#5B7BFF]/40 bg-[#000D57] text-white hover:bg-[#0B1B75]'
          }`}
        >
          {isSimulating ? (
            <>
              <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Resume</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label={`Open alerts panel (${activeAlertCount} active)`}
          className={`relative inline-flex h-[38px] items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7BFF] ${
            criticalAlertCount > 0
              ? 'border-red-500/40 bg-red-950/30 text-red-300 hover:bg-red-950/50'
              : activeAlertCount > 0
                ? 'border-amber-500/40 bg-amber-950/25 text-amber-300 hover:bg-amber-950/40'
                : 'border-white/[0.08] bg-[#171717] text-neutral-300 hover:bg-[#222222]'
          }`}
        >
          <Bell className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="font-mono tabular-nums">{activeAlertCount}</span>
        </button>
      </div>
    </header>
  );
}
