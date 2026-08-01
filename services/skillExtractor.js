// services/skillExtractor.js

function cleanPdfArtifacts(text) {
    return String(text ?? "")
        .replace(/\bsoftwa\s+re\b/gi, "software")
        .replace(/\btoo\s+ls\b/gi, "tools")
        .replace(/\bemb\s+edded\b/gi, "embedded")
        .replace(/\bdevelo\s+ped\b/gi, "developed")
        .replace(/\bwork\s+space\b/gi, "workspace");
}

function normalizeText(value) {
    return cleanPdfArtifacts(
        String(value ?? "")
            .replace(/\s+/g, " ")
            .trim()
    );
}

function deduplicate(values) {
    return [...new Set(values.map(normalizeText).filter(Boolean))];
}

// ----------------------------------------------------
// Skill Section Headings
// ----------------------------------------------------

const SKILL_SECTION_PATTERNS = [
    "skills",
    "technical skills",
    "technical skill",
    "core skills",
    "professional skills",
    "technical competencies",
    "competencies",
    "expertise",
    "technical expertise",
    "tech stack",
    "technologies",
    "programming languages",
    "software skills",
    "technical knowledge",
    "frameworks",
    "frameworks & libraries",
    "libraries",
    "languages",
    "databases",
    "tools",
    "tools & technologies",
    "architecture",
];

function isSkillHeading(line) {

    const text = normalizeText(line)
        .toLowerCase()
        .replace(/[:\-–—]+$/, "");

    return SKILL_SECTION_PATTERNS.includes(text);

}

// ----------------------------------------------------
// Category Labels
// ----------------------------------------------------

const CATEGORY_PATTERN =
    /^(programming|programming skills|languages|frameworks?|libraries|databases?|database|tools?|architecture|platforms?|technologies|soft skills?|technical skills?|professional skills?|competencies|expertise|software development|tools & software|embedded systems|embedded systems & hardware|cybersecurity & ethical hacking|cyber security & ethical hacking|networking|frameworks & technologies)$/i;

function isCategoryLabel(line) {

    const text = normalizeText(line)
        .toLowerCase()
        .replace(/[:\-–—]+$/, "")
        .trim();

    return CATEGORY_PATTERN.test(text);

}

// ----------------------------------------------------
// Contact Detection
// ----------------------------------------------------

function containsContact(line) {

    if (/linkedin/i.test(line)) return true;

    if (/github/i.test(line)) return true;

    if (/https?:\/\//i.test(line)) return true;

    if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(line))
        return true;

    return false;

}

// ----------------------------------------------------
// Sentence Detection
// ----------------------------------------------------

function looksLikeSentence(line) {

    const words = normalizeText(line).split(/\s+/);

    if (words.length > 8)
        return true;

    if (/[.!?]$/.test(line))
        return true;

    if (/^(worked|developed|responsible|managed|created|designed|implemented|built|using|passionate|experienced|skilled|expert|applied|including|exploration|learning|masterclass|course|completed|served|member|visiting|senior|chief|engineer|lecturer)/i.test(line))
        return true;

    return false;

}

// ----------------------------------------------------
// Split Skills
// ----------------------------------------------------

function splitSkillTokens(line) {

    return line

        .split(/[:;,|•·]|(?:\s\/\s)|(?:\s-\s)/)

        .map(normalizeText)

        .filter(Boolean);

}

// ----------------------------------------------------
// Skill Validation
// ----------------------------------------------------

function isValidSkill(skill) {

    skill = normalizeText(skill);

    if (!skill)
        return false;

    if (skill.length < 2)
        return false;

    if (skill.length > 40)
        return false;

    if (isCategoryLabel(skill))
        return false;

    if (containsContact(skill))
        return false;

    if (looksLikeSentence(skill))
        return false;

    // Filter out years (e.g., 2024, 2023)
    if (/\b(19|20)\d{2}\b/.test(skill))
        return false;

    // Filter out "TBA"
    if (/\btba\b/i.test(skill))
        return false;

    // Filter out common non-skill noise (institutions, locations, educational titles)
    if (/\b(university|institute|college|school|diploma|degree|galle|colombo|sri lanka)\b/i.test(skill))
        return false;

    // Filter out project / academic terms that leak into skills
    if (/\b(website|project|system|systems|application|applications|utility|utilities|calculator|calculators|concept|concepts|undergraduate|student|candidate|grade)\b/i.test(skill))
        return false;

    return true;

}

