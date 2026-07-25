import { useState } from "react"
import { CheckCircle2, Edit3, Eye, EyeOff, RotateCcw, Trash2 } from "lucide-react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { MarkdownText } from "@/components/MarkdownText"

const DIFFICULTY_LABELS = {
  kolay: "Kolay",
  orta: "Orta",
  zor: "Zor",
}

function QuestionCard({
  question,
  onKnown,
  onReview,
  onEditCustomQuestion,
  onDeleteCustomQuestion,
}) {
  const [isAnswerVisible, setIsAnswerVisible] = useState(false)
  const isCustomQuestion = question.source === "custom"

  return (
    <Card className="question-card">
      <CardHeader className="gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {isCustomQuestion ? <Badge>Benim sorum</Badge> : null}
          <Badge variant="secondary">
            {DIFFICULTY_LABELS[question.difficulty] ?? question.difficulty}
          </Badge>
          {question.tags.slice(0, 3).map((tag) => (
            <Badge key={tag} variant="outline">
              {tag}
            </Badge>
          ))}
        </div>
        <CardTitle className="question-title">{question.question}</CardTitle>
        {isCustomQuestion ? (
          <div className="custom-question-actions">
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="Bu soruyu düzenle"
              onClick={() => onEditCustomQuestion(question)}
            >
              <Edit3 />
              Düzenle
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="delete-question-button"
              aria-label="Bu soruyu sil"
              onClick={() => onDeleteCustomQuestion(question.id)}
            >
              <Trash2 />
              Sil
            </Button>
          </div>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-5">
        <Button
          type="button"
          variant="outline"
          size="lg"
          aria-label={isAnswerVisible ? "Cevabı gizle" : "Cevabı göster"}
          onClick={() => setIsAnswerVisible((value) => !value)}
        >
          {isAnswerVisible ? <EyeOff /> : <Eye />}
          {isAnswerVisible ? "Cevabı Gizle" : "Cevabı Göster"}
        </Button>

        {isAnswerVisible ? (
          <>
            <section className="answer-panel" aria-label="Cevap">
              <MarkdownText text={question.answer} />
            </section>

            <div className="question-actions">
              <Button
                type="button"
                size="lg"
                className="known-button"
                aria-label="Bu soruyu biliyorum olarak işaretle"
                onClick={() => onKnown(question)}
              >
                <CheckCircle2 />
                Biliyorum
              </Button>
              <Button
                type="button"
                variant="outline"
                size="lg"
                className="review-button"
                aria-label="Bu soruyu tekrar et olarak işaretle"
                onClick={() => onReview(question)}
              >
                <RotateCcw />
                Tekrar Et
              </Button>
            </div>
          </>
        ) : null}
      </CardContent>
    </Card>
  )
}

export { QuestionCard }
