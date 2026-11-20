import React from 'react'
import {Routes,Route} from "react-router-dom"
import Authpage from './pages/Authpage'
import { GuestLayout,AuthLayout } from './pages/Layout'
import Homepage from './pages/Homepage'
import BuilderPage from './pages/BuilderPage'
import PreviewPage from './pages/PreviewPage'
const App = () => {
  return (
    <Routes>
      <Route element={<GuestLayout/>}>
        <Route path='/login' element={<Authpage mode="login"/>}/>
        <Route path='/register' element={<Authpage mode="register"/>}/>
      </Route>
      <Route element={<AuthLayout/>}>
        <Route path='/' element={<Homepage/>}/>
        <Route path='/builder:id' element={<BuilderPage/>}/>
        <Route path='/preview:id' element={<PreviewPage/>}/>
      </Route>
    </Routes>
  )
}

export default App