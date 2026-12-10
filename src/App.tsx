import { useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import { AssetForm } from './components/AssetForm'
import { FeeForm } from './components/FeeForm'
import { PriceTable } from './components/PriceTable'
import { type Asset, DEFAULT_BANK, type Fee, PURPOSE_PRESETS, emptyAsset } from './lib/pricing'
import './App.css'

type Status = { kind: 'ok' | 'error'; text: string } | null

function tableToTsv(table: HTMLTableElement): string {
  return Array.from(table.rows)
    .map((tr) => Array.from(tr.cells).map((td) => td.innerText.replace(/\s*\n\s*/g, ' ').trim()).join('\t'))
    .join('\n')
}

export default function App() {
  const [assets, setAssets] = useState<Asset[]>(() => [emptyAsset()])
  const [fee, setFee] = useState<Fee>({ enabled: false, bank: DEFAULT_BANK, amount: '' })
  const [status, setStatus] = useState<Status>(null)
  const [busy, setBusy] = useState(false)
  const tableRef = useRef<HTMLTableElement>(null)

  const updateAsset = (id: string, next: Asset) => setAssets((prev) => prev.map((a) => (a.id === id ? next : a)))

  async function downloadPng() {
    if (!tableRef.current) return
    setBusy(true)
    try {
      const dataUrl = await toPng(tableRef.current, { pixelRatio: 2, backgroundColor: '#ffffff' })
      const link = document.createElement('a')
      link.download = 'gia-so-bo.png'
      link.href = dataUrl
      link.click()
      setStatus({ kind: 'ok', text: 'Đã tải ảnh gia-so-bo.png' })
    } catch {
      setStatus({ kind: 'error', text: 'Không tạo được ảnh, anh thử lại giúp em.' })
    } finally {
      setBusy(false)
    }
  }

  async function copyTable() {
    const table = tableRef.current
    if (!table) return
    const html = `<html><body>${table.outerHTML}</body></html>`
    try {
      await navigator.clipboard.write([
        new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([tableToTsv(table)], { type: 'text/plain' }),
        }),
      ])
      setStatus({ kind: 'ok', text: 'Đã copy bảng — dán (Ctrl/⌘ + V) vào Excel hoặc Word.' })
    } catch {
      setStatus({ kind: 'error', text: 'Trình duyệt chặn copy, anh thử lại giúp em.' })
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Giá sơ bộ</h1>
        <p>Nhập tài sản và đơn giá từng loại đất, bảng bên dưới tự tính thành tiền và tổng.</p>
      </header>

      <main className="layout">
        <section className="panel inputs" aria-labelledby="input-title">
          <h2 id="input-title">Thông tin tài sản</h2>
          <p className="hint">
            Số nhập theo kiểu Việt Nam: <code>7.500.000</code>, <code>9.877,10</code>. Chọn <b>CTXD</b> để nhập
            thêm CLSDCL %.
          </p>
          {assets.map((asset, index) => (
            <AssetForm
              key={asset.id}
              asset={asset}
              index={index}
              canRemove={assets.length > 1}
              onChange={(next) => updateAsset(asset.id, next)}
              onRemove={() => setAssets((prev) => prev.filter((a) => a.id !== asset.id))}
            />
          ))}
          <button type="button" className="secondary" onClick={() => setAssets((prev) => [...prev, emptyAsset()])}>
            + Thêm tài sản
          </button>
          <FeeForm fee={fee} onChange={setFee} />
          <datalist id="purpose-presets">
            {PURPOSE_PRESETS.map((p) => (
              <option key={p} value={p} />
            ))}
          </datalist>
        </section>

        <section className="panel output" aria-labelledby="output-title">
          <div className="output-header">
            <h2 id="output-title">Bảng giá</h2>
            <div className="actions">
              <button type="button" className="secondary" onClick={copyTable}>
                Copy sang Excel/Word
              </button>
              <button type="button" className="primary" onClick={downloadPng} disabled={busy}>
                {busy ? 'Đang tạo ảnh…' : 'Tải ảnh PNG'}
              </button>
            </div>
          </div>
          <p className={`status ${status?.kind ?? ''}`} role="status" aria-live="polite">
            {status?.text}
          </p>
          <div className="table-scroll">
            <PriceTable assets={assets} fee={fee} tableRef={tableRef} />
          </div>
        </section>
      </main>
    </div>
  )
}
