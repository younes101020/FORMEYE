import type { FeedbackState } from '../lib/feedback/feedbackEngine'

type Props = {
  feedback: FeedbackState
  isLoading: boolean
  isPaused: boolean
  hasError: boolean
  isAnalyzing: boolean
}

export function FeedbackDisplay({ feedback, isLoading, isPaused, hasError, isAnalyzing }: Props) {
  let kind = feedback.kind
  let message = feedback.message

  if (hasError) {
    kind = 'neutral'
    message = 'Camera or pose detection is unavailable.'
  } else if (isLoading) {
    kind = 'neutral'
    message = 'Initializing camera and pose detection...'
  } else if (isPaused) {
    kind = 'neutral'
    message = 'Analysis paused.'
  } else if (!isAnalyzing) {
    kind = 'neutral'
    message = 'Start the camera to begin.'
  }

  const styles =
    kind === 'positive'
      ? 'border-emerald-300/35 bg-emerald-950/85 text-emerald-50'
      : kind === 'correction'
        ? 'border-amber-300/40 bg-[#2d2515]/95 text-amber-50'
        : 'border-white/12 bg-[#101613]/90 text-white'

  return (
    <div
      className={`rounded-2xl border px-4 py-3 text-center shadow-2xl backdrop-blur-md ${styles}`}
      role="status"
      aria-live="polite"
    >
      <p className="text-xs font-bold uppercase tracking-[0.16em] opacity-70">
        {kind === 'positive' ? 'Good form' : kind === 'correction' ? 'Form correction' : 'Status'}
      </p>
      <p className="mt-1 text-lg font-semibold leading-tight">{message}</p>
    </div>
  )
}
