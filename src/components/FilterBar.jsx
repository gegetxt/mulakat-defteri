import { Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const DIFFICULTY_OPTIONS = [
  { id: "kolay", label: "Kolay" },
  { id: "orta", label: "Orta" },
  { id: "zor", label: "Zor" },
]

function FilterBar({
  filters,
  resultCount,
  totalCount,
  onDifficultyToggle,
  onSearchChange,
  onClearFilters,
}) {
  const hasActiveFilters =
    filters.difficulties.length > 0 || filters.search.trim().length > 0

  return (
    <section className="filter-bar" aria-label="Soru filtreleri">
      <div className="search-field">
        <Search aria-hidden="true" />
        <Input
          type="search"
          value={filters.search}
          aria-label="Soru veya tag ara"
          placeholder="Soru veya tag ara"
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>

      <div className="difficulty-filter" aria-label="Zorluk filtresi">
        {DIFFICULTY_OPTIONS.map((difficulty) => {
          const isSelected = filters.difficulties.includes(difficulty.id)

          return (
            <Button
              key={difficulty.id}
              type="button"
              size="sm"
              variant={isSelected ? "default" : "outline"}
              aria-label={`${difficulty.label} zorluk filtresini ${
                isSelected ? "kaldır" : "ekle"
              }`}
              aria-pressed={isSelected}
              onClick={() => onDifficultyToggle(difficulty.id)}
            >
              {difficulty.label}
            </Button>
          )
        })}
      </div>

      <div className="filter-meta">
        <span>
          {resultCount} / {totalCount} soru
        </span>
        {hasActiveFilters ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            aria-label="Filtreleri temizle"
            onClick={onClearFilters}
          >
            <X />
            Temizle
          </Button>
        ) : null}
      </div>
    </section>
  )
}

export { FilterBar }
