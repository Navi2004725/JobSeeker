import User from "../Models/user.js";
import CvDetails from "../Models/cvDetails.js";
import { parseCV } from "../services/cvParser.js";

function normalizeStringArray(value) {
  if (!Array.isArray(value)) return [];

  return [
    ...new Set(
      value
        .map((item) => {
          if (item == null) return "";

          if (typeof item === "string") {
            return item.trim();
          }

          if (typeof item === "object") {
            return Object.values(item).filter(Boolean).join(", ");
          }

          return String(item).trim();
        })
        .filter(Boolean),
    ),
  ];
}

export async function addCVDetails(req, res) {
  try {
    const { email } = req.body;

    const tokenUserEmail = req.user?.email;

    if (!email || email !== tokenUserEmail) {
      return res.status(400).json({
        message: "Email is required and must match the authenticated user.",
      });
    }

    const user = await User.findOne({ email }).lean();

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    if (!user.resume?.url) {
      return res.status(400).json({
        message: "Resume not uploaded.",
      });
    }

    // Parse the CV directly from the PDF path
    const extracted = await parseCV(user.resume.url);

    const cvData = {
      user: user._id,

      name: extracted.name ?? "",

      email: extracted.email || user.email,

      phone: extracted.phone ?? "",

      address: extracted.address ?? "",

      description: extracted.description ?? "",

      skills: normalizeStringArray(extracted.skills),

      certificates: normalizeStringArray(extracted.certificates),

      education: normalizeStringArray(extracted.education),

      projects: normalizeStringArray(extracted.projects),

      experience: normalizeStringArray(extracted.experience),
    };

    // Update existing CV or create a new one
    const cvDetails = await CvDetails.findOneAndUpdate(
      {
        user: user._id,
      },
      cvData,
      {
        new: true,
        upsert: true,
        runValidators: true,
      },
    );

    return res.status(200).json({
      success: true,
      message: "CV parsed successfully.",
      data: cvDetails,
    });
  } catch (error) {
    console.error("CV Parsing Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
      error: error.message,
    });
  }
}
