import { FormEvent, useState } from 'react';
import { CheckCircle2, Info, Plus, RotateCcw, Trash2, X } from 'lucide-react';
import { MaintenanceStatusText } from '../components/StatusText';
import { MaintenanceItem, ServiceLogEntry, VehicleSettings } from '../types/autocare';
import { formatDistance } from '../utils/formatters';

interface MaintenancePageProps {
  settings: VehicleSettings;
  maintenanceItems: MaintenanceItem[];
  serviceLogs: ServiceLogEntry[];
  onMarkComplete: (itemId: string, note: string, serviceOdometerKm?: number) => void;
  onAddCustomItem: (payload: {
    name: string;
    category: string;
    intervalKm: number;
    recommendedAction: string;
    estimatedDuration: string;
  }) => void;
  onDeleteCustomItem: (id: string) => void;
  onResetDefaults: () => void;
}

export function MaintenancePage({
  settings,
  maintenanceItems,
  serviceLogs,
  onMarkComplete,
  onAddCustomItem,
  onDeleteCustomItem,
  onResetDefaults,
}: MaintenancePageProps) {
  const [completingItem, setCompletingItem] = useState<MaintenanceItem | null>(null);
  const [completionNote, setCompletionNote] = useState('');
  const [completionOdo, setCompletionOdo] = useState(String(settings.odometerKm));

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Inspection');
  const [newIntervalKm, setNewIntervalKm] = useState('15000');
  const [newAction, setNewAction] = useState('');
  const [newDuration, setNewDuration] = useState('30 min');

  const overdueCount = maintenanceItems.filter((i) => i.status === 'overdue').length;
  const dueSoonCount = maintenanceItems.filter((i) => i.status === 'due_soon').length;
  const onTrackCount = maintenanceItems.filter((i) => i.status === 'good').length;

  const openCompleteModal = (item: MaintenanceItem) => {
    setCompletingItem(item);
    setCompletionNote('');
    setCompletionOdo(String(settings.odometerKm));
  };

  const handleConfirmComplete = (e: FormEvent) => {
    e.preventDefault();
    if (!completingItem) return;
    const parsedOdo = Number(completionOdo);
    onMarkComplete(
      completingItem.id,
      completionNote,
      Number.isFinite(parsedOdo) && parsedOdo > 0 ? parsedOdo : settings.odometerKm
    );
    setCompletingItem(null);
  };

  const handleAddItem = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newAction.trim()) return;
    onAddCustomItem({
      name: newName.trim(),
      category: newCategory.trim() || 'Inspection',
      intervalKm: Math.max(1000, Number(newIntervalKm) || 15000),
      recommendedAction: newAction.trim(),
      estimatedDuration: newDuration.trim() || '30 min',
    });
    setNewName('');
    setNewAction('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-8">
      {/* Header + Illustrative disclaimer */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#171717] p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-white">
              Predictive Maintenance Schedule
            </h2>
            <p className="mt-1 text-xs text-neutral-400">
              Current simulated odometer:{' '}
              <span className="font-mono text-neutral-200 tabular-nums">
                {formatDistance(settings.odometerKm, settings.unitSystem)}
              </span>{' '}
              · Records persist in local browser storage
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#000D57] border border-[#5B7BFF]/35 px-4 py-2 text-xs font-medium text-white hover:bg-[#0B1B75] transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Item
            </button>
            <button
              type="button"
              onClick={onResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#1E1E1E] px-3 py-2 text-xs font-medium text-neutral-300 hover:bg-[#262626] transition-colors whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-[#121212] px-4 py-3 text-xs text-neutral-400">
          <Info className="h-4 w-4 text-[#8FA5FF] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            Service intervals and statuses shown below are illustrative sample estimates for
            educational demonstration rather than actual predictive telemetry for a real vehicle.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-white/[0.06] pt-5">
          <div>
            <div className="text-xs text-neutral-400">Overdue</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-red-400 tabular-nums">
              {overdueCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-neutral-400">Due Soon</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-amber-400 tabular-nums">
              {dueSoonCount}
            </div>
          </div>
          <div>
            <div className="text-xs text-neutral-400">On Track</div>
            <div className="mt-1 font-mono text-2xl font-semibold text-emerald-400 tabular-nums">
              {onTrackCount}
            </div>
          </div>
        </div>
      </section>

      {/* Optional Add Custom Item Form */}
      {showAddForm && (
        <section className="rounded-2xl border border-[#5B7BFF]/35 bg-[#171717] p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-semibold text-white">
              Add Custom Maintenance Item
            </h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-neutral-400 hover:text-white"
              aria-label="Close add item form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <form onSubmit={handleAddItem} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5" htmlFor="maint-name">
                Item Name
              </label>
              <input
                id="maint-name"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., Cabin air filter inspection"
                className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-[#5B7BFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5" htmlFor="maint-cat">
                Category
              </label>
              <input
                id="maint-cat"
                type="text"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5" htmlFor="maint-interval">
                Interval (km)
              </label>
              <input
                id="maint-interval"
                type="number"
                min={1000}
                step={500}
                value={newIntervalKm}
                onChange={(e) => setNewIntervalKm(e.target.value)}
                className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 font-mono text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1.5" htmlFor="maint-duration">
                Estimated Time
              </label>
              <input
                id="maint-duration"
                type="text"
                value={newDuration}
                onChange={(e) => setNewDuration(e.target.value)}
                className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-neutral-400 mb-1.5" htmlFor="maint-action">
                Recommended Action
              </label>
              <textarea
                id="maint-action"
                required
                rows={2}
                value={newAction}
                onChange={(e) => setNewAction(e.target.value)}
                placeholder="Describe inspection or replacement task..."
                className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-[#5B7BFF] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-lg border border-white/[0.1] bg-[#1E1E1E] px-4 py-2 text-xs font-medium text-neutral-300 hover:bg-[#262626]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#000D57] border border-[#5B7BFF]/35 px-4 py-2 text-xs font-medium text-white hover:bg-[#0B1B75]"
              >
                Save Maintenance Item
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Maintenance Items List */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#171717] overflow-hidden">
        <div className="border-b border-white/[0.06] px-6 py-4">
          <h3 className="font-display text-base font-semibold text-white">
            Maintenance Checklist
          </h3>
        </div>

        <div className="divide-y divide-white/[0.06]">
          {maintenanceItems.map((item) => {
            const elapsed = Math.max(0, settings.odometerKm - item.lastServiceKm);
            const pct = Math.max(0, Math.min(100, (elapsed / item.intervalKm) * 100));
            const remainingKm = item.nextDueKm - settings.odometerKm;
            const isCustom = item.id.startsWith('custom-');

            const barColor =
              item.status === 'overdue'
                ? 'bg-red-500'
                : item.status === 'due_soon'
                  ? 'bg-amber-400'
                  : 'bg-emerald-500';

            return (
              <div key={item.id} className="p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-400">
                      <span>{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.intervalLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>Est. {item.estimatedDuration}</span>
                    </div>
                    <h4 className="mt-1.5 font-display text-base font-semibold text-white">
                      {item.name}
                    </h4>
                    <p className="mt-1.5 text-sm text-neutral-300 leading-relaxed max-w-3xl">
                      {item.recommendedAction}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      Last logged: {item.lastServiceDate} at{' '}
                      {formatDistance(item.lastServiceKm, settings.unitSystem)} · {item.notes}
                    </p>

                    <div className="mt-4 max-w-md">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-neutral-400">Interval usage</span>
                        <span className="font-mono tabular-nums text-neutral-300">
                          {remainingKm <= 0
                            ? `${formatDistance(Math.abs(remainingKm), settings.unitSystem)} overdue`
                            : `${formatDistance(remainingKm, settings.unitSystem)} remaining`}
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#262626]">
                        <div
                          className={`h-full rounded-full ${barColor} transition-all duration-300`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 lg:flex-col lg:items-end">
                    <MaintenanceStatusText status={item.status} />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openCompleteModal(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#1E1E1E] px-3.5 py-2 text-xs font-medium text-neutral-100 hover:bg-[#000D57] hover:border-[#5B7BFF]/40 transition-colors whitespace-nowrap"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Log Service
                      </button>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomItem(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-white/[0.08] bg-[#1E1E1E] text-neutral-400 hover:text-red-400 hover:border-red-500/30 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Service History Log */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#171717] overflow-hidden">
        <div className="border-b border-white/[0.06] px-6 py-4">
          <h3 className="font-display text-base font-semibold text-white">
            Service History Log
          </h3>
          <p className="mt-0.5 text-xs text-neutral-400">
            Completed records saved locally in your browser
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.06] text-neutral-400 font-medium">
                <th className="px-6 py-3">Date</th>
                <th className="px-4 py-3">Maintenance Item</th>
                <th className="px-4 py-3 text-right">Odometer</th>
                <th className="px-6 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {serviceLogs.map((log) => (
                <tr key={log.id} className="text-neutral-300">
                  <td className="px-6 py-3 font-mono text-neutral-400 whitespace-nowrap tabular-nums">
                    {log.date}
                  </td>
                  <td className="px-4 py-3 font-medium text-neutral-100 whitespace-nowrap">
                    {log.itemName}
                  </td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums whitespace-nowrap">
                    {formatDistance(log.odometerKm, settings.unitSystem)}
                  </td>
                  <td className="px-6 py-3 text-neutral-400">{log.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Log Service Modal */}
      {completingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={() => setCompletingItem(null)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Log Completed Service"
            className="relative w-full max-w-md rounded-2xl border border-white/[0.1] bg-[#171717] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-display text-lg font-semibold text-white">
                  Log Service Record
                </h3>
                <p className="mt-1 text-xs text-neutral-400">{completingItem.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setCompletingItem(null)}
                aria-label="Close modal"
                className="text-neutral-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmComplete} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5" htmlFor="service-odo">
                  Odometer Reading (km)
                </label>
                <input
                  id="service-odo"
                  type="number"
                  min={0}
                  value={completionOdo}
                  onChange={(e) => setCompletionOdo(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 font-mono text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5" htmlFor="service-note">
                  Inspection Note (optional)
                </label>
                <textarea
                  id="service-note"
                  rows={3}
                  value={completionNote}
                  onChange={(e) => setCompletionNote(e.target.value)}
                  placeholder="e.g., Replaced filter element, inspected housing."
                  className="w-full rounded-lg border border-white/[0.1] bg-[#0D0D0D] px-3 py-2 text-sm text-white placeholder:text-neutral-500 focus:border-[#5B7BFF] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCompletingItem(null)}
                  className="rounded-lg border border-white/[0.1] bg-[#1E1E1E] px-4 py-2 text-xs font-medium text-neutral-300 hover:bg-[#262626]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#000D57] border border-[#5B7BFF]/35 px-4 py-2 text-xs font-medium text-white hover:bg-[#0B1B75]"
                >
                  Confirm & Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
