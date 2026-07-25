import { useCallback, useEffect, useState } from "react"
import questions from "@/data/questions.json"

const STORAGE_KEY = "mulakat-defteri-progress"
const VALID_STATUSES = new Set(["known", "review"])
const questionIds = new Set(questions.map((question) => question.id))

const questionsByCategory = questions.reduce((groups, question) => {
  if (!groups[question.category]) {
    groups[question.category] = []
  }

  groups[question.category].push(question)
  return groups
}, {})

function canUseLocalStorage() {
  try {
    return typeof window !== "undefined" && Boolean(window.localStorage)
  } catch {
    return false
  }
}

function sanitizeProgress(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {}
  }

  const progress = {}

  for (const [questionId, status] of Object.entries(value)) {
    if (!VALID_STATUSES.has(status)) {
      return {}
    }

    if (questionIds.has(questionId)) {
      progress[questionId] = status
    }
  }

  return progress
}

function readProgress() {
  if (!canUseLocalStorage()) {
    return {}
  }

  try {
    const storedValue = window.localStorage.getItem(STORAGE_KEY)

    if (!storedValue) {
      return {}
    }

    return sanitizeProgress(JSON.parse(storedValue))
  } catch {
    return {}
  }
}

function writeProgress(progress) {
  if (!canUseLocalStorage()) {
    return
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    return
  }
}

function getQuestionsForCategory(category, includeAll = false) {
  if (!category) {
    return includeAll ? questions : []
  }

  return questionsByCategory[category] ?? []
}

function useProgress() {
  const [progress, setProgress] = useState(readProgress)

  useEffect(() => {
    writeProgress(progress)
  }, [progress])

  const markStatus = useCallback((questionId, status) => {
    if (!questionIds.has(questionId)) {
      return
    }

    setProgress((currentProgress) => {
      if (currentProgress[questionId] === status) {
        return currentProgress
      }

      return {
        ...currentProgress,
        [questionId]: status,
      }
    })
  }, [])

  const markKnown = useCallback(
    (questionId) => {
      markStatus(questionId, "known")
    },
    [markStatus]
  )

  const markReview = useCallback(
    (questionId) => {
      markStatus(questionId, "review")
    },
    [markStatus]
  )

  const resetCategory = useCallback((category) => {
    const categoryQuestions = getQuestionsForCategory(category)

    if (categoryQuestions.length === 0) {
      return
    }

    setProgress((currentProgress) => {
      let hasChange = false
      const nextProgress = { ...currentProgress }

      for (const question of categoryQuestions) {
        if (question.id in nextProgress) {
          delete nextProgress[question.id]
          hasChange = true
        }
      }

      return hasChange ? nextProgress : currentProgress
    })
  }, [])

  const resetAll = useCallback(() => {
    setProgress((currentProgress) => {
      if (Object.keys(currentProgress).length === 0) {
        return currentProgress
      }

      return {}
    })
  }, [])

  const getStats = useCallback(
    (category, questionScope) => {
      const categoryQuestions = Array.isArray(questionScope)
        ? questionScope
        : getQuestionsForCategory(category, true)
      const stats = {
        total: categoryQuestions.length,
        known: 0,
        review: 0,
        unseen: 0,
      }

      for (const question of categoryQuestions) {
        const status = progress[question.id]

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
    [progress]
  )

  return {
    progress,
    markKnown,
    markReview,
    resetCategory,
    resetAll,
    getStats,
  }
}

export { useProgress }
