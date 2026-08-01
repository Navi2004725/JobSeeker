// services/contactExtractor.js

function normalizeText(value) {
    return String(value ?? "")
        .replace(/\r/g, "")
        .replace(/\t/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

// -------------------------------
// Regular Expressions
// -------------------------------

const EMAIL_REGEX =
    /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;

const PHONE_REGEX =
    /(?:\+94|0)\s?\d{2}\s?\d{3}\s?\d{4}|\+\d{1,3}[\s-]?\d[\d\s()-]{7,}/g;

const LINKEDIN_REGEX =
    /(https?:\/\/)?(www\.)?linkedin\.com\/[^\s]+/i;

const GITHUB_REGEX =
    /(https?:\/\/)?(www\.)?github\.com\/[^\s]+/i;

const WEBSITE_REGEX =
    /(https?:\/\/)?(www\.)?[A-Za-z0-9-]+\.[A-Za-z]{2,}(\/[^\s]*)?/g;

// Used when phone and email become one string.
// Example:
// +94777123456john@gmail.com
const FUSED_PHONE_REGEX =
    /^\+?\d[\d\s()-]{7,}(?=[A-Za-z])/;

// -----------------------------------
// Helper Functions
// -----------------------------------

function cleanPhone(phone) {
    if (!phone) return "";

    return phone
        .replace(/[^\d+]/g, "")
        .trim();
}

function unique(array) {
    return [...new Set(array.filter(Boolean))];
}

// -----------------------------------
// Name Detection
// -----------------------------------

function looksLikeHeading(line) {
    return (
        /^skills$/i.test(line) ||
        /^experience$/i.test(line) ||
        /^education$/i.test(line) ||
        /^projects$/i.test(line) ||
        /^summary$/i.test(line) ||
        /^profile$/i.test(line) ||
        /^contact$/i.test(line)
    );
}

function looksLikeName(line) {
    if (!line) return false;

    if (line.length > 60) return false;

    if (EMAIL_REGEX.test(line)) return false;

    if (PHONE_REGEX.test(line)) return false;

    if (LINKEDIN_REGEX.test(line)) return false;

    if (GITHUB_REGEX.test(line)) return false;

    if (looksLikeHeading(line)) return false;

    const words = line.split(/\s+/);

    if (words.length < 2 || words.length > 5)
        return false;

    return words.every((word) =>
        /^[A-Z][a-zA-Z.'-]+$/.test(word)
    );
}

function extractName(lines) {

    for (const line of lines.slice(0, 15)) {

        const cleaned = normalizeText(line);

        if (looksLikeName(cleaned)) {

            return cleaned;

        }

    }

    return "";

}
// -----------------------------------
// Address Detection
// -----------------------------------

function escapeRegex(text) {
    return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function extractAddress(lines, email, phone) {
    let searchLines = [];

    if (email) {
        const emailIdx = lines.findIndex(line => line.toLowerCase().includes(email.toLowerCase()));
        if (emailIdx !== -1) {
            // Check if the email line itself contains address info
            const emailLine = lines[emailIdx];
            let temp = emailLine
                .replace(new RegExp(escapeRegex(email), "gi"), "")
                .replace(PHONE_REGEX, "")
                .replace(LINKEDIN_REGEX, "")
                .replace(GITHUB_REGEX, "")
                .replace(/^[|\s,:-]+/g, "")
                .replace(/[|\s,:-]+$/g, "")
                .trim();
            
            const hasAddressKeywords = /(?:no[:.]|lane|road|street|avenue|colombo|galle|kandy|sri lanka|delgoda|\b[a-z0-9]+\s*(?:road|lane|street|st\b|rd\b|ln\b|ave\b|colombo|galle|kandy)\b)/i.test(temp);
            const startsWithNumAndHasComma = /^\d+(?:\/[a-z\d]+)?\s*,/i.test(temp);

            if ((hasAddressKeywords || startsWithNumAndHasComma) && temp.length > 5) {
                return temp;
            }

            const start = Math.max(0, emailIdx - 10);
            const end = Math.min(lines.length, emailIdx + 10);
            searchLines = lines.slice(start, end);
        }
    }

    if (searchLines.length === 0) {
        // Fallback to first 25 lines
        searchLines = lines.slice(0, 25);
    }

    for (const line of searchLines) {
        const cleaned = normalizeText(line);
        if (email && cleaned.toLowerCase().includes(email.toLowerCase())) continue;
        if (phone && cleaned.includes(phone)) continue;

        const hasAddressKeywords = /(?:^no[:.]|\blane\b|\broad\b|\bstreet\b|\bavenue\b|\bgalle\b|\bcolombo\b|\bsri lanka\b|\bdelgoda\b|\budupila\b)/i.test(cleaned);
        const startsWithNumAndHasComma = /^\d+(?:\/[a-z\d]+)?\s*,/i.test(cleaned);

        if (hasAddressKeywords || startsWithNumAndHasComma) {
            if (cleaned.length > 5 && cleaned.length < 100 && !looksLikeName(cleaned) && !looksLikeHeading(cleaned)) {
                let addr = cleaned.replace(PHONE_REGEX, "").trim();
                if (addr.length > 5) return addr;
            }
        }
    }

    return "";
}

// -----------------------------------
// Main Extractor
// -----------------------------------

export function extractContact(cvText) {

    const text = normalizeText(cvText);

    const lines = cvText
        .split(/\r?\n/)
        .map(normalizeText)
        .filter(Boolean);

    // ---------------- Emails ----------------

    let emails = text.match(EMAIL_REGEX) || [];

    emails = emails.map(email => {

        const fused = email.replace(FUSED_PHONE_REGEX, "");

        return fused.trim();

    });

    // ---------------- Phones ----------------

    let phones = text.match(PHONE_REGEX) || [];

    // Look for fused phone before email

    const fusedPhone = text.match(FUSED_PHONE_REGEX);

    if (fusedPhone) {

        phones.push(fusedPhone[0]);

    }

    phones = phones.map(cleanPhone);

    // ---------------- LinkedIn ----------------

    const linkedin =
        text.match(LINKEDIN_REGEX)?.[0] || "";

    // ---------------- GitHub ----------------

    const github =
        text.match(GITHUB_REGEX)?.[0] || "";

    // ---------------- Websites ----------------

    const websites = text.match(WEBSITE_REGEX) || [];

    const portfolio = websites.find(site => {

        if (site.includes("linkedin")) return false;

        if (site.includes("github")) return false;

        if (site.includes("@")) return false;

        return true;

    }) || "";

    // ---------------- Name ----------------

    const name = extractName(lines);

    const firstEmail = unique(emails)[0] || "";
    const firstPhone = unique(phones)[0] || "";
    const address = extractAddress(lines, firstEmail, firstPhone);

    return {

        name,

        email: firstEmail,

        phone: firstPhone,

        address,

        linkedin,

        github,

        portfolio

    };

}
