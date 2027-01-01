import mongoose from 'mongoose';

/**
 * Reusable Master Configuration & Lookup Registry
 * Stores module-wise master configurations (e.g., Streams, Mediums, Student Categories,
 * Houses, Fee Heads, Payment Modes, Grading Scales, Holidays, Book Categories, Units, Vendors)
 * without fragmenting the database into dozens of tiny collections.
 */
const masterConfigSchema = new mongoose.Schema(
  {
    module: {
      type: String,
      required: [true, 'Module key is required'],
      trim: true,
      lowercase: true,
      index: true,
    },
    entityType: {
      type: String,
      required: [true, 'Entity type is required'],
      trim: true,
      lowercase: true,
      index: true,
    },
    code: {
      type: String,
      required: [true, 'Configuration code is required'],
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Configuration name is required'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    config: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    sortOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

masterConfigSchema.index({ module: 1, entityType: 1, code: 1 }, { unique: true });
masterConfigSchema.index({ module: 1, entityType: 1, name: 1 });

export default mongoose.model('MasterConfig', masterConfigSchema);
