interface ResolutionOption {
  id: number
  label: string
}

interface ResolutionSelectorProps {
  options: ResolutionOption[]
  selectedId: number
  activeLevelId?: number
  hasManualLevels: boolean
  onChange: (id: number) => void
}

export const ResolutionSelector = ({
  options,
  selectedId,
  activeLevelId,
  hasManualLevels,
  onChange,
}: ResolutionSelectorProps) => {
  if (!hasManualLevels || options.length === 0) {
    return null
  }

  return (
    <div className="resolution-root">
      <label className="controls-label" htmlFor="resolution-select">
        Quality
      </label>
      <select
        id="resolution-select"
        className="resolution-select"
        value={selectedId}
        onChange={(event) => onChange(Number.parseInt(event.target.value, 10))}
      >
        {options.map((option) => {
          const isActive = activeLevelId === option.id
          const label =
            option.id === -1
              ? option.label
              : `${option.label}${isActive ? ' (current)' : ''}`

          return (
            <option key={option.id} value={option.id}>
              {label}
            </option>
          )
        })}
      </select>
    </div>
  )
}

