import {User} from "../models/UserSchema.js"
import jwt from "jsonwebtoken"
const setCookie=(res,payload)=>{
    const JWT_SECRET=process.env.JWT_SECRET || "Fallback Secret"
    const token=jwt.sign(payload,JWT_SECRET,{expiresIn:"30d"})
    res.cookie("token",token,{
        httpOnly:true,
        secure:process.env.NODE_ENV==="production",
        sameSite:"lax",
        maxAge:(60*24*60*1000)*30,
        path:"/"
    })
}
export const register=async (req,res)=>{
    const {name,email,password}=req.body
    const trimmedEmail=email.toLowerCase().trim();
    if (!name || !email || !password){
        res.status(400).json({
            message:"Name or Email or password are required"
        })
    }
    const existing=await User.findOne({"email":trimmedEmail})
    if (existing) return;
    // document creation
    const user=User.create({
        name,
        trimmedEmail,
        password

    })
    // cookie creation
    setCookie(res,{user:user._id.toString(),
        email:user.email,
    })
    res.status(201).json({
        _id:user._id,
        name:user.name,
        email:user.email
    })

}

export const login=async (req,res)=>{
        const {email,password}=req.body
    const trimmedEmail=email.toLowerCase().trim();
    if (!email || !password){
        res.status(400).json({
            message:"Email and password are required"
        })
        return
    }
    const user=await User.findOne({"email":trimmedEmail})
    if (!user){
        res.status(401).json({
            error:"Invalid email or password"
        })
    };
    const is_Valid=await user.comparePassword(password)
    if (!is_Valid){
        res.status(401).json({
            error:"Invalid email or password"
        })
    }
    setCookie(res,{user:user._id.toString(),
        email:user.email,
    })
    res.status(201).json({
        user:{
        _id:user._id,
        name:user.name,
        email:user.email 
    }})

}

export const logout=(res)=>{
    res.cookie("token","",{
        httpOnly:true,
        secure:process.env.NODE_ENV==="production",
        sameSite:"lax",
        maxAge:0,
        path:"/"
    })
    res.json({
        response:true,
    })


}

export const me=async (req,res)=>{
    if(!req.user){
        res.status(401).json({
            error:"Not authenticated"
        })
    }
    const user =await User.findById(req.user.user._id).select("-password");
    if (!user){
        res.status(401).json({
            error:"User not authenticated"
        })
        return
    }
    res.json({user})
}