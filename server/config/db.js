import mongoose from "mongoose";

export const Connect_to_Database=async ()=>{
    mongoose.connection.on('connected', ()=>{
        console.log("Successfully Connected to database")
    })
    try{
    await mongoose.connect(process.env.MONGOOSE_URI)}
    catch(err){
        console.error(err)
    }
}