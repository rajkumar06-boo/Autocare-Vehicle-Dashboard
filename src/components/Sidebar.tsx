import {
  Activity,
  BarChart3,
  LayoutDashboard,
  Settings,
  ShieldAlert,
  Wrench,
  X,
} from 'lucide-react';
import { NavSection } from '../types/autocare';

interface SidebarProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  activeAlertCount: number;
  criticalAlertCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: NavSection;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'live', label: 'Live Monitoring', icon: Activity },
  { id: 'diagnostics', label: 'Diagnostics', icon: ShieldAlert },
  { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({
  activeSection,
  onNavigate,
  activeAlertCount,
  criticalAlertCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (id: NavSection) => {
    onNavigate(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col bg-[#121212] border-r border-white/[0.08]">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-6 border-b border-white/[0.06] shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7BFF] rounded-md"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#000D57] border border-[#5B7BFF]/30 text-white shrink-0">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 14l4-4" />
              <path d="M3.34 19a10 10 0 1 1 17.32 0" />
              <circle cx="12" cy="14" r="1.5" fill="currentColor" stroke="none" />
            </svg>
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap">
            AutoCare
          </span>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden flex h-9 w-9 items-center justify-center rounded-lg text-neutral-400 hover:bg-white/5 hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Primary navigation */}
      <nav aria-label="Primary Navigation" className="flex-1 overflow-y-auto px-3 py-5">
        <div className="px-3 mb-2 text-[11px] font-medium text-neutral-500">
          Workspace
        </div>
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            const showCount = item.id === 'diagnostics' && activeAlertCount > 0;

            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5B7BFF] min-h-[42px] ${
                    isActive
                      ? 'bg-[#000D57] text-white border border-[#5B7BFF]/35'
                      : 'text-neutral-400 hover:bg-white/[0.04] hover:text-neutral-100 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        isActive ? 'text-[#A5B8FF]' : 'text-neutral-500'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate whitespace-nowrap">{item.label}</span>
                  </span>
                  {showCount && (
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        criticalAlertCount > 0 ? 'text-red-400' : 'text-amber-400'
                      }`}
                    >
                      {activeAlertCount}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Subtle educational prototype disclaimer */}
      <div className="border-t border-white/[0.06] p-4 shrink-0">
        <div className="rounded-lg bg-[#171717] border border-white/[0.06] px-3.5 py-3">
          <div className="text-xs font-medium text-neutral-200">Educational Prototype</div>
          <p className="mt-1 text-[11px] leading-relaxed text-neutral-400">
            Simulated OBD-II telemetry only. Not connected to a physical vehicle or ECU.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {navContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[82vw] shadow-2xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
