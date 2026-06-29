import './MessageBubble.css'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github-dark.css'
import { useState } from 'react'

function MessageBubble({ role, content }) {
  const isUser = role === 'user'
  const [copiedIndex, setCopiedIndex] = useState(null)

  const handleCopy = (code, index) => {
    navigator.clipboard.writeText(code)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  let codeBlockIndex = 0

  return (
    <div className={`message-row ${isUser ? 'user-row' : 'assistant-row'}`}>
      <div className="message-avatar">
        {isUser ? (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        ) : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 8V4H8"/>
            <rect width="16" height="12" x="4" y="8" rx="2"/>
            <path d="M2 14h2"/>
            <path d="M20 14h2"/>
            <path d="M15 13v2"/>
            <path d="M9 13v2"/>
          </svg>
        )}
      </div>
      <div className={`message-content ${isUser ? 'user-message' : 'assistant-message'}`}>
        <span className="message-role-label">{isUser ? 'You' : 'OwnGPT'}</span>
        {isUser ? (
          <p>{content}</p>
        ) : (
          <ReactMarkdown
            rehypePlugins={[rehypeHighlight]}
            components={{
              pre({ children, ...props }) {
                const currentIndex = codeBlockIndex++
                // Extract code text from children
                const codeElement = children?.props;
                const codeText = codeElement?.children || '';
                return (
                  <div className="code-block-wrapper">
                    <div className="code-block-header">
                      <span className="code-lang">Code</span>
                      <button
                        className="copy-btn"
                        onClick={() => handleCopy(String(codeText), currentIndex)}
                      >
                        {copiedIndex === currentIndex ? (
                          <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="20 6 9 17 4 12"/></svg> Copied!</>
                        ) : (
                          <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg> Copy</>
                        )}
                      </button>
                    </div>
                    <pre {...props}>{children}</pre>
                  </div>
                )
              },
              code({ inline, className, children, ...props }) {
                if (inline) {
                  return <code className="inline-code" {...props}>{children}</code>
                }
                return <code className={className} {...props}>{children}</code>
              }
            }}
          >
            {content}
          </ReactMarkdown>
        )}
      </div>
    </div>
  )
}

export default MessageBubble
