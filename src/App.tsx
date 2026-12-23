import { useState } from 'react';
import { NotificationPanel } from './components/NotificationPanel';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { useAutoCareStore } from './hooks/useAutoCareStore';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DiagnosticsPage } from './pages/DiagnosticsPage';
import { LiveMonitoringPage } from './pages/LiveMonitoringPage';
import { MaintenancePage } from './pages/MaintenancePage';
import { SettingsPage } from './pages/SettingsPage';
import { NavSection } from './types/autocare';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const store = useAutoCareStore();
  const criticalAlertCount = store.activeAlerts.filter((a) => a.severity === 'critical').length;

  const handleNavigate = (section: NavSection) => {
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0D0D0D] text-neutral-100">
      <Sidebar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        activeAlertCount={store.activeAlerts.length}
        criticalAlertCount={criticalAlertCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-h-screen flex-col lg:pl-64">
        <TopBar
          activeSection={activeSection}
          isSimulating={store.isSimulating}
          onToggleSimulation={store.toggleSimulation}
          activeAlertCount={store.activeAlerts.length}
          criticalAlertCount={criticalAlertCount}
          onOpenNotifications={() => setNotificationsOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          lastUpdated={store.lastUpdated}
        />

        <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {activeSection === 'dashboard' && (
            <DashboardPage
              settings={store.settings}
              currentReading={store.currentReading}
              history={store.history}
              sensorStatuses={store.sensorStatuses}
              healthScore={store.healthScore}
              activeAlerts={store.activeAlerts}
              maintenanceItems={store.maintenanceItems}
              isSimulating={store.isSimulating}
              onNavigate={handleNavigate}
              onOpenNotifications={() => setNotificationsOpen(true)}
            />
          )}

          {activeSection === 'live' && (
            <LiveMonitoringPage
              settings={store.settings}
              currentReading={store.currentReading}
              history={store.history}
              sensorStatuses={store.sensorStatuses}
              faultInjection={store.faultInjection}
              isSimulating={store.isSimulating}
              onSetDrivingProfile={store.setDrivingProfile}
              onTriggerFault={store.triggerFaultInjection}
              onToggleSimulation={store.toggleSimulation}
            />
          )}

          {activeSection === 'diagnostics' && (
            <DiagnosticsPage
              activeAlerts={store.activeAlerts}
              historicalAlerts={store.historicalAlerts}
              isScanning={store.isScanning}
              lastScanAt={store.lastScanAt}
              onRunScan={store.runDiagnosticScan}
              onResolveAlert={store.resolveAlert}
              onClearHistory={store.clearAlertHistory}
              onTriggerFault={store.triggerFaultInjection}
            />
          )}

          {activeSection === 'maintenance' && (
            <MaintenancePage
              settings={store.settings}
              maintenanceItems={store.maintenanceItems}
              serviceLogs={store.serviceLogs}
              onMarkComplete={store.markMaintenanceComplete}
              onAddCustomItem={store.addCustomMaintenanceItem}
              onDeleteCustomItem={store.deleteCustomMaintenanceItem}
              onResetDefaults={store.resetMaintenanceDefaults}
            />
          )}

          {activeSection === 'analytics' && (
            <AnalyticsPage settings={store.settings} history={store.history} />
          )}

          {activeSection === 'settings' && (
            <SettingsPage
              settings={store.settings}
              maintenanceItems={store.maintenanceItems}
              serviceLogs={store.serviceLogs}
              onUpdateSettings={store.updateSettings}
              onUpdateThresholds={store.updateThresholds}
              onResetAllSettings={store.resetAllSettings}
              onClearAlertHistory={store.clearAlertHistory}
            />
          )}
        </main>

        <footer className="border-t border-white/[0.06] px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1380px] flex-col gap-1 text-xs text-neutral-500 sm:flex-row sm:items-center sm:justify-between">
            <span>AutoCare · Educational OBD-II Simulation Prototype</span>
            <span>All readings, fault codes, and service intervals are simulated.</span>
          </div>
        </footer>
      </div>

      <NotificationPanel
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        activeAlerts={store.activeAlerts}
        historicalAlerts={store.historicalAlerts}
        onAcknowledgeAll={store.acknowledgeAllAlerts}
        onResolveAlert={store.resolveAlert}
        onNavigateDiagnostics={() => handleNavigate('diagnostics')}
      />
    </div>
  );
}
