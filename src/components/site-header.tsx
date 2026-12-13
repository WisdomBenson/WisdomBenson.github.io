"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { profile } from "@/content/profile"
import { cn } from "@/lib/utils"

const navigation: { label: string; mobileLabel?: string; href: string }[] = [
  { label: "Research", mobileLabel: "Research figures", href: "/#research" },
  { label: "Publications", href: "/#publications" },
  { label: "Essays", href: "/thought-lab/" },
  { label: "CV", mobileLabel: "CV & recognition", href: "/#cv" },
]

export function SiteHeader() {
  // Native fragments move the keyboard’s next Tab stop to the linked section.
  const pathname = usePathname()
  const SectionLink = pathname === "/" ? "a" : Link
  const currentFor = (href: string) => {
    if (href !== "/thought-lab/") return undefined
    if (pathname === "/thought-lab" || pathname === href) return "page"
    return pathname.startsWith(href) ? "location" : undefined
  }
  const [open, setOpen] = useState(false)
  const desktopNav = useRef<HTMLElement>(null)
  const followingLink = useRef(false)

  useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia("(min-width: 64rem)")
    function closeOnDesktop() {
      if (desktop.matches) setOpen(false)
    }
    desktop.addEventListener("change", closeOnDesktop)
    return () => desktop.removeEventListener("change", closeOnDesktop)
  }, [open])

  return (
    <header className="sticky top-0 z-40 border-b border-border/75 bg-background/88 backdrop-blur-md">
      <div className="site-shell flex h-[4.25rem] items-center justify-between gap-2 sm:gap-6">
        <SectionLink href="/#top" className="group flex min-w-0 items-center gap-3 max-[360px]:gap-1.5" aria-label="Wisdom Benson, home">
          <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary text-[0.64rem] font-semibold tracking-tight text-primary-foreground transition-transform group-hover:-rotate-2 max-[360px]:size-7">
            {profile.mark}
          </span>
          <span className="min-w-0 leading-tight">
            <span className="block truncate font-serif text-[1.05rem] font-medium tracking-[-0.01em] text-foreground max-[360px]:text-[0.9375rem]">
              {profile.name}
            </span>
            <span className="hidden truncate text-[0.58rem] uppercase tracking-[0.16em] text-muted-foreground sm:block">
              Physics · Philosophy
            </span>
          </span>
        </SectionLink>

        <nav ref={desktopNav} className="hidden items-center gap-7 lg:flex" aria-label="Primary navigation">
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={currentFor(item.href)}
              className={cn(
                "text-sm font-medium transition-colors underline-offset-8 hover:text-primary hover:underline focus-visible:underline active:underline",
                currentFor(item.href) ? "text-primary underline" : "text-muted-foreground",
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            className="h-9 rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 max-[360px]:px-3"
            asChild
          >
            <SectionLink href="/#contact">Contact</SectionLink>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="size-10 lg:hidden" aria-label="Open navigation">
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="right"
              className="overflow-y-auto border-l border-border bg-background"
              onCloseAutoFocus={(event) => {
                if (followingLink.current) {
                  followingLink.current = false
                  event.preventDefault()
                } else if (desktopNav.current?.offsetWidth) {
                  event.preventDefault()
                  desktopNav.current.querySelector("a")?.focus()
                }
              }}
            >
              <SheetHeader className="border-b border-border/80 px-6 py-6">
                <SheetTitle className="font-serif text-xl font-medium">{profile.name}</SheetTitle>
                <SheetDescription>{profile.descriptor}</SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col px-3 py-2" aria-label="Mobile navigation">
                {navigation.map((item) => (
                  <SheetClose key={item.href} asChild>
                    <a
                      href={item.href}
                      onClick={(event) => {
                        followingLink.current = !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                      }}
                      aria-current={currentFor(item.href)}
                      className={cn(
                        "flex min-h-12 items-center border-b border-border/60 px-3 text-base font-medium transition-colors hover:text-primary underline-offset-4",
                        currentFor(item.href) ? "text-primary underline" : "text-foreground",
                      )}
                    >
                      {item.mobileLabel ?? item.label}
                    </a>
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <a href={profile.resume} download className="flex min-h-12 items-center px-3 font-semibold text-primary hover:underline">
                    Download CV (PDF)
                  </a>
                </SheetClose>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
