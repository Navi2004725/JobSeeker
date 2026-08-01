import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import cors from "cors";
import Userrouter from "./Routers/userRouter.js";
import cvDetailsRouter from "./Routers/cvDetailsRouter.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use(bodyParser.json());
app.use(cors());
app.use("/user", Userrouter);
app.use("/cv", cvDetailsRouter);

const connectionString = process.env.MONGODB_URI;

mongoose
  .connect(connectionString)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log(err));

app.listen(6000, () => {
  console.log("Server is running on port 6000");
});