// ----------------------------------------------------
// Extract Skills
// ----------------------------------------------------

export function extractSkills(skillSection) {

    if (!skillSection)
        return [];

    const lines = Array.isArray(skillSection)
        ? skillSection
        : skillSection.split(/\r?\n/);

    let skills = [];

    for (const rawLine of lines) {

        const line = normalizeText(rawLine);

        if (!line)
            continue;

        if (isSkillHeading(line))
            continue;

        if (isCategoryLabel(line))
            continue;

        const tokens = splitSkillTokens(line);

        for (const token of tokens) {

            if (isValidSkill(token)) {

                skills.push(token);

            }

        }

    }

    return deduplicate(skills);

}

// ----------------------------------------------------
// Advanced Skill Cleaning
// ----------------------------------------------------

const SPECIAL_SKILLS = [
    "c",
    "c++",
    "c#",
    ".net",
    ".net core",
    "asp.net",
    "asp.net core",
    "node.js",
    "react.js",
    "next.js",
    "vue.js",
    "angular",
    "express.js",
    "nestjs",
    "spring",
    "spring boot",
    "java",
    "python",
    "php",
    "go",
    "rust",
    "flutter",
    "dart",
    "kotlin",
    "swift",
    "mongodb",
    "mysql",
    "postgresql",
    "sqlite",
    "oracle",
    "firebase",
    "docker",
    "kubernetes",
    "git",
    "github",
    "aws",
    "azure",
    "gcp",
    "tensorflow",
    "pytorch",
    "opencv",
    "figma"
];

function normalizeSkill(skill) {

    let value = normalizeText(skill);

    value = value.replace(/^[-•*]\s*/, "");

    value = value.replace(/\.$/, "");

    return value;

}

// ----------------------------------------------------
// Merge Wrapped Lines
//
// Example:
//
// React.js,
// Node.js,
// Express.js
//
// becomes:
//
// React.js Node.js Express.js
// ----------------------------------------------------

function mergeWrappedLines(lines) {

    const merged = [];

    let buffer = "";

    for (const raw of lines) {

        const line = normalizeText(raw);

        if (!line)
            continue;

        if (/[,/]$/.test(line)) {

            buffer += " " + line;

            continue;

        }

        if (buffer) {

            buffer += " " + line;

            merged.push(buffer.trim());

            buffer = "";

            continue;

        }

        merged.push(line);

    }

    if (buffer)
        merged.push(buffer.trim());

    return merged;

}

// ----------------------------------------------------
// Better Split
// ----------------------------------------------------

