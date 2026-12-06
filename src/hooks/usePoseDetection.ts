import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { NormalizedLandmark } from '../lib/exercises/types'
import type { ExerciseId } from '../lib/exercises/definitions'
import { evaluateSquat } from '../lib/exercises/squat'
import { evaluatePushUp } from '../lib/exercises/pushUp'
import { evaluateBenchPress } from '../lib/exercises/benchPress'
import { getVisibleElbowAngle } from '../lib/exercises/armAngles'
import { PressPhaseTracker } from '../lib/exercises/pressPhase'
import { evaluateOverheadPress } from '../lib/exercises/overheadPress'
import { evaluateDeadlift, getDeadliftAngles } from '../lib/exercises/deadlift'
import { DeadliftPhaseTracker } from '../lib/exercises/deadliftPhase'
import { evaluateLunge, getLungeAngles } from '../lib/exercises/lunge'
import { LungePhaseTracker } from '../lib/exercises/lungePhase'
import { evaluateKettlebellSwing, getKettlebellSwingAngles } from '../lib/exercises/kettlebellSwing'
import { KettlebellSwingPhaseTracker } from '../lib/exercises/kettlebellSwingPhase'
import { evaluateGobletSquat } from '../lib/exercises/gobletSquat'
import {
  evaluateRomanianDeadlift,
  getRomanianDeadliftAngles,
} from '../lib/exercises/romanianDeadlift'
import { RomanianDeadliftPhaseTracker } from '../lib/exercises/romanianDeadliftPhase'
import { FeedbackEngine, type FeedbackState } from '../lib/feedback/feedbackEngine'

type PoseStatus = 'idle' | 'loading' | 'analyzing' | 'error'

type PoseLandmarkerLike = {
  detectForVideo: (
    video: HTMLVideoElement,
    timestamp: number,
  ) => { landmarks: NormalizedLandmark[][] }
  close: () => void
}

type UsePoseDetectionOptions = {
  videoRef: RefObject<HTMLVideoElement | null>
  exercise: ExerciseId
  enabled: boolean
  paused: boolean
  onFeedback: (feedback: FeedbackState) => void
  onStatusChange?: (status: PoseStatus) => void
}

