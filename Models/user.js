import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },

  password: {
    type: String,
    required: true,
  },

  resume: {
    url: {
      type: String,
    },
    filename: {
      type: String, // Useful for displaying the original file name
    },
  },

  cvDetails: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "cvDetails",
  },
});

const User = mongoose.model("User", userSchema);

export default User;
