import React, { useEffect, useState } from 'react'
import { useAppContext } from '../context/AppContext'
import { useParams } from 'react-router-dom'
import Loading from '../components/Loading'
import BuilderHeader from '../components/BuilderHeader'
import { useNavigate } from 'react-router-dom'
import { FolderTreeIcon, MessageSquare, MessageSquareIcon } from 'lucide-react'
import ChatPanel from '../components/ChatPanel'
import FileExplorer from '../components/FileExplorer'
import PreviewPanel from '../components/PreviewPanel'
import AgentProgressDashboard from '../components/AgentProgressDashboard'
import PublishModel from '../components/PublishModel'
import api from '../api/api'
import toast from 'react-hot-toast'
import { exportProjectZip } from '../utils/exportProject'
const BuilderPage = () => {
  const navigate=useNavigate()
  const {ActiveProject,LoadingActiveProject,ActiveFile,
    ShowCode,SetActiveFile,SetShowCode,loadproject,logout,ChatLoading,Handle_Chat}=useAppContext()
  const {id}=useParams()
  // States
  const [Lefttab,SetLefttab]=useState("chat");
  const [publishing,setpublishing]=useState(false);
  const [publishing_url,setpublishing_url]=useState(null);

  useEffect(()=>{
    if(!id) return;
    loadproject(id,true)
  },[id])
    useEffect(()=>{
    if(!id || !ActiveProject) return;
    if (ActiveProject.status=="pending" || ActiveProject.status=="generating"){
    const  interval= setInterval(()=>{
        loadproject(id,true)
      },1500)
      clearInterval(interval)
    }
  },[id,loadproject,ActiveProject])
  const HandleOpenPreview=()=>{
    if(!id) return;
    window.open(`/preview/${id}`,"_blank")
  }
  const Handle_Publish=async ()=>{
      if (!id) return;
      setpublishing(true)
      try {
        await api.post(`api/project/${id}/publish`)
        const URL=`${window.location.origin}/publish/${id}`
        setpublishing_url(URL)
        toast.success("Website Published Successfully")
      } catch (error) {
        console.error('Publish failed',error)
        toast.error(error?.response?.data?.error,"Publish failed")
      }
      finally{
        setpublishing(false)
      }
  }
  const Handle_Download=()=>{
    if(!ActiveProject) return;
    exportProjectZip(ActiveProject)
  }
  if (!LoadingActiveProject || !ActiveProject) return <Loading/>;
  return (
    <div className=' h-screen flex flex-col bg-white overflow-hidden text-zinc-900
    relative'>
      {/* Top Header */}
      <BuilderHeader ProjectName={ActiveProject.name}
      version={ActiveProject.version}
      showCode={ShowCode}
      publishing={publishing}
      onToggleShowCode={()=>{
        SetShowCode(!ShowCode)
      }}
      onOpenPreview={HandleOpenPreview}
      onPublish={Handle_Publish}
      onDownload={Handle_Download}
      onBack={()=>{
        navigate("/")
      }}
      onLogout={logout}
      />
      {/* Main layout */}
      <div className='flex-1 flex overflow-hidden'>
      {/* Left Sidebar */}
      <div className='w-[320px] shrink-0 flex flex-col border-r border-zinc-200 bg-white'>
      {/* Sidebar tabs */}
      <div className='flex border-b border-zinc-100'>
        <button onClick={()=>SetLefttab("chat")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs
          font-medium cursor-pointer ${Lefttab=="chat" ? "text-zinc-900 border-b-2 border-zinc-900"
            :"text-zinc-400 hover:text-zinc-700"}`}>
          <MessageSquareIcon size={13}/> Chat
        </button>
          <button onClick={()=>SetLefttab("files")}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs
          font-medium cursor-pointer ${Lefttab=="files" ? "text-zinc-900 border-b-2 border-zinc-900"
            :"text-zinc-400 hover:text-zinc-700"}`}>
          <FolderTreeIcon size={13}/> Files
        </button>
      </div>
      {/* Sidebar Content */}
      <div className='flex-1 overflow-hidden'>
            {Lefttab=="chat" ? (
                <ChatPanel messages={ActiveProject.messages} onSend={Handle_Chat} loading={ChatLoading}/>
            ):
            (
              <FileExplorer files={ActiveProject.files} ActiveFile={ActiveFile}
                onFileSelect={(path)=>{
                  SetActiveFile(path)
                  SetShowCode(true)
                }}/>
            )}
      </div>
      </div>
      {/* Preview / Code Area */}
      <div className='flex-1 overflow-hidden'>
          {ActiveProject.status==="pending" || ActiveProject.status==="generating" || ActiveProject.status==="failed"?
          (<AgentProgressDashboard project={ActiveProject}/>):
          (
            <PreviewPanel  project={ActiveProject} ActiveFile={ActiveFile}
            ShowCode={ShowCode}/>
          )
          }  
      </div>
      </div>
      {publishing_url && <PublishModel publishing_url={publishing_url} onClose={()=>{
        setpublishing_url(null)
      }}/>}
    </div>
  )
}

export default BuilderPage