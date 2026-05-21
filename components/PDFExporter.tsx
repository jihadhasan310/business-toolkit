"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import jsPDF from "jspdf"

interface PDFExporterProps {
  elementId: string
  filename: string
  buttonText?: string
}

export default function PDFExporter({ elementId, filename, buttonText = "Export PDF" }: PDFExporterProps) {
  const [loading, setLoading] = useState(false)

  async function handleExport() {
    setLoading(true)
    try {
      const element = document.getElementById(elementId)
      if (!element) {
        alert("Nothing to export")
        setLoading(false)
        return
      }

      // Dynamic import html2canvas to avoid SSR issues
      const html2canvasModule = await import("html2canvas")
      const html2canvas = html2canvasModule.default

      // Clone element to avoid rendering issues
      const clone = element.cloneNode(true) as HTMLElement
      clone.style.width = element.offsetWidth + "px"
      clone.style.position = "absolute"
      clone.style.left = "-9999px"
      clone.style.top = "0"
      document.body.appendChild(clone)

      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: "#ffffff",
        logging: false,
        width: element.offsetWidth,
        height: element.offsetHeight,
      })

      document.body.removeChild(clone)

      const imgData = canvas.toDataURL("image/png")
      const pdf = new jsPDF("p", "mm", "a4")
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width
      const pageHeight = pdf.internal.pageSize.getHeight()

      // Handle multi-page if content is taller than one page
      if (pdfHeight <= pageHeight) {
        pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight)
      } else {
        let heightLeft = pdfHeight
        let position = 0
        pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight)
        heightLeft -= pageHeight
        while (heightLeft > 0) {
          position -= pageHeight
          pdf.addPage()
          pdf.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight)
          heightLeft -= pageHeight
        }
      }

      pdf.save(`${filename}.pdf`)
    } catch (error) {
      console.error("PDF export failed:", error)
      // Fallback: open print dialog
      const element = document.getElementById(elementId)
      if (element) {
        const printWindow = window.open("", "_blank")
        if (printWindow) {
          printWindow.document.write(`
            <html><head><title>${filename}</title>
            <style>body{font-family:sans-serif;padding:40px;color:#000;}</style>
            </head><body>${element.innerHTML}</body></html>
          `)
          printWindow.document.close()
          printWindow.print()
        }
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button onClick={handleExport} disabled={loading} variant="outline" className="gap-2">
      <Download className="h-4 w-4" />
      {loading ? "Generating..." : buttonText}
    </Button>
  )
}
