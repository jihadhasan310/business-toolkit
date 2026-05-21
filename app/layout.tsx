import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import Navbar from "@/components/Navbar"

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
})

export const metadata: Metadata = {
  title: "Business Toolkit — Free Offline Business Tools",
  description:
    "Free offline business tools: Invoice Generator, Receipt Maker, Expense Tracker, Profit Calculator, Break-Even Analysis, and CRM. No login, no limits, no tracking.",
  keywords: [
    "free invoice generator",
    "offline business tools",
    "receipt maker",
    "expense tracker",
    "profit calculator",
    "break even calculator",
    "simple crm",
    "no login tools",
    "free business software",
  ],
  openGraph: {
    title: "Business Toolkit — Free Offline Business Tools",
    description: "No login. No limits. No tracking. Works 100% offline.",
    type: "website",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} h-full`} suppressHydrationWarning>
      <head>
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://business-toolkit.vercel.app" />
        <link rel="manifest" href="/manifest.json" />
        <meta name="theme-color" content="#000000" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "Business Toolkit",
              description:
                "Free offline business tools: Invoice Generator, Receipt Maker, Expense Tracker, Profit Calculator, Break-Even Analysis, and CRM.",
              url: "https://business-toolkit.vercel.app",
              applicationCategory: "BusinessApplication",
              operatingSystem: "Any",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground antialiased">
        <Navbar />
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-6">{children}</main>
        <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground">
          <p>Built with Next.js • Open Source • Works 100% Offline</p>
          <p className="mt-2">
            Support this project:{" "}
            <code className="bg-muted px-2 py-0.5 rounded text-xs break-all">
              0xab4Cc09b8a24ffFbfCDe698f7e508c9c0869d7D4
            </code>
            <span className="ml-1 text-xs">(ETH / BNB / Multichain)</span>
          </p>
        </footer>
      </body>
    </html>
  )
}
