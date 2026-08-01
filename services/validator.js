// services/validator.js

import { askLLM } from "./llm.js";

/**
 * ---------------------------------------------
 * Helpers
 * ---------------------------------------------
 */

function normalizeString(value) {
    if (value == null) return "";

    return String(value)
        .replace(/\s+/g, " ")
        .trim();
}

function normalizeArray(value) {
    if (!Array.isArray(value)) return [];

    return [
        ...new Set(
            value
                .map((item) => {
                    if (typeof item === "string") {
                        return normalizeString(item);
                    }

                    if (typeof item === "object" && item !== null) {
                        return normalizeString(
                            Object.values(item).join(", ")
                        );
                    }

                    return "";
                })
                .filter(Boolean)
        ),
    ];
}

/**
 * ---------------------------------------------
 * Email
 * ---------------------------------------------
 */

function isEmail(value) {
    return /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(
        normalizeString(value)
    );
}

/**
 * ---------------------------------------------
 * Phone
 * ---------------------------------------------
 */

function cleanPhone(phone) {
    return normalizeString(phone).replace(/[^\d+]/g, "");
}

/**
 * ---------------------------------------------
 * Address
 * ---------------------------------------------
 */

function cleanAddress(address) {
    address = normalizeString(address);

    if (isEmail(address)) return "";

    if (/linkedin/i.test(address)) return "";

    if (/github/i.test(address)) return "";

    return address;
}

/**
 * ---------------------------------------------
 * Remove empty values
 * ---------------------------------------------
 */

function removeEmptyArrays(cv) {
    Object.keys(cv).forEach((key) => {
        if (Array.isArray(cv[key])) {
            cv[key] = cv[key].filter(Boolean);
        }
    });

    return cv;
}

/**
 * ---------------------------------------------
 * Lightweight LLM Validation
 * Only if needed
 * ---------------------------------------------
 */

async function validateWithLLM(cv, originalText) {
    const missingFields = [];

    if (!cv.education.length)
        missingFields.push("education");

    if (!cv.experience.length)
        missingFields.push("experience");

    if (!cv.projects.length)
        missingFields.push("projects");

    if (!cv.certificates.length)
        missingFields.push("certificates");

    // Nothing suspicious
    if (!missingFields.length)
        return cv;

    const prompt = `
You are validating an ATS resume parser.

The parser could not confidently extract:

${missingFields.join(", ")}

Resume:

${originalText}

Current JSON:

${JSON.stringify(cv, null, 2)}

Only return JSON for the missing fields.

Example:

{
    "education":[...],
    "experience":[...],
    "projects":[...],
    "certificates":[...]
}

Return ONLY JSON.
`;

    try {

        const response = await askLLM({ prompt });


        const fixes = JSON.parse(response);

        missingFields.forEach((field) => {

            if (
                Array.isArray(fixes[field]) &&
                fixes[field].length
            ) {
                cv[field] = normalizeArray(fixes[field]);
            }

        });

        return cv;

    } catch (err) {

        console.error("Validator:", err);

        return cv;

    }
}

/**
 * ---------------------------------------------
 * Main Validator
 * ---------------------------------------------
 */

export async function validateCV(
    extracted,
    originalText
) {

    const cv = {

        name: normalizeString(extracted.name),

        email: normalizeString(extracted.email),

        phone: cleanPhone(extracted.phone),

        address: cleanAddress(extracted.address),

        description: normalizeString(
            extracted.description
        ),

        skills: normalizeArray(extracted.skills),

        education: normalizeArray(
            extracted.education
        ),

        experience: normalizeArray(
            extracted.experience
        ),

        projects: normalizeArray(
            extracted.projects
        ),

        certificates: normalizeArray(
            extracted.certificates
        ),

    };

    removeEmptyArrays(cv);

    // Email accidentally stored as address
    if (!cv.email && isEmail(cv.address)) {

        cv.email = cv.address;

        cv.address = "";

    }

    // Invalid email

    if (!isEmail(cv.email)) {

        cv.email = "";

    }

    // Run LLM validation only when necessary

    return validateWithLLM(
        cv,
        originalText
    );

}