import { useState, useRef, useEffect } from 'react'
import { MessageCircle, X, Send, User, Bot, Loader2, ThumbsUp, ThumbsDown } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import classNames from 'classnames'

function App() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hi! I am the Acme Cloud AI support agent. How can I help you today?' }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMsg = input.trim()
    setInput('')
    setMessages(prev => [...prev, { role: 'user', text: userMsg }])
    setIsLoading(true)

    // Add empty assistant message that will be streamed into
    setMessages(prev => [...prev, { role: 'assistant', text: '' }])

    try {
      const response = await fetch('http://localhost:3001/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, session_id: 'widget-user' })
      })

      if (!response.ok) throw new Error('Network response was not ok')

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let done = false

      while (!done) {
        const { value, done: readerDone } = await reader.read()
        done = readerDone
        if (value) {
          const chunkString = decoder.decode(value, { stream: true })
          const lines = chunkString.split('\n')
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.replace('data: ', '').trim()
              if (dataStr === '[DONE]') {
                done = true
                break
              }
              try {
                const data = JSON.parse(dataStr)
                setMessages(prev => {
                  const newMessages = [...prev]
                  const lastMsg = newMessages[newMessages.length - 1]
                  if (data.text) {
                    lastMsg.text += data.text
                  }
                  if (data.conversationId) {
                    lastMsg.conversationId = data.conversationId
                  }
                  return newMessages
                })
              } catch (e) {
                console.error('Error parsing JSON from SSE', e)
              }
            }
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error)
      setMessages(prev => {
        const newMessages = [...prev]
        const lastMsg = newMessages[newMessages.length - 1]
        lastMsg.text = "I'm sorry, I encountered an error connecting to the server. Please try again later."
        return newMessages
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleFeedback = async (messageIndex, score) => {
    const msg = messages[messageIndex];
    if (!msg.conversationId || msg.feedbackScore !== undefined) return;

    // Optimistically update UI
    setMessages(prev => {
      const newMessages = [...prev];
      newMessages[messageIndex] = { ...msg, feedbackScore: score };
      return newMessages;
    });

    try {
      await fetch('http://localhost:3001/api/chat/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversation_id: msg.conversationId, score })
      });
    } catch (err) {
      console.error('Failed to submit feedback', err);
    }
  }

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
      
      {/* Chat Window */}
      <div 
        className={classNames(
          "pointer-events-auto origin-bottom-right transition-all duration-300 ease-out mb-4",
          "w-80 sm:w-96 h-[500px] max-h-[calc(100vh-100px)]",
          "glass-panel rounded-2xl flex flex-col overflow-hidden shadow-2xl",
          isOpen ? "scale-100 opacity-100" : "scale-90 opacity-0 pointer-events-none absolute bottom-16 right-0"
        )}
      >
        {/* Header */}
        <div className="bg-brand-600 text-white p-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <Bot size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-sm">Acme AI Support</h2>
              <p className="text-xs text-brand-100">Typically replies instantly</p>
            </div>
          </div>
          <button 
            onClick={() => setIsOpen(false)}
            className="text-brand-100 hover:text-white hover:bg-white/10 p-1.5 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide bg-gradient-to-b from-transparent to-white/30 dark:to-gray-900/30">
          {messages.map((msg, idx) => (
            <div 
              key={idx} 
              className={classNames(
                "flex items-end gap-2 max-w-[85%] animate-fade-in-up",
                msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
              )}
            >
              <div className={classNames(
                "w-7 h-7 rounded-full flex items-center justify-center shrink-0 shadow-sm",
                msg.role === 'user' ? "bg-brand-100 text-brand-600 dark:bg-brand-900 dark:text-brand-200" : "bg-gradient-to-br from-brand-500 to-brand-600 text-white"
              )}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className="flex flex-col gap-1 w-full">
                <div 
                  className={classNames(
                    "p-3 rounded-2xl shadow-sm text-sm",
                    msg.role === 'user' 
                      ? "bg-brand-600 text-white rounded-br-sm" 
                      : "bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-bl-sm border border-gray-100 dark:border-gray-700"
                  )}
                >
                  {msg.role === 'user' ? (
                    <p>{msg.text}</p>
                  ) : (
                    <div className="prose prose-sm dark:prose-invert max-w-none">
                      {msg.text === '' && isLoading ? (
                        <div className="flex gap-1 items-center h-5">
                          <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-pulse"></span>
                          <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-pulse delay-75"></span>
                          <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-pulse delay-150"></span>
                        </div>
                      ) : (
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {msg.text.replace(/\[ESCALATE\]/g, '\n\n**🔔 An escalation to a human agent has been triggered. Our support team will reach out to you shortly.**')}
                        </ReactMarkdown>
                      )}
                    </div>
                  )}
                </div>
                
                {/* Feedback Buttons */}
                {msg.role === 'assistant' && msg.conversationId && (
                  <div className="flex items-center gap-2 pl-1 pt-0.5">
                    <button 
                      onClick={() => handleFeedback(idx, 1)}
                      disabled={msg.feedbackScore !== undefined}
                      className={classNames(
                        "p-1 rounded-full transition-colors",
                        msg.feedbackScore === 1 ? "text-green-600 bg-green-50 dark:bg-green-900/30" : "text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
                      )}
                    >
                      <ThumbsUp size={14} className={msg.feedbackScore === 1 ? "fill-current" : ""} />
                    </button>
                    <button 
                      onClick={() => handleFeedback(idx, -1)}
                      disabled={msg.feedbackScore !== undefined}
                      className={classNames(
                        "p-1 rounded-full transition-colors",
                        msg.feedbackScore === -1 ? "text-red-600 bg-red-50 dark:bg-red-900/30" : "text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800"
                      )}
                    >
                      <ThumbsDown size={14} className={msg.feedbackScore === -1 ? "fill-current" : ""} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSubmit} className="p-3 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 shrink-0">
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask a question..."
              className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full pl-4 pr-12 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 transition-all dark:text-white"
              disabled={isLoading}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              className="absolute right-1.5 p-1.5 bg-brand-600 text-white rounded-full hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
            </button>
          </div>
        </form>
      </div>

      {/* Floating Action Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={classNames(
          "pointer-events-auto flex items-center justify-center w-14 h-14 rounded-full shadow-lg transition-transform duration-300",
          "bg-gradient-to-r from-brand-500 to-brand-600 hover:shadow-xl hover:scale-105 active:scale-95 text-white",
          isOpen ? "rotate-90 scale-0 opacity-0 absolute" : "rotate-0 scale-100 opacity-100"
        )}
      >
        <MessageCircle size={28} />
      </button>

    </div>
  )
}

export default App
