import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "./Models/user.js";
import { extractPDFText } from "./services/pdfExtractor.js";
import { detectSections } from "./services/sectionDetector.js";
import { extractContact } from "./services/contactExtractor.js";
import { extractSkillsFromSections } from "./services/skillExtractor.js";
import { parseCV } from "./services/cvParser.js";

dotenv.config();

const connectionString = process.env.MONGODB_URI;

async function analyze(email) {
    const user = await User.findOne({ email }).lean();
    if (!user) {
        console.log(`User not found: ${email}`);
        return;
    }
    const cvText = await extractPDFText(user.resume.url);
    console.log(`\n========================================`);
    console.log(`USER: ${email}`);
    console.log(`========================================`);
    
    const sections = detectSections(cvText);
    const contact = extractContact(cvText);
    console.log(`--- CONTACT ---`);
    console.log(contact);

    const skills = extractSkillsFromSections(sections, cvText, contact);
    console.log(`--- SKILLS ---`);
    console.log(skills);
}

async function run() {
    try {
        await mongoose.connect(connectionString);
        await analyze("eshanrandula123@gmail.com"); // Senuth
        
        // Find other users
        const users = await User.find({}).lean();
        for (const u of users) {
            if (!u.resume?.url) continue;
            const text = await extractPDFText(u.resume.url);
            if (text.toLowerCase().includes("dulina")) {
                await analyze(u.email);
            }
            if (text.toLowerCase().includes("sahan")) {
                await analyze(u.email);
            }
        }
    } catch (err) {
        console.error(err);
    } finally {
        await mongoose.disconnect();
    }
}

run();
