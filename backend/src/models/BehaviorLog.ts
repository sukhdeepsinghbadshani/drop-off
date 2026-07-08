import mongoose, { Schema, Document } from 'mongoose';

export interface IBehaviorLog extends Document {
  applicantId: mongoose.Types.ObjectId;
  stepName: string;
  fieldName?: string;
  timeSpentSeconds: number;
  errorTriggered: boolean;
  type: 'FIELD_FOCUS' | 'STEP_TRANSITION' | 'ABANDONMENT' | 'COMPLETION';
  timestamp: Date;
}

const BehaviorLogSchema: Schema = new Schema({
  applicantId: { type: Schema.Types.ObjectId, ref: 'Applicant', required: true },
  stepName: { type: String, required: true },
  fieldName: { type: String },
  timeSpentSeconds: { type: Number, default: 0 },
  errorTriggered: { type: Boolean, default: false },
  type: { type: String, enum: ['FIELD_FOCUS', 'STEP_TRANSITION', 'ABANDONMENT', 'COMPLETION'], required: true },
  timestamp: { type: Date, default: Date.now },
});

export default mongoose.model<IBehaviorLog>('BehaviorLog', BehaviorLogSchema);
