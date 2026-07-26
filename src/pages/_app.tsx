import type { AppProps } from 'next/app'
import { lora, ibmPlexMono } from '@/lib/fonts'
import { ThemeProvider } from '@/components/theme-provider'
import '@/styles/globals.css'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider>
      <div className={`${lora.variable} ${ibmPlexMono.variable} font-serif`}>
        <Component {...pageProps} />
      </div>
    </ThemeProvider>
  )
}
