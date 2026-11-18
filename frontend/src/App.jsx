import { useState } from 'react'
import heroImg from './assets/hero.png'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import './App.css'
import signUpPage from './pages/sign_up/SignUp.jsx'
import SignUpPage from './pages/sign_up/SignUp.jsx'

function App() {
  const [count, setCount] = useState(0)

  return (
    <div className='container'>
      <SignUpPage />
    </div>
  )
}

export default App