function smartSplit(line) {

    const specialRegex =
        /(C\+\+|C#|ASP\.NET Core|ASP\.NET|\.NET Core|\.NET|Node\.js|React\.js|Next\.js|Express\.js)/gi;

    const protectedTokens = [];

    let protectedLine = line.replace(
        specialRegex,
        (match) => {

            protectedTokens.push(match);

            return `__TOKEN_${protectedTokens.length - 1}__`;

        }
    );

    protectedLine = protectedLine.replace(/[|]/g, ",");

    protectedLine = protectedLine.replace(/[;]/g, ",");

    protectedLine = protectedLine.replace(/[•]/g, ",");

    protectedLine = protectedLine.replace(/\//g, ",");

    const parts = protectedLine
        .split(",")

        .map(normalizeText)

        .filter(Boolean)

        .map(token => {

            return token.replace(
                /__TOKEN_(\d+)__/g,
                (_, i) => protectedTokens[i]
            );

        });

    return parts;

}

// ----------------------------------------------------
// Normalize Case
// ----------------------------------------------------

function normalizeCapitalization(skill) {

    const lower = skill.toLowerCase();

    const known = SPECIAL_SKILLS.find(
        item => item.toLowerCase() === lower
    );

    if (known)
        return known;

    return skill;

}

// ----------------------------------------------------
// Remove Duplicate Variations
//
// React
// react
// React
//
// keeps only one
// ----------------------------------------------------

function removeDuplicates(skills) {

    const seen = new Set();

    const result = [];

    for (const skill of skills) {

        const key = skill.toLowerCase();

        if (seen.has(key))
            continue;

        seen.add(key);

        result.push(skill);

    }

    return result;

}

// ----------------------------------------------------
// Remove Very Long Entries
// ----------------------------------------------------

function removeLongEntries(skills) {

    return skills.filter(skill => {

        const words = skill.split(/\s+/);

        return words.length <= 5;

    });

}

// ----------------------------------------------------
// Known Technologies Dictionary
// ----------------------------------------------------

const KNOWN_TECHNOLOGIES = [

    // Languages
    "Java",
    "Python",
    "JavaScript",
    "TypeScript",
    "C",
    "C++",
    "C#",
    "PHP",
    "Go",
    "Rust",
    "Kotlin",
    "Swift",
    "Dart",
    "R",
    "Scala",

    // Frontend
    "React",
    "React.js",
    "Next.js",
    "Angular",
    "Vue",
    "Vue.js",
    "HTML",
    "HTML5",
    "CSS",
    "CSS3",
    "Bootstrap",
    "Tailwind",
    "Tailwind CSS",
    "Material UI",

    // Backend
    "Node.js",
    "Express",
    "Express.js",
    "NestJS",
    "Spring",
    "Spring Boot",
    "ASP.NET",
    "ASP.NET Core",
    ".NET",
    ".NET Core",
    "Laravel",
    "Django",
    "Flask",

    // Mobile
    "Flutter",
    "React Native",
    "Android",
    "iOS",

    // Database
    "MongoDB",
    "MySQL",
    "PostgreSQL",
    "Oracle",
    "SQLite",
    "Firebase",

    // DevOps
    "Docker",
    "Kubernetes",
    "Git",
    "GitHub",
    "GitLab",
    "Jenkins",

    // Cloud
    "AWS",
    "Azure",
    "GCP",

    // AI
    "TensorFlow",
    "PyTorch",
    "OpenCV",
    "Pandas",
    "NumPy",
    "Scikit-learn",

    // Soft Skills
    "Leadership",
    "Communication",
    "Problem Solving",
    "Critical Thinking",
    "Time Management",
    "Teamwork",
    "Adaptability",
    "WordPress",
    "Figma",
    "Postman",
    "Redux",
    "GraphQL",
    "REST API",
    "Linux",
    "Bash",
    "Sass",
    "Webpack",
    "Vite",
    "jQuery"

];

// ----------------------------------------------------
// Escape Regex
// ----------------------------------------------------

function escapeRegex(text) {

    return text.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
    );

}

// ----------------------------------------------------
// Scan Entire CV
// ----------------------------------------------------

export function extractSkillsFromWholeCV(cvText) {

    const found = [];

    const text = normalizeText(cvText);

    for (const tech of KNOWN_TECHNOLOGIES) {

        const regex = new RegExp(
            `\\b${escapeRegex(tech)}\\b`,
            "i"
        );

        if (regex.test(text)) {

            found.push(tech);

        }

    }

    return removeDuplicates(found);

}

// ----------------------------------------------------
// Smart Resolver
// ----------------------------------------------------

export function resolveSkills(
    sectionSkills,
    cvText
) {

    if (sectionSkills.length > 0)
        return sectionSkills;

    return extractSkillsFromWholeCV(cvText);

}

// ----------------------------------------------------
// Public API
// ----------------------------------------------------

export function extractSkillsFromSections(
    sections,
    cvText,
    contact
) {

    const sectionSkills =
        extractSkills(sections.skills || []);

    const resolved = resolveSkills(
        sectionSkills,
        cvText
    );

    if (contact && contact.name) {
        const nameLower = contact.name.toLowerCase();
        const nameWords = nameLower.split(/\s+/).filter(w => w.length > 2);
        return resolved.filter(skill => {
            const skillLower = skill.toLowerCase();
            if (skillLower.includes(nameLower)) return false;
            if (nameWords.includes(skillLower)) return false;
            return true;
        });
    }

    return resolved;

}