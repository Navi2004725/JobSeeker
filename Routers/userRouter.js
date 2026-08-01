import { Router } from "express";
import { addResumes, addUser, login, deleteResume, updateResumes } from "../Controllers/userController.js";
import multer from "multer";

const Userrouter = Router();

const upload = multer({ dest: "uploads/" });

Userrouter.post("/add", upload.single("resume"), addUser);
Userrouter.post("/login", login);
Userrouter.put("/add-resumes", addResumes);
Userrouter.put("/delete-resume", deleteResume);
Userrouter.put("/update-resumes", updateResumes);

export default Userrouter;
