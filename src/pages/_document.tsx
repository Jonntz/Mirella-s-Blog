import { Html, Head, Main, NextScript } from 'next/document'
import { themeInitScript } from '@/components/theme-provider'

export default function Document() {
  return (
    <Html lang="pt-BR">
      <Head />
      <body>
        {/* Anti-FOUC: define data-theme antes da pintura. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
