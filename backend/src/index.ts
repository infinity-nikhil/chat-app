import express from "express";
import cookieparser from "cookie-parser";

import authRoutes from "./routes/auth.route.js";
import messageRoute from "./routes/message.route.js";
import { connectDB } from "./lib/db.js";

const app = express();

app.use(express.json()); //with out this req will be undifined in post route
app.use(cookieparser()); //this lets us access cookie direct from res and also gives addtional features 
                         //by parsing the cookie directly into the string from an object

app.get('/', (req, res) => {
    res.json({
        "name": "My name is nikhil",
        "roll": "My rill number is very secred",
        message: "kaise ho nigga",
        meranaam: "kya kar rahe ho"
    });
})

app.use("/auth", authRoutes);
app.use("/msg", messageRoute);

app.listen(3000, () => {
    console.log(`Server started at the port 3000`);
    connectDB();
});