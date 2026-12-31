// POST /api/projects
// create new project from an ai prompt

import { version } from "mongoose"
import { Project } from "../models/Project_Schema.js"
import crypto, { hash } from "crypto"
import { generateProject } from "../services/ai.js"
import { time, timeStamp } from "console"
function hashContent(content){
    return crypto.createHash("md5").update(content).digest("hex").slice(0,12)
}
// POST /
export const CreateProject=async(req,res)=>{
    const {prompt}=req.prompt
    if(!prompt || typeof prompt !=='string'){
        res.status(400).json({
            error:"Prompt required"
        })
        return
    }
    if (!req.user){
        res.status(401).json({
            error:"Unauthorized"
        })
        return
    }

    // intially creating project with status pending using Project Model
    const project=await Project.create({
        name:"Planning project....",
        description:prompt,
        files:[],
        messages:[
            {
            role:"user",
            content:prompt
        },
        {role:"assistant",content:"Planning Project Structure...."}
        ],
        version:0,
        owner:req.user.userId,
        status:"pending",
        filesPlanned:[],
        CurrentFile:null,
        error:null,
    })

    runBackgroundGeneration(project.project_id.toString(),prompt).catch((err=>{
        console.error(`[Background AI] Fatal generation error for project ${err}`)
    }))

    res.status(200).json({
        _id:project.id,
        name:project.name,
        description:project.description,
        files:[],
        messages:project.messages,
        version:project.version,
        status:project.status,
        filesPlanned:project.filesPlanned,
        filesGenerated:project.filesGenerated,
        CurrentFile:project.CurrentFile,
        error:project.error,
        createdAt:project.createdAt,
    })
}

// run background generation to update db with project files

const runBackgroundGeneration=async(project_id,prompt)=>{
    try {
        console.log(`[Background AI] Starting generation for project ${project_id}`)
        const result=await generateProject(prompt,{
            onPlan:async (plan)=>{
                console.log(`[Background AI] Plan created for project 
                    ${project_id} .Planeed ${plan.files.length} files`);
                const fileList=plan.files.map((f)=>`- \`${f.path}\` : ${f.description}`).join("\n");

                await Project.findByIdAndUpdate(project_id{
                    name:plan.projectName || "Generated Project",
                    status:"generating",
                    filesPlanned:plan.files,
                    $push:{
                        messages:{
                            role:"assistant",
                            content:`Planeed website structure:\n${fileList}`,
                            timestamp:new Date(),
                        }
                    }

                })
            },
            onFileStart:async (path)=>{
                console.log(`[Background AI] Starting file ${path} for project ${project_id}`)
                await Project.findByIdAndUpdate(project_id,{
                    CurrentFile:path,
                })

            },
            
            onFileComplete:async (path,code)=>{
                console.log(`[Background AI] Finshed file ${path} for project ${project_id}`);

                const project =await findById(project_id);
                if(project){
                    project.files=project.files || {};
                    project.files[path]={content :code ,hash:hashContent(code)};
                    project.filesGenerated=[...(project.filesGenerated || [],path)];
                    project.messages.push({
                        role:"assistant",
                        content:`Created file "${path}"`,
                        timestamp:new Date(),
                    });
                    project.CurrentFile=null;
                    project.markModified('files');
                    await project.save();
                }
            }
        })

        console.log(`[Background AI] Sucessfully generated project ${project_id}`); 
        const project=await Project.findById(project_id);
        if (project){
            project.status="completed";
            project.version=1;
            if (result.description){
                project.name=result.description
            }
            project.messages.push({
                    role:"assistant",
                    content:`Website generation complete! you can view and edit the files`,
                    timestamp:new Date(),
            })
            await project.save()
        }
    } catch (error) {
        console.error(`[Background AI] Fatal generation error for project ${project_id}:`,error);
        await Project.findByIdAndUpdate(project_id,{
            status:"failed",
            error:err.message,
            $push:{
                messages:{
                    role:"assistant",
                    content:`Generation failed : ${err.message}`,
                    timestamp:new Date(),

                }
            }
        })
    }   
}

// GET /api/projects
// get all projects of user

export const listallProjects=async(req,res)=>{
    if(!req.user){
        res.status(404).json({
            error:"Unauthorized"
        })
    }
    // retriving the projects based on user id and including required data by 1 and sorting based on updatedat to get most recent project
    const projects=await Project.find(
        {owner:req.user.userId},
        {name:1,description:1,createdAt:1,updatedAt:1}
    ).sort({updatedAt:-1})
    
    
}

// GET /api/projects/:id
// get individual project details

export const getProject=async(req,res)=>{
    if(!req.user){
        res.status(401).json({
            error:"Unauthorized"
        })
    }

    const project=await Project.findOne(
        {id:req.params.id,owner:req.user.userId}
    )
    if(!project){
        res.status(400).json({
            error:"Project does not exist"
        })
    }
    const filesObj={} 
    for (const [path,entry] of Object.entries(project.files)){
        filesObj[path]=entry.content
    }
    res.json({
        _id:project.id,
        name:project.name,
        description:project.description,
        files:filesObj,
        messages:project.messages,
        version:project.version,
        status:project.status,
        filesPlanned:project.filesPlanned,
        filesGenerated:project.filesGenerated,
        CurrentFile:project.CurrentFile,
        error:project.error,
        createdAt:project.createdAt,
        updatedAt:project.updatedAt
    })
}

// PUT /api/projects/:id
// update individual project files

export const UpdateProjectFiles=async(req,res)=>{
    const {files}=req.body
    if(!files || typeof files!=='object'){
        res.status(400).json({
            error:"files object is required"
        })
        return;
    }
    if(!req.user){
        res.status(401).json({
            error:"Unauthorized"
        })
        return;
    }
    const project=await Project.findOne(
        {id:req.params.id , owner:req.user.userId}
    )
    if (!project){
        res.status(404).json({
            error:"Project not found"
        })
        return 
    }
    const newFiles={}
    for(let [path,content] of Object.entries(files)){
        newFiles[path]={content,hash:hashContent(content)}
    }

    project.files=newFiles
    await project.save();

    const filesObj={}
    for(let [path,content] of Object.entries(project.files)){
        filesObj[path]={content,hash:hashContent(content)}
    }
    res.json({
        _id:project.id,
        name:project.name,
        description:project.description,
        files:filesObj,
        messages:project.messages,
        version:project.version,
        createdAt:project.createdAt,
        updatedAt:project.updatedAt
    }) 

}

// DELETE /api/projects/:id
// delete a project 

export const deleteProject=async(req,res)=>{
    if(!req.user){
        res.status(404).json({
            error:"Unauthorized"
        })
        return;
    }
    const project=Project.findOneAndDelete(
        {id:req.params.id , owner:req.user.id}
    )
    if(!project){
        res.status(404).json({
            error:"project not found"
        })
        return;
    }
    res.json({
        success:true
    })
}

// POST /api/project/:id/publish
// publish the project

export const PublishProject=async(req,res)=>{
    if(!req.user){
        res.status(404).json({
            error:"Unauthorized"
        })
        return;
    }
    const project=Project.findOneAndUpdate(
        {id:req.params.id,owner:req.user.userId},
        {published:true},
        {returnDocument:"after"}

    )
    if(!project){
        res.status(404).json({
            error:"Project not found"
        })
        return;
    }
    res.json({
        success:true,
        published:project.published
    });
}

// GET /api/projects/public/:id
// get a publicly published project details(without auth)

export const getPublicProject=async(req,res)=>{
    const project=Project.findById({id:req.params.id})
    if(!project){
        res.status(404).json({
            error:"Project not found"
        })
    }
    if (!project.published){
        res.status(403).json({
            error:"Project is not published"
        })
    }

    const filesObj={}
    for(let [path,content] of Object.entries(project.files)){
        filesObj[path]=content
    }
    res.json({
        _id:project.id,
        name:project.name,
        description:project.description,
        files:filesObj,
        version:project.version,
    })
}   