import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Applicant from './src/models/Applicant';

async function test() {
  try {
    console.log('Starting...');
    const mongod = await MongoMemoryServer.create();
    console.log('Memory server created at', mongod.getUri());
    await mongoose.connect(mongod.getUri());
    console.log('Connected to Mongoose');
    const c = await Applicant.countDocuments();
    console.log('Count:', c);
  } catch (e) {
    console.error('ERROR:', e);
  }
}
test();
