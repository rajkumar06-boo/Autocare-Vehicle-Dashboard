import { useState, type FormEvent } from 'react';
import { AlertTriangle, BrainCircuit, LoaderCircle, Search } from 'lucide-react';
import {
  analyzeDiagnostics,
  DiagnosticResponse,
  DtcStatus,
} from '../services/diagnosticApi';

const CODE_PATTERN = /^[PBCU][0-9A-F]{4}$/;

export function DiagnosticAssistant() {
  const [codesInput, setCodesInput] = useState('');
  const [codeStatus, setCodeStatus] = useState<DtcStatus>('current');
  const [symptomsInput, setSymptomsInput] = useState('');
  const [result, setResult] = useState<DiagnosticResponse | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setResult(null);

    const codes = [...new Set(
      codesInput
        .split(/[\\s,;]+/)
        .map((code) => code.trim().toUpperCase())
        .filter(Boolean)
    )];

    const invalidCodes = codes.filter((code) => !CODE_PATTERN.test(code));
    if (invalidCodes.length > 0) {
      setError(`Check these code(s): ${invalidCodes.join(', ')}. Enter standard five-character OBD-II codes, such as P0300.`);
      return;
    }

    const symptoms = symptomsInput
      .split(/[\\n;]+/)
      .map((symptom) => symptom.trim())
      .filter(Boolean);

    if (codes.length === 0 && symptoms.length === 0) {
      setError('Enter at least one diagnostic trouble code or symptom.');
      return;
    }

    setIsLoading(true);
    try {
      const response = await analyzeDiagnostics({
        source: 'user_reported',
        dtcs: codes.map((code) => ({ code, status: codeStatus })),
        symptoms,
      });
      setResult(response);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not reach the diagnostic backend. Check that the Python API is running.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#5B7BFF]/20 bg-[#111522] p-6 sm:p-7 space-y-5">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-[#000D57] p-2.5 text-[#B7C5FF]">
          <BrainCircuit className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h3 className="font-display text-base font-semibold text-white">AutoCare Diagnostic Assistant</h3>
          <p className="mt-1 text-xs leading-relaxed text-neutral-400">
            Enter codes from a scan tool and describe the symptoms. The Python engine will correlate the supplied evidence and suggest the next checks.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="diagnostic-codes" className="block text-xs font-medium text-neutral-300">
            OBD-II trouble codes
          </label>
          <textarea
            id="diagnostic-codes"
            value={codesInput}
            onChange={(event) => setCodesInput(event.target.value)}
            placeholder="Example: P0300, P0171"
            rows={3}
            className="w-full resize-y rounded-lg border border-white/10 bg-[#0D0D0D] px-3 py-2.5 text-sm text-white placeholder:text-neutral-600 focus:border-[#5B7BFF] focus:outline-none"
          />
          <p className="text-[11px] text-neutral-500">Separate multiple codes with commas, spaces, or new lines.</p>
        </div>

        <div className="space-y-2">
          <label htmlFor="diagnostic-status" className="block text-xs font-medium text-neutral-300">
            Code status
          </label>
          <select
            id="diagnostic-status"
            value={codeStatus}
            onChange={(event) => setCodeStatus(event.target.value as DtcStatus)}
            className="w-full rounded-lg border border-white/10 bg-[#0D0D0D] px-3 py-2.5 text-sm text-white focus:border-[#5B7BFF] focus:outline-none"
          >
            <option value="current">Current</option>
            <option value="pending">Pending</option>
            <option value="permanent">Permanent</option>
            <option value="unknown">Unknown</option>
          </select>
          <label htmlFor="diagnostic-symptoms" className="block pt-1 text-xs font-medium text-neutral-300">
            Vehicle symptoms
          </label>
          <textarea
            id="diagnostic-symptoms"
            value={symptomsInput}
            onChange={(event) => setSymptomsInput(event.target.value)}
            placeholder="Example: rough idle, hesitation under acceleration"
            rows={2}
            className="w-full resize-y rounded-lg border border-white/10 bg-[#0D0D0D] px-3 py-2.5 text-sm text-white placeholder:text-neutral-600 focus:border-[#5B7BFF] focus:outline-none"
          />
        </div>

        <div className="md:col-span-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[11px] text-neutral-500">
            Use actual scan-tool results where possible. Simulated dashboard alerts are not real DTCs.
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-[#5B7BFF]/40 bg-[#000D57] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#10247C] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Search className="h-4 w-4" aria-hidden="true" />
            )}
            {isLoading ? 'Analysing...' : 'Analyse diagnostics'}
          </button>
        </div>
      </form>

      {error && (
        <div role="alert" className="rounded-lg border border-red-400/20 bg-red-950/20 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4 border-t border-white/[0.08] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-white">Diagnostic assessment</h4>
            <span className={`rounded-full px-3 py-1 text-[11px] font-medium ${
              result.urgency === 'urgent'
                ? 'bg-red-500/15 text-red-300'
                : result.urgency === 'prompt_inspection'
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'bg-neutral-700/50 text-neutral-300'
            }`}>
              {result.urgency.replaceAll('_', ' ')}
            </span>
          </div>
          <p className="text-sm leading-relaxed text-neutral-200">{result.explanation}</p>
          <p className="text-[11px] text-neutral-500">
            Explanation mode: {result.explanation_mode === 'llm' ? 'AI-assisted' : 'deterministic fallback'}
          </p>

          {result.findings.map((finding, index) => (
            <article key={`${finding.code ?? finding.title}-${index}`} className="rounded-xl border border-white/[0.08] bg-[#0D0D0D] p-4 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {finding.severity === 'critical' && <AlertTriangle className="h-4 w-4 text-red-400" aria-hidden="true" />}
                {finding.code && <span className="font-mono text-xs font-semibold text-[#AFC0FF]">{finding.code}</span>}
                <span className="text-sm font-medium text-white">{finding.title}</span>
                <span className="ml-auto text-[10px] uppercase tracking-wide text-neutral-500">{finding.severity}</span>
              </div>
              <p className="text-xs text-neutral-400">{finding.evidence}</p>
              <p className="text-xs leading-relaxed text-neutral-200">{finding.interpretation}</p>
              {finding.possible_causes && finding.possible_causes.length > 0 && (
                <div>
                  <p className="mb-1 text-[11px] font-semibold text-neutral-400">Possible causes — not confirmed</p>
                  <ul className="list-disc space-y-1 pl-5 text-xs text-neutral-300">
                    {finding.possible_causes.map((cause) => <li key={cause}>{cause}</li>)}
                  </ul>
                </div>
              )}
              {finding.next_checks && finding.next_checks.length > 0 && (
                <div>
                  <p className="mb-1 text-[11px] font-semibold text-neutral-400">Next checks</p>
                  <ol className="list-decimal space-y-1 pl-5 text-xs text-neutral-300">
                    {finding.next_checks.map((check) => <li key={check}>{check}</li>)}
                  </ol>
                </div>
              )}
            </article>
          ))}

          {result.correlations.length > 0 && (
            <div className="rounded-xl border border-[#5B7BFF]/20 bg-[#000D57]/20 p-4">
              <h5 className="text-xs font-semibold text-[#C7D2FF]">Code correlations</h5>
              {result.correlations.map((item) => (
                <div key={item.title} className="mt-2">
                  <p className="text-xs font-medium text-white">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-neutral-300">{item.interpretation}</p>
                </div>
              ))}
            </div>
          )}

          <ul className="list-disc space-y-1 pl-5 text-[11px] text-neutral-500">
            {result.limitations.map((limitation) => <li key={limitation}>{limitation}</li>)}
          </ul>
        </div>
      )}
    </section>
  );
}
