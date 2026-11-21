import type { RefObject } from 'react'

type Props = {
  videoRef: RefObject<HTMLVideoElement | null>
}

export function CameraView({ videoRef }: Props) {
  return (
    <video
      ref={videoRef}
      className="h-full w-full object-cover"
      muted
      playsInline
      autoPlay
      aria-label="Live camera feed"
    />
  )
}
