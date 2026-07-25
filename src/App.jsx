import { useCallback, useMemo, useRef, useState } from "react"
import { Download, Plus, RotateCcw, Upload } from "lucide-react"
import { CategoryPicker } from "@/components/CategoryPicker"
import { CustomQuestionForm } from "@/components/CustomQuestionForm"
import { StudyView } from "@/components/StudyView"
import { Button } from "@/components/ui/button"
import { useCustomQuestions } from "@/hooks/useCustomQuestions"
import { useProgress } from "@/hooks/useProgress"
import questions from "@/data/questions.json"
import "./App.css"

const CATEGORY_ORDER = ["react", "javascript", "sql", "oop", "html-css", "hr"]

const CATEGORY_NAMES = {
  react: "React",
  javascript: "JavaScript",
  sql: "SQL",
  oop: "OOP",
  "html-css": "HTML & CSS",
  hr: "İK / Davranışsal",
}

function App() {
  const [selectedCategoryId, setSelectedCategoryId] = useState(null)
  const [isQuestionFormOpen, setIsQuestionFormOpen] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState(null)
  const importInputRef = useRef(null)
  const {
    progress,
    markKnown,
    markReview,
    resetCategory,
    resetAll,
  } = useProgress()
  const {
    customQuestions,
    addCustomQuestion,
    updateCustomQuestion,
    deleteCustomQuestion,
    markCustomKnown,
    markCustomReview,
    resetCustomCategoryProgress,
    resetAllCustomProgress,
    importCustomQuestions,
    getExportQuestions,
  } = useCustomQuestions()
  const allQuestions = useMemo(
    () => [...questions, ...customQuestions],
    [customQuestions]
  )

  const getQuestionStatus = useCallback(
    (question) =>
      question.source === "custom"
        ? question.progressStatus
        : progress[question.id],
    [progress]
  )

  const getStats = useCallback(
    (category, questionScope) => {
      const scopedQuestions = Array.isArray(questionScope)
        ? questionScope
        : allQuestions.filter(
            (question) => !category || question.category === category
          )
      const stats = {
        total: scopedQuestions.length,
        known: 0,
        review: 0,
        unseen: 0,
      }

      for (const question of scopedQuestions) {
        const status = getQuestionStatus(question)

        if (status === "known") {
          stats.known += 1
        } else if (status === "review") {
          stats.review += 1
        } else {
          stats.unseen += 1
        }
      }

      return stats
    },
    [allQuestions, getQuestionStatus]
  )

  const totalStats = getStats()
  const categories = useMemo(
    () =>
      CATEGORY_ORDER.map((categoryId) => {
        const stats = getStats(categoryId)
        const completionPercent =
          stats.total > 0 ? Math.round((stats.known / stats.total) * 100) : 0

        return {
          id: categoryId,
          name: CATEGORY_NAMES[categoryId],
          questionCount: stats.total,
          knownCount: stats.known,
          reviewCount: stats.review,
          unseenCount: stats.unseen,
          markedCount: stats.known + stats.review,
          completionPercent,
        }
      }),
    [getStats]
  )
  const selectedCategory = categories.find(
    (category) => category.id === selectedCategoryId
  )
  const selectedAllQuestions = allQuestions.filter(
    (question) => question.category === selectedCategoryId
  )

  const openQuestionForm = () => {
    setEditingQuestion(null)
    setIsQuestionFormOpen(true)
  }

  const openEditQuestionForm = (question) => {
    setEditingQuestion(question)
    setIsQuestionFormOpen(true)
  }

  const closeQuestionForm = () => {
    setIsQuestionFormOpen(false)
    setEditingQuestion(null)
  }

  const handleQuestionFormSubmit = (formData) => {
    if (editingQuestion) {
      updateCustomQuestion(editingQuestion.id, formData)
    } else {
      addCustomQuestion(formData)
    }

    closeQuestionForm()
  }

  const handleMarkKnown = (question) => {
    if (question.source === "custom") {
      markCustomKnown(question.id)
      return
    }

    markKnown(question.id)
  }

  const handleMarkReview = (question) => {
    if (question.source === "custom") {
      markCustomReview(question.id)
      return
    }

    markReview(question.id)
  }

  const handleDeleteCustomQuestion = (questionId) => {
    if (window.confirm("Bu soruyu silmek istediğine emin misin?")) {
      deleteCustomQuestion(questionId)
      return true
    }

    return false
  }

  const handleResetCategory = (categoryId) => {
    const categoryName = CATEGORY_NAMES[categoryId] ?? "Bu kategori"

    if (
      window.confirm(
        `${categoryName} ilerlemesini sıfırlamak istediğine emin misin?`
      )
    ) {
      resetCategory(categoryId)
      resetCustomCategoryProgress(categoryId)
    }
  }

  const handleResetAll = () => {
    if (
      window.confirm("Tüm kategorilerdeki ilerlemeyi sıfırlamak istiyor musun?")
    ) {
      resetAll()
      resetAllCustomProgress()
    }
  }

  const handleExportCustomQuestions = () => {
    const exportQuestions = getExportQuestions()
    const blob = new Blob([JSON.stringify(exportQuestions, null, 2)], {
      type: "application/json",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")

    link.href = url
    link.download = "mulakat-defteri-custom-questions.json"
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleImportCustomQuestions = async (event) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    try {
      const text = await file.text()
      const parsedValue = JSON.parse(text)
      const result = importCustomQuestions(parsedValue)

      window.alert(
        `${result.added} soru içe aktarıldı. ${result.skipped} kayıt atlandı.`
      )
    } catch {
      window.alert("JSON dosyası okunamadı.")
    } finally {
      event.target.value = ""
    }
  }

  if (selectedCategory) {
    return (
      <>
        <StudyView
          key={selectedCategory.id}
          category={selectedCategory}
          questions={selectedAllQuestions}
          getQuestionStatus={getQuestionStatus}
          onMarkKnown={handleMarkKnown}
          onMarkReview={handleMarkReview}
          getStats={getStats}
          onEditCustomQuestion={openEditQuestionForm}
          onDeleteCustomQuestion={handleDeleteCustomQuestion}
          onBack={() => setSelectedCategoryId(null)}
        />
        {isQuestionFormOpen ? (
          <CustomQuestionForm
            key={editingQuestion?.id ?? "new-question"}
            categories={CATEGORY_ORDER}
            categoryNames={CATEGORY_NAMES}
            editingQuestion={editingQuestion}
            onSubmit={handleQuestionFormSubmit}
            onClose={closeQuestionForm}
          />
        ) : null}
      </>
    )
  }

  return (
    <main className="min-h-svh bg-background text-foreground">
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 py-6 sm:px-8 lg:px-10 lg:py-10">
        <header className="app-header">
          <div className="space-y-3">
            <p className="text-sm font-medium uppercase tracking-normal text-muted-foreground">
              Junior Developer
            </p>
            <div className="space-y-4">
              <h1 className="text-4xl font-semibold tracking-normal sm:text-5xl">
                Mülakat Defteri
              </h1>
              <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                Türkiye'deki junior developer mülakatlarına çalışmak için
                kısa, düzenli ve tekrar edilebilir soru pratiği.
              </p>
            </div>
          </div>

          <div className="summary-panel" aria-label="Soru bankası özeti">
            <div>
              <span className="summary-value">{totalStats.total}</span>
              <span className="summary-label">toplam soru</span>
            </div>
            <div>
              <span className="summary-value">{totalStats.known}</span>
              <span className="summary-label">biliyorum</span>
            </div>
            <div>
              <span className="summary-value">{totalStats.review}</span>
              <span className="summary-label">tekrar edilecek</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="reset-all-button"
            aria-label="Tüm ilerlemeyi sıfırla"
            disabled={totalStats.known + totalStats.review === 0}
            onClick={handleResetAll}
          >
            <RotateCcw />
            Tümünü Sıfırla
          </Button>

          <div className="question-management">
            <Button
              type="button"
              aria-label="Yeni soru ekle"
              onClick={openQuestionForm}
            >
              <Plus />
              Soru Ekle
            </Button>
            <Button
              type="button"
              variant="outline"
              aria-label="Kullanıcı sorularını dışa aktar"
              disabled={customQuestions.length === 0}
              onClick={handleExportCustomQuestions}
            >
              <Download />
              Dışa Aktar
            </Button>
            <Button
              type="button"
              variant="outline"
              aria-label="Kullanıcı sorularını içe aktar"
              onClick={() => importInputRef.current?.click()}
            >
              <Upload />
              İçe Aktar
            </Button>
            <input
              ref={importInputRef}
              className="sr-only"
              type="file"
              accept="application/json,.json"
              onChange={handleImportCustomQuestions}
            />
          </div>
        </header>

        <section className="space-y-4" aria-labelledby="category-heading">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="category-heading"
                className="text-2xl font-semibold tracking-normal"
              >
                Kategoriler
              </h2>
            </div>
          </div>

          <CategoryPicker
            categories={categories}
            selectedCategoryId={selectedCategoryId}
            onCategorySelect={setSelectedCategoryId}
            onResetCategory={handleResetCategory}
          />
        </section>
      </section>

      {isQuestionFormOpen ? (
        <CustomQuestionForm
          key={editingQuestion?.id ?? "new-question"}
          categories={CATEGORY_ORDER}
          categoryNames={CATEGORY_NAMES}
          editingQuestion={editingQuestion}
          onSubmit={handleQuestionFormSubmit}
          onClose={closeQuestionForm}
        />
      ) : null}
    </main>
  )
}

export default App
