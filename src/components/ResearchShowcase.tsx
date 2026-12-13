import { FigureZoom } from "@/components/figure-zoom"
import { ResearchPlateImage } from "@/components/research-plate-image"
import { CardDetails } from "@/components/card-details"
import { Reveal } from "@/components/reveal"

const evidenceFigures = [
  {
    plate: "Plate 01",
    heading: "ZnO surface passivation",
    title: "ZnO Quantum Dot Coordinate Map & Orbital Passivation Model",
    src: "/assets/zno-qd-coordinate-map-1400.webp",
    fallbackSrc: "/assets/zno-qd-coordinate-map-1400.png",
    height: 1572,
    note: "Use the dashed row and column guides to locate the labeled coordinates in each panel.",
    alt: "Four-panel coordinate map comparing hydroxyl- and acetate-passivated zinc oxide quantum dots",
    caption:
      "xy-projected coordinate indexing for ligand-passivated ZnO quantum dots under OH-low, OH-high, acetate-low, and acetate-high surface models. Dashed guides mark schematic row and column indices; selected labels report indices derived from the SCF coordinates.",
  },
  {
    plate: "Plate 02",
    heading: "Raman spectrum at 488 nm",
    title: "Raman Spectrum under 488 nm Excitation",
    src: "/assets/raman-spectrum-488nm-rt-1400.webp",
    fallbackSrc: "/assets/raman-spectrum-488nm-rt-1400.png",
    height: 955,
    note: "Compare peak positions along the Raman shift axis and relative intensities on the vertical axis.",
    alt: "Raman spectrum of zinc oxide quantum dots under 488 nanometer excitation, plotted as intensity against Raman shift",
    caption:
      "Raman intensity in arbitrary units for ZnO quantum dots under 488 nm excitation. The plotted range extends to 1,200 cm⁻¹.",
  },
] as const

export function ResearchShowcase() {
  return (
    <section id="research" className="surface-band py-7 sm:py-10">
      <div className="site-shell">
        <p className="eyebrow text-quantum">Selected research</p>
        <h2 className="mt-2 font-serif text-3xl font-normal leading-tight tracking-[-0.02em] sm:text-5xl">
          Zinc oxide quantum dots
        </h2>
        <div className="mt-4 grid gap-8 lg:grid-cols-2 lg:gap-10">
          {evidenceFigures.map((figure) => (
            <Reveal key={figure.plate} className="h-full min-w-0">
              <figure data-slot="evidence-figure" className="flex h-full flex-col border-t border-border">
                <div className="relative">
                  <span className="flex min-h-11 items-center font-mono text-xs uppercase tracking-widest text-quantum">
                    {figure.plate}
                  </span>
                  <h3 className="mb-3 font-serif text-xl font-medium leading-snug sm:text-2xl">
                    {figure.heading}
                  </h3>
                  <div className="relative overflow-hidden rounded-lg bg-card lg:aspect-[4/3]">
                    <ResearchPlateImage
                      src={figure.src}
                      fallbackSrc={figure.fallbackSrc}
                      alt={figure.alt}
                      width={1400}
                      height={figure.height}
                      sizes="(max-width: 1023px) 100vw, 48vw"
                      className="h-auto w-full object-contain p-2 lg:h-full"
                    />
                    <span aria-hidden="true" className="pointer-events-none absolute inset-px rounded-[inherit] ring-1 ring-border/50" />
                  </div>
                  <FigureZoom {...figure} />
                </div>
                <figcaption className="flex flex-1 flex-col pt-4">
                  <p className="mb-4 text-sm leading-6 text-muted-foreground">{figure.caption}</p>
                  <div className="mt-auto">
                    <CardDetails label="Figure notes">{figure.note}</CardDetails>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <p className="mt-8 max-w-[78ch] text-base leading-7 text-muted-foreground">
          I use density functional theory (DFT) and the GW approximation to study finite ZnO systems.
          I also study how composition affects the optical response of lead–tin alloy perovskites.
        </p>
      </div>
    </section>
  )
}
