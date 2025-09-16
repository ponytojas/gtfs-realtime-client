import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import { App } from './ui/App'

// attach h3 to window for simple use in geo utils
import * as h3 from 'h3-js'
;(window as any).h3 = h3

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
