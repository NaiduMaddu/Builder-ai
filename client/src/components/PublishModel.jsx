import { XIcon } from 'lucide-react';
import React from 'react'
import toast from 'react-hot-toast';

const PublishModel = ({publishing_url,onClose}) => {
    const handleCopyLink=()=>{
        if (!publishing_url) return;
        navigator.clipboard.writeText(publishing_url);
        toast.success("Public link is copied to clipboard");
    }
  return (
    <div className='absolute inset-0  bg-zinc-950/40 backdrop-blur-xs
    flex items-center justify-center'>
       <div className='bg-white border border-zinc-200 shadow-lg rounded-xl max-w-md w-full
       p-6 mx-4 relative'>
            <button className='absolute top-4 right-4 text-zinc-400
            hover:text-zinc-900 cursor-pointer'
            onClick={onClose}>{<XIcon size={16}/>}
            </button>
            <div className='mb-6'>
                <h3 className='text-lg font-medium text-zinc-900 mb-1'>Your Website is Live</h3>
                <p className='text-sm text-zinc-500'>Anyone with the link below can view your site.</p>
            </div>
            <div className='space-y-4'>
                <div>
                    <label
                    className='block text-[10px] font-semibold text-zinc-400
                    uppercase tracking-widest mb-1.5'>Published Link</label>
                    <input type='text' readOnly value={publishing_url}
                    className='w-full px-0 py-2 border-b border-zinc-200 text-sm text-zinc-900 bg-transparent
                    outline-none'/>
                </div>
                <div className='flex gap-2 pt-2'>
                    <button 
                    className="flex-1 py-2 bg-zinc-950 text-white
                    text-xs font-medium hover:bg-zinc-800 cursor-pointer
                    rounded-lg text-center"
                    onClick={handleCopyLink}>Copy Link</button>
                    <button 
                    onClick={()=>{
                        window.open(publishing_url,'_blank')
                    }}
                    className='flex-1 py-2 border border-zinc-900 text-zinc-700 text-xs
                    font-medium hover:bg-zinc-50 cursor-pointer rounded-lg text-center'>
                        Open Site
                    </button>
                </div>
            </div>
        </div> 
    </div>
  )
}

export default PublishModel