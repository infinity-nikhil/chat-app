import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

export const connectDB =  async() => {
    try {
        const response  = await mongoose.connect(process.env.DATABASE_URL as string);
        console.log("db connected successfully!!!", response);
    } catch (error) {
        console.log(`error connecting db: ${error}`);
    }
}