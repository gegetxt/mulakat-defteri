import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { PlayCircle, RotateCcw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

function CategoryPicker({
  categories,
  selectedCategoryId,
  onCategorySelect,
  onResetCategory,
}) {
  if (categories.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-muted/30 p-6 text-center text-sm text-muted-foreground">
        Henüz kategori yok.
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {categories.map((category) => {
        const isSelected = category.id === selectedCategoryId

        return (
          <Card
            key={category.id}
            data-category={category.id}
            data-selected={isSelected}
            className="category-card"
          >
            <CardHeader className="gap-3">
              <CardTitle className="text-lg">{category.name}</CardTitle>
              <CardAction>
                <Badge variant={isSelected ? "default" : "secondary"}>
                  {isSelected ? "Seçili" : "Hazır"}
                </Badge>
              </CardAction>
            </CardHeader>
            <CardContent className="mt-auto space-y-5">
              <div>
                <div className="text-3xl font-semibold tracking-normal text-foreground">
                  {category.questionCount}
                </div>
                <div className="text-sm text-muted-foreground">soru</div>
              </div>

              <div className="category-status">
                <span>{category.knownCount} bilinen</span>
                <span>{category.reviewCount} tekrar</span>
                <span>{category.unseenCount} görülmedi</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Tamamlanma</span>
                  <span className="font-medium text-foreground">
                    {category.completionPercent}%
                  </span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-muted"
                  role="progressbar"
                  aria-label={`${category.name} tamamlanma yüzdesi`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={category.completionPercent}
                >
                  <div
                    className="category-progress-bar h-full rounded-full"
                    style={{ width: `${category.completionPercent}%` }}
                  />
                </div>
              </div>

              <div className="category-actions">
                <Button
                  type="button"
                  aria-label={`${category.name} kategorisini çalış`}
                  onClick={() => onCategorySelect(category.id)}
                >
                  <PlayCircle />
                  Çalış
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  aria-label={`${category.name} ilerlemesini sıfırla`}
                  disabled={category.markedCount === 0}
                  onClick={() => onResetCategory(category.id)}
                >
                  <RotateCcw />
                  Sıfırla
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}

export { CategoryPicker }