export function usePoseDetection({
  videoRef,
  exercise,
  enabled,
  paused,
  onFeedback,
  onStatusChange,
}: UsePoseDetectionOptions) {
  const landmarkerRef = useRef<PoseLandmarkerLike | null>(null)
  const feedbackEngineRef = useRef(new FeedbackEngine())
  const pressPhaseRef = useRef(new PressPhaseTracker())
  const deadliftPhaseRef = useRef(new DeadliftPhaseTracker())
  const lungePhaseRef = useRef(new LungePhaseTracker())
  const kettlebellSwingPhaseRef = useRef(new KettlebellSwingPhaseTracker())
  const romanianDeadliftPhaseRef = useRef(new RomanianDeadliftPhaseTracker())
  const callbackRef = useRef(onFeedback)
  const statusCallbackRef = useRef(onStatusChange)
  const frameRequestRef = useRef<number | null>(null)
  const inFlightRef = useRef(false)
  const lastVideoTimeRef = useRef(-1)
  const lastInferenceAtRef = useRef(0)
  const [status, setStatus] = useState<PoseStatus>('idle')
  const [error, setError] = useState<string | null>(null)

  callbackRef.current = onFeedback
  statusCallbackRef.current = onStatusChange

  useEffect(() => {
    let cancelled = false

    if (!enabled) {
      landmarkerRef.current?.close()
      landmarkerRef.current = null
      feedbackEngineRef.current.reset()
      pressPhaseRef.current.reset()
      deadliftPhaseRef.current.reset()
      lungePhaseRef.current.reset()
      kettlebellSwingPhaseRef.current.reset()
      romanianDeadliftPhaseRef.current.reset()
      setStatus('idle')
      setError(null)
      return
    }

    setStatus('loading')
    statusCallbackRef.current?.('loading')
    setError(null)

    void (async () => {
      try {
        const vision = await import('@mediapipe/tasks-vision')
        if (cancelled) return
        const filesetResolver = await vision.FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.2.3/wasm',
        )
        if (cancelled) return
        const baseOptions = {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
        }
        let landmarker: Awaited<ReturnType<typeof vision.PoseLandmarker.createFromOptions>>
        try {
          landmarker = await vision.PoseLandmarker.createFromOptions(filesetResolver, {
            baseOptions: { ...baseOptions, delegate: 'GPU' },
            runningMode: 'VIDEO',
            numPoses: 1,
            minPoseDetectionConfidence: 0.5,
            minPosePresenceConfidence: 0.5,
            minTrackingConfidence: 0.5,
          })
        } catch {
          landmarker = await vision.PoseLandmarker.createFromOptions(filesetResolver, {
            baseOptions: { ...baseOptions, delegate: 'CPU' },
            runningMode: 'VIDEO',
            numPoses: 1,
            minPoseDetectionConfidence: 0.5,
            minPosePresenceConfidence: 0.5,
            minTrackingConfidence: 0.5,
          })
        }
        if (cancelled) {
          landmarker.close()
          return
        }
        landmarkerRef.current = landmarker as unknown as PoseLandmarkerLike
        setStatus('analyzing')
        statusCallbackRef.current?.('analyzing')
      } catch {
        if (cancelled) return
        setStatus('error')
        setError('Pose detection could not initialize. Check your connection and try again.')
        statusCallbackRef.current?.('error')
      }
    })()

    return () => {
      cancelled = true
      landmarkerRef.current?.close()
      landmarkerRef.current = null
    }
  }, [enabled])

  useEffect(() => {
    feedbackEngineRef.current.reset()
    pressPhaseRef.current.reset()
    deadliftPhaseRef.current.reset()
    lungePhaseRef.current.reset()
    kettlebellSwingPhaseRef.current.reset()
    romanianDeadliftPhaseRef.current.reset()
  }, [exercise])

  useEffect(() => {
    if (!enabled || paused || status !== 'analyzing') {
      if (frameRequestRef.current !== null) {
        cancelAnimationFrame(frameRequestRef.current)
        frameRequestRef.current = null
      }
      return
    }

    const processFrame = (timestamp: number) => {
      const video = videoRef.current
      const landmarker = landmarkerRef.current
      if (video && landmarker && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        const videoTime = video.currentTime
        if (
          videoTime !== lastVideoTimeRef.current &&
          timestamp - lastInferenceAtRef.current >= 80 &&
          !inFlightRef.current
        ) {
          inFlightRef.current = true
          lastVideoTimeRef.current = videoTime
          lastInferenceAtRef.current = timestamp
          try {
            const result = landmarker.detectForVideo(video, timestamp)
            const landmarks = result.landmarks[0]
            let evaluation
            if (exercise === 'squat') {
              evaluation = evaluateSquat(landmarks)
            } else if (exercise === 'push-up') {
              evaluation = evaluatePushUp(landmarks)
            } else if (exercise === 'bench-press' || exercise === 'overhead-press') {
              const phase = pressPhaseRef.current.update(getVisibleElbowAngle(landmarks))
              evaluation = exercise === 'bench-press'
                ? evaluateBenchPress(landmarks, phase === 'top')
                : evaluateOverheadPress(landmarks, phase)
            } else if (exercise === 'deadlift') {
              const angles = getDeadliftAngles(landmarks)
              const phase = deadliftPhaseRef.current.update(angles, timestamp)
              evaluation = evaluateDeadlift(
                angles,
                phase.phase,
                phase.hipAngleVelocity,
                phase.completedRep,
              )
            } else if (exercise === 'lunge') {
              const angles = getLungeAngles(landmarks)
              const phase = lungePhaseRef.current.update(angles)
              evaluation = evaluateLunge(angles, phase.phase)
            } else if (exercise === 'goblet-squat') {
              evaluation = evaluateGobletSquat(landmarks)
            } else if (exercise === 'romanian-deadlift') {
              const angles = getRomanianDeadliftAngles(landmarks)
              const phase = romanianDeadliftPhaseRef.current.update(angles, timestamp)
              evaluation = evaluateRomanianDeadlift(
                angles,
                phase.phase,
                phase.hipAngleVelocity,
                phase.completedRep,
              )
            } else {
              const angles = getKettlebellSwingAngles(landmarks)
              const phase = kettlebellSwingPhaseRef.current.update(angles, timestamp)
              evaluation = evaluateKettlebellSwing(
                angles,
                phase.phase,
                phase.hipAngleVelocity,
                phase.completedRep,
              )
            }
            callbackRef.current(feedbackEngineRef.current.update(evaluation, Date.now()))
          } finally {
            inFlightRef.current = false
          }
        }
      }
      frameRequestRef.current = requestAnimationFrame(processFrame)
    }

    frameRequestRef.current = requestAnimationFrame(processFrame)
    return () => {
      if (frameRequestRef.current !== null) cancelAnimationFrame(frameRequestRef.current)
      frameRequestRef.current = null
    }
  }, [enabled, exercise, paused, status, videoRef])

  useEffect(() => {
    if (paused) {
      feedbackEngineRef.current.reset()
      pressPhaseRef.current.reset()
      deadliftPhaseRef.current.reset()
      lungePhaseRef.current.reset()
      kettlebellSwingPhaseRef.current.reset()
      romanianDeadliftPhaseRef.current.reset()
    }
  }, [paused])

  return { status, error }
}
