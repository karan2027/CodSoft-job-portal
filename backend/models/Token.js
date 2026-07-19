import mongoose from 'mongoose';

const TokenSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
      index: { expires: 0 }, // Auto delete when token expires
    },
  },
  {
    timestamps: true,
  }
);

const Token = mongoose.model('Token', TokenSchema);
export default Token;
