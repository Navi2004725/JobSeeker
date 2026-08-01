// services/certificateExtractor.js

import { extractSection } from "./sectionLLMExtractor.js";

export async function extractCertificates(section) {
    return extractSection({
        sectionName: "Certificates",

        sectionContent: section,

        instructions: `
- Extract only certificates.
- Preserve certificate names.
- Preserve issuing organization if available.
- Ignore education.
- Ignore projects.
- Ignore experience.
`,

        example: [
            "AWS Certified Cloud Practitioner",
            "Cisco CCNA",
            "Google Cybersecurity Professional Certificate",
        ],
    });
}