# AutoCare — Smart Vehicle Health Monitoring Dashboard

AutoCare is an educational automotive diagnostics and predictive maintenance application with a React dashboard and a Python/FastAPI diagnostic API. The browser continues to simulate telemetry for demonstration, while the backend analyses explicitly supplied DTCs, symptoms, and sensor readings using deterministic rules, cautious code correlations, and an optional LLM explanation layer.

> **Disclaimer:** AutoCare is an educational prototype. Dashboard telemetry and threshold alerts are simulated. The diagnostic assistant analyses only DTCs, symptoms, and sensor values explicitly submitted by the user; it does not connect to an actual vehicle, OBD-II dongle, or ECU.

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
- **FastAPI + Pydantic** (validated Python diagnostic API)
- **pytest** (backend diagnostic and API tests)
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

### Python Diagnostic Backend

Start the API from the repository root:

```bash
python -m venv .venv
# Windows PowerShell: .venv\\Scripts\\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

The API health endpoint is `http://127.0.0.1:8000/health`; interactive documentation is at `http://127.0.0.1:8000/docs`. The React diagnostics assistant calls `POST /api/v1/diagnostics/analyze`. Set `VITE_DIAGNOSTIC_API_URL` when the API is hosted somewhere other than the local default.

To run backend tests: `pytest backend/tests`.

The optional LLM explanation adapter is disabled unless `LLM_API_KEY` is configured on the backend. Its endpoint and model can be set with `LLM_API_URL` and `LLM_MODEL`. Never put provider secrets in frontend environment variables or commit them to Git. See [backend/README.md](./backend/README.md) for details.

> The API provides preliminary decision support, not a confirmed diagnosis. It analyses only the information submitted by the user and does not connect to an ECU or OBD-II adapter.

---

### Production Build

```bash
npm run build
npm run preview
```

---

## Deployment

The Vite frontend can be deployed as a static site. The Python diagnostic API must be deployed separately as a Python web service; configure the frontend's `VITE_DIAGNOSTIC_API_URL` and the backend's `FRONTEND_ORIGINS` for the deployed domains. An LLM provider key is optional and belongs only on the backend.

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

- **No Direct Vehicle Connection**: The browser telemetry is simulated. The backend can analyse scan results entered by a user, but it does not retrieve data from a real CAN bus or ELM327 Bluetooth/USB OBD-II adapter.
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
