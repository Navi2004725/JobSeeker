// services/sectionUtils.js

/**
 * Normalize whitespace
 */
export function normalizeLine(line) {
    return String(line ?? "")
        .replace(/\s+/g, " ")
        .trim();
}

/**
 * Normalize heading
 *
 * Example:
 * "TECHNICAL SKILLS:"
 * ->
 * "technical skills"
 */
export function normalizeHeading(line) {
    return normalizeLine(line)
        .toLowerCase()
        .replace(/[|:;,.]+$/g, "")
        .replace(/[–—-]+$/g, "")
        .trim();
}

/**
 * Collapse spaced headings
 *
 * Example:
 * "S K I L L S"
 *
 * ->
 *
 * "skills"
 */
export function collapseHeading(line) {
    return normalizeHeading(line)
        .replace(/\s+/g, "");
}

/**
 * Decorative separators
 *
 * ----------
 * ========
 * ********
 */
export function isSeparator(line) {
    return /^[=\-_*~•]{3,}$/.test(line.trim());
}

/**
 * Empty line
 */
export function isBlank(line) {
    return !normalizeLine(line);
}

/**
 * Is mostly uppercase?
 */
export function isUpperCaseHeading(line) {

    const clean = line.replace(/[^A-Za-z]/g, "");

    if (!clean.length) {
        return false;
    }

    return clean === clean.toUpperCase();
}

/**
 * Heading candidate
 *
 * Rejects long paragraphs.
 */
/**
 * Check if the line is a spaced-out heading (e.g. "E D U C A T I O N").
 */
export function isSpacedLine(line) {
    const words = normalizeLine(line).split(/\s+/);
    if (words.length < 3) return false;
    const singleCharCount = words.filter(w => w.length === 1).length;
    return (singleCharCount / words.length) > 0.7;
}

/**
 * Heading candidate
 *
 * Rejects long paragraphs.
 */
export function isHeadingCandidate(line) {
    let cleanLine = normalizeLine(line);

    if (isSpacedLine(cleanLine)) {
        cleanLine = cleanLine.replace(/\s+/g, "");
    }

    const words = cleanLine.split(/\s+/);

    if (words.length > 6) {
        return false;
    }

    if (cleanLine.length > 60) {
        return false;
    }

    return true;
}

/**
 * Jaccard similarity
 *
 * Used for fuzzy heading matching.
 */
export function jaccardSimilarity(a, b) {

    const setA = new Set(
        normalizeHeading(a)
            .split(/\s+/)
    );

    const setB = new Set(
        normalizeHeading(b)
            .split(/\s+/)
    );

    const intersection =
        [...setA].filter(x => setB.has(x));

    const union =
        new Set([
            ...setA,
            ...setB
        ]);

    return intersection.length / union.size;
}

function escapeRegex(text) {
    return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Heading score
 */
export function headingScore(line, heading) {

    const normal = normalizeHeading(line);

    const collapsed =
        collapseHeading(line);

    const target =
        normalizeHeading(heading);

    const collapsedTarget =
        collapseHeading(heading);

    // Perfect match

    if (normal === target)
        return 100;

    if (collapsed === collapsedTarget)
        return 98;

    // Contains whole phrase with optional common modifiers (strict contains-matching)
    const normalWords = normal.split(/\s+/);
    const targetWords = target.split(/\s+/);

    const hasWholePhrase = normal.includes(target) && 
        new RegExp(`\\b${escapeRegex(target)}\\b`, "i").test(normal);

    if (hasWholePhrase) {
        const extraWords = normalWords.filter(w => !targetWords.includes(w));
        const allowedModifiers = new Set([
            "my", "our", "key", "core", "technical", "professional", "personal", "additional",
            "list", "of", "details", "information", "section", "history", "background",
            "and", "or", "new", "selected", "major", "relevant", "brief", "general", "main", "area", "areas"
        ]);
        const allExtrasAreModifiers = extraWords.every(w => allowedModifiers.has(w));
        if (allExtrasAreModifiers && normalWords.length <= 5) {
            return 85;
        }
    }

    // Similarity

    const similarity =
        jaccardSimilarity(
            normal,
            target
        );

    return similarity * 70;
}