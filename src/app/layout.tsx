import type { Metadata } from "next"

import { ThemeProvider } from "@/components/theme-provider"

import "@fontsource-variable/plus-jakarta-sans"
import "@fontsource/newsreader/latin-400.css"
import "@fontsource/newsreader/latin-400-italic.css"
import "@fontsource/newsreader/latin-500.css"
import "@fontsource/newsreader/latin-500-italic.css"
import "@fontsource/newsreader/latin-600.css"
import "@fontsource/newsreader/latin-600-italic.css"

import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL("https://wisdombenson.github.io"),
  title: {
    default: "Wisdom Benson — Quantum Physics & Philosophy",
    template: "%s — Wisdom Benson",
  },
  description:
    "Wisdom Benson studies quantum materials with first-principles methods and writes on value, personhood, and metaphysical structure.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Wisdom Benson — Quantum Physics & Philosophy",
    description: "Research across quantum materials, computation, spectroscopy, and philosophical metaphysics.",
    images: ["/assets/social-preview.png"],
    type: "website",
  },
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  )
}
