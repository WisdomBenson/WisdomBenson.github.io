"use client"

import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Download, GraduationCap } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { conferences, education, experience, profile } from "@/content/profile"

const learningRecords = [
  {
    title: "CUDA Programming and Scientific GPU Computing",
    summary: "AI-assisted learning · December 2026 · Six-month curriculum",
    detail: "Final project: a GPU phonon eigensolver and a validated matrix-free benchmark on SDSC Expanse.",
    href: "/assets/certificates/cuda-scientific-gpu-learning-2026.pdf",
  },
  {
    title: "OCaml Programming: Beginner to Advanced",
    summary: "Self-directed learning with ChatGPT · December 2026 · 180 lessons",
    detail: "Topics included functional programming, modules and functors, numerical algorithms, testing, and CUDA interoperability.",
    href: "/assets/certificates/ocaml-programming-learning-2026.pdf",
  },
]

const toolkitGroups = [
  {
    category: "First-Principles & DFT",
    items: ["Quantum ESPRESSO", "WEST / PDEP-GW", "SIESTA"],
  },
  {
    category: "Scientific Computing",
    items: ["Python", "C++", "MATLAB"],
  },
  {
    category: "HPC & Typesetting",
    items: ["SDSC Expanse", "LaTeX"],
  },
  {
    category: "AI-Assisted Programming",
    items: ["Rust", "CUDA", "OCaml"],
  },
  {
    category: "App Development (CryptoTrackAI)",
    items: ["React", "TypeScript", "React Native", "Electron", "REST API integration", "Cypress testing"],
  },
] as const

const recognitions = [
  {
    label: "Peer Reviewer, Journal of Physics and Chemistry of Solids",
    period: "December 2026",
    certificate: "/assets/certificates/elsevier-jpcs-reviewer-recognition-2026.pdf",
  },
  {
    label: "APS Student Ambassador",
    period: "2025–2026 cohort",
    certificate: "/assets/certificates/aps-student-ambassador-2025-2026.pdf",
  },
  {
    label: "APS Student Ambassador",
    period: "2026–2027 cohort",
    certificate: "/assets/certificates/aps-student-ambassador-2026-2027.pdf",
  },
  { label: "APS Advocacy Champion", period: "2025–present" },
  {
    label: "Optica Reviewer Certification Course",
    period: "2026",
    certificate: "/assets/certificates/optica-reviewer-certification-2026.pdf",
  },
  { label: "NCCU International Student Award", period: "2024" },
  { label: "MSc Physics with Honors", period: "2024" },
  { label: "BSc Physics with Honors", period: "2021" },
] as const

function TimelineList({
  items,
}: {
  items: ReadonlyArray<{ period: string; school?: string; degree?: string; role?: string; place?: string; detail: string }>
}) {
  return (
    <ol className="divide-y divide-border/80 border-b border-border/80">
      {items.map((item) => (
        <li
          key={`${item.period}-${item.degree ?? item.role}`}
          className="grid gap-2 py-6 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-x-6 lg:grid-cols-[8.5rem_minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-x-10"
        >
          <p className="pt-1 font-mono text-xs text-muted-foreground">{item.period}</p>
          <div>
            <h3 className="font-serif text-xl font-medium leading-snug text-foreground">
              {item.degree ?? item.role}
            </h3>
            <p className="mt-1 text-sm font-medium text-quantum">{item.school ?? item.place}</p>
          </div>
          <p className="text-sm leading-6 text-muted-foreground sm:col-start-2 lg:col-start-auto">
            {item.detail}
          </p>
        </li>
      ))}
    </ol>
  )
}

