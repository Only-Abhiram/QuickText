import mongoose from "mongoose";

const textSchema = new mongoose.Schema(
  {
    id: { type: String, required: true },
    content: {
      type: String,
      default: "",
      maxlength: 1000000,
      validate: {
        // Ensure stored text content is a string.
        validator: (content) => typeof content === "string",
        message: "Text content must be a string.",
      },
    },
  },
  { _id: false },
);

const roomSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, index: true },
  texts: { type: [textSchema], required: true },
  version: { type: Number, required: true, default: 0 },
  createdAt: { type: Date, required: true, default: Date.now },
  expiresAt: { type: Date, required: true },
});

roomSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model("Room", roomSchema);
