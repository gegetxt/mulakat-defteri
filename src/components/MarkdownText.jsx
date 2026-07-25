function renderInlineCode(text) {
  return text.split(/(`[^`]+`)/g).map((part, index) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index}>{part.slice(1, -1)}</code>
    }

    return part
  })
}

function parseCodeBlock(value) {
  const normalizedValue = value.replace(/^\n/, "").replace(/\n$/, "")
  const lines = normalizedValue.split("\n")
  const firstLine = lines[0]?.trim()
  const hasLanguageHint = Boolean(
    firstLine && /^[a-zA-Z0-9_-]+$/.test(firstLine) && lines.length > 1
  )

  return {
    language: hasLanguageHint ? firstLine : "",
    code: hasLanguageHint ? lines.slice(1).join("\n") : normalizedValue,
  }
}

function MarkdownText({ text }) {
  const parts = text.split(/```([\s\S]*?)```/g)

  return (
    <div className="markdown-text">
      {parts.map((part, index) => {
        if (index % 2 === 1) {
          const codeBlock = parseCodeBlock(part)

          return (
            <pre key={index} data-language={codeBlock.language || undefined}>
              <code>{codeBlock.code}</code>
            </pre>
          )
        }

        return part
          .split(/\n{2,}/)
          .filter(Boolean)
          .map((paragraph, paragraphIndex) => (
            <p key={`${index}-${paragraphIndex}`}>
              {renderInlineCode(paragraph)}
            </p>
          ))
      })}
    </div>
  )
}

export { MarkdownText }
