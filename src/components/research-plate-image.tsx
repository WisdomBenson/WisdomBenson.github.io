"use client"

import Image, { type ImageProps } from "next/image"
import { useState } from "react"

export function ResearchPlateImage({
  src,
  alt,
  fallbackSrc,
  ...props
}: Omit<ImageProps, "src" | "onError"> & { src: string; fallbackSrc: string }) {
  const [failedSrc, setFailedSrc] = useState<string>()

  return (
    <Image
      {...props}
      alt={alt}
      src={failedSrc === src ? fallbackSrc : src}
      onError={() => setFailedSrc(src)}
    />
  )
}
