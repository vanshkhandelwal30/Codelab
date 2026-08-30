import { useState, useEffect } from 'react'
import { AlertTriangle, ThumbsUp, ThumbsDown, MessageSquare, Clock } from 'lucide-react'
import classNames from 'classnames'

export default function Admin() {
  const [conversations, setConversations] = useState([])
  const [loading, setLoading] = useState(true)
  const [auth, setAuth] = useState(false)
  const [password, setPassword] = useState('')

  const fetchConversations = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/admin/conversations')
      const data = await res.json()
      setConversations(data)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (auth) {
      fetchConversations()
    }
  }, [auth])

  if (!auth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
        <div className="bg-white dark:bg-gray-900 p-8 rounded-2xl shadow-xl max-w-sm w-full border border-gray-100 dark:border-gray-800">
          <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800 dark:text-gray-100">Admin Login</h2>
          <form onSubmit={(e) => { e.preventDefault(); if (password === 'admin123') setAuth(true); else alert('Incorrect password') }}>
            <input 
              type="password" 
              placeholder="Enter password (admin123)" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg mb-4 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-white"
            />
            <button type="submit" className="w-full bg-brand-600 text-white py-2 rounded-lg hover:bg-brand-700 transition-colors">
              Login
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-6 md:p-12 text-gray-800 dark:text-gray-100">
      <div className="max-w-6xl mx-auto space-y-6">
        
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold">Support Dashboard</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Monitor AI interactions and escalations</p>
          </div>
          <div className="flex gap-4">
            <div className="bg-white dark:bg-gray-900 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col items-center">
              <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Total</span>
              <span className="text-xl font-semibold">{conversations.length}</span>
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 px-4 py-2 rounded-lg border border-red-100 dark:border-red-900/30 shadow-sm flex flex-col items-center">
              <span className="text-xs text-red-600 dark:text-red-400 font-medium uppercase tracking-wider">Escalated</span>
              <span className="text-xl font-semibold text-red-700 dark:text-red-300">
                {conversations.filter(c => c.escalated).length}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-gray-500">Loading conversations...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-gray-50 dark:bg-gray-800/50 text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-gray-800">
                  <tr>
                    <th className="px-6 py-4 font-medium">Session ID</th>
                    <th className="px-6 py-4 font-medium">Message</th>
                    <th className="px-6 py-4 font-medium">Feedback</th>
                    <th className="px-6 py-4 font-medium">Escalated</th>
                    <th className="px-6 py-4 font-medium">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                  {conversations.map((c) => (
                    <tr 
                      key={c.id} 
                      className={classNames(
                        "hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors",
                        c.escalated ? "bg-red-50/50 dark:bg-red-900/10" : ""
                      )}
                    >
                      <td className="px-6 py-4 font-mono text-xs text-gray-500">{c.session_id}</td>
                      <td className="px-6 py-4">
                        <div className="max-w-md truncate" title={c.user_message}>
                          <MessageSquare size={14} className="inline mr-2 text-brand-500" />
                          {c.user_message}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {c.feedback_score === 1 && <ThumbsUp size={16} className="text-green-500 inline fill-current" />}
                        {c.feedback_score === -1 && <ThumbsDown size={16} className="text-red-500 inline fill-current" />}
                        {c.feedback_score === null && <span className="text-gray-300 dark:text-gray-600">-</span>}
                      </td>
                      <td className="px-6 py-4">
                        {c.escalated && (
                          <span className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300">
                            <AlertTriangle size={12} />
                            Escalated
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-500 flex items-center gap-2">
                        <Clock size={14} />
                        {new Date(c.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                  {conversations.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                        No conversations found in the database.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
