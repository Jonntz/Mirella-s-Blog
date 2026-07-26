const MONTHS_PT = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

const MONTHS_PT_SHORT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
]

function parts(iso: string): { d: number; m: number; y: number } {
  const [y, m, d] = iso.split('-').map(Number)
  return { d, m: m - 1, y }
}

/** "18 de julho, 2026" — usado em hero e cabeçalho do post. */
export function formatDateLong(iso: string): string {
  const { d, m, y } = parts(iso)
  return `${d} de ${MONTHS_PT[m]}, ${y}`
}

/** "18 jul 2026" — usado nos cards. */
export function formatDateShort(iso: string): string {
  const { d, m, y } = parts(iso)
  return `${d} ${MONTHS_PT_SHORT[m]} ${y}`
}

/** "9 min de leitura" (long) ou "9 min" (short). */
export function formatReadingTime(minutes: number, long = false): string {
  return long ? `${minutes} min de leitura` : `${minutes} min`
}
