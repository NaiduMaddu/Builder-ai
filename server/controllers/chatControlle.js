// POST /api/projects/:id/chat
// Send a revision prompt and return updated project.
import { version } from 'mongoose';
import {Project} from '../models/Project_Schema.js'
import { reviseProject } from '../services/ai';
import { applyOperations } from '../services/diff.js';
export function buildManifest(files){
    const manifest=[];
    for(const [path,entry] of Object.entries(files)){
        manifest.push({path,hash:entry.hash,size:entry.content.length})
    }
    return manifest;
}

export async function chat(req,res) {
    const {prompt}=req.body

    if(!prompt || typeof prompt!=="string"){
        res.status(400).json({
            error:"prompt is required"
        });
        return
    }
    if(!req.user){
        res.status(400).json({
            error:"prompt is required"
        });
        return
    }

    const project= await Project.findOne({_id:req.params.id,owner:req.user.userid})
    if(!project){
        res.status(404).json({
            error:"Project not found"
        });
        return
    }

    project.status="revising"
    project.messages.push({role:"user",content:prompt,timestamp:new Date()})
    await project.save();

    try {
        const manifest=buildManifest(project.files)
        const relevantFiles={};
        for (const [path,entry] of Object.entries(project.files)) {
           relevantFiles[path]=entry.content 
        }
        const recentMessages=project.messages.slice(-4).map((m)=>{
            return{
            role:m.role,
            content:m.content}
        })

        const result=await reviseProject(prompt, manifest, relevantFiles, recentMessages)

        const {files:updatedFiles,applied,errors}=applyOperations(project.files,result.operations)

        if(errors.length>0){
            console.log(`[Diff] Errors applying operations`,errors);

            project.files=updatedFiles
            project.markModified("files");
            project.version+=1
            project.status="completed";
            project.messages.push({
                role:"assistant",
                content:result.description+(errors.length>0 ? `\n\n Some operations failed:${errors.join(",")}`:""),

            });
            await project.save()

            const fileObj={};
            for(const [path,entry] of Object.entries(project.files)){
                fileObj[path]=entry.content
            }
            res.json({
                _id:project.id,
                name:project.name,
                description:project.description,
                files:fileObj,
                messages:project.messages,
                version:project.version,
                status:project.status,
                applied,
                errors,
                aiDescription:result.description
            })
        }
    } catch (error) {
        console.error(`AI Revision Error ${error.message}`);
        project.status="completed";
        await project.save();
        res.status(500).json({
            error:error.message || "Failed to process revision request"
        })
    }
}