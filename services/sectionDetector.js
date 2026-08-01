// services/sectionDetector.js

import {
    normalizeLine,
    normalizeHeading,
    headingScore,
    isSeparator,
    isBlank,
    isHeadingCandidate,
} from "./sectionUtils.js";

import {
    SECTION_HEADINGS,
    HEADING_SCORE_THRESHOLD,
} from "./sectionConfig.js";

/**
 * Detect which section a heading belongs to.
 */
function detectHeading(line) {
    if (isBlank(line)) return null;

    if (isSeparator(line)) return null;

    if (!isHeadingCandidate(line)) return null;

    const heading = normalizeHeading(line);

    let bestSection = null;
    let bestScore = 0;

    for (const [section, aliases] of Object.entries(SECTION_HEADINGS)) {
        for (const alias of aliases) {
            const score = headingScore(heading, alias);

            if (score > bestScore) {
                bestScore = score;
                bestSection = section;
            }
        }
    }

    if (bestScore >= HEADING_SCORE_THRESHOLD) {
        return bestSection;
    }

    return null;
}

/**
 * Remove unnecessary blank lines.
 */
function preprocess(text) {
    return String(text ?? "")
        .replace(/\r/g, "")
        .split("\n")
        .map(normalizeLine)
        .filter((line) => line.length > 0);
}

/**
 * Detect CV sections.
 */
export function detectSections(cvText) {
    const sections = {
        profile: [],
        contact: [],
        skills: [],
        education: [],
        experience: [],
        projects: [],
        certificates: [],
        achievements: [],
        languages: [],
        references: [],
        interests: [],
        other: [],
    };

    const lines = preprocess(cvText);

    let currentSection = "other";

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        const detectedSection = detectHeading(line);

        if (detectedSection) {
            currentSection = detectedSection;
            continue;
        }

        sections[currentSection].push(line);
    }

    // Remove duplicate lines
    for (const key of Object.keys(sections)) {
        sections[key] = [...new Set(sections[key])];
    }

    return sections;
}