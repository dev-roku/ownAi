import './Sidebar.css'
import { useContext, useEffect, useState } from 'react'
import { ChatContext } from '../context/ChatContext.jsx'
import { v1 as uuidv1 } from 'uuid'

function Sidebar() {
  const {
    allThreads, setAllThreads,
    currThreadId, setCurrThreadId,
    setNewChat, setPrompt, setReply, setPrevChats
  } = useContext(ChatContext)

  const [collapsed, setCollapsed] = useState(false)

  const getAllThreads = async () => {
    try {
      const response = await fetch('/api/threads')
      const res = await response.json()
      setAllThreads(res)
    } catch (err) {
      console.error('Failed to fetch threads:', err)
    }
  }

  useEffect(() => {
    getAllThreads()
  }, [currThreadId])

  const createNewChat = () => {
    setNewChat(true)
    setPrompt('')
    setReply(null)
    setCurrThreadId(uuidv1())
    setPrevChats([])
  }

  const loadThread = async (threadId) => {
    try {
      const response = await fetch(`/api/threads/${threadId}`)
      const res = await response.json()
      setCurrThreadId(threadId)
      setPrevChats(res.messages || [])
      setNewChat(false)
      setReply(null)
      setPrompt('')
    } catch (err) {
      console.error('Failed to load thread:', err)
    }
  }

  const deleteThread = async (e, threadId) => {
    e.stopPropagation()
    try {
      await fetch(`/api/threads/${threadId}`, { method: 'DELETE' })
      if (currThreadId === threadId) {
        createNewChat()
      }
      getAllThreads()
    } catch (err) {
      console.error('Failed to delete thread:', err)
    }
  }

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <button className="toggle-btn" onClick={() => setCollapsed(!collapsed)} title={collapsed ? 'Expand' : 'Collapse'}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {collapsed ? (
              <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>
            ) : (
              <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>
            )}
          </svg>
        </button>
        {!collapsed && (
          <button className="new-chat-btn" onClick={createNewChat}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/>
              <line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            New Chat
          </button>
        )}
      </div>

      {!collapsed && (
        <div className="thread-list">
          {allThreads.length === 0 ? (
            <div className="no-threads">
              <p>No conversations yet</p>
            </div>
          ) : (
            allThreads.map((thread) => (
              <div
                key={thread.threadId}
                className={`thread-item ${currThreadId === thread.threadId ? 'active' : ''}`}
                onClick={() => loadThread(thread.threadId)}
              >
                <svg className="thread-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                </svg>
                <span className="thread-title">{thread.title}</span>
                <button className="delete-btn" onClick={(e) => deleteThread(e, thread.threadId)} title="Delete">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {!collapsed && (
        <div className="sidebar-footer">
          <div className="brand">
            <div className="brand-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
              </svg>
            </div>
            <span>OwnGPT</span>
          </div>
        </div>
      )}
    </aside>
  )
}

export default Sidebar
