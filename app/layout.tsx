import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import Navbar from "@/components/Navbar"
import Footer from "@/components/Footer"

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
    description: "No login. No limits. No tracking. Works offline.",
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
        <Footer />
      </body>
    </html>
  )
}
