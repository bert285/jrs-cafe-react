import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            fontFamily: "'Jost', sans-serif",
            background: '#fdfaf4',
            color: '#2e1e0f',
            border: '1px solid rgba(160,105,42,.2)',
            boxShadow: '0 8px 32px rgba(13,9,5,.12)',
            borderRadius: '4px',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#c9a84c', secondary: '#fdfaf4' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fdfaf4' },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
