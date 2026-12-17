import jwt, { JwtPayload } from "jsonwebtoken";
import User from "../models/User.js";
import 'dotenv/config';
import { NextFunction, Request, Response } from "express";

export const protectRoute =  async (req:Request, res: Response, next: NextFunction) => {
    try{
        const token  = req.cookies.jwt;
        if (!token) return res.status(401).json({ message: "Unauthorized - No token provided" });

        // throws if the token is invalid or expired
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload & {
        userId: string;
        };

        //if the jwt is correct it will return empty object or null i guess....and if it's legit then it will retrun 
        //back what was decoded....i.e. the userId
        if (!decoded) return res.status(401).json({ message: "Unauthorized - Invalid token" });  //it will never run
        /*
        Your comment about jwt.verify: it doesn't return null or an empty object for a bad token. 
        It throws, so the if (!decoded) check never helped, and bad or expired tokens returned 500.
        The catch now returns 401.
        */

        const user = await User.findById(decoded.userId).select("-password");
        if (!user) return res.status(404).json({ message: "User not found" });

        req.user = user;
        next();
    } catch (error) {
        console.log("Error in protectRoute middleware:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}