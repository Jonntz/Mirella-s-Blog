import { useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import Image, { type StaticImageData } from 'next/image'
import { Check, Copy } from 'lucide-react'
import { canonicalUrl } from '@/lib/site'
import whatsappIcon from '@assets/whatsapp.png'
import instagramIcon from '@assets/instagram.png'
import facebookIcon from '@assets/facebook.png'
import twitterIcon from '@assets/twitter.png'
import linkedinIcon from '@assets/linkedin.png'

type Network = {
  key: string
  label: string
  icon: StaticImageData
  /** Rótulo acessível (a ação varia: compartilhar link vs. abrir perfil). */
  aria: (label: string) => string
  href: (ctx: { url: string; title: string }) => string
}

const enc = encodeURIComponent

// Ordem definida pela autora: WhatsApp · Instagram · Facebook · Twitter · LinkedIn.
const NETWORKS: Network[] = [
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    icon: whatsappIcon,
    aria: (l) => `Compartilhar no ${l}`,
    href: ({ url, title }) => `https://wa.me/?text=${enc(`${title} ${url}`)}`,
  },

  {
    key: 'facebook',
    label: 'Facebook',
    icon: facebookIcon,
    aria: (l) => `Compartilhar no ${l}`,
    href: ({ url }) => `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`,
  },
  {
    key: 'twitter',
    label: 'Twitter',
    icon: twitterIcon,
    aria: (l) => `Compartilhar no ${l}`,
    href: ({ url, title }) =>
      `https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(url)}`,
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    icon: linkedinIcon,
    aria: (l) => `Compartilhar no ${l}`,
    href: ({ url }) => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(url)}`,
  },
]

function useShare(title: string) {
  // Derivada da rota atual (não capturada no mount): entre dois posts o Next
  // reaproveita a mesma instância da página, e uma URL guardada uma vez só
  // ficava presa no primeiro post aberto. É a mesma URL do og:url.
  const router = useRouter()
  const url = canonicalUrl(router.asPath)
  const [copied, setCopied] = useState(false)

  const items = useMemo(
    () => NETWORKS.map((n) => ({ ...n, resolvedHref: n.href({ url, title }) })),
    [url, title]
  )

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      /* clipboard indisponível */
    }
  }

  return { items, copied, copy }
}

/** Badge de rede social — a própria imagem circular é o botão. */
function ShareBadge({
  href,
  label,
  icon,
  dim,
}: {
  href: string
  label: string
  icon: StaticImageData
  dim: number
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="rounded-full outline-offset-2 transition-transform duration-200 ease-apple hover:scale-[1.08]"
    >
      <Image
        src={icon}
        alt=""
        aria-hidden
        width={dim}
        height={dim}
        className="rounded-full ring-1 ring-ink/10 dark:ring-white/15"
        style={{ width: dim, height: dim }}
      />
    </a>
  )
}

/** Rail vertical sticky (desktop). */
export function ShareRail({ title }: { title: string }) {
  const { items, copied, copy } = useShare(title)
  return (
    <aside className="sticky top-[120px] hidden flex-col items-center gap-3 self-start lg:flex">
      <span
        className="mb-1 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted"
        style={{ writingMode: 'vertical-rl' }}
      >
        compartilhar
      </span>
      {items.map((n) => (
        <ShareBadge
          key={n.key}
          href={n.resolvedHref}
          label={n.aria(n.label)}
          icon={n.icon}
          dim={44}
        />
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Link copiado' : 'Copiar link'}
        title={copied ? 'Link copiado' : 'Copiar link'}
        className="grid h-11 w-11 place-items-center rounded-full border border-border bg-surface text-cafe transition-colors hover:border-accent hover:text-primary"
      >
        {copied ? (
          <Check className="h-4 w-4 text-success" aria-hidden />
        ) : (
          <Copy className="h-4 w-4 text-accent" aria-hidden />
        )}
      </button>
    </aside>
  )
}

/** Linha horizontal (mobile). */
export function ShareRow({ title }: { title: string }) {
  const { items, copied, copy } = useShare(title)
  return (
    <div className="flex flex-wrap items-center gap-2.5 lg:hidden">
      <span className="mr-1 text-caption font-medium uppercase tracking-[0.02em] text-ink-muted">
        Compartilhar
      </span>
      {items.map((n) => (
        <ShareBadge
          key={n.key}
          href={n.resolvedHref}
          label={n.aria(n.label)}
          icon={n.icon}
          dim={40}
        />
      ))}
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Link copiado' : 'Copiar link'}
        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-small text-cafe transition-colors hover:border-accent"
      >
        {copied ? (
          <Check className="h-4 w-4 text-success" aria-hidden />
        ) : (
          <Copy className="h-4 w-4 text-accent" aria-hidden />
        )}
        {copied ? 'Copiado!' : 'Copiar link'}
      </button>
    </div>
  )
}
