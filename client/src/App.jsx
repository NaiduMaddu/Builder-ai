import React from 'react'
import {Routes,Route, Navigate} from "react-router-dom"
import Authpage from './pages/AuthPage'
import { GuestLayout,AuthLayout } from './pages/Layout'
import Homepage from './pages/HomePage'
import BuilderPage from './pages/BuilderPage'
import PreviewPage from './pages/PreviewPage'
import { Toaster } from 'react-hot-toast'
import PublishPage from './pages/PublishPage'
const App = () => {
  return (
    <>
    <Toaster/>
    <Routes>
      {/* Login Routes */}
      <Route element={<GuestLayout/>}>
        <Route path='/login' element={<Authpage mode="login"/>}/>
        <Route path='/register' element={<Authpage mode="register"/>}/>
      </Route>
      {/* Protected Routes */}
      <Route element={<AuthLayout/>}>
        <Route path='/' element={<Homepage/>}/>
        <Route path='/builder/:id' element={<BuilderPage/>}/>
        <Route path='/preview/:id' element={<PreviewPage/>}/>
      </Route>
      {/*Fallback route*/}
      <Route path='*' element={<Navigate to={"/"} replace/>}/>
      {/* Public routes */}
      <Route path="/publish/:id" element={<PublishPage/>}/>
    </Routes>
    </>
  )
}

export default App