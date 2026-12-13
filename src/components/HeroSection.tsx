import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react"
import Image from "next/image"

import { Button } from "@/components/ui/button"
import { profile } from "@/content/profile"

const profiles = [
  { label: "Google Scholar", href: profile.links.googleScholar },
  { label: "PhilPeople", href: profile.links.philPeople },
]

export function HeroSection() {
  return (
    <section id="top" className="bg-hero py-8 text-foreground sm:py-12">
      <div className="site-shell grid grid-cols-[1fr_26%] items-center gap-x-3 gap-y-5 sm:grid-cols-[1fr_30%] sm:gap-x-10 lg:grid-cols-[1fr_28%] lg:gap-x-20">
        <div className="min-w-0 sm:self-end">
          <p className="flex flex-wrap gap-x-2 text-[0.6875rem] font-medium uppercase leading-relaxed tracking-widest text-quantum sm:tracking-[0.14em]">
            Physics PhD researcher
            <span aria-hidden="true" className="hidden sm:inline">·</span>
            <span className="max-sm:w-full">{profile.affiliation}</span>
          </p>
          <h1 className="mt-3 font-serif text-[clamp(1.8rem,9.5vw,3.5rem)] font-normal leading-none tracking-[-0.035em] sm:mt-5 sm:text-[clamp(3rem,6.2vw,5.5rem)]">
            {profile.name}
          </h1>
        </div>
        <div className="relative col-start-2 row-start-1 aspect-[4/5] overflow-hidden rounded-xl ring-1 ring-border/70 sm:row-span-2 sm:aspect-[10/11]">
          <Image
            src={profile.portrait}
            alt="Portrait of Wisdom Benson"
            fill
            preload
            sizes="(max-width: 640px) 26vw, (max-width: 1200px) 30vw, 332px"
            className="object-cover object-[50%_12%] max-sm:origin-[50%_8%] max-sm:scale-150"
          />
        </div>
        <div className="col-span-full min-w-0 sm:col-span-1 sm:self-start">
          <p className="max-w-[60ch] text-base leading-relaxed sm:text-lg sm:leading-8">
            I study zinc oxide quantum dots using first-principles calculations and Raman spectroscopy.
            I also write about value, agency, and the limits of scientific models.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-primary sm:mt-7 sm:justify-start sm:gap-7">
            <Button size="lg" className="h-11 rounded-full sm:px-6" asChild>
              <a href="#research">
                Research <ArrowDown data-icon="inline-end" aria-hidden="true" />
              </a>
            </Button>
            <a href="#publications" className="inline-flex min-h-11 items-center underline underline-offset-4">Publications</a>
            <a href={profile.resume} download className="inline-flex min-h-11 items-center underline underline-offset-4">CV (PDF)</a>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.8125rem] font-medium text-primary sm:mt-4 sm:gap-x-6 sm:text-sm">
            <a href="/thought-lab/" className="inline-flex min-h-9 items-center gap-1 hover:underline">
              Essays <ArrowRight className="size-3.5" aria-hidden="true" />
            </a>
            {profiles.map(({ label, href }) => (
              <a key={href} href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1 hover:underline">
                {label} <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
