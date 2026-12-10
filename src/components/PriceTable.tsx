import type { CSSProperties, Ref } from 'react'
import {
  type Asset,
  type Fee,
  formatArea,
  formatMoney,
  formatPercent,
  isCtxd,
  parseVN,
  priceColor,
  rowAmount,
  totals,
} from '../lib/pricing'

// Inline styles để khi copy sang Excel/Word vẫn giữ nguyên viền, màu và căn lề.
const border = '1px solid #000'
const base: CSSProperties = {
  border,
  padding: '6px 8px',
  fontFamily: '"Times New Roman", Times, serif',
  fontSize: '16px',
  color: '#000',
  verticalAlign: 'middle',
  // Làm nét chữ thường dày hơn một chút; ô đậm dùng stroke lớn hơn ở `strong`.
  WebkitTextStroke: '0.4px currentColor',
}
// Times New Roman chỉ có tối đa weight 700; thêm text-stroke để nét đậm rõ hơn trên web/PNG.
// Excel/Word bỏ qua text-stroke nhưng vẫn giữ bold.
const strong: CSSProperties = { fontWeight: 700, WebkitTextStroke: '0.5px currentColor' }
const head: CSSProperties = { ...base, ...strong, fontSize: '17px', textAlign: 'center' }
const center: CSSProperties = { ...base, textAlign: 'center' }
const left: CSSProperties = { ...base, textAlign: 'left' }
const right: CSSProperties = { ...base, textAlign: 'right', whiteSpace: 'nowrap' }

const noBorder: CSSProperties = { ...base, border: 'none' }
const BANK_COLOR = '#1f3fe0'

interface Props {
  assets: Asset[]
  fee: Fee
  tableRef?: Ref<HTMLTableElement>
}

export function PriceTable({ assets, fee, tableRef }: Props) {
  const { total, rounded } = totals(assets)
  const feeAmount = parseVN(fee.amount)

  return (
    <table
      ref={tableRef}
      style={{ borderCollapse: 'collapse', width: '100%', minWidth: '900px', background: '#fff' }}
    >
      <colgroup>
        <col style={{ width: '5%' }} />
        <col style={{ width: '22%' }} />
        <col style={{ width: '20%' }} />
        <col style={{ width: '13%' }} />
        <col style={{ width: '10%' }} />
        <col style={{ width: '14%' }} />
        <col style={{ width: '16%' }} />
      </colgroup>
      <thead>
        <tr>
          <th
            colSpan={7}
            style={{ ...head, background: '#ffff4d', fontSize: '28px', padding: '10px', border: 'none', WebkitTextStroke: '0.8px currentColor' }}
          >
            GIÁ SƠ BỘ
          </th>
        </tr>
        <tr>
          <th colSpan={7} style={{ ...base, border: 'none', height: '18px', padding: 0 }} />
        </tr>
        <tr>
          <th rowSpan={2} style={head}>Stt</th>
          <th rowSpan={2} style={head}>Tên tài sản</th>
          <th rowSpan={2} style={head}>Mục đích sử dụng đất</th>
          <th rowSpan={2} style={head}>Diện tích<br />(m2)</th>
          <th rowSpan={2} style={{ ...head, whiteSpace: 'nowrap' }}>CLSDCL %</th>
          <th colSpan={2} style={head}>Giá trị thị trường</th>
        </tr>
        <tr>
          <th style={head}>Đơn giá<br />(Đồng)</th>
          <th style={head}>Thành tiền<br />(Đồng)</th>
        </tr>
      </thead>
      <tbody>
        {assets.map((asset, assetIndex) =>
          asset.rows.map((row, rowIndex) => {
            const area = parseVN(row.area)
            const price = parseVN(row.unitPrice)
            const clsdcl = isCtxd(row.purpose) ? parseVN(row.clsdcl) : null
            const amount = rowAmount(row)
            return (
              <tr key={row.id} style={{ height: '56px' }}>
                {rowIndex === 0 && (
                  <>
                    <td rowSpan={asset.rows.length} style={center}>{assetIndex + 1}</td>
                    <td rowSpan={asset.rows.length} style={{ ...center, lineHeight: 1.45 }}>
                      {asset.name}
                    </td>
                  </>
                )}
                <td style={left}>{row.purpose}</td>
                <td style={right}>{area === null ? '' : formatArea(area)}</td>
                <td style={right}>{clsdcl === null ? '' : formatPercent(clsdcl)}</td>
                <td style={{ ...right, ...strong, fontSize: '17px', color: priceColor(row.purpose) }}>
                  {price === null ? '' : formatMoney(price)}
                </td>
                <td style={right}>{amount === null ? '' : formatMoney(amount)}</td>
              </tr>
            )
          }),
        )}
        <tr>
          <td style={base} />
          <td style={{ ...center, ...strong, fontSize: '15px' }}>Tổng cộng</td>
          <td style={base} />
          <td style={base} />
          <td style={base} />
          <td style={base} />
          <td style={{ ...right, ...strong, fontSize: '15px' }}>{formatMoney(total)}</td>
        </tr>
        <tr>
          <td colSpan={5} style={center}>Làm tròn</td>
          <td style={base} />
          <td style={{ ...right, ...strong, fontSize: '17px' }}>{formatMoney(rounded)}</td>
        </tr>
        {fee.enabled && (
          <>
            <tr>
              <td colSpan={7} style={{ ...noBorder, height: '24px', padding: 0 }} />
            </tr>
            <tr style={{ height: '40px' }}>
              <td style={noBorder} />
              <td style={{ ...center, color: BANK_COLOR }}>{fee.bank}</td>
              <td colSpan={3} style={noBorder} />
              <td style={{ ...noBorder, textAlign: 'left' }}>Phí</td>
              <td style={{ ...noBorder, ...strong, fontSize: '17px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                {feeAmount === null ? '' : formatMoney(feeAmount)}
              </td>
            </tr>
          </>
        )}
      </tbody>
    </table>
  )
}
