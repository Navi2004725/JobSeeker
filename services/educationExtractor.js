// services/educationExtractor.js

import { extractSection } from "./sectionLLMExtractor.js";

export async function extractEducation(section) {
    return extractSection({
        sectionName: "Education",

        sectionContent: section,

        instructions: `
- Extract only education qualifications.
- Preserve institute names.
- Preserve degree names.
- Preserve dates.
- Ignore skills.
- Ignore experience.
- Ignore projects.
- Ignore certificates.
`,

        example: [
            "BSc (Hons) Computer Science, University of Westminster, 2024-Present",
            "GCE Advanced Level, Royal College, 2022",
        ],
    });
}