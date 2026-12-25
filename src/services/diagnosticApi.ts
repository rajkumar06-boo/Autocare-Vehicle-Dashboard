export type DtcStatus = 'current' | 'pending' | 'permanent' | 'unknown';

export interface DiagnosticRequest {
  source: 'obd_scan' | 'user_reported' | 'simulation';
  dtcs: Array<{ code: string; status: DtcStatus }>;
  symptoms: string[];
}

export interface DiagnosticFinding {
  kind: string;
  code?: string | null;
  status?: string;
  title: string;
  system?: string;
  severity: 'critical' | 'warning' | 'info';
  evidence: string;
  interpretation: string;
  possible_causes?: string[];
  next_checks?: string[];
}

export interface DiagnosticResponse {
  source: string;
  summary: string;
  urgency: 'urgent' | 'prompt_inspection' | 'insufficient_data';
  findings: DiagnosticFinding[];
  correlations: Array<{ title: string; interpretation: string }>;
  limitations: string[];
  explanation: string;
  explanation_mode: string;
}

const API_BASE_URL = (
  import.meta.env.VITE_DIAGNOSTIC_API_URL as string | undefined
)?.replace(/\/$/, '') || 'http://127.0.0.1:8000';

export async function analyzeDiagnostics(
  payload: DiagnosticRequest
): Promise<DiagnosticResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/diagnostics/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = data?.detail;
    throw new Error(
      typeof detail === 'string'
        ? detail
        : `Diagnostic API request failed (${response.status}).`
    );
  }

  return data as DiagnosticResponse;
}
