import { useCallback, useEffect, useRef, useState } from 'react'

export type CameraStatus = 'idle' | 'requesting' | 'ready' | 'error'

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [status, setStatus] = useState<CameraStatus>('idle')
  const [error, setError] = useState<string | null>(null)
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([])
  const [activeDeviceId, setActiveDeviceId] = useState<string | null>(null)

  const attachStream = useCallback(async (stream: MediaStream) => {
    const video = videoRef.current
    if (video) {
      video.srcObject = stream
      await video.play().catch(() => undefined)
    }
  }, [])

  const enumerateDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return
    const allDevices = await navigator.mediaDevices.enumerateDevices()
    setDevices(allDevices.filter((device) => device.kind === 'videoinput'))
  }, [])

  const start = useCallback(async () => {
    setError(null)

    if (typeof window === 'undefined') return
    if (!window.isSecureContext) {
      setStatus('error')
      setError('Camera access requires HTTPS or localhost.')
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus('error')
      setError('This browser does not support camera access.')
      return
    }

    setStatus('requesting')
    try {
      let stream: MediaStream
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: 'environment' },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        })
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'environment' },
        })
      }

      streamRef.current = stream
      await attachStream(stream)
      const track = stream.getVideoTracks()[0]
      setActiveDeviceId(track?.getSettings().deviceId ?? null)
      await enumerateDevices()
      setStatus('ready')
    } catch (cameraError) {
      const name = cameraError instanceof DOMException ? cameraError.name : ''
      setStatus('error')
      if (name === 'NotAllowedError') {
        setError('Camera permission was denied. Allow camera access and try again.')
      } else if (name === 'NotFoundError' || name === 'OverconstrainedError') {
        setError('No compatible camera was found.')
      } else {
        setError('The camera could not be started.')
      }
    }
  }, [attachStream, enumerateDevices])

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setActiveDeviceId(null)
    setStatus('idle')
  }, [])

  const switchCamera = useCallback(async (deviceId: string) => {
    if (!navigator.mediaDevices?.getUserMedia) return
    setStatus('requesting')
    setError(null)
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } },
      })
      streamRef.current?.getTracks().forEach((track) => track.stop())
      streamRef.current = nextStream
      await attachStream(nextStream)
      setActiveDeviceId(deviceId)
      setStatus('ready')
    } catch {
      setStatus(streamRef.current ? 'ready' : 'error')
      setError('That camera could not be selected.')
    }
  }, [attachStream])

  useEffect(() => () => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
  }, [])

  return {
    videoRef,
    status,
    error,
    devices,
    activeDeviceId,
    start,
    stop,
    switchCamera,
  }
}
