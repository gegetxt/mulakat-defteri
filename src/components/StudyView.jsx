import { useMemo, useState } from "react"
import { ArrowLeft, RotateCcw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { FilterBar } from "@/components/FilterBar"
import { QuestionCard } from "@/components/QuestionCard"

const INITIAL_FILTERS = {
  difficulties: [],
  search: "",
}

function normalizeSearchText(value) {
  return value.trim().toLocaleLowerCase("tr-TR")
}

function filterQuestions(questions, filters) {
  const searchValue = normalizeSearchText(filters.search)
  const selectedDifficulties = new Set(filters.difficulties)

  return questions.filter((question) => {
    const matchesDifficulty =
      selectedDifficulties.size === 0 ||
      selectedDifficulties.has(question.difficulty)
    const searchableText = normalizeSearchText(
      [question.question, ...question.tags].join(" ")
    )
    const matchesSearch =
      searchValue.length === 0 || searchableText.includes(searchValue)

    return matchesDifficulty && matchesSearch
  })
}

function buildQuestionQueue(categoryQuestions, getQuestionStatus, mode) {
  if (mode === "review") {
    return categoryQuestions
      .filter((question) => getQuestionStatus(question) === "review")
      .map((question) => question.id)
  }

  const unseenQuestions = categoryQuestions.filter(
    (question) => !getQuestionStatus(question)
  )
  const reviewQuestions = categoryQuestions.filter(
    (question) => getQuestionStatus(question) === "review"
  )

  return [...unseenQuestions, ...reviewQuestions].map((question) => question.id)
}

function createSession(mode, questionList, getQuestionStatus) {
  return {
    mode,
    questionIds: buildQuestionQueue(questionList, getQuestionStatus, mode),
    currentIndex: 0,
  }
}

function getCompletionPercent(stats) {
  if (stats.total === 0) {
    return 0
  }

  return Math.round((stats.known / stats.total) * 100)
}

function CompletionScreen({
  categoryName,
  stats,
  onBack,
  onStartReview,
}) {
  const completionPercent = getCompletionPercent(stats)
  const hasReviewQuestions = stats.review > 0

  return (
    <section className="completion-screen" aria-labelledby="completion-title">
      <Card className="completion-card">
        <CardHeader className="space-y-3">
          <Badge className="w-fit">Oturum tamamlandı</Badge>
          <CardTitle id="completion-title" className="text-3xl">
            {categoryName} çalışması bitti
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="completion-stats" aria-label="Özet istatistik">
            <div>
              <span>{stats.total}</span>
              <small>toplam</small>
            </div>
            <div>
              <span>{stats.known}</span>
              <small>biliyorum</small>
            </div>
            <div>
              <span>{stats.review}</span>
              <small>tekrar</small>
            </div>
            <div>
              <span>{stats.unseen}</span>
              <small>görülmedi</small>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Tamamlanma</span>
              <span className="font-medium">{completionPercent}%</span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label={`${categoryName} tamamlanma yüzdesi`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={completionPercent}
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
          </div>

          <div className="completion-actions">
            <Button
              type="button"
              size="lg"
              variant="secondary"
              aria-label="Tekrar et işaretlilerini çalış"
              disabled={!hasReviewQuestions}
              onClick={onStartReview}
            >
              <RotateCcw />
              Tekrar Et İşaretlilerini Çalış
            </Button>
            <Button
              type="button"
              size="lg"
              aria-label="Kategoriye dön"
              onClick={onBack}
            >
              <ArrowLeft />
              Kategoriye Dön
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  )
}

function EmptyFilterScreen({ onBack, onClearFilters }) {
  return (
    <Card className="completion-card">
      <CardHeader className="space-y-2">
        <Badge className="w-fit" variant="secondary">
          Sonuç yok
        </Badge>
        <CardTitle className="text-2xl">Filtreye uygun soru bulunamadı</CardTitle>
      </CardHeader>
      <CardContent className="completion-actions">
        <Button
          type="button"
          size="lg"
          aria-label="Filtreleri temizle"
          onClick={onClearFilters}
        >
          Filtreleri Temizle
        </Button>
        <Button
          type="button"
          size="lg"
          variant="outline"
          aria-label="Kategoriye dön"
          onClick={onBack}
        >
          <ArrowLeft />
          Kategoriye Dön
        </Button>
      </CardContent>
    </Card>
  )
}

function StudyView({
  category,
  questions,
  getQuestionStatus,
  onMarkKnown,
  onMarkReview,
  getStats,
  onEditCustomQuestion,
  onDeleteCustomQuestion,
  onBack,
}) {
  const questionById = useMemo(
    () =>
      questions.reduce((items, question) => {
        items[question.id] = question
        return items
      }, {}),
    [questions]
  )
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [session, setSession] = useState(() =>
    createSession("default", questions, getQuestionStatus)
  )
  const filteredQuestions = useMemo(
    () => filterQuestions(questions, filters),
    [questions, filters]
  )

  const stats = getStats(category.id, filteredQuestions)
  const currentQuestion = questionById[session.questionIds[session.currentIndex]]
  const completedQuestionCount = Math.min(
    session.currentIndex,
    session.questionIds.length
  )
  const progressPercent =
    session.questionIds.length > 0
      ? Math.round((session.currentIndex / session.questionIds.length) * 100)
      : 100

  const replaceFilters = (nextFilters) => {
    const nextQuestions = filterQuestions(questions, nextFilters)

    setFilters(nextFilters)
    setSession(createSession("default", nextQuestions, getQuestionStatus))
  }

  const toggleDifficulty = (difficulty) => {
    const nextDifficulties = filters.difficulties.includes(difficulty)
      ? filters.difficulties.filter((item) => item !== difficulty)
      : [...filters.difficulties, difficulty]

    replaceFilters({
      ...filters,
      difficulties: nextDifficulties,
    })
  }

  const updateSearch = (search) => {
    replaceFilters({
      ...filters,
      search,
    })
  }

  const clearFilters = () => {
    replaceFilters(INITIAL_FILTERS)
  }

  const goToNextQuestion = () => {
    setSession((currentSession) => ({
      ...currentSession,
      currentIndex: currentSession.currentIndex + 1,
    }))
  }

  const handleKnown = (question) => {
    onMarkKnown(question)
    goToNextQuestion()
  }

  const handleReview = (question) => {
    onMarkReview(question)
    goToNextQuestion()
  }

  const handleDeleteCustomQuestion = (questionId) => {
    const wasDeleted = onDeleteCustomQuestion(questionId)

    if (!wasDeleted) {
      return
    }

    setSession((currentSession) => {
      const nextQuestionIds = currentSession.questionIds.filter(
        (id) => id !== questionId
      )
      const currentIndex = Math.min(
        currentSession.currentIndex,
        nextQuestionIds.length
      )

      return {
        ...currentSession,
        questionIds: nextQuestionIds,
        currentIndex,
      }
    })
  }

  const startReviewSession = () => {
    setSession(createSession("review", filteredQuestions, getQuestionStatus))
  }

  return (
    <main className="min-h-svh bg-background text-foreground">
      <section className="study-shell" data-category={category.id}>
        <header className="study-topbar">
          <Button
            type="button"
            variant="outline"
            aria-label="Kategori seçimine geri dön"
            onClick={onBack}
          >
            <ArrowLeft />
            Geri Dön
          </Button>

          <div className="study-progress" aria-label="Çalışma ilerlemesi">
            <div className="flex flex-wrap items-center gap-2">
              <strong className="progress-pill">
                {completedQuestionCount} / {session.questionIds.length}{" "}
                tamamlandı
              </strong>
              <span>{category.name}</span>
              {session.mode === "review" ? (
                <Badge variant="secondary">Tekrar oturumu</Badge>
              ) : null}
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label={`${category.name} çalışma ilerlemesi`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </header>

        <FilterBar
          filters={filters}
          resultCount={filteredQuestions.length}
          totalCount={questions.length}
          onDifficultyToggle={toggleDifficulty}
          onSearchChange={updateSearch}
          onClearFilters={clearFilters}
        />

        <div className="study-stats" aria-label="Filtrelenmiş ilerleme özeti">
          <span>{stats.known} bilinen</span>
          <span>{stats.review} tekrar</span>
          <span>{stats.unseen} görülmedi</span>
        </div>

        {filteredQuestions.length === 0 ? (
          <EmptyFilterScreen onBack={onBack} onClearFilters={clearFilters} />
        ) : currentQuestion ? (
          <QuestionCard
            key={currentQuestion.id}
            question={currentQuestion}
            onKnown={handleKnown}
            onReview={handleReview}
            onEditCustomQuestion={onEditCustomQuestion}
            onDeleteCustomQuestion={handleDeleteCustomQuestion}
          />
        ) : (
          <CompletionScreen
            categoryName={category.name}
            stats={stats}
            onBack={onBack}
            onStartReview={startReviewSession}
          />
        )}
      </section>
    </main>
  )
}

export { StudyView }
