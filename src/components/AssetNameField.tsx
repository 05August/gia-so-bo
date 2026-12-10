import { type KeyboardEvent, useId, useState } from 'react'
import { ASSET_NAMES } from '../data/asset-names'

const MAX_SUGGESTIONS = 8

/** Bỏ dấu tiếng Việt để gõ "long tuyen" vẫn khớp "Long Tuyền". */
const fold = (s: string) =>
  s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase()

const FOLDED = ASSET_NAMES.map((name) => ({ name, key: fold(name) }))

function findSuggestions(query: string): string[] {
  const tokens = fold(query).split(/[\s,]+/).filter(Boolean)
  if (tokens.length === 0) return []
  return FOLDED.filter(({ key }) => tokens.every((t) => key.includes(t)))
    .slice(0, MAX_SUGGESTIONS)
    .map(({ name }) => name)
}

interface Props {
  value: string
  onChange: (value: string) => void
}

export function AssetNameField({ value, onChange }: Props) {
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const suggestions = open ? findSuggestions(value).filter((s) => s !== value) : []
  const expanded = suggestions.length > 0

  const pick = (name: string) => {
    onChange(name)
    setOpen(false)
    setActive(-1)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (!expanded) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => (i + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1))
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault()
      pick(suggestions[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div className="field name-field">
      <label htmlFor={`${listId}-input`}>Tên tài sản</label>
      <textarea
        id={`${listId}-input`}
        rows={5}
        value={value}
        placeholder="Gõ số thửa hoặc địa chỉ để xem gợi ý, ví dụ: 1692 long tuyen"
        role="combobox"
        aria-expanded={expanded}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={expanded && active >= 0 ? `${listId}-${active}` : undefined}
        onChange={(e) => {
          onChange(e.target.value)
          setOpen(true)
          setActive(-1)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {expanded && (
        <ul className="suggestions" id={listId} role="listbox" aria-label="Gợi ý tên tài sản">
          {suggestions.map((name, i) => (
            <li
              key={name}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className={i === active ? 'active' : undefined}
              // mousedown + preventDefault để textarea không mất focus trước khi chọn
              onMouseDown={(e) => {
                e.preventDefault()
                pick(name)
              }}
            >
              {name}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
