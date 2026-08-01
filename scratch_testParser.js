import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import fs from "fs";
import { extractPDFText } from "./services/pdfExtractor.js";
import User from "./Models/user.js";

dotenv.config();

const connectionString = process.env.MONGODB_URI;

async function run() {
    await mongoose.connect(connectionString);
    console.log("MongoDB connected");

    const userId = "6a46408b3ffb6ad44e1ae464";
    const user = await User.findById(userId).lean();

    if (!user) {
        console.error(`User with ID ${userId} not found.`);
        process.exit(1);
    }

    const pdfPath = user.resume?.url;
    const resolvedPath = path.isAbsolute(pdfPath) 
        ? pdfPath 
        : path.resolve(".", pdfPath);

    try {
        const cvText = await extractPDFText(resolvedPath);
        console.log("--- RAW EXTRACTED TEXT ---");
        console.log(cvText);
        console.log("--------------------------");
    } catch (err) {
        console.error("Error reading PDF:", err);
    } finally {
        await mongoose.disconnect();
    }
}

run();
