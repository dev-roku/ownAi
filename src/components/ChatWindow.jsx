import './ChatWindow.css'
import MessageBubble from './MessageBubble.jsx'
import TypingIndicator from './TypingIndicator.jsx'
import { ChatContext } from '../context/ChatContext.jsx'
import { useContext, useState, useEffect, useRef } from 'react'

function ChatWindow() {
  const {
    prompt, setPrompt,
    reply, setReply,
    currThreadId,
    prevChats, setPrevChats,
    setNewChat, newChat,
    loading, setLoading,
    allThreads, setAllThreads
  } = useContext(ChatContext)

  const chatEndRef = useRef(null)
  const inputRef = useRef(null)

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [prevChats, loading])

  useEffect(() => {
    inputRef.current?.focus()
  }, [currThreadId])

  const sendMessage = async () => {
    if (!prompt.trim() || loading) return

    const userMessage = prompt.trim()
    setPrompt('')
    setNewChat(false)
    setLoading(true)
    setReply(null)

    // Add user message to prevChats immediately
    setPrevChats(prev => [...prev, { role: 'user', content: userMessage }])

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMessage, threadId: currThreadId })
      })
      const res = await response.json()

      // Add assistant reply
      setPrevChats(prev => [...prev, { role: 'assistant', content: res.reply }])
      setReply(res.reply)

      // Refresh thread list
      const threadsRes = await fetch('/api/threads')
      const threads = await threadsRes.json()
      setAllThreads(threads)
    } catch (err) {
      console.error('Failed to send message:', err)
      setPrevChats(prev => [...prev, { role: 'assistant', content: 'Sorry, something went wrong. Please try again.' }])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const suggestions = [
    { icon: '💡', text: 'Explain quantum computing', desc: 'in simple terms' },
    { icon: '✍️', text: 'Write a Python script', desc: 'to sort a list of numbers' },
    { icon: '🎨', text: 'Design a color palette', desc: 'for a modern web app' },
    { icon: '📝', text: 'Help me draft an email', desc: 'for a job application' },
  ]

  return (
    <main className="chat-window">
      <div className="chat-messages">
        {prevChats.length === 0 && !loading ? (
          <div className="empty-state">
            <div className="empty-logo">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="url(#gradient)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6c63ff"/>
                    <stop offset="100%" stopColor="#ab47bc"/>
                  </linearGradient>
                </defs>
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
            </div>
            <h1 className="empty-title">How can I help you today?</h1>
            <p className="empty-subtitle">Start a conversation or try one of these suggestions</p>
            <div className="suggestion-grid">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  className="suggestion-card"
                  onClick={() => { setPrompt(s.text + ' ' + s.desc); inputRef.current?.focus() }}
                >
                  <span className="suggestion-icon">{s.icon}</span>
                  <span className="suggestion-text">{s.text}</span>
                  <span className="suggestion-desc">{s.desc}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {prevChats.map((chat, index) => (
              <MessageBubble key={index} role={chat.role} content={chat.content} />
            ))}
            {loading && <TypingIndicator />}
          </>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="input-area">
        <div className="input-container">
          <textarea
            ref={inputRef}
            className="chat-input"
            placeholder="Message OwnGPT..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            onInput={(e) => {
              e.target.style.height = 'auto'
              e.target.style.height = Math.min(e.target.scrollHeight, 200) + 'px'
            }}
          />
          <button
            className={`send-btn ${prompt.trim() ? 'active' : ''}`}
            onClick={sendMessage}
            disabled={!prompt.trim() || loading}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="19" x2="12" y2="5"/>
              <polyline points="5 12 12 5 19 12"/>
            </svg>
          </button>
        </div>
        <p className="input-disclaimer">OwnGPT can make mistakes. Consider checking important information.</p>
      </div>
    </main>
  )
}

export default ChatWindow
