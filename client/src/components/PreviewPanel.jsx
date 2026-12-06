import React, { useEffect, useMemo, useRef, useState } from 'react'
import {SandpackCodeEditor, SandpackLayout, SandpackPreview, SandpackProvider, useSandpack} from '@codesandbox/sandpack-react'
import { detectDependencies } from '../utils/sandpackUtils';

import { useAppContext } from '../context/AppContext';
import SandpackErrorMonitor from './SandpackErrorMonitor';

function SandpackFileWatcher({onLiveFilesChange}){
    const {sandpack}=useSandpack();
    const {files}=sandpack;
    const {ActiveProject,updateProjectFiles}=useAppContext()
    const ActiveProjectRef=useRef(ActiveProject)
    useEffect(()=>{
    ActiveProjectRef.current=ActiveProject}
    ,
    [ActiveProject]);
        useEffect(()=>{
            const project=ActiveProjectRef.current
            if(!project) return;
            let hasChanges=false;
            let updateFiles={}
            for (const [path,fileobj] of Object.entries(files)) {
                const filecode=fileobj.code
                updateFiles[path]=filecode
                const originalContent=typeof project.files[path]==="string"?project.files[path]:project.files[path]?.content
                if (originalContent===undefined && originalContent!==filecode){
                    hasChanges=true
                }
            }
            onLiveFilesChange(updateFiles)
            if(hasChanges){
                updateProjectFiles(updateFiles)
            }
        }
        
    ,
    [files]);
    return null
    
}


const PreviewPanel = ({project,ActiveFile,ShowCode}) => {
    const [showErrorOverlay,setShowErrorOverlay]=useState(true);

    const [liveFiles,setLiveFiles]=useState(project.files)
    const [prevProjectKey,setPrevProjectKey]=useState(`${project._id}-${project.version}`)
    const currentKey=`${project._id}-${project.version}`

    if (prevProjectKey!=currentKey){
        setPrevProjectKey(currentKey);
        setLiveFiles(project.files)
    }

    const handleLiveFilesChange=(newFiles)=>{
        setLiveFiles((prev)=>{
            let changed=false
            for (const [path,code] of Object.entries(newFiles)) {
                if (prev[path]!=code){
                    changed=true
                    break
                }
                
            }
            return changed?newFiles:prev
        })
    }


    // convert livefiles to sandpack format
    const sandpackFiles=useMemo(()=>{
        const spFiles={};
        for (const [path,Content] of Object.entries(liveFiles) ){
            const fileCode=typeof Content==="string" ? Content : Content?.content || "";
            spFiles[path]={
                code:fileCode,
                active:path===ActiveFile,
            }
        }
        return spFiles
    },[liveFiles,ActiveFile])

    // detect dependencies from import statements using livefiles
    const dependencies=useMemo(()=>{
        return detectDependencies()
    },[liveFiles])

  return (
    <div className='h-full w-full'>
        <SandpackProvider key={currentKey} template='react' files={sandpackFiles} customSetup={{dependencies}} options={
            {
                externalResources:[
                    "https://cdn.tailwindcss.com",
                    "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css"
                ],
                classes:{
                    "sp-wrapper":"sp-wrapper",
                    "sp-layout":"sp-layout",
                    "sp-preview":"sp-preview",
                },
                logLevel:0,
            }
        }
        theme={
            {
              colors:{
                surface1:"#ffffff",
                surface2:"#f4f4f5",
                surface3:"#e4e4e7",
                clickable:"#71717a,",
                base:"#a1a1aa",
                hover:"#18181b",
                accent:"#18181b",
                error:"#ef4444",
                errorSurface:"#fef2f2",
              },  
              font:{
                body:"`Urbanist, system-ui -apple-system, sans-serif",
                mono:"`Geist Mono , ui-monospace, monospace",
                size:"13px",
                lineHeight:"1.6",
              }
            }
        }>

        <SandpackFileWatcher onLiveFilesChange={handleLiveFilesChange}/>
        <SandpackErrorMonitor onErrorChange={setShowErrorOverlay}/>
        <SandpackLayout
          style={{
                height:"100%",
                border:"none",
                borderRadius:0,
                background:"transparent"

            }}>
                {ShowCode && (
                    <SandpackCodeEditor showTabs showLineNumbers
                showInlineErrors wrapContent style={{height:"100%",
                    flex:1,minWidth:0
                }}/>
              )}
              <SandpackPreview showNavigator={false} showRefreshButton
              showOpenInCodeSandbox={false} showSandpackErrorOverlay={showErrorOverlay}
              style={{height:"100%",flex:ShowCode?1:2,minWidth:0}}/>
                
        </SandpackLayout>
        </SandpackProvider>
    </div>
  )
}

export default PreviewPanel