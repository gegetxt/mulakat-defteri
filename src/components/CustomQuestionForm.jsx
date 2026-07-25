import { useState } from "react"
import { Save, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

const EMPTY_FORM = {
  category: "react",
  difficulty: "kolay",
  question: "",
  answer: "",
  tags: "",
}

function questionToForm(question) {
  if (!question) {
    return EMPTY_FORM
  }

  return {
    category: question.category,
    difficulty: question.difficulty,
    question: question.question,
    answer: question.answer,
    tags: question.tags.join(", "),
  }
}

function CustomQuestionForm({
  categories,
  categoryNames,
  editingQuestion,
  onSubmit,
  onClose,
}) {
  const [form, setForm] = useState(() => questionToForm(editingQuestion))

  const title = editingQuestion ? "Soruyu Düzenle" : "Soru Ekle"

  const updateField = (field, value) => {
    setForm((currentForm) => ({
      ...currentForm,
      [field]: value,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit({
      ...form,
      tags: form.tags,
    })
  }

  return (
    <div className="form-overlay" role="presentation">
      <section
        className="custom-question-form"
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-question-form-title"
      >
        <header className="form-header">
          <div>
            <h2 id="custom-question-form-title">{title}</h2>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Formu kapat"
            onClick={onClose}
          >
            <X />
          </Button>
        </header>

        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            <span>Kategori</span>
            <select
              value={form.category}
              onChange={(event) => updateField("category", event.target.value)}
              required
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {categoryNames[category]}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Zorluk</span>
            <select
              value={form.difficulty}
              onChange={(event) =>
                updateField("difficulty", event.target.value)
              }
              required
            >
              <option value="kolay">Kolay</option>
              <option value="orta">Orta</option>
              <option value="zor">Zor</option>
            </select>
          </label>

          <label className="form-field-full">
            <span>Soru</span>
            <textarea
              value={form.question}
              rows={4}
              onChange={(event) => updateField("question", event.target.value)}
              required
            />
          </label>

          <label className="form-field-full">
            <span>Cevap</span>
            <textarea
              value={form.answer}
              rows={7}
              onChange={(event) => updateField("answer", event.target.value)}
              required
            />
          </label>

          <label className="form-field-full">
            <span>Tag'ler</span>
            <Input
              value={form.tags}
              placeholder="hooks, state, lifecycle"
              onChange={(event) => updateField("tags", event.target.value)}
            />
          </label>

          <div className="form-actions">
            <Button
              type="button"
              variant="outline"
              aria-label="Formu kapat"
              onClick={onClose}
            >
              Vazgeç
            </Button>
            <Button type="submit" aria-label={title}>
              <Save />
              {editingQuestion ? "Kaydet" : "Ekle"}
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}

export { CustomQuestionForm }
