import { Request, Response } from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import genToken from "../lib/utils.js";
import cloudinary from "../lib/cloudinary.js";

export const signup = async(req: Request, res: Response) => {
    const {fullName, email, password} = req.body;

    try {
        //formalities
        if (!fullName || !email || !password) {
        return res.status(400).json({ message: "All fields are required" });
        }

        if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        // check if emailis valid: regex
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
        }

        const user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: "User already exists" });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword =  await bcrypt.hash(password, salt);

        const newUser = new User({
            fullName,
            email,
            password: hashedPassword,
        });

        const savedUser = await newUser.save();

        //now generate token function
        genToken(savedUser._id, res);

        res.status(201).json({
            _id: newUser._id,
            fullName: newUser.fullName,
            email: newUser.email,
            imageUrl: savedUser.imageUrl, //even though we don't have one we just send
        });
    } catch (error) {
        console.log("Error in signup controller:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });
    // never tell the client which one is incorrect: password or email

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) return res.status(400).json({ message: "Invalid credentials" });

    genToken(user._id, res);

    res.status(200).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      imageUrl: user.imageUrl,
    });
  } catch (error) {
    console.error("Error in login controller:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const logout = (_: any, res: Response) => {
  res.cookie("jwt", "", { maxAge: 0 });
  res.status(200).json({ message: "Logged out successfully" });
};

//update profile endpoint remains after the cloudinary setup:
export const updateProfile = async (req: Request, res: Response) => {
  try {
    const { profilePic } = req.body;
    if (!profilePic) return res.status(400).json({ message: "Profile pic is required" });

   // if (!req.user) return res.status(401).json({ message: "Unauthorized" });

    /*
        const userId = req.user!._id;  // "trust me, it's not undefined"
        const userId = req.user?._id;  // gives undefined if user is missing
     */

    const userId = req.user!._id;

    const uploadResponse = await cloudinary.uploader.upload(profilePic);

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { profilePic: uploadResponse.secure_url },
      { new: true }
    );

    res.status(200).json(updatedUser);
  } catch (error) {
    console.log("Error in update profile:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
