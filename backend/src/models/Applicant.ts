import mongoose, { Schema, Document } from 'mongoose';

export interface IApplicant extends Document {
  name?: string;
  email?: string;
  phone?: string;
  panCardNumber?: string;
  status: 'In-Progress' | 'Abandoned' | 'Completed';
  currentStep: number;
  applicationData: Record<string, any>;
  lastActiveAt: Date;
  abandonmentMetrics?: {
    totalTimeSpent: number;
    errorCounts: Record<string, number>;
    backtrackCount: number;
    lastActiveField: string;
  };
}

const ApplicantSchema: Schema = new Schema({
  name: { type: String },
  email: { type: String },
  phone: { type: String },
  panCardNumber: { type: String },
  status: { type: String, enum: ['In-Progress', 'Abandoned', 'Completed'], default: 'In-Progress' },
  currentStep: { type: Number, default: 1 },
  applicationData: { type: Schema.Types.Mixed, default: {} },
  lastActiveAt: { type: Date, default: Date.now },
  abandonmentMetrics: {
    totalTimeSpent: { type: Number },
    errorCounts: { type: Schema.Types.Mixed },
    backtrackCount: { type: Number },
    lastActiveField: { type: String }
  }
}, {
  timestamps: true,
});

export default mongoose.model<IApplicant>('Applicant', ApplicantSchema);
