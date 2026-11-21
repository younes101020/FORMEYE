type Props = {
  phase: 'idle' | 'analyzing' | 'paused'
  canSwitchCamera: boolean
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onStop: () => void
  onSwitchCamera: () => void
  disabled?: boolean
}

export function AnalysisControls({
  phase,
  canSwitchCamera,
  onStart,
  onPause,
  onResume,
  onStop,
  onSwitchCamera,
  disabled,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {phase === 'idle' ? (
        <button
          type="button"
          onClick={onStart}
          disabled={disabled}
          className="min-h-12 flex-1 rounded-xl bg-emerald-300 px-5 py-3 font-bold text-[#101613] shadow-lg shadow-emerald-950/30 disabled:opacity-50"
        >
          Start analysis
        </button>
      ) : (
        <>
          {phase === 'analyzing' ? (
            <button type="button" onClick={onPause} className="min-h-12 flex-1 rounded-xl bg-white/10 px-5 py-3 font-bold text-white">
              Pause
            </button>
          ) : (
            <button type="button" onClick={onResume} className="min-h-12 flex-1 rounded-xl bg-emerald-300 px-5 py-3 font-bold text-[#101613]">
              Resume
            </button>
          )}
          <button type="button" onClick={onStop} className="min-h-12 rounded-xl border border-white/15 px-5 py-3 font-bold text-white">
            Stop
          </button>
        </>
      )}
      {canSwitchCamera && (
        <button
          type="button"
          onClick={onSwitchCamera}
          className="min-h-12 rounded-xl border border-white/15 px-4 py-3 text-sm font-semibold text-white"
        >
          Switch camera
        </button>
      )}
    </div>
  )
}
