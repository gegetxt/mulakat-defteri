import { useCallback, useEffect, useMemo, useState } from "react"
import questions from "@/data/questions.json"

const CUSTOM_QUESTIONS_KEY = "mulakat-defteri-custom-questions"
const VALID_CATEGORIES = new Set([
  "react",
  "javascript",
  "sql",
  "oop",
  "html-css",
  "hr",
])
const VALID_DIFFICULTIES = new Set(["kolay", "orta", "zor"])
const VALID_PROGRESS_STATUSES = new Set(["known", "review"])
const staticQuestionIds = new Set(questions.map((question) => question.id))

function canUseLocalStorage() {
  try {
    return typeof window !== "undefined" && Boolean(window.localStorage)
  } catch {
    return false
  }
}

function normalizeText(value) {
  return typeof value === "string" ? value.trim() : ""
}

function normalizeTags(value) {
  const tags = Array.isArray(value)
    ? value
    : typeof value === "string"
      ? value.split(",")
      : []

  return [...new Set(tags.map(normalizeText).filter(Boolean))]
}

function generateQuestionId(category, existingIds) {
  let id

  do {
    id = `custom-${category}-${Date.now().toString(36)}-${Math.random()
      .toString(36)
      .slice(2, 8)}`
  } while (existingIds.has(id))

  existingIds.add(id)
  return id
}

function sanitizeQuestion(value, existingIds, preserveExistingId = true) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null
  }

  const category = normalizeText(value.category)
  const difficulty = normalizeText(value.difficulty)
  const question = normalizeText(value.question)
  const answer = normalizeText(value.answer)

  if (
    !VALID_CATEGORIES.has(category) ||
    !VALID_DIFFICULTIES.has(difficulty) ||
    !question ||
    !answer
  ) {
    return null
  }

  const incomingId = normalizeText(value.id)
  const shouldUseIncomingId =
    preserveExistingId && incomingId && !existingIds.has(incomingId)
  const id = shouldUseIncomingId
    ? incomingId
    : generateQuestionId(category, existingIds)

  if (shouldUseIncomingId) {
    existingIds.add(id)
  }

  const progressStatus = VALID_PROGRESS_STATUSES.has(value.progressStatus)
    ? value.progressStatus
    : undefined

  return {
    id,
    category,
    difficulty,
    question,
    answer,
    tags: normalizeTags(value.tags),
    progressStatus,
    createdAt: normalizeText(value.createdAt) || new Date().toISOString(),
    updatedAt: normalizeText(value.updatedAt) || new Date().toISOString(),
  }
}

function readCustomQuestions() {
  if (!canUseLocalStorage()) {
    return []
  }

  try {
    const storedValue = window.localStorage.getItem(CUSTOM_QUESTIONS_KEY)

    if (!storedValue) {
      return []
    }

    const parsedValue = JSON.parse(storedValue)

    if (!Array.isArray(parsedValue)) {
      return []
    }

    const existingIds = new Set(staticQuestionIds)

    return parsedValue
      .map((item) => sanitizeQuestion(item, existingIds))
      .filter(Boolean)
  } catch {
    return []
  }
}

function writeCustomQuestions(customQuestions) {
  if (!canUseLocalStorage()) {
    return
  }

  try {
    window.localStorage.setItem(
      CUSTOM_QUESTIONS_KEY,
      JSON.stringify(customQuestions)
    )
  } catch {
    return
  }
}

function createCustomQuestion(input, existingIds) {
  return sanitizeQuestion(input, existingIds, false)
}

function stripForExport(question) {
  return {
    id: question.id,
    category: question.category,
    difficulty: question.difficulty,
    question: question.question,
    answer: question.answer,
    tags: question.tags,
  }
}

function useCustomQuestions() {
  const [storedQuestions, setStoredQuestions] = useState(readCustomQuestions)

  useEffect(() => {
    writeCustomQuestions(storedQuestions)
  }, [storedQuestions])

  const customQuestions = useMemo(
    () =>
      storedQuestions.map((question) => ({
        ...question,
        source: "custom",
      })),
    [storedQuestions]
  )

  const addCustomQuestion = useCallback((input) => {
    setStoredQuestions((currentQuestions) => {
      const existingIds = new Set([
        ...staticQuestionIds,
        ...currentQuestions.map((question) => question.id),
      ])
      const nextQuestion = createCustomQuestion(input, existingIds)

      if (!nextQuestion) {
        return currentQuestions
      }

      return [...currentQuestions, nextQuestion]
    })
  }, [])

  const updateCustomQuestion = useCallback((questionId, input) => {
    setStoredQuestions((currentQuestions) =>
      currentQuestions.map((question) => {
        if (question.id !== questionId) {
          return question
        }

        const updatedQuestion = sanitizeQuestion(
          {
            ...question,
            ...input,
            id: question.id,
            progressStatus: question.progressStatus,
            createdAt: question.createdAt,
            updatedAt: new Date().toISOString(),
          },
          new Set(),
          true
        )

        return updatedQuestion ?? question
      })
    )
  }, [])

  const deleteCustomQuestion = useCallback((questionId) => {
    setStoredQuestions((currentQuestions) =>
      currentQuestions.filter((question) => question.id !== questionId)
    )
  }, [])

  const markCustomQuestion = useCallback((questionId, progressStatus) => {
    setStoredQuestions((currentQuestions) =>
      currentQuestions.map((question) =>
        question.id === questionId
          ? {
              ...question,
              progressStatus,
              updatedAt: new Date().toISOString(),
            }
          : question
      )
    )
  }, [])

  const resetCustomCategoryProgress = useCallback((category) => {
    setStoredQuestions((currentQuestions) =>
      currentQuestions.map((question) =>
        question.category === category && question.progressStatus
          ? {
              ...question,
              progressStatus: undefined,
              updatedAt: new Date().toISOString(),
            }
          : question
      )
    )
  }, [])

  const resetAllCustomProgress = useCallback(() => {
    setStoredQuestions((currentQuestions) =>
      currentQuestions.map((question) =>
        question.progressStatus
          ? {
              ...question,
              progressStatus: undefined,
              updatedAt: new Date().toISOString(),
            }
          : question
      )
    )
  }, [])

  const importCustomQuestions = useCallback((input) => {
    const importedItems = Array.isArray(input)
      ? input
      : Array.isArray(input?.questions)
        ? input.questions
        : []
    const existingIds = new Set([
      ...staticQuestionIds,
      ...storedQuestions.map((question) => question.id),
    ])
    const nextQuestions = []
    let skippedCount = 0

    for (const item of importedItems) {
      const nextQuestion = sanitizeQuestion(item, existingIds)

      if (!nextQuestion) {
        skippedCount += 1
        continue
      }

      nextQuestions.push(nextQuestion)
    }

    if (nextQuestions.length > 0) {
      setStoredQuestions((currentQuestions) => [
        ...currentQuestions,
        ...nextQuestions,
      ])
    }

    return {
      added: nextQuestions.length,
      skipped: skippedCount,
    }
  }, [storedQuestions])

  const getExportQuestions = useCallback(
    () => storedQuestions.map(stripForExport),
    [storedQuestions]
  )

  return {
    customQuestions,
    addCustomQuestion,
    updateCustomQuestion,
    deleteCustomQuestion,
    markCustomKnown: (questionId) => markCustomQuestion(questionId, "known"),
    markCustomReview: (questionId) => markCustomQuestion(questionId, "review"),
    resetCustomCategoryProgress,
    resetAllCustomProgress,
    importCustomQuestions,
    getExportQuestions,
  }
}

export { CUSTOM_QUESTIONS_KEY, useCustomQuestions }
