import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "./Models/user.js";
import { extractPDFText } from "./services/pdfExtractor.js";
import { detectSections } from "./services/sectionDetector.js";
import { extractContact } from "./services/contactExtractor.js";
import { extractSkillsFromSections } from "./services/skillExtractor.js";

dotenv.config();

const connectionString = process.env.MONGODB_URI;

async function run() {
    try {
        await mongoose.connect(connectionString);
        const user = await User.findOne({ email: "naveeshinduwara@gmail.com" }).lean();
        const cvText = await extractPDFText(user.resume.url);
        const sections = detectSections(cvText);
        const contact = extractContact(cvText);

        console.log("Contact Name Extracted:", contact.name);
        console.log("Contact Address Extracted:", contact.address);
        
        const skills = extractSkillsFromSections(sections, cvText, contact);
        console.log("Final Skills List:", skills);
    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

run();
