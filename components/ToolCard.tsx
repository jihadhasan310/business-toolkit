import Link from "next/link"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

interface ToolCardProps {
  title: string
  description: string
  icon: string
  href: string
}

export default function ToolCard({ title, description, icon, href }: ToolCardProps) {
  return (
    <Link href={href}>
      <Card className="h-full hover:bg-muted/50 border-2 cursor-pointer">
        <CardHeader>
          <div className="text-3xl mb-2">{icon}</div>
          <CardTitle className="text-lg">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
      </Card>
    </Link>
  )
}
