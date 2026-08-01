import mongoose from "mongoose";

const cvDetailsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  name: {
    type: String,
  },

  address: {
    type: String,
  },

  phone: {
    type: String,
  },

  email: {
    type: String,
  },

  description: {
    type: String,
  },

  skills: [
    {
      type: String,
    },
  ],

  certificates: [
    {
      type: String,
    },
  ],

  education: [
    {
      type: String,
    },
  ],

  projects: [
    {
      type: String,
    },
  ],

  experience: [
    {
      type: String,
    },
  ],
});

const cvDetails = mongoose.model("cvDetails", cvDetailsSchema);

export default cvDetails;
