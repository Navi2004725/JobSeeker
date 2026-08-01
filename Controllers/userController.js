import jsonwebtoken from "jsonwebtoken";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
import User from "../Models/user.js";
import multer from "multer";

dotenv.config();

export async function addUser(req, res) {
  const passwordHash = await bcrypt.hash(req.body.password, 10);

  const userDetails = new User({
    email: req.body.email,
    password: passwordHash,
    resume: {
      url: req.file ? req.file.path : "",
      filename: req.file ? req.file.originalname : "",
    },
  });

  await userDetails.save().then((e) => {
    res
      .status(200)
      .json({
        message: {
          email: e.email,
          resume: {
            url: req.file ? req.file.path : "",
            filename: req.file ? req.file.originalname : "",
          },
        },
      })
      .catch(() => {
        res.status(500).json({
          message: "Error adding user",
        });
      });
  });
}

export async function login(req, res) {
  const email = req.body.email;
  const password = req.body.password;

  const userDetails = await User.findOne({
    email: email,
  });

  if (!userDetails) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  const isPasswordValid = await bcrypt.compare(password, userDetails.password);

  if (!isPasswordValid) {
    return res.status(401).json({
      message: "Invalid password",
    });
  } else {
    const token = jsonwebtoken.sign(
      {
        id: userDetails._id,
        email: userDetails.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      },
    );

    res.status(200).json({
      message: "User logged in successfully",
      token: token,
    });
  }
}

export async function addResumes(req, res) {
  const user = await User.findOne({
    email: req.body.email,
  });

  if (!user) {
    res.status(404).json({
      message: "User not found",
    });
  } else {
    user.resume.url = req.body.resume;
    user.resume.filename = req.body.filename;
    user
      .save()
      .then(() => {
        res.status(200).json({
          message: "Resume added successfully",
        });
      })
      .catch(() => {
        res.status(500).json({
          message: "Error adding resume",
        });
      });
  }
}

export async function updateResumes(req, res) {
  const user = await User.findOne({
    email: req.body.email,
  });

  if (!user) {
    res.status(404).json({
      message: "User not found",
    });
  } else {
    user.resume.url = req.body.resume;
    user.resume.filename = req.body.filename;
    user
      .save()
      .then(() => {
        res.status(200).json({
          message: "Resume updated successfully",
        });
      })
      .catch(() => {
        res.status(500).json({
          message: "Error updating resume",
        });
      });
  }
}

export async function deleteResume(req, res) {
  const user = await User.findOne({
    email: req.body.email,
  });
  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  } else {
    user.resume.url = "";
    user.resume.filename = "";
    user
      .save()
      .then(() => {
        res.status(200).json({
          message: "Resume deleted successfully",
        });
      })
      .catch(() => {
        res.status(500).json({
          message: "Error deleting resume",
        });
      });
  }
}
