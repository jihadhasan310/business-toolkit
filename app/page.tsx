import Link from "next/link"
import { Button } from "@/components/ui/button"
import ToolCard from "@/components/ToolCard"

const tools = [
  {
    title: "Invoice Generator",
    description: "Create professional invoices with auto-numbering and PDF export.",
    icon: "📄",
    href: "/invoice",
  },
  {
    title: "Receipt Maker",
    description: "Generate clean receipts for any transaction instantly.",
    icon: "🧾",
    href: "/receipt",
  },
  {
    title: "Expense Tracker",
    description: "Track and categorize all your business expenses.",
    icon: "💰",
    href: "/expenses",
  },
  {
    title: "Profit Calculator",
    description: "Calculate profit and margin from revenue and costs.",
    icon: "📊",
    href: "/profit",
  },
  {
    title: "Break-Even Calculator",
    description: "Find out how many units you need to sell to break even.",
    icon: "⚖️",
    href: "/breakeven",
  },
  {
    title: "Simple CRM",
    description: "Manage contacts, companies, and notes in one place.",
    icon: "👥",
    href: "/crm",
  },
]

export default function HomePage() {
  return (
    <div className="space-y-16">
      {/* Hero */}
      <section className="text-center py-16 space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
          Free Business Tools That Work Offline
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto">
          No login. No limits. No tracking. Your data stays on your device.
        </p>
        <div className="pt-4">
          <Link href="/invoice">
            <Button size="lg" className="text-base px-8">
              Get Started
            </Button>
          </Link>
        </div>
      </section>

      {/* Tools Grid */}
      <section>
        <h2 className="text-2xl font-bold text-center mb-8">All Tools</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tools.map((tool) => (
            <ToolCard key={tool.href} {...tool} />
          ))}
        </div>
      </section>

      {/* SEO Content */}
      <section className="max-w-2xl mx-auto text-center space-y-4 text-muted-foreground text-sm">
        <h2 className="text-xl font-semibold text-foreground">Why Business Toolkit?</h2>
        <p>
          Business Toolkit is a completely free, open-source suite of business tools that works
          entirely offline. No accounts, no subscriptions, no data collection. Everything runs in
          your browser and saves to your device using localStorage.
        </p>
        <p>
          Perfect for freelancers, small business owners, and anyone who needs quick access to
          invoicing, expense tracking, profit calculations, and contact management without the
          bloat of enterprise software.
        </p>
      </section>
    </div>
  )
}
