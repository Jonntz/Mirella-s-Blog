import type { AppProps } from 'next/app'
import Head from 'next/head'
import { lora, ibmPlexMono } from '@/lib/fonts'
import { ThemeProvider } from '@/components/theme-provider'
import '@/styles/globals.css'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider>
      {/* Viewport via next/head (não no _document): deduplica com a tag padrão do Next. */}
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div className={`${lora.variable} ${ibmPlexMono.variable} font-serif`}>
        <Component {...pageProps} />
      </div>
    </ThemeProvider>
  )
}
