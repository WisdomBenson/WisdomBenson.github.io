import type { Metadata } from "next"

import { ThemeProvider } from "@/components/theme-provider"
import "./portfolio-fonts.css"
import "./globals.css"

export const metadata: Metadata = {
  metadataBase: new URL("https://wisdombenson.github.io"),
  title: {
    default: "Wisdom Benson | Physics & Philosophy",
    template: "%s | Wisdom Benson",
  },
  description:
    "Wisdom Benson studies quantum materials with first-principles methods and writes on value, personhood, and metaphysical structure.",
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "Wisdom Benson | Physics & Philosophy",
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
