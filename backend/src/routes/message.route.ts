import express from "express";
import { getAllContacts, getChatPartenrs, getMessagesByUserId, sendMessage } from "../controller/messaage.controller.js";
import { protectRoute } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(protectRoute);

router.get("/getAllContacts", getAllContacts);

router.get("/getMtContacts", getChatPartenrs);

router.get("/getUserById/:id", getMessagesByUserId);

router.post("/send/:id", sendMessage);

export default router;