export function CVTimeline() {
  return (
    <section id="cv" className="py-9 sm:py-16">
      <div className="site-shell">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-serif text-3xl font-normal leading-tight tracking-[-0.015em] sm:text-5xl">
            Curriculum vitae
          </h2>
          <Button variant="outline" className="h-11 rounded-full px-5" asChild>
            <a href={profile.resume} download>
              <Download data-icon="inline-start" aria-hidden="true" />
              Download CV (PDF)
            </a>
          </Button>
        </div>
        <nav aria-label="CV shortcuts" className="mt-3 flex flex-wrap gap-x-5 text-sm font-medium text-primary">
          <a href="#recognition" className="inline-flex min-h-10 items-center underline underline-offset-4">Recognition &amp; certificates</a>
          <a href="#professional-development" className="inline-flex min-h-10 items-center underline underline-offset-4">Professional development</a>
          <a href="#toolkit" className="inline-flex min-h-10 items-center underline underline-offset-4">Toolkit</a>
        </nav>

        <Tabs defaultValue="experience" className="mt-5 min-w-0 flex-col">
          <TabsList
            variant="line"
            className="h-auto w-full flex-wrap justify-start gap-x-4 gap-y-2 border-b sm:gap-x-7 border-border/80 px-0 pb-3 pt-0"
          >
            <TabsTrigger
              value="experience"
              className="h-9 flex-none rounded-none border-0 px-0 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground after:inset-x-0 data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:after:bottom-0 data-[state=active]:after:h-[2px] data-[state=active]:after:bg-primary data-[state=active]:after:opacity-100"
            >
              <BriefcaseBusiness data-icon="inline-start" aria-hidden="true" /> Experience
            </TabsTrigger>
            <TabsTrigger
              value="education"
              className="h-9 flex-none rounded-none border-0 px-0 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground after:inset-x-0 data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:after:bottom-0 data-[state=active]:after:h-[2px] data-[state=active]:after:bg-primary data-[state=active]:after:opacity-100"
            >
              <GraduationCap data-icon="inline-start" aria-hidden="true" /> Education
            </TabsTrigger>
            <TabsTrigger
              value="conferences"
              className="h-9 flex-none rounded-none border-0 px-0 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground after:inset-x-0 data-[state=active]:font-semibold data-[state=active]:text-primary data-[state=active]:after:bottom-0 data-[state=active]:after:h-[2px] data-[state=active]:after:bg-primary data-[state=active]:after:opacity-100"
            >
              <CalendarDays data-icon="inline-start" aria-hidden="true" /> Conferences
            </TabsTrigger>
          </TabsList>

          <TabsContent value="experience" className="mt-0">
            <TimelineList items={experience} />
          </TabsContent>
          <TabsContent value="education" className="mt-0">
            <TimelineList items={education} />
          </TabsContent>
          <TabsContent value="conferences" className="mt-0">
            <div className="divide-y divide-border/80 border-b border-border/80">
              {conferences.map((conference) => (
                <article
                  key={`${conference.year}-${conference.title}`}
                  className="grid gap-3 py-6 sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:items-start sm:gap-x-6"
                >
                  <span className="pt-1 font-mono text-xs font-medium text-quantum">{conference.year}</span>
                  <div>
                    <p className="text-[0.68rem] uppercase tracking-[0.12em] text-muted-foreground">
                      {conference.venue}
                    </p>
                    <h3 className="mt-1.5 max-w-3xl font-serif text-lg font-medium leading-snug text-foreground sm:text-xl">
                      {conference.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">{conference.detail}</p>
                  </div>
                  {"href" in conference && conference.href ? (
                    <a
                      href={conference.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 pt-1 text-xs font-medium text-primary underline decoration-primary/35 underline-offset-4 transition-colors hover:decoration-primary"
                    >
                      Source <ArrowUpRight className="size-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </article>
              ))}
            </div>
          </TabsContent>
        </Tabs>

        <section aria-labelledby="professional-development" className="mt-12">
          <h3 id="professional-development" className="eyebrow text-muted-foreground">Professional development</h3>
          <div className="mt-4 divide-y divide-border border-y border-border">
            {learningRecords.map((record) => (
              <article key={record.href} className="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                <div>
                  <h4 className="font-serif text-xl font-medium text-foreground">{record.title}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">{record.summary}</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{record.detail}</p>
                </div>
                <a
                  href={record.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-primary underline underline-offset-4"
                >
                  Learning record (PDF)<span className="sr-only"> for {record.title}</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-12 grid gap-10 md:grid-cols-2 md:gap-14">
          <div>
            <h3 id="toolkit" className="eyebrow text-muted-foreground">Computational toolkit</h3>
            <dl className="mt-5 space-y-4">
              {toolkitGroups.map((group) => (
                <div key={group.category} className="grid gap-1.5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:items-baseline">
                  <dt className="text-xs font-medium text-muted-foreground">{group.category}</dt>
                  <dd className="flex flex-wrap gap-1.5">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-surface px-2.5 py-1 text-xs font-medium text-foreground"
                      >
                        {skill}
                      </span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-8">
              <h4 className="text-sm font-semibold text-foreground">GPU computing projects</h4>
              <ul className="mt-2 space-y-2 text-sm leading-6 text-muted-foreground">
                <li><span className="font-medium text-foreground">Completed:</span> Built and validated a double-precision CUDA phonon eigensolver and matrix-free benchmark for a diatomic test chain on SDSC Expanse.</li>
                <li><span className="font-medium text-foreground">Planned dissertation work:</span> Validate imported ZnO/ZnS DFPT eigenpairs, quantify core, interface, and surface contributions, and compare modes with experimental Raman data.</li>
              </ul>
            </div>
          </div>

          <div>
            <h3 id="recognition" className="eyebrow text-muted-foreground">Recognition &amp; certificates</h3>
            <ul className="mt-4 divide-y divide-border border-y border-border text-sm leading-6 text-muted-foreground">
              {recognitions.map((recognition) => (
                <li key={`${recognition.label}-${recognition.period}`} className="py-2.5">
                  {"certificate" in recognition ? (
                    <a
                      href={recognition.certificate}
                      target="_blank"
                      rel="noreferrer"
                      className="group block font-medium text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {recognition.label}
                      <span className="mt-0.5 flex flex-wrap items-baseline gap-x-3 text-[0.8125rem] font-normal text-muted-foreground">
                        {recognition.period}
                        <span className="inline-flex items-center gap-1 text-primary underline decoration-primary/40 underline-offset-4 group-hover:decoration-primary">
                          Certificate (PDF) <ArrowUpRight className="size-3.5" aria-hidden="true" />
                        </span>
                      </span>
                    </a>
                  ) : (
                    <span>
                      <span className="font-medium text-foreground">{recognition.label}</span> · {recognition.period}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
