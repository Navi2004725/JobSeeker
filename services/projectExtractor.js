// services/projectExtractor.js

import { extractSection } from "./sectionLLMExtractor.js";

export async function extractProjects(section) {
    return extractSection({
        sectionName: "Projects",

        sectionContent: section,

        instructions: `
- Extract only projects.
- Include technologies if available.
- Ignore education.
- Ignore work experience.
- Ignore certificates.
`,

        example: [
            "Hospital Management System - React, Node.js, MongoDB",
            "E-Commerce Website - MERN Stack",
        ],
    });
}