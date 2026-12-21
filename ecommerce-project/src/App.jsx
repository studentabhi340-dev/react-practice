import { HomePage } from './pages/HomePage'
import { Routes, Route } from 'react-router'
import './App.css'

function App() {
  return (
    <Routes>
      <Route index element={<HomePage/>} />  //path="/" is the default route for the home page
      <Route path="checkout" element={<div>Checkout</div>} /> 
    </Routes>
   
  )
}

export default App
