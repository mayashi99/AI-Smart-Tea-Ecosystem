// Load the shared shell first. Tailwind utilities must be emitted afterwards
// so Component 02's utility-first layouts retain their original appearance.
import './styles.css'
import './index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
<<<<<<< HEAD
import './styles.css'
import './index.css'
=======
import { AuthProvider } from './lib/auth.jsx'
>>>>>>> fd92d44cf58a6cda33b3fe6f51273af66269c02c

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider><App /></AuthProvider>
  </StrictMode>,
)
