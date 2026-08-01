import { Router } from "express";
import { addCVDetails } from "../Controllers/cvDetailsController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const cvDetailsRouter = Router();

cvDetailsRouter.post("/add", authMiddleware, addCVDetails);

export default cvDetailsRouter;
