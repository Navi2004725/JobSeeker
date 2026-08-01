// services/sectionConfig.js

export const SECTION_HEADINGS = {
    profile: [
        "profile",
        "professional profile",
        "personal profile",
        "summary",
        "professional summary",
        "career summary",
        "executive summary",
        "about",
        "about me",
        "objective",
        "career objective",
        "professional objective",
        "personal statement",
        "introduction",
        "overview",
        "bio",
        "who am i",
    ],

    contact: [
        "contact",
        "contact information",
        "contact details",
        "personal details",
        "personal information",
        "details",
        "information",
    ],

    skills: [
        "skills",
        "technical skills",
        "core skills",
        "professional skills",
        "technical competencies",
        "competencies",
        "core competencies",
        "expertise",
        "technical expertise",
        "key skills",
        "strengths",
        "technical strengths",
        "skill set",
        "technology stack",
        "tech stack",
        "technology",
        "technologies",
        "software skills",
        "software",
        "programming languages",
        "languages",
        "tools",
        "tools & technologies",
        "technical knowledge",
        "areas of expertise",
        "key competencies",
    ],

    education: [
        "education",
        "academic background",
        "academic qualifications",
        "educational qualifications",
        "education history",
        "studies",
        "qualifications",
        "higher education",
        "academic history",
        "learning",
        "education & qualifications",
        "academic profile",
    ],

    experience: [
        "experience",
        "work experience",
        "professional experience",
        "employment",
        "employment history",
        "career history",
        "industry experience",
        "work history",
        "career",
        "professional background",
        "internships",
        "internship",
        "industrial training",
        "job history",
        "work",
    ],

    projects: [
        "projects",
        "project",
        "project experience",
        "academic projects",
        "personal projects",
        "group projects",
        "software projects",
        "development projects",
        "key projects",
        "selected projects",
        "major projects",
        "research projects",
    ],

    certificates: [
        "certificates",
        "certifications",
        "certification",
        "licenses",
        "licences",
        "credentials",
        "professional development",
        "training",
        "courses",
        "completed courses",
        "online courses",
        "professional certifications",
        "achieved certifications",
    ],

    achievements: [
        "achievements",
        "achievement",
        "awards",
        "honours",
        "honors",
        "accomplishments",
        "recognition",
        "scholarships",
        "distinctions",
    ],

    languages: [
        "languages",
        "language",
        "language proficiency",
        "spoken languages",
        "communication languages",
    ],

    references: [
        "references",
        "reference",
        "referees",
        "professional references",
    ],

    interests: [
        "interests",
        "hobbies",
        "extracurricular activities",
        "activities",
        "volunteer work",
        "volunteering",
    ],
};

/**
 * Minimum score required for a heading match.
 * Increase for stricter matching.
 */
export const HEADING_SCORE_THRESHOLD = 70;

/**
 * Maximum number of words a heading should contain.
 */
export const MAX_HEADING_WORDS = 6;

/**
 * Maximum heading length.
 */
export const MAX_HEADING_LENGTH = 60;