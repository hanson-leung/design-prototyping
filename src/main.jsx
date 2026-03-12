import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { CampaignProvider } from './context/CampaignContext'
import { DevModeProvider } from './components/DevMode'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <CampaignProvider>
        <DevModeProvider>
          <App />
        </DevModeProvider>
      </CampaignProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
