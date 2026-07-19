import mongoose from 'mongoose';

const SavedJobsSchema = new mongoose.Schema(
  {
    candidate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure composite unique bookmarks
SavedJobsSchema.index({ candidate: 1, job: 1 }, { unique: true });

const SavedJob = mongoose.model('SavedJob', SavedJobsSchema);
export default SavedJob;
