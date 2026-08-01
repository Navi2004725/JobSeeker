// services/experienceExtractor.js

import { extractSection } from "./sectionLLMExtractor.js";

export async function extractExperience(section) {
    return extractSection({
        sectionName: "Experience",

        sectionContent: section,

        instructions: `
- Extract only work experience.
- Include company.
- Include position.
- Include duration.
- Ignore education.
- Ignore skills.
- Ignore certificates.
`,

        example: [
            "Software Engineer, ABC Technologies, Jan 2024 - Present",
            "Intern Developer, XYZ Solutions, Jun 2023 - Dec 2023",
        ],
    });
}