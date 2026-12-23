import { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  Info,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import { DTC_CATALOG } from '../data/dtcCatalog';
import { DiagnosticAlert, DtcDefinition, FaultInjection } from '../types/autocare';
import { formatTimeShort } from '../utils/formatters';

interface DiagnosticsPageProps {
  activeAlerts: DiagnosticAlert[];
  historicalAlerts: DiagnosticAlert[];
  isScanning: boolean;
  lastScanAt: number | null;
  onRunScan: () => void;
  onResolveAlert: (id: string) => void;
  onClearHistory: () => void;
  onTriggerFault: (mode: FaultInjection) => void;
}

type AlertTab = 'active' | 'historical' | 'all';

const DTC_TEST_MAP: Partial<Record<string, FaultInjection>> = {
  P0115: 'overheat',
  P0562: 'low_battery',
  P0420: 'high_load',
  P0300: 'rpm_anomaly',
};

export function DiagnosticsPage({
  activeAlerts,
  historicalAlerts,
  isScanning,
  lastScanAt,
  onRunScan,
  onResolveAlert,
  onClearHistory,
  onTriggerFault,
}: DiagnosticsPageProps) {
  const [alertTab, setAlertTab] = useState<AlertTab>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDtc, setSelectedDtc] = useState<DtcDefinition>(DTC_CATALOG[0]);

  const activeCodes = useMemo(
    () => new Set(activeAlerts.map((a) => a.code)),
    [activeAlerts]
  );

  const displayedAlerts = useMemo(() => {
    const base =
      alertTab === 'active'
        ? activeAlerts
        : alertTab === 'historical'
          ? historicalAlerts
          : [...activeAlerts, ...historicalAlerts];

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (a) =>
        a.code.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q) ||
        a.message.toLowerCase().includes(q)
    );
  }, [activeAlerts, historicalAlerts, alertTab, searchQuery]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return DTC_CATALOG;
    return DTC_CATALOG.filter(
      (d) =>
        d.code.toLowerCase().includes(q) ||
        d.title.toLowerCase().includes(q) ||
        d.system.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <div className="space-y-8">
      {/* Header action bar + simulation disclaimer */}
      <section className="flex flex-col gap-4 rounded-2xl border border-white/[0.08] bg-[#171717] p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-xl font-semibold text-white">
            OBD-II Fault Diagnostics
          </h2>
          <p className="mt-1 text-xs text-neutral-400 max-w-2xl leading-relaxed">
            Simulated trouble codes and rule-based alerts for educational demonstration.
            {lastScanAt
              ? ` Last scan completed at ${formatTimeShort(lastScanAt)}.`
              : ' Click Run Diagnostic Scan to re-evaluate all active thresholds.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onRunScan}
          disabled={isScanning}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#000D57] border border-[#5B7BFF]/35 px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0B1B75] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
        >
          <RefreshCw
            className={`h-4 w-4 ${isScanning ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          {isScanning ? 'Scanning ECU...' : 'Run Diagnostic Scan'}
        </button>
      </section>

      {/* Active & Historical Diagnostic Alerts */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#171717] overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-white/[0.06] px-6 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-display text-base font-semibold text-white">
              Diagnostic Alerts
            </h3>
            <div className="inline-flex items-center gap-1 rounded-lg bg-[#0D0D0D] p-1 border border-white/[0.06]">
              {(
                [
                  { id: 'active', label: `Active (${activeAlerts.length})` },
                  { id: 'historical', label: `Historical (${historicalAlerts.length})` },
                  { id: 'all', label: `All (${activeAlerts.length + historicalAlerts.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAlertTab(tab.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    alertTab === tab.id
                      ? 'bg-[#000D57] text-white'
                      : 'text-neutral-400 hover:text-neutral-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1 sm:w-60 sm:flex-none">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-500"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter codes or faults..."
                className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] py-2 pl-9 pr-3 text-xs text-white placeholder:text-neutral-500 focus:border-[#5B7BFF] focus:outline-none"
              />
            </div>

            {historicalAlerts.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#1E1E1E] px-3 py-2 text-xs font-medium text-neutral-300 hover:bg-[#262626] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear history
              </button>
            )}
          </div>
        </div>

        <div className="p-6">
          {displayedAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-400" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-neutral-200">
                {alertTab === 'active'
                  ? 'No active diagnostic alerts detected'
                  : 'No matching alert records'}
              </p>
              <p className="mt-1 text-xs text-neutral-400 max-w-md">
                {alertTab === 'active'
                  ? 'Select a fault code below and choose Simulate Condition to observe intelligent rule-based alerting.'
                  : 'Try switching alert filters or clearing your search query.'}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-white/[0.06]">
              {displayedAlerts.map((alert) => {
                const isCrit = alert.severity === 'critical';
                const isActive = alert.status === 'active';
                return (
                  <div
                    key={alert.id}
                    className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {isCrit ? (
                        <AlertOctagon className="h-4 w-4 text-red-400 shrink-0 mt-1" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-1" />
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-white">
                            {alert.code}
                          </span>
                          <span className="text-neutral-600">·</span>
                          <span
                            className={`font-medium ${
                              isCrit ? 'text-red-400' : 'text-amber-400'
                            }`}
                          >
                            {isCrit ? 'Critical' : 'Warning'}
                          </span>
                          <span className="text-neutral-600">·</span>
                          <span className="text-neutral-400">
                            {isActive ? 'Active (Simulated)' : 'Historical (Resolved)'}
                          </span>
                          <span className="text-neutral-600">·</span>
                          <span className="font-mono text-neutral-500 tabular-nums">
                            {formatTimeShort(alert.detectedAt)}
                          </span>
                        </div>
                        <h4 className="mt-1 text-sm font-medium text-neutral-100">
                          {alert.title}
                        </h4>
                        <p className="mt-1 text-xs text-neutral-400 leading-relaxed">
                          {alert.message}
                        </p>
                        <p className="mt-1.5 text-xs text-neutral-300">
                          <span className="text-neutral-500">Recommended action: </span>
                          {alert.suggestedAction}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 sm:flex-col sm:items-end">
                      <span className="font-mono text-xs text-neutral-300 tabular-nums">
                        {alert.triggerValue}
                      </span>
                      {isActive && (
                        <button
                          type="button"
                          onClick={() => onResolveAlert(alert.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#1E1E1E] px-3 py-1.5 text-xs font-medium text-neutral-200 hover:bg-[#2A2A2A] transition-colors"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* OBD-II Trouble Code Reference Catalog + Detail Panel */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <div className="xl:col-span-5 rounded-2xl border border-white/[0.08] bg-[#171717] overflow-hidden">
          <div className="border-b border-white/[0.06] px-6 py-4">
            <h3 className="font-display text-base font-semibold text-white">
              OBD-II Fault Code Library
            </h3>
            <p className="mt-0.5 text-xs text-neutral-400">
              Select a diagnostic trouble code to view causes and inspection steps
            </p>
          </div>

          <ul className="divide-y divide-white/[0.06]">
            {filteredCatalog.map((dtc) => {
              const isSelected = selectedDtc.code === dtc.code;
              const isActiveCode = activeCodes.has(dtc.code);
              const isCrit = dtc.severity === 'critical';

              return (
                <li key={dtc.code}>
                  <button
                    type="button"
                    onClick={() => setSelectedDtc(dtc)}
                    className={`flex w-full items-start justify-between gap-3 px-6 py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5B7BFF] ${
                      isSelected ? 'bg-[#000D57]/45' : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-white">{dtc.code}</span>
                        <span className="text-neutral-600">·</span>
                        <span className={isCrit ? 'text-red-400' : 'text-amber-400'}>
                          {isCrit ? 'Critical' : 'Warning'}
                        </span>
                        {isActiveCode && (
                          <>
                            <span className="text-neutral-600">·</span>
                            <span className="font-medium text-red-300">Triggered</span>
                          </>
                        )}
                      </div>
                      <div className="mt-1 text-sm font-medium text-neutral-100">
                        {dtc.title}
                      </div>
                      <div className="mt-0.5 text-xs text-neutral-500">{dtc.system}</div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Selected DTC Detailed Inspection Panel */}
        <div className="xl:col-span-7 rounded-2xl border border-white/[0.08] bg-[#171717] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/[0.06] pb-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-400">
                <span className="font-mono text-sm font-semibold text-[#8FA5FF]">
                  {selectedDtc.code}
                </span>
                <span aria-hidden="true">·</span>
                <span>{selectedDtc.system}</span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    selectedDtc.severity === 'critical' ? 'text-red-400' : 'text-amber-400'
                  }
                >
                  {selectedDtc.severity === 'critical' ? 'Critical Severity' : 'Warning Severity'}
                </span>
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                {selectedDtc.title}
              </h3>
            </div>

            {DTC_TEST_MAP[selectedDtc.code] && (
              <button
                type="button"
                onClick={() => onTriggerFault(DTC_TEST_MAP[selectedDtc.code]!)}
                className="rounded-lg border border-white/[0.12] bg-[#1E1E1E] px-3.5 py-2 text-xs font-medium text-neutral-200 hover:bg-[#000D57] hover:border-[#5B7BFF]/40 hover:text-white transition-colors whitespace-nowrap"
              >
                Simulate Condition
              </button>
            )}
          </div>

          <div className="mt-6 space-y-6">
            <div>
              <h4 className="text-xs font-medium text-neutral-400">Fault Description</h4>
              <p className="mt-2 text-sm leading-relaxed text-neutral-200">
                {selectedDtc.description}
              </p>
              <p className="mt-2 text-xs text-neutral-400">
                <span className="text-neutral-300 font-medium">Typical symptoms: </span>
                {selectedDtc.typicalSymptoms}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 border-t border-white/[0.06] pt-6">
              <div>
                <h4 className="text-xs font-medium text-neutral-400 mb-3">Possible Causes</h4>
                <ul className="space-y-2.5 text-sm text-neutral-300">
                  {selectedDtc.possibleCauses.map((cause) => (
                    <li key={cause} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-neutral-500 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="leading-relaxed">{cause}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-xs font-medium text-neutral-400 mb-3">
                  Recommended Inspection
                </h4>
                <ol className="space-y-2.5 text-sm text-neutral-300">
                  {selectedDtc.recommendedInspection.map((step, i) => (
                    <li key={step} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs text-[#8FA5FF] mt-0.5 shrink-0">
                        0{i + 1}.
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-[#121212] p-4 text-xs text-neutral-400">
              <Info className="h-4 w-4 text-neutral-400 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">
                Diagnostic information above is illustrative educational content. Always consult
                manufacturer service documentation and a qualified automotive technician before
                performing repairs on a real vehicle.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
