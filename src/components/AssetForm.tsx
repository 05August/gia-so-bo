import type { CSSProperties } from 'react'
import { AssetNameField } from './AssetNameField'
import { type Asset, type LandRow, emptyRow, isCtxd, priceColor } from '../lib/pricing'

interface Props {
  asset: Asset
  index: number
  canRemove: boolean
  onChange: (asset: Asset) => void
  onRemove: () => void
}

export function AssetForm({ asset, index, canRemove, onChange, onRemove }: Props) {
  const updateRow = (id: string, patch: Partial<LandRow>) =>
    onChange({ ...asset, rows: asset.rows.map((row) => (row.id === id ? { ...row, ...patch } : row)) })

  const removeRow = (id: string) => onChange({ ...asset, rows: asset.rows.filter((row) => row.id !== id) })

  return (
    <fieldset className="asset">
      <legend>Tài sản {index + 1}</legend>
      {canRemove && (
        <button type="button" className="link danger asset-remove" onClick={onRemove}>
          Xoá tài sản
        </button>
      )}

      <AssetNameField value={asset.name} onChange={(name) => onChange({ ...asset, name })} />

      <div className="rows">
        {asset.rows.map((row, rowIndex) => {
          const ctxd = isCtxd(row.purpose)
          return (
            <div className="row" key={row.id} style={{ '--cols': ctxd ? 3 : 2 } as CSSProperties}>
              <label className="field purpose">
                <span>Mục đích sử dụng</span>
                <input
                  list="purpose-presets"
                  value={row.purpose}
                  placeholder="Đất ODT"
                  onChange={(e) => updateRow(row.id, { purpose: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Diện tích (m²)</span>
                <input
                  inputMode="decimal"
                  value={row.area}
                  placeholder="150,00"
                  onChange={(e) => updateRow(row.id, { area: e.target.value })}
                />
              </label>
              {ctxd && (
                <label className="field">
                  <span>CLSDCL (%)</span>
                  <input
                    inputMode="decimal"
                    value={row.clsdcl}
                    placeholder="70"
                    onChange={(e) => updateRow(row.id, { clsdcl: e.target.value })}
                  />
                </label>
              )}
              <label className="field">
                <span>Đơn giá (đồng)</span>
                <input
                  inputMode="decimal"
                  value={row.unitPrice}
                  placeholder="7.500.000"
                  style={{ color: priceColor(row.purpose), fontWeight: 600 }}
                  onChange={(e) => updateRow(row.id, { unitPrice: e.target.value })}
                />
              </label>
              <button
                type="button"
                className="icon-button"
                aria-label={`Xoá dòng ${rowIndex + 1}`}
                title="Xoá dòng"
                disabled={asset.rows.length === 1}
                onClick={() => removeRow(row.id)}
              >
                ×
              </button>
            </div>
          )
        })}
      </div>

      <button type="button" className="link" onClick={() => onChange({ ...asset, rows: [...asset.rows, emptyRow()] })}>
        + Thêm loại đất
      </button>
    </fieldset>
  )
}
