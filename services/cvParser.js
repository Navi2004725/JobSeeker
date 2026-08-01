// services/cvParser.js

import { extractPDFText } from "./pdfExtractor.js";

import { detectSections } from "./sectionDetector.js";
import { extractContact } from "./contactExtractor.js";
import { extractSkillsFromSections } from "./skillExtractor.js";

import { extractEducation } from "./educationExtractor.js";
import { extractExperience } from "./experienceExtractor.js";
import { extractProjects } from "./projectExtractor.js";
import { extractCertificates } from "./certificationExtractor.js"

import { validateCV } from "./validator.js";

/**
 * ====================================================
 * Helpers
 * ====================================================
 */

const EMAIL_REGEX = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
const PHONE_REGEX = /(?:\+94|0)\s?\d{2}\s?\d{3}\s?\d{4}|\+\d{1,3}[\s-]?\d[\d\s()-]{7,}/;
const LINKEDIN_REGEX = /(https?:\/\/)?(www\.)?linkedin\.com\/[^\s]+/i;
const GITHUB_REGEX = /(https?:\/\/)?(www\.)?github\.com\/[^\s]+/i;
const WEBSITE_REGEX = /(https?:\/\/)?(www\.)?[A-Za-z0-9-]+\.[A-Za-z]{2,}(\/[^\s]*)?/i;

function cleanDescriptionLine(line, contact) {
  const text = line.trim();
  if (!text) return false;

  // Filter out names
  if (contact.name && text.toLowerCase().includes(contact.name.toLowerCase())) {
    return false;
  }

  // Filter out emails
  if (contact.email && text.toLowerCase().includes(contact.email.toLowerCase())) {
    return false;
  }

  // Filter out emails / phones using regex patterns
  if (EMAIL_REGEX.test(text) || PHONE_REGEX.test(text)) {
    return false;
  }

  // Filter out social links
  if (LINKEDIN_REGEX.test(text) || GITHUB_REGEX.test(text) || WEBSITE_REGEX.test(text)) {
    return false;
  }
  if (/github\.com|linkedin\.com/i.test(text)) {
    return false;
  }

  // Filter out short header debris (e.g. "nd")
  if (text.split(/\s+/).length < 3 && !/^[A-Z][a-z]+/.test(text)) {
    return false;
  }

  return true;
}

function normalizeDescription(sections, contact) {
  const profileLines = sections.profile || [];
  let candidates = [];

  if (profileLines.length > 0) {
    candidates = profileLines;
  } else {
    candidates = sections.other || [];
  }

  return candidates
    .filter(line => cleanDescriptionLine(line, contact))
    .slice(0, 6)
    .join(" ")
    .trim();
}

function mergeResults({
  contact,
  description,
  skills,
  education,
  experience,
  projects,
  certificates,
}) {
  return {
    name: contact.name || "",

    email: contact.email || "",

    phone: contact.phone || "",

    address: contact.address || "",

    description,

    skills,

    education,

    experience,

    projects,

    certificates,
  };
}

function printSectionSummary(sections) {
  console.log("\n========== SECTION SUMMARY ==========\n");

  Object.keys(sections).forEach((section) => {
    console.log(
      `${section.padEnd(15)} : ${sections[section].length} line(s)`
    );
  });

  console.log("\n=====================================\n");
}

/**
 * ====================================================
 * Main Parser
 * ====================================================
 */

export async function parseCV(pdfPath) {
  if (!pdfPath) {
    throw new Error("PDF path is required.");
  }

  console.log("\n========================================");
  console.log("Starting CV Parser...");
  console.log("========================================\n");

  /**
   * ------------------------------------------
   * Extract PDF Text
   * ------------------------------------------
   */

  const cvText = await extractPDFText(pdfPath);

  if (!cvText || !cvText.trim()) {
    throw new Error("Unable to extract text from PDF.");
  }

  console.log(
    `Extracted ${cvText.length} characters from PDF.\n`
  );

  /**
   * ------------------------------------------
   * Detect Sections
   * ------------------------------------------
   */

  const sections = detectSections(cvText);

  printSectionSummary(sections);

  /**
   * ------------------------------------------
   * Contact
   * ------------------------------------------
   */

  const contact = extractContact(cvText);

  console.log("Contact");

  console.log(contact);

  /**
   * ------------------------------------------
   * Description
   * ------------------------------------------
   */

  const description = normalizeDescription(sections, contact);

  /**
   * ------------------------------------------
   * Skills
   * ------------------------------------------
   */

  const skills = extractSkillsFromSections(
    sections,
    cvText,
    contact
  );

  console.log("\nSkills Found");

  console.log(skills);

  /**
   * ------------------------------------------
   * Parallel LLM Extraction
   * ------------------------------------------
   */

  console.log("\nRunning LLM extractors...\n");

  const [

    education,

    experience,

    projects,

    certificates,

  ] = await Promise.all([

    extractEducation(
      sections.education
    ),

    extractExperience(
      sections.experience
    ),

    extractProjects(
      sections.projects
    ),

    extractCertificates(
      sections.certificates
    ),

  ]);

  console.log("Education");

  console.log(education);

  console.log("\nExperience");

  console.log(experience);

  console.log("\nProjects");

  console.log(projects);

  console.log("\nCertificates");

  console.log(certificates);

  /**
 * ------------------------------------------
 * Merge Results
 * ------------------------------------------
 */

  const merged = mergeResults({
    contact,
    description,
    skills,
    education,
    experience,
    projects,
    certificates,
  });

  console.log("\n========== MERGED RESULT ==========\n");

  console.log(
    JSON.stringify(merged, null, 2)
  );

  /**
   * ------------------------------------------
   * Validation
   * ------------------------------------------
   */

  console.log("\nRunning Validator...\n");

  const validated = await validateCV(
    merged,
    cvText
  );

  console.log(
    "\n========== FINAL RESULT ==========\n"
  );

  console.log(
    JSON.stringify(validated, null, 2)
  );

  console.log(
    "\n========================================"
  );
  console.log("CV Parsing Completed Successfully");
  console.log(
    "========================================\n"
  );

  return validated;
}
