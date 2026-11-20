import React from 'react'
import { Outlet } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import Loading from '../components/Loading'
import { Navigate } from 'react-router-dom'
export function AuthLayout(){
    const {user,LoadingUser}=useAppContext()
    if (LoadingUser){
        return <Loading/>
    }
    if (!user){
        return <Navigate to="/login" replace/>
    }
    return <Outlet />
}
export function GuestLayout(){
    const {User,LoadingUser}=useAppContext()
    if (LoadingUser){
        return <Loading/>
    }
    if (User){
        return <Navigate to="/" replace/>
    }
    return <Outlet/>
}
