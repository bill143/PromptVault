import type { Metadata } from 'next'
import { ClerkProvider } from '@clerk/nextjs'
import { ToastProvider } from '@/components/ui/Toast'
import './globals.css'

export const metadata: Metadata = {
  title: 'PromptVault — The AI Asset Intelligence Library',
  description:
    "The world's most comprehensive collection of real system prompts, agents, tools, skills, and workflows — extracted from 73+ production AI platforms.",
  keywords: ['AI prompts', 'system prompts', 'AI agents', 'prompt engineering', 'LLM tools'],
  openGraph: {
    title: 'PromptVault — The AI Asset Intelligence Library',
    description: '321+ real AI assets from 73 production platforms. God-tier AI search. Industry-personalized.',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" className="h-full antialiased" data-scroll-behavior="smooth">
        <head>
          <link
            href="https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&family=JetBrains+Mono:wght@400;500&display=swap"
            rel="stylesheet"
          />
        </head>
        <body className="min-h-full bg-[#0a0a0f] text-[#f0eeff]">
          <ToastProvider>{children}</ToastProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}
