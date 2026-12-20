import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { SignInButton, UserButton } from '@clerk/react'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
     <h1>Welcom to kamlesh</h1>
    
      <SignInButton mode="modal"/>
     

    

     <UserButton/>
    </>
  )
}

export default App
