# AutoCare — Smart Vehicle Health Monitoring Dashboard

AutoCare is an educational automotive diagnostics and predictive maintenance web application that simulates an **OBD-II diagnostic system**. It generates live vehicle sensor readings, evaluates threshold-based fault detection rules, displays standard diagnostic trouble codes (DTCs), tracks illustrative preventive maintenance intervals, and plots real-time telemetry charts—all directly in the browser with no backend or paid API keys required.

> **Disclaimer:** AutoCare is an educational prototype. All sensor streams, alerts, diagnostic trouble codes, and maintenance schedules are simulated client-side. It does not connect to an actual vehicle, OBD-II dongle, or ECU.

---

## Features

- **Main Dashboard**: Displays vehicle profile (`Demo Vehicle` · `Generic Passenger Car`), connection status (`Simulation Active`), dynamically calculated Vehicle Health Score (`0–100`), live sensor metric cards, compact trend chart, active alert summary, and upcoming maintenance preview.
- **Live Sensor Monitoring**: Tracks six simulated OBD-II parameters updating every 2 seconds (configurable to 1s / 2s / 5s):
  - Engine RPM (`PID 0x0C`)
  - Coolant Temperature (`PID 0x05`)
  - Battery Voltage (`PID 0x42`)
  - Engine Load (`PID 0x04`)
  - Vehicle Speed (`PID 0x0D`)
  - Intake Air Temperature (`PID 0x0F`)
  - Includes **Driving Profiles** (`Idle`, `City`, `Highway`, `High Stress`), **session min/avg/max sparklines**, a streaming telemetry table, and **one-click fault injection scenarios** to test alert rules live.
- **Vehicle Diagnostics & DTC Reference**: Includes general OBD-II reference definitions (`P0300`, `P0171`, `P0420`, `P0115`, `P0562`) with possible causes and inspection guidance. These definitions are separate from simulated sensor threshold alerts; the browser demo does not read real ECU fault codes.
- **Rule-Based Simulated Sensor Alerts**:
  - Coolant temperature above the configured demo threshold → `SIM-COOLANT-TEMP-HIGH`
  - System voltage below the configured demo threshold → `SIM-SYSTEM-VOLTAGE-LOW`
  - Engine load above the configured demo threshold → `SIM-ENGINE-LOAD-HIGH`
  - RPM outside the configured demo range → `SIM-ENGINE-RPM-OUT-OF-RANGE`
  - Intake-air temperature above the configured demo threshold → `SIM-INTAKE-AIR-TEMP-HIGH`
  - These are simulator event identifiers, not standard OBD-II DTCs. The standard DTC reference catalog is separate.
  - Dedicated slide-over **Diagnostic Alerts Notification Panel** clearly distinguishes simulated alerts from real ECU diagnostics.

- **Predictive Maintenance Planner**: Tracks illustrative intervals for engine oil inspection, battery health inspection, coolant system inspection, air filter replacement, and brake system inspection. Users can log completed services, add custom items, and inspect service history (persisted via `localStorage`).
- **Interactive Telemetry Analytics**: Real-time **Recharts** visualizations for Engine RPM, Coolant Temperature, Battery Voltage, and Engine Load with threshold reference lines, configurable window sizes (20 / 40 / 60 readings), and CSV export.
- **Settings & Persistence**: Vehicle profile customization, Metric (`°C`, `km/h`) / Imperial (`°F`, `mph`) toggle, refresh interval selector, editable alert thresholds, JSON backup export, and `localStorage` persistence.

---

## Technology Stack

- **React 19** + **TypeScript**
- **Vite** (build tool & dev server)
- **Tailwind CSS v4** (styling, custom `#0D0D0D` / `#171717` / `#000D57` dark theme)
- **Recharts** (interactive telemetry charts & sparklines)
- **Lucide React** (crisp UI iconography)
- **localStorage** (client-side persistence for settings, service records, and alert history)

---

## Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/your-username/autocare-dashboard.git
cd autocare-dashboard

# 2. Install dependencies
npm install

# 3. Start the local development server
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production Build

```bash
npm run build
npm run preview
```

---

## Deployment

AutoCare is a purely client-side Vite SPA requiring **no environment variables or API keys**.

- **Vercel**: Import the GitHub repository, keep the default Vite framework preset (`Build Command: npm run build`, `Output Directory: dist`), and deploy.
- **GitHub Pages**: Build with `npm run build` and publish the `dist/` directory using GitHub Actions (`actions/deploy-pages`). If hosting under a repository subpath (e.g. `https://<user>.github.io/autocare/`), configure `base: '/autocare/'` in `vite.config.ts`.

---

---

## Architecture Overview

Simulation logic is cleanly decoupled from React UI components:

```text
src/
├── types/autocare.ts            # Shared TypeScript interfaces
├── data/
│   ├── dtcCatalog.ts            # Simulated OBD-II trouble code library
│   └── maintenanceDefaults.ts   # Default vehicle settings & illustrative service items
├── services/
│   ├── sensorSimulator.ts       # Pure OBD-II sensor waveform & fault-injection engine
│   └── faultDetector.ts         # Pure rule-based alert evaluator & health score calculator
├── hooks/
│   └── useAutoCareStore.ts      # Central state, 2s interval loop, and localStorage sync
├── utils/
│   └── formatters.ts            # Unit conversion (°C/°F, km/h/mph) & sensor metadata
├── components/                  # Reusable UI shell, SensorCard, gauges, notification panel
└── pages/                       # Dashboard, Live Monitoring, Diagnostics, Maintenance, Analytics, Settings
```

---

## AI-agent diagnostic skill

A separate Agensi-oriented skill package is maintained in [`agensi-skill/`](./agensi-skill/). It provides cautious DTC interpretation, multi-code correlation, sensor-data context, safety guidance, and a diagnostic report template. It does not connect to an ECU or retrieve live vehicle data.

---

## Known Limitations

- **Simulated Data Only**: Readings are mathematically generated in the browser rather than read from a real CAN bus or ELM327 Bluetooth/USB OBD-II adapter.
- **Single-Browser Persistence**: Settings, maintenance records, and alert logs are stored in `localStorage` and do not sync across devices.
- **Illustrative Maintenance Intervals**: Service schedules use generic passenger vehicle baselines rather than VIN-specific OEM maintenance tables.

---

## Future Improvements

- Optional **Web Serial / Web Bluetooth ELM327 adapter** integration for read-only real-vehicle telemetry in supported browsers.
- **Multi-vehicle garage switcher** with per-vehicle maintenance logs and odometer tracking.
- **Trip session recorder** allowing replay and comparison of saved telemetry drives.
- **PWA offline support** for mobile dashboard installation.

---

## License

Apache-2.0
