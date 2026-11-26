import { useCallback, useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { AnalysisControls } from '../components/AnalysisControls'
import { CameraView } from '../components/CameraView'
import { ExerciseSelector } from '../components/ExerciseSelector'
import { FeedbackDisplay } from '../components/FeedbackDisplay'
import { useCamera } from '../hooks/useCamera'
import { usePoseDetection } from '../hooks/usePoseDetection'
import { EXERCISE_DEFINITIONS, type ExerciseId } from '../lib/exercises/definitions'
import type { FeedbackState } from '../lib/feedback/feedbackEngine'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const [exercise, setExercise] = useState<ExerciseId>('squat')
  const [phase, setPhase] = useState<'idle' | 'analyzing' | 'paused'>('idle')
  const [feedback, setFeedback] = useState<FeedbackState>({
    kind: 'neutral',
    message: 'Start the camera to begin.',
    code: null,
  })
  const [poseStatus, setPoseStatus] = useState<'idle' | 'loading' | 'analyzing' | 'error'>('idle')
  const selectedExercise = EXERCISE_DEFINITIONS[exercise]

  const camera = useCamera()
  const handleFeedback = useCallback((next: FeedbackState) => setFeedback(next), [])
  const handlePoseStatus = useCallback((next: 'idle' | 'loading' | 'analyzing' | 'error') => {
    setPoseStatus(next)
  }, [])

  const pose = usePoseDetection({
    videoRef: camera.videoRef,
    exercise,
    enabled: phase !== 'idle' && camera.status === 'ready',
    paused: phase === 'paused',
    onFeedback: handleFeedback,
    onStatusChange: handlePoseStatus,
  })

  useEffect(() => {
    if (camera.status === 'error') setPhase('idle')
  }, [camera.status])

  const handleStart = () => {
    setPhase('analyzing')
    setFeedback({ kind: 'neutral', message: 'Initializing camera and pose detection...', code: null })
    void camera.start()
  }

  const handleStop = () => {
    setPhase('idle')
    setPoseStatus('idle')
    setFeedback({ kind: 'neutral', message: 'Start the camera to begin.', code: null })
    camera.stop()
  }

  const handleSwitchCamera = () => {
    if (camera.devices.length < 2) return
    const currentIndex = camera.devices.findIndex((device) => device.deviceId === camera.activeDeviceId)
    const nextIndex = currentIndex >= 0 ? (currentIndex + 1) % camera.devices.length : 1
    const nextDevice = camera.devices[nextIndex]
    if (nextDevice) void camera.switchCamera(nextDevice.deviceId)
  }

  const hasCameraError = camera.status === 'error'
  const hasPoseError = pose.status === 'error'
  const isLoading =
    camera.status === 'requesting' ||
    (camera.status === 'ready' && phase === 'analyzing' && poseStatus === 'loading')
  const showCamera = camera.status === 'ready' || camera.status === 'requesting'

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      <header className="mb-5 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-emerald-300/75">Live form check</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">Formeye</h1>
        </div>
        <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white/60">
          On-device
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="relative min-h-[31rem] overflow-hidden rounded-[1.75rem] border border-white/10 bg-black/35 shadow-2xl sm:min-h-[38rem]">
          {showCamera ? (
            <CameraView videoRef={camera.videoRef} />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center px-8 text-center">
              <div className="max-w-xs">
                <div className="mx-auto mb-5 h-20 w-20 rounded-full border border-emerald-300/20 bg-emerald-300/5 p-5">
                  <svg viewBox="0 0 80 80" aria-hidden="true" className="h-full w-full text-emerald-300">
                    <circle cx="40" cy="18" r="10" fill="currentColor" />
                    <path d="M40 30c-14 0-23 9-23 24v10h12V54c0-7 4-12 11-12s11 5 11 12v10h12V54c0-15-9-24-23-24Z" fill="currentColor" />
                  </svg>
                </div>
                <h2 className="text-xl font-bold text-white">Set up {selectedExercise.cameraAngle.toLowerCase()}</h2>
                <p className="mt-2 text-sm leading-6 text-white/55">
                  {selectedExercise.setup}
                </p>
              </div>
            </div>
          )}

          <div className="absolute inset-x-3 bottom-3 sm:inset-x-5 sm:bottom-5">
            <FeedbackDisplay
              feedback={feedback}
              isLoading={isLoading}
              isPaused={phase === 'paused'}
              hasError={hasCameraError || hasPoseError}
              isAnalyzing={phase === 'analyzing' && camera.status === 'ready'}
            />
          </div>
        </section>

        <aside className="flex flex-col gap-4 rounded-[1.75rem] border border-white/10 bg-white/[0.035] p-4 sm:p-5">
          <ExerciseSelector
            selected={exercise}
            onChange={setExercise}
            disabled={phase !== 'idle'}
          />

          <section className="rounded-2xl border border-white/8 bg-black/10 p-4">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/45">Camera position</p>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-300/10 text-emerald-300">
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" />
                  <circle cx="12" cy="12" r="2" />
                  <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
                </svg>
              </span>
              <div>
                <p className="font-semibold text-white">{selectedExercise.cameraAngle}</p>
                <p className="mt-1 text-sm leading-5 text-white/50">{selectedExercise.setup}</p>
                {selectedExercise.assessmentNote && (
                  <p className="mt-2 text-xs leading-5 text-white/35">
                    {selectedExercise.assessmentNote}
                  </p>
                )}
              </div>
            </div>
          </section>

          {(camera.error || pose.error) && (
            <div className="rounded-2xl border border-red-300/20 bg-red-950/25 p-4 text-sm text-red-100" role="alert">
              {camera.error || pose.error}
            </div>
          )}

          <div className="mt-auto">
            <AnalysisControls
              phase={phase}
              canSwitchCamera={camera.devices.length > 1 && camera.status === 'ready'}
              onStart={handleStart}
              onPause={() => setPhase('paused')}
              onResume={() => setPhase('analyzing')}
              onStop={handleStop}
              onSwitchCamera={handleSwitchCamera}
              disabled={camera.status === 'requesting'}
            />
          </div>

          <p className="text-center text-xs leading-5 text-white/35">
            Guidance is not medical or coaching advice. Stop if you feel pain.
          </p>
        </aside>
      </div>
    </main>
  )
}
