"use client"

import { ArrowUpRight, ZoomIn } from "lucide-react"
import { useRef } from "react"

import { ResearchPlateImage } from "@/components/research-plate-image"

import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export function FigureZoom({
  src,
  fallbackSrc,
  alt,
  title,
  caption,
  height,
}: {
  src: string
  fallbackSrc: string
  alt: string
  title: string
  caption: string
  height: number
}) {
  const panel = useRef<HTMLDivElement>(null)

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`Enlarge figure: ${title}`}
          className="group absolute inset-0 flex cursor-zoom-in items-start justify-end rounded-lg text-sm font-medium text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="inline-flex min-h-11 items-center gap-1.5 group-hover:underline">
            <ZoomIn className="size-4" aria-hidden="true" />
            Enlarge figure
          </span>
        </button>
      </DialogTrigger>
      <DialogContent
        ref={panel}
        className="editorial-panel max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)_auto_auto] overflow-y-auto bg-card sm:max-w-4xl [@media(max-height:32rem)]:grid-rows-[auto_auto_auto_auto]"
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          panel.current?.focus({ preventScroll: true })
        }}
      >
        <DialogHeader className="pr-8">
          <DialogTitle className="font-serif text-xl font-medium leading-snug">{title}</DialogTitle>
        </DialogHeader>
        <div className="flex min-h-0 max-h-[62dvh] items-center justify-center rounded-xl bg-card p-2 [@media(max-height:32rem)]:min-h-[min(40dvh,12rem)]">
          <ResearchPlateImage
            src={src}
            fallbackSrc={fallbackSrc}
            alt={alt}
            width={1400}
            height={height}
            sizes="(max-width: 900px) 100vw, 850px"
            className="h-auto max-h-full w-auto max-w-full object-contain"
          />
        </div>
        <DialogDescription className="leading-relaxed">{caption}</DialogDescription>
        <Button variant="outline" size="sm" className="justify-self-center rounded-full" asChild>
          <a href={fallbackSrc} target="_blank" rel="noreferrer">
            Open full-resolution image <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
          </a>
        </Button>
      </DialogContent>
    </Dialog>
  )
}
