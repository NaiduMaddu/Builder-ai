import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/api";
const AppContext=createContext(undefined);
export function AppContextProvider({children}){
    const [user,SetUser]=useState(null);
    const [LoadingUser,SetLoadingUser]=useState(true);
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

    useEffect(()=>{
        checkSession()
    },[checkSession])

    return (
        <AppContext.Provider value={{user,LoadingUser}}>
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