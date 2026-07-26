import Image from 'next/image'
import mirellaPhoto from '@assets/Mirella.jpg'

/** Nome canônico da autora — fonte única para bylines e bio. */
export const AUTHOR_NAME = 'Mirella Ferreira de Oliveira'

/**
 * Foto da autora (Mirella). Decorativa por padrão — o nome sempre aparece ao
 * lado, então o `alt` fica vazio para não duplicar na leitura de tela.
 * Usa `next/image` para otimizar a foto de origem (retrato grande) no serve.
 */
export function AuthorAvatar({
  size = 28,
  className = '',
}: {
  size?: number
  className?: string
}) {
  return (
    <Image
      src={mirellaPhoto}
      alt=""
      aria-hidden
      width={size}
      height={size}
      placeholder="blur"
      className={`flex-none rounded-full object-cover ${className}`}
      style={{ width: size, height: size }}
    />
  )
}
