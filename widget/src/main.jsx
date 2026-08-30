import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import Admin from './Admin.jsx'

function Root() {
  const [route, setRoute] = useState(window.location.hash)

  useEffect(() => {
    const handleHashChange = () => setRoute(window.location.hash)
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  if (route === '#admin') {
    return <Admin />
  }

  return (
    <>
      <App />
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 p-8">
        <h1 className="text-2xl font-bold mb-4 dark:text-white">Your Website Demo</h1>
        <p className="text-gray-600 dark:text-gray-400 max-w-2xl">
          Welcome to Acme Cloud! We provide high-performance cloud computing solutions. 
          If you have any questions, just ask our AI support widget in the bottom right corner!
        </p>
        <p className="mt-8 text-sm text-gray-500">
          Want to see the admin view? <a href="#admin" className="text-brand-600 hover:underline">Go to /#admin</a>
        </p>
      </div>
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
