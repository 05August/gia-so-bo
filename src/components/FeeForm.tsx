import { DEFAULT_BANK, type Fee } from '../lib/pricing'

interface Props {
  fee: Fee
  onChange: (fee: Fee) => void
}

export function FeeForm({ fee, onChange }: Props) {
  return (
    <fieldset className="asset fee">
      <legend>
        <label className="checkbox">
          <input
            type="checkbox"
            checked={fee.enabled}
            // Bật phí mà ô ngân hàng đang trống thì điền lại mặc định Agribank
            onChange={(e) => onChange({ ...fee, enabled: e.target.checked, bank: fee.bank.trim() ? fee.bank : DEFAULT_BANK })}
          />
          Có phí
        </label>
      </legend>
      {fee.enabled && (
        <div className="row" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', border: 'none', padding: 0 }}>
          <label className="field">
            <span>Ngân hàng</span>
            <input value={fee.bank} placeholder={DEFAULT_BANK} onChange={(e) => onChange({ ...fee, bank: e.target.value })} />
          </label>
          <label className="field">
            <span>Phí (đồng)</span>
            <input
              inputMode="decimal"
              value={fee.amount}
              placeholder="5.000.000"
              onChange={(e) => onChange({ ...fee, amount: e.target.value })}
            />
          </label>
        </div>
      )}
    </fieldset>
  )
}
