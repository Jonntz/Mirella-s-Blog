import { Fragment, type ReactNode } from 'react'
import Image from 'next/image'
import type { ContentBlock, RichSpan } from '@/lib/data/types'

function Span({ span }: { span: RichSpan }) {
  let node: ReactNode = span.text
  if (span.code) {
    node = (
      <code className="rounded-sm bg-surface-alt px-1.5 py-0.5 font-mono text-[0.9em]">
        {node}
      </code>
    )
  }
  if (span.bold) node = <strong className="font-semibold">{node}</strong>
  if (span.italic) node = <em>{node}</em>
  if (span.underline) node = <u>{node}</u>
  if (span.strikethrough) node = <s>{node}</s>
  if (span.href) {
    node = (
      <a
        href={span.href}
        className="text-primary underline decoration-accent/60 underline-offset-2 transition-colors hover:decoration-accent"
      >
        {node}
      </a>
    )
  }
  return <>{node}</>
}

function RichText({ spans }: { spans: RichSpan[] }) {
  return (
    <>
      {spans.map((s, i) => (
        <Span key={i} span={s} />
      ))}
    </>
  )
}

function Block({ block }: { block: ContentBlock }) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p className="mb-[26px]">
          <RichText spans={block.rich} />
        </p>
      )
    case 'heading':
      return block.level === 2 ? (
        <h2
          id={block.id}
          className="mb-4 mt-11 scroll-mt-28 text-h2 font-semibold tracking-[-0.01em]"
        >
          {block.text}
        </h2>
      ) : (
        <h3 id={block.id} className="mb-3 mt-8 scroll-mt-28 text-h3 font-semibold">
          {block.text}
        </h3>
      )
    case 'quote':
      return (
        <blockquote className="mb-[26px] border-l-[3px] border-accent py-1 pl-[22px] text-lead italic leading-relaxed text-cafe">
          <RichText spans={block.rich} />
        </blockquote>
      )
    case 'list': {
      const Tag = block.ordered ? 'ol' : 'ul'
      return (
        <Tag
          className={`mb-[26px] space-y-2 pl-6 ${
            block.ordered ? 'list-decimal' : 'list-disc'
          } marker:text-ink-muted`}
        >
          {block.items.map((item, i) => (
            <li key={i} className="pl-1.5">
              <RichText spans={item} />
            </li>
          ))}
        </Tag>
      )
    }
    case 'image':
      return (
        <figure className="my-9">
          <div className="relative aspect-[16/9] overflow-hidden rounded-lg">
            {block.src ? (
              <Image
                src={block.src}
                alt={block.alt}
                fill
                sizes="(max-width: 720px) 100vw, 720px"
                className="object-cover"
              />
            ) : (
              <div className="ph grid h-full w-full place-items-center">
                <span className="rounded-full bg-[var(--chip-bg)] px-3 py-1.5 font-mono text-[11px] text-ink-muted">
                  {block.alt || 'imagem'}
                </span>
              </div>
            )}
          </div>
          {block.caption && (
            <figcaption className="mt-2.5 text-small leading-normal text-ink-muted">
              {block.caption}
            </figcaption>
          )}
        </figure>
      )
    case 'code':
      return (
        <pre className="mb-[26px] overflow-x-auto rounded-lg border border-border bg-surface-alt p-4 font-mono text-small leading-relaxed">
          <code>{block.code}</code>
        </pre>
      )
    case 'divider':
      return <hr className="my-8 border-border" />
    default:
      return null
  }
}

/** Corpo do artigo em Lora — lead (excerpt) + blocos normalizados. */
export function ArticleBody({
  lead,
  blocks,
}: {
  lead?: string
  blocks: ContentBlock[]
}) {
  return (
    <div className="text-body leading-[1.75] text-ink">
      {lead && (
        <p className="mb-[26px] text-lead italic leading-relaxed text-ink-muted text-pretty">
          {lead}
        </p>
      )}
      {blocks.map((block, i) => (
        <Fragment key={i}>
          <Block block={block} />
        </Fragment>
      ))}
    </div>
  )
}
