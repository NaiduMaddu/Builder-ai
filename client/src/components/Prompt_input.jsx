import { ArrowRightIcon, CloudUploadIcon, Loader2Icon, MicIcon } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'

const Prompt_input = ({onsubmit,loading=false,placeholder="Describe the web you want to build",large=false,autofocus=false,
 varient}) => {
        const [value,setvalue]=useState("");
        const textarearef=useRef(null)
        const Handle_key=(e)=>{
            if(e.key=="Enter" && !e.shiftKey){
                e.preventDefault()
                Handle_Submit()
            }
        }
        const Handle_Submit=(e)=>{
            if(e) e.preventDefault()
                const trimmed=value.trim()
            if(!trimmed || loading) return;
            onsubmit(trimmed)
            setvalue("")
            
        }
        useEffect(()=>{
            if(autofocus && textarearef.current){
                textarearef.current.focus();
            }
        },[autofocus])
        if (varient=="glass")
            return (<form onSubmit={Handle_Submit} className='max-w-2xl w-full bg-white/10
            backdrop-blur-xl rounded-xl ring-1 ring-white/25 focus-within:ring-2
            focus-within:ring-white/30 overflow-hidden transition'>
                <textarea ref={textarearef} value={value} onChange={(e)=>{
                    setvalue(e.target.value) 
                }} onKeyDown={Handle_key} placeholder={placeholder} disabled={loading}
                rows={3} className='w-full p-4 pb-2 resize-none placeholder:text-white/60
                outline-none bg-transparent text-white text-base'>

                </textarea>
            <div className='flex items-center justify-between pb-3 px-3 gap-2
            '>
                <label htmlFor='file'
                className='border border-white/20 text-white/80
                hover:text-white hover:border-white/30 p-1.5 rounded-md 
                cursor-pointer flex items-center justify-center'>
                <input type='file' id='file' hidden/>
                <CloudUploadIcon size={18}/>
                </label>
                <div className='flex items-center justify-end gap-2'>
                    <button  type='button' className='
                    flex items-center justify-center p-1
                    text-white/70 hover:text-white cursor-pointer'>
                        <MicIcon size={18}/>
                    </button>
                    <button type='submit' disabled={!value.trim() || loading}  
                    className='inline-flex items-center justify-center p-1.5 rounded-full bg-red-600
                    disabled:opacity-40 cursor-pointer rounded-full shrink-0 hover:bg-zinc-800'>
                        {loading ? <Loader2Icon className='animate-spin' size={18}/> :<ArrowRightIcon size={18}/> }
                    </button>
                </div>
            </div>
            </form>
    )
    
    return (
    <form
        onSubmit={Handle_Submit}
        className="max-w-2xl w-full bg-zinc-50 rounded-xl ring-1 ring-zinc-200
        focus-within:ring-2 focus-within:ring-blue-400 overflow-hidden transition"
    >
        <div className="flex items-center gap-2 p-2">
            <textarea
                ref={textarearef}
                value={value}
                onChange={(e) => setvalue(e.target.value)}
                onKeyDown={Handle_key}
                placeholder={placeholder}
                disabled={loading}
                rows={1}
                className="flex-1 min-w-0 p-2 resize-none placeholder:text-zinc-400
                outline-none bg-transparent text-zinc-800 text-sm"
            />

            <button
                type="submit"
                disabled={!value.trim() || loading}
                className="shrink-0 flex items-center justify-center p-2 rounded-full
                bg-zinc-200 hover:bg-zinc-400 disabled:opacity-40"
            >
                {loading
                    ? <Loader2Icon className="animate-spin" size={18} />
                    : <ArrowRightIcon size={15} />
                }
            </button>
        </div>
    </form>
)
    }

export default Prompt_input