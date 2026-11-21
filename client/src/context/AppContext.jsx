import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";
import toast from 'react-hot-toast'
import {useNavigate } from "react-router-dom";
const AppContext=createContext(undefined);
export function AppContextProvider({children}){
    const [user,SetUser]=useState(null);
    const [LoadingUser,SetLoadingUser]=useState(true);
    const navigate=useNavigate()
    //Auth Actions
    const checkSession=async ()=>{
        try{
            const {data}=await api.get("/api/auth/me");
            SetUser(data.user)
        }
        catch(error){
            SetUser(null)
        }
        finally{
            SetLoadingUser(false)
        }
    }
    const login=async (email ,password) => {
        try {
            const {data}=await api.post('/api/auth/login',{email,password})
            console.log("api response recived",data)
            SetUser(data.user)
            toast.success("Welcome Back")
            navigate("/")
            console.log("navigated to home ")
        } catch (error) {
            console.error(`Login Failed : ${error}`)
            const err_msg=error?.response?.data?.error || "Invalid email or password"
            toast.error(err_msg)
            throw new Error(err_msg)
        }
    }
    const register=async (name,email,password) => {
        try {
            const {data}=await api.post('/api/auth/register',{name,email,password})
            SetUser(data.user)
            toast.success("Welcome")
            navigate("/")
        } catch (error) {
            console.error(`Registration Failed : ${error}`)
            err_msg=error?.response?.data?.error || "Registration Failed"
            toast.error(err_msg);
            throw new Error(err_msg);
        }
    }


    useEffect(()=>{
        checkSession()
    },[])

    return (
        <AppContext.Provider value={{user,LoadingUser,login,register}}>
            {children}
        </AppContext.Provider>
    )
}
export function useAppContext(){
    const Context=useContext(AppContext)
    if (Context==undefined){
        throw "useAppContext must be used with in AppContextProvider"
    }
    return Context
}