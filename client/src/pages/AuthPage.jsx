import React, { useContext, useState } from 'react'
import Login_Left from '../components/Login_Left'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeClosed, EyeIcon, EyeOffIcon, Loader, Loader2Icon } from 'lucide-react'
import { useAppContext } from '../context/AppContext'
const Authpage = ({mode}) => {
  const isLogin=mode==="login"
  const [error,seterror]=useState(null)
  const [loading,setloading]=useState(false)
  const [name,setname]=useState("")
  const [email,setemail]=useState("")
  const[password,setpassword]=useState("")
  const[showpassword,setshowpassword]=useState(false)
  const {login,register}=useAppContext()
  const navigate=useNavigate()
  const Handle_Submit=async (error)=>{
    error.preventDefault()
    seterror("")
    setloading(true)
    try {
      if (mode=="login"){
      await login(email,password)
    }
    else{
      await register(name,email,password)
    }
    navigate("/")
    } catch (error) {
      seterror((error.message || mode==="login") ? "Invaid email or password":"Registration Failed")
    }
    finally{
      setloading(false)
    }

  }

  return (
    <div className='min-h-screen bg-white flex text-zinc-900 font-sans'>
      {/* Left Panel Branding*/}
      <Login_Left/>
      {/* Right Panel Form */}
      <div className='flex-1 flex items-center justify-center p-8'>
        <div className='w-full max-w-sm'>
          <div className='mb-10'> 

            <h1 className="text-3xl font-medium tracking-tight text-zinc-900 mb-1.5
            font-sans">{isLogin?"Sign in":"Create an account"}</h1>
            <p className="text-sm text-zinc-400">{isLogin?"Enter your credentials to access your website builder.":"Get started by entering your registration details."}</p>

          </div>
          {error && <div className='mb-6 p-3 border border-red-200 bg-red-50
          text-red-700 text-xs rounded'>
            {error}</div>}
          <form onSubmit={Handle_Submit}>
            {!isLogin && 
            <div>
              <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">Full Name</label>
              <input type='text' value={name} required placeholder='John Doe' className="
              w-full pl-2 py-2 border-b border-zinc-200 focus:outline-none focus:border-zinc-950
              text-sm text-zinc-900 bg-transparent placeholder-zinc-300 transition-colors" onChange={(event)=>{
                setname(event.target.value)
              }}/>
              <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">Email</label>
              <input type='email' value={email} required className="
              w-full pl-2 py-2 border-b border-zinc-200 focus:outline-none focus:border-zinc-950
              text-sm text-zinc-900 bg-transparent placeholder-zinc-300 transition-colors" placeholder='you@example.com' onChange={(event)=>{
                setemail(event.target.value)
              }}/>
              <label id='password' className="block text-[11px] font-semibold text-zinc-400  uppercase tracking-widest mb-2">Password</label>
              <div className='relative'>
                <input type={showpassword ? "text":"password"} required value={password} placeholder="........" className="
              w-full pl-2 py-2 border-b border-zinc-200 focus:outline-none focus:border-zinc-950
              text-sm text-zinc-900 bg-transparent placeholder-zinc-300 pr-8" onChange={(event)=>{
                setpassword(event.target.value)
              }}/>
              <button className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-300
              hover:text-zinc-600 flex items-center justify-center cursor-pointer transition-colors" type='button' onClick={(event)=>{
                setshowpassword(!showpassword)
              }}>{showpassword?<EyeOffIcon size={14} /> :<EyeIcon size={14}/>}
              </button>
              </div>
            </div>}
            {isLogin && <div>
              <label className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-widest mb-2">Email</label>
              <input type='email' value={email} required className="
              w-full pl-2 py-2 border-b border-zinc-200 focus:outline-none focus:border-zinc-950
              text-sm text-zinc-900 bg-transparent placeholder-zinc-300 transition-colors" placeholder='you@example.com' onChange={(event)=>{
                setemail(event.target.value)
              }}/>
              <label id='password' className="block text-[11px] font-semibold text-zinc-400  uppercase tracking-widest mb-2">Password</label>
              <div className='relative'>
                <input type={showpassword ? "text":"password"} required value={password} placeholder="........" className="
              w-full pl-2 py-2 border-b border-zinc-200 focus:outline-none focus:border-zinc-950
              text-sm text-zinc-900 bg-transparent placeholder-zinc-300 pr-8" onChange={(event)=>{
                setpassword(event.target.value)
              }}/>
              <button className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-300
              hover:text-zinc-600 flex items-center justify-center cursor-pointer transition-colors" type='button' onClick={(event)=>{
                setshowpassword(!showpassword)
              }}>{showpassword?<EyeOffIcon size={14} /> :<EyeIcon size={14}/>}
              </button>
              </div>
            </div>}
            <button type='submit' className='w-full py-2.5 bg-linear-to-br from-red-600 to-amber-600
            text-white font-semibold hover:scale-102 disabled:opacity-40 flex items-center justify-center
            cursor-pointer mt-2 rounded-lg transition-all' disabled={loading}>
              {loading && <Loader2Icon className='animate-spin h-3.5 w-3.5 mr-2'/>}
              {isLogin?"Sign in":"Sign up"}
            </button>
          </form>
          <p>
            {isLogin?
            <>
            New to BuilderAI?{" "}
            <Link to="/register" className='text-zinc-900 font-medium hover:underline'>Create an account</Link>
            </>
            :<>
            Already have an account{" "}
            <Link to="/login" className='text-zinc-900 font-medium hover:underline'>Sign in here</Link>
            </>
            }
          </p>
        </div>
      </div>
    </div>
  )
}

export default Authpage