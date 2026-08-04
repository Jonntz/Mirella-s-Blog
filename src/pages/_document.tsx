import { Html, Head, Main, NextScript } from 'next/document'
import { themeInitScript } from '@/components/theme-provider'

export default function Document() {
  return (
    <Html lang="pt-BR" data-scroll-behavior="smooth">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#800000" />
      </Head>
      <body>
        {/* Anti-FOUC: define data-theme antes da pintura. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
