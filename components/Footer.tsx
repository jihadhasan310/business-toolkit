"use client"

import { useState } from "react"
import { Copy, Check } from "lucide-react"

const WALLET_ADDRESS = "0xab4Cc09b8a24ffFbfCDe698f7e508c9c0869d7D4"

export default function Footer() {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(WALLET_ADDRESS).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <footer className="border-t border-border py-6 text-center text-sm text-muted-foreground space-y-2">
      <p>Built with Next.js • Open Source • Works Offline</p>
      <div className="flex items-center justify-center gap-2 flex-wrap">
        <span>Donate (ETH/BNB/Multichain):</span>
        <code className="bg-muted px-2 py-0.5 rounded text-xs break-all">{WALLET_ADDRESS}</code>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2 py-0.5 text-xs border rounded hover:bg-muted cursor-pointer"
          type="button"
        >
          {copied ? (
            <>
              <Check className="h-3 w-3" /> Copied
            </>
          ) : (
            <>
              <Copy className="h-3 w-3" /> Copy
            </>
          )}
        </button>
      </div>
    </footer>
  )
}
