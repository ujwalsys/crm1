import { useState } from 'react'
import Loader from './components/Loader'
import SpaceCRMApp from './SpaceCRMApp'

function App() {
  const [ready, setReady] = useState(false)

  return (
    <>
      {!ready && <Loader onFinish={() => setReady(true)} />}
      {ready && <SpaceCRMApp />}
    </>
  )
}

export default App