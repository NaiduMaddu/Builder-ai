import { Router } from "express";
import { CreateProject, deleteProject, getProject, getPublicProject, listallProjects, PublishProject, UpdateProjectFiles } from "../controllers/projectController.js";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { chat } from "../controllers/chatControlle.js";
const projectRouter=Router()

// Public Routes
projectRouter.get("/public/:id",getPublicProject)

// Protected Routes
projectRouter.use(authMiddleware)

projectRouter.post("/",CreateProject)
projectRouter.get("/",listallProjects)
projectRouter.get("/:id",getProject)
projectRouter.put("/:id/files",UpdateProjectFiles)
projectRouter.delete("/:id",deleteProject)
projectRouter.post("/:id/publish",PublishProject)

// Chat
projectRouter.post("/:id/chat",chat)
export default projectRouter
