import express from "express";
import cors from "cors";
import "dotenv/config";
import cookieParser from "cookie-parser";
import { Connect_to_Database } from "./config/db.js";
import authRouter from "./Routes/authRoutes.js";
import projectRouter from "./Routes/projectRoutes.js";

const app=express()

await Connect_to_Database()
app.use(cors({origin:process.env.ORIGINS.split(","),credentials:true}))
app.use(express.json())
app.use(cookieParser())
app.use("/api/auth",authRouter)
app.use("api/projects",projectRouter)




app.use((err,_req,_res,next)=>{
    console.error(`[Error] ${err.message}`)
    _res.status(500).json({
        err:err.message
    })
})
const port= process.env.PORT || 3000

app.listen(port,()=>console.log(`Server is running on http://localhost:${port}`))