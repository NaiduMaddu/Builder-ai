import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../api/api";
import toast from 'react-hot-toast'
import {useNavigate } from "react-router-dom";
import { HalfNote, Hand, User } from "lucide-react";
import debounce from "lodash.debounce"
const AppContext=createContext(undefined);
export function AppContextProvider({children}){
    // Auth states
    const [user,SetUser]=useState(null);
    const [LoadingUser,SetLoadingUser]=useState(true);
    const navigate=useNavigate()
    // States
    const [projects,Setproject]=useState([])
    const [LoadingProject,SetLoadingProject]=useState(true);
    const [ActiveProject,SetActiveProject]=useState(null)
    const [LoadingActiveProject,SetLoadingActiveProject]=useState(true)
    const [ChatLoading,SetChatLoading]=useState(false)
    const [GeneratingProject,SetGeneratingProject]=useState(false)
    const [ActiveFile,SetActiveFile]=useState("/App.js")
    const [ShowCode,SetShowCode]=useState(false)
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
            const err_msg=error?.response?.data?.error || "Registration Failed"
            toast.error(err_msg);
            throw new Error(err_msg);
        }
    }


    useEffect(()=>{
        checkSession()
    },[])

    const logout=async ()=>{
        try {
        await api.post("/api/auth/logout")
        SetUser(null)
        Setproject([])
        SetActiveProject(null)
        toast.success("Successfully logged out")
        navigate("/")
        } catch (error) {
            console.error("Logout failes",error)
            toast.error("Logout Failed")
        }
    }
    // Project Actions
    const loadprojects= useCallback(async()=>{
        if (!user) return;
        try {
            const {data}= await api.get("/api/projects")
            Setproject(data)
        } catch (error) {
            console.error("Unable load the projects",error)
            toast.error("Failed to load project lists.")
        }
        finally{
            SetLoadingProject(false)
        }
    },[user])
    // loadproject
    const loadproject=async(id,silent=false)=>{
        if(!user) return;
        if(!silent) SetLoadingActiveProject(true)
            try {
               const {data}=await api.get(`/api/projects/${id}`)
               SetActiveProject(data) 
               const files=Object.keys(data);
               if (files.length>0){
                SetActiveFile(
                    (prev)=>{
                        if (files.includes(prev)) return;
                        if (files.includes("/App.js")) return "/App.js"
                        return files[0]
               }
                )
               }
            } catch (error) {
                console.error("Failed to load project",error)
                if (!silent){
                    toast.error("Failed to load project")
                    navigate("/")
                }
            }
            finally{
                if(!silent){
                    SetLoadingActiveProject(false)
                }
            }
    }
    useEffect(()=>{
        if (!ActiveProject?._id || !user) return;
        const isOngoing=ActiveProject._status=="generating" || ActiveProject._status=="pending" || ActiveProject._status=="revising"
        if(isOngoing){
            SetChatLoading(true)
            const interval=setInterval(()=>{
                loadproject(ActiveProject._id,true)
            },2000);
            return ()=>clearInterval(interval)
        }
        else{
            SetChatLoading(false)
        }
    },[ActiveProject?._id,ActiveProject?._status,loadproject,user])

    const Handle_Generate=useCallback(async (prompt)=>{
        if(!user) return;
        SetGeneratingProject(true)
        try {
            const {data}=await api.post("/api/projects",{prompt})
            toast.success("Ai Agent is planning structure...")
            navigate(`/builder/${data._id}`)
        } catch (error) {
            console.error("Failed to generate project",error)
            toast.error(error?.response?.data?.error||"Failed to generate project...")
        }
        finally{
            SetGeneratingProject(false)
        }
    },[navigate,user])

    const Handle_Delete=useCallback(async (id)=>{
    if(!user) return;
    try {
        const {data}=await api.delete("/api/projects",{id})
        Setproject((prev)=>{
            prev.filter((p)=>{
                return p._id!=id
            })
        })
        toast.success("Project deleted successfully...")
    } catch (error) {
        console.error("Failed to delete project",error)
        toast.error(error?.response?.data?.error||"Failed to delete project...")
    }
},[user])

    const Handle_Chat=useCallback(async (prompt)=>{
        if (!user || !ActiveProject) return;
        SetChatLoading(true)
        try {
           const data= await api.post(`/api/projects/${ActiveProject._id}/chat`)
            SetActiveProject(data)
            if(data.errors && data.errors.length>0){
                toast.error(`${data.errors.length} revision patch(es) failed`)
            }
            else{
                toast.success(`Updated to version ${data.version}`)
            }
        } catch (error) {
                console.error("Revision request failed:",error);
                toast.error(error?.response?.data?.error || "Revision request failed");
        }
        finally{
            SetChatLoading(false)
        }
    },[ActiveProject,user])


    const debouncedSave=useMemo(()=>
        debounce(async(files,id)=>{
            try {
                await api.put(`/api/projects/${id}/files`,{files});
            } catch (error) {
                console.error("Failed to save modifications",error)
                toast.error("Failed to save modifications")
            }
        },1000)
    ,[])
    useEffect(()=>{
        return ()=>{
            debouncedSave.cancel()
        }
    },[debouncedSave])
    const updateProjectFiles=useCallback(
        async (files) => {
            if (!ActiveProject || ! user) return;
            debouncedSave(files,ActiveProject._id)
            
        },
        [ActiveProject,user,debouncedSave]
    )


    return (
        <AppContext.Provider value={{user,LoadingUser,login,register,
        projects,LoadingProject,ActiveProject,
        LoadingActiveProject,ChatLoading,GeneratingProject,ActiveFile,ShowCode,SetActiveFile,SetShowCode,
        logout,Handle_Delete,Handle_Generate,loadproject,loadprojects,Handle_Chat,
        updateProjectFiles
        }}>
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