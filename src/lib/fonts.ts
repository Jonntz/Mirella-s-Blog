import { Lora, IBM_Plex_Mono } from 'next/font/google'

// Lora — família única da interface (design-system §3).
export const lora = Lora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  display: 'swap',
  variable: '--font-lora',
})

// IBM Plex Mono — labels mono, kbd (⌘K), captions técnicas do protótipo.
export const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  display: 'swap',
  variable: '--font-mono',
})
