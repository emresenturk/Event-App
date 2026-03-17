import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import '../../registration-site/src/index.css' /* Share the same global base CSS */
import './scanner.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
