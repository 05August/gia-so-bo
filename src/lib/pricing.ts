export interface LandRow {
  id: string
  purpose: string
  area: string
  unitPrice: string
  /** Chất lượng sử dụng còn lại (%), chỉ dùng cho CTXD */
  clsdcl: string
}

export interface Asset {
  id: string
  name: string
  rows: LandRow[]
}

export interface Fee {
  enabled: boolean
  bank: string
  amount: string
}

export const DEFAULT_BANK = 'Agribank'

const LAND_TYPES = ['Đất ODT', 'Đất ONT', 'Đất CLN', 'Đất SKC', 'Đất LUC']

/** Hành lang lộ giới / hành lang giao thông: đơn giá tô đỏ. */
const CORRIDOR_CODES = ['HLLG', 'HLGT']

/** Mỗi loại đất có thêm biến thể "thuộc HLLG" và "thuộc HLGT"; riêng CTXD thì không có. */
export const PURPOSE_PRESETS = [
  ...LAND_TYPES.flatMap((type) => [type, ...CORRIDOR_CODES.map((code) => `${type} thuộc ${code}`)]),
  'CTXD',
]

export const PRICE_COLORS = {
  red: '#e0201b',
  pink: '#e83ee8',
  green: '#3a9a4a',
  black: '#000000',
} as const

const hasCode = (purpose: string, codes: string[]) =>
  codes.some((code) => new RegExp(`(^|[^A-Z])${code}([^A-Z]|$)`).test(purpose.toUpperCase()))

export const isCtxd = (purpose: string) => hasCode(purpose, ['CTXD'])

/** CTXD luôn đen; HLLG/HLGT kiểm tra trước mã đất vì "Đất CLN thuộc HLLG" cũng chứa mã CLN. */
export function priceColor(purpose: string): string {
  if (isCtxd(purpose)) return PRICE_COLORS.black
  if (CORRIDOR_CODES.some((code) => purpose.toUpperCase().includes(code))) return PRICE_COLORS.red
  if (hasCode(purpose, ['ONT', 'ODT'])) return PRICE_COLORS.pink
  if (hasCode(purpose, ['CLN', 'SKC', 'LUC'])) return PRICE_COLORS.green
  return PRICE_COLORS.black
}

/** Đọc số kiểu Việt Nam: dấu chấm phân cách hàng nghìn, dấu phẩy là thập phân. */
export function parseVN(input: string): number | null {
  const cleaned = input.trim().replace(/\s|%/g, '').replace(/\./g, '').replace(',', '.')
  if (cleaned === '') return null
  const value = Number(cleaned)
  return Number.isFinite(value) ? value : null
}

const areaFormat = new Intl.NumberFormat('vi-VN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
const moneyFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 })
const percentFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 })

export const formatArea = (n: number) => areaFormat.format(n)
export const formatMoney = (n: number) => moneyFormat.format(Math.round(n))
export const formatPercent = (n: number) => `${percentFormat.format(n)}%`

export function rowAmount(row: LandRow): number | null {
  const area = parseVN(row.area)
  const price = parseVN(row.unitPrice)
  if (area === null || price === null) return null
  if (!isCtxd(row.purpose)) return area * price
  const clsdcl = parseVN(row.clsdcl)
  return clsdcl === null ? null : (area * price * clsdcl) / 100
}

export function totals(assets: Asset[]) {
  const total = assets
    .flatMap((asset) => asset.rows)
    .reduce((sum, row) => sum + (rowAmount(row) ?? 0), 0)
  return { total, rounded: Math.round(total / 1000) * 1000 }
}

export const newId = () => crypto.randomUUID()

export const emptyRow = (): LandRow => ({ id: newId(), purpose: '', area: '', unitPrice: '', clsdcl: '' })

export const emptyAsset = (): Asset => ({ id: newId(), name: '', rows: [emptyRow()] })
