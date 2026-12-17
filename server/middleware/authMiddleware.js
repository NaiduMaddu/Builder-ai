import jwt from "jsonwebtoken"

export const authMiddleware=(req,res,next)=>{
    const token=req.cookies.token;
    if(!token){
        res.status(401).json({
            error:"Acess Denied.No session token is provided"
        })
        return
    }
    try {
        const decoded=jwt.decode(token,process.env.JWT_SECRET || "Fallback_secret");
        req.user=decoded
        next()

    } catch (error) {
        res.status(401).json({
            error:"Session expired or invalid. Please sign in again."
        })
    }
}