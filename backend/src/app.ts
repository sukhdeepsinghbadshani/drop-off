import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import bodyParser from 'body-parser';
import dotenv from 'dotenv';

import Applicant from './models/Applicant';
import BehaviorLog from './models/BehaviorLog';

import { MongoMemoryServer } from 'mongodb-memory-server';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());

// Connect to MongoDB
const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGODB_URI;
    if (!mongoUri) {
      const mongod = await MongoMemoryServer.create();
      mongoUri = mongod.getUri();
      console.log('Using in-memory MongoDB');
    }
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
};
connectDB();

// Routes

// 1. Save or Update Draft Progress
app.post('/api/progress/draft', async (req, res) => {
  try {
    const { applicantId, step, data } = req.body;
    let applicant;

    if (applicantId) {
      applicant = await Applicant.findById(applicantId);
      if (!applicant) {
        return res.status(404).json({ error: 'Applicant not found' });
      }
      applicant.currentStep = step;
      // Merge new data with existing
      applicant.applicationData = { ...applicant.applicationData, ...data };
      
      // Update specific fields if they exist in this step's data
      if (data.name) applicant.name = data.name;
      if (data.email) applicant.email = data.email;
      if (data.phone) applicant.phone = data.phone;
      if (data.panCardNumber) applicant.panCardNumber = data.panCardNumber;
      
      applicant.lastActiveAt = new Date();
      await applicant.save();
    } else {
      // Create new applicant
      applicant = new Applicant({
        currentStep: step,
        applicationData: data,
        lastActiveAt: new Date()
      });
      await applicant.save();
    }

    res.json({ applicantId: applicant._id, message: 'Draft saved' });
  } catch (error) {
    console.error('Error saving draft:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 2. Log Analytics Data
app.post('/api/analytics/log', async (req, res) => {
  try {
    const { applicantId, logs, sessionMetrics } = req.body; // logs should be an array of log objects

    let applicant;
    if (applicantId) {
      applicant = await Applicant.findById(applicantId);
    }
    
    if (!applicant) {
      // Create an anonymous applicant if they abandoned on Step 1 before ever clicking 'Next'
      applicant = new Applicant({
        status: 'In-Progress',
        currentStep: 1,
        applicationData: {}
      });
    }

    // Update last active
    applicant.lastActiveAt = new Date();

    const behaviorLogsToInsert = logs.map((log: any) => ({
      applicantId: applicant._id,
      stepName: log.stepName,
      fieldName: log.fieldName,
      timeSpentSeconds: log.timeSpentSeconds,
      errorTriggered: log.errorTriggered || false,
      type: log.type,
      timestamp: log.timestamp || new Date()
    }));

    // If there is an ABANDONMENT log, update the applicant status
    if (logs.some((log: any) => log.type === 'ABANDONMENT')) {
      applicant.status = 'Abandoned';
      if (sessionMetrics) {
        applicant.abandonmentMetrics = sessionMetrics;
      }
    }

    // if user reaches step 4 and submits, we might log a completion
    if (logs.some((log: any) => log.type === 'COMPLETION')) {
      applicant.status = 'Completed';
    }

    await Promise.all([
      BehaviorLog.insertMany(behaviorLogsToInsert),
      applicant.save()
    ]);

    res.json({ message: 'Logs saved successfully' });
  } catch (error) {
    console.error('Error saving logs:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 3. Dashboard Analytics
app.get('/api/dashboard/analytics', async (req, res) => {
  try {
    // 3.1 Funnel Data
    const totalStarted = await Applicant.countDocuments();
    const abandoned = await Applicant.countDocuments({ status: 'Abandoned' });
    const completed = await Applicant.countDocuments({ status: 'Completed' });
    
    // Dropoffs by step
    const step1Dropoffs = await Applicant.countDocuments({ status: 'Abandoned', currentStep: 1 });
    const step2Dropoffs = await Applicant.countDocuments({ status: 'Abandoned', currentStep: 2 });
    const step3Dropoffs = await Applicant.countDocuments({ status: 'Abandoned', currentStep: 3 });
    const step4Dropoffs = await Applicant.countDocuments({ status: 'Abandoned', currentStep: 4 });

    const funnel = [
      { step: 1, name: 'Basic Profile', dropoffs: step1Dropoffs },
      { step: 2, name: 'Income & Employment', dropoffs: step2Dropoffs },
      { step: 3, name: 'Document Upload', dropoffs: step3Dropoffs },
      { step: 4, name: 'Review & Submit', dropoffs: step4Dropoffs },
    ];

    // 3.2 Friction Points (Average time spent per field)
    const frictionPointsAgg = await BehaviorLog.aggregate([
      { $match: { type: 'FIELD_FOCUS' } },
      { $group: {
          _id: { step: "$stepName", field: "$fieldName" },
          avgTimeSpent: { $avg: "$timeSpentSeconds" },
          errorCount: { $sum: { $cond: ["$errorTriggered", 1, 0] } }
        }
      },
      { $sort: { avgTimeSpent: -1 } },
      { $limit: 10 }
    ]);

    const frictionPoints = frictionPointsAgg.map(fp => ({
      stepName: fp._id.step,
      fieldName: fp._id.field,
      avgTimeSpent: Math.round(fp.avgTimeSpent * 10) / 10,
      errorCount: fp.errorCount
    }));

    // 3.3 Intervention Queue (Recently abandoned - last 24h)
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);
    
    const interventionQueue = await Applicant.find({ 
      status: 'Abandoned',
      lastActiveAt: { $gte: oneDayAgo }
    }).sort({ lastActiveAt: -1 }).select('name email phone currentStep lastActiveAt');

    // 3.4 Abandonment Insights
    const abandonedApplicantsWithMetrics = await Applicant.find({ status: 'Abandoned', abandonmentMetrics: { $exists: true } });
    
    let totalAbandonmentTime = 0;
    let totalBacktracks = 0;
    let errorLeaderboard: Record<string, number> = {};

    abandonedApplicantsWithMetrics.forEach(app => {
      if (app.abandonmentMetrics) {
        totalAbandonmentTime += app.abandonmentMetrics.totalTimeSpent || 0;
        totalBacktracks += app.abandonmentMetrics.backtrackCount || 0;
        
        const errors = app.abandonmentMetrics.errorCounts || {};
        Object.keys(errors).forEach(field => {
          errorLeaderboard[field] = (errorLeaderboard[field] || 0) + errors[field];
        });
      }
    });

    const numAbandoned = abandonedApplicantsWithMetrics.length || 1; // avoid div by 0
    const avgTimeBeforeAbandonment = Math.round(totalAbandonmentTime / numAbandoned);
    const avgBacktracksBeforeAbandonment = Math.round((totalBacktracks / numAbandoned) * 10) / 10;
    
    const topErrorFields = Object.entries(errorLeaderboard)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([field, count]) => ({ field, count }));

    res.json({
      overview: { totalStarted, abandoned, completed },
      funnel,
      frictionPoints,
      interventionQueue,
      abandonmentInsights: {
        avgTimeBeforeAbandonment,
        avgBacktracksBeforeAbandonment,
        topErrorFields
      }
    });

  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error', stack: error instanceof Error ? error.stack : '' });
  }
});

// 4. Trigger Recovery Nudge
app.post('/api/dashboard/recover/:applicantId', async (req, res) => {
  try {
    const { applicantId } = req.params;
    const applicant = await Applicant.findById(applicantId);
    
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant not found' });
    }

    // Simulate sending SMS/Email
    console.log(`[RECOVERY NUDGE] Sending SMS to ${applicant.phone || 'unknown'} for applicant ${applicant.name || 'unknown'}...`);
    console.log(`[RECOVERY NUDGE] Magic Link: http://localhost:5173/wizard?resume=${applicant._id}`);

    res.json({ message: 'Recovery nudge sent successfully', magicLink: `http://localhost:5173/wizard?resume=${applicant._id}` });
  } catch (error) {
    console.error('Error sending nudge:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Handle graceful shutdown
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
