import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "./Models/user.js";
import { extractPDFText } from "./services/pdfExtractor.js";

dotenv.config();

const connectionString = process.env.MONGODB_URI;

async function run() {
    try {
        await mongoose.connect(connectionString);
        const user = await User.findOne({ email: "naveeshinduwara@gmail.com" }).lean();
        if (!user) {
            console.log("User not found!");
            return;
        }
        const cvText = await extractPDFText(user.resume.url);
        const lines = cvText.split(/\r?\n/);
        console.log(`Total lines: ${lines.length}`);
        lines.forEach((line, idx) => {
            console.log(`${idx + 1}: [${line}]`);
        });
    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

run();
