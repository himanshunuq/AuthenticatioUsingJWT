import { mongoose } from "mongoose";

const MONGO_URI =
  "mongodb+srv://chulbul7061_db_user:CP8AcQ9HQmEospPC@cluster0.tz13lic.mongodb.net/";

async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log(" MongoDB connected successfully!");
  } catch (error) {
    console.error(" MongoDB connection failed:", error.message);
  }
}

export default connectDB;
