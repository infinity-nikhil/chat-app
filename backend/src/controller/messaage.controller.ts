import User from "../models/User.js";
import { Request, Response } from "express";
import Message from "../models/Message.js";
import { isValidObjectId } from "mongoose";
import cloudinary from "../lib/cloudinary.js";

export const getAllContacts = async(req: Request, res: Response) => {
    try{
        const loggedInUser = req.user!._id; //trust me it's not empty

        //now here are the db operation:- get all the data from the db(user) expept that one
        // +
        //Also after filteration remove the password feild or don't bring in the password
        const filteredUsers = await User.find({ _id: {$ne: loggedInUser } }).select("-password");

        res.status(200).json(filteredUsers);
    } catch (error) {
        console.log("Error in getAllContacts:", error);
        res.status(500).json({ message: "Server error" });
    }
}

export const getChatPartenrs =  async(req: Request, res: Response) => {
    try {
        //Now here from message we have to get all the message where sender or recevier = logged in user 

        //lets first get the logged in user 
        const loggedInUser = req.user!._id;

        const messages = await Message.find({
            $or: [{ senderId: loggedInUser}, { receiverId: loggedInUser }],
        }); //bass that is it

        //now the important part we have to sort the data to send it accordingly
        //like kind of seperate them 
        const chatPartnerIds = [
        ...new Set(
            messages.map((msg) =>
            msg.senderId.toString() === loggedInUser.toString()
                ? msg.receiverId.toString()
                : msg.senderId.toString()
            )
        ),
        ];

        // I guess we are sorting different senders here 

        const chatPartners = await User.find({ _id: { $in: chatPartnerIds } }).select("-password");

        res.status(200).json(chatPartners);
    } catch (error) {
        console.error("Error in getChatPartners: ", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

//this will is not for the user cause who will search with the id ....
//in get chat partner we got all the user and there id not the chat see it's response 
// so when the user clicks on that user then this function will be trigerred and he will get the chats 
export const getMessagesByUserId = async (req: Request, res: Response) => {
  try {
    const myId = req.user!._id;

    //we will receive the other party id in param
    const { id: userToChatId } = req.params;

    const messages = await Message.find({
      $or: [
        { senderId: myId, receiverId: userToChatId },
        { senderId: userToChatId, receiverId: myId },
      ],
    });

    res.status(200).json(messages);
  } catch (error) {
    console.log("Error in getMessages controller: ", error);
    res.status(500).json({ error: "Internal server error" });
  }
};

//this is the most important function now....basically take the data and send it to the db...
//wait then where the heck is the web sockets ???
export const sendMessage = async(req: Request, res:Response) => {
    try {
        const { text, image } = req.body;
        const { id: receiverId } = req.params; // what is this syntax ?? id: receiverId this is explicitly defined ???
                                                // This is destructuring with a rename: take id from req.params and store it in a variable called receiverId
                                                //It isn't a type annotation. The name is id because your route is defined with /:id.
        const senderId = req.user!._id;

/**
 i understand that req.user is an object contaning all the details of the user but req.user._id 
 should idealy be a string how is it recognising that as an object.?
 ANSWER
Why _id is an object
MongoDB stores _id as an ObjectId, not a string. req.user is a Mongoose document, so _id stays an ObjectId.
 It looks like a string in your API responses because it's converted when serialized to JSON.

That's why it has .equals(), which accepts a string, so comparing the two is fine. Avoid ===, which would always be false here.

Again to solve it a chutiyapa check.....import isValidObjectId
 */
        //formalities
        if (!text && !image) {
        return res.status(400).json({ message: "Text or image is required." });
        }

        // without this, an ID like "abc" makes User.exists throw
        // if (!isValidObjectId(receiverId)) {
        // return res.status(400).json({ message: "Invalid receiver ID." });
        // }
        //yeah i tried type casting it but that will work db search me bhi bass ho jayega 

        if (typeof receiverId !== "string" || !isValidObjectId(receiverId)) {
        return res.status(400).json({ message: "Invalid receiver ID." });
        }

        if (senderId.equals(receiverId)) {
        return res.status(400).json({ message: "Cannot send messages to yourself." });
        }

        const receiverExists = await User.exists({ _id: receiverId });
        if (!receiverExists) {
        return res.status(404).json({ message: "Receiver not found." });
        }

        let imageUrl;
        if (image) {
        // upload base64 image to cloudinary
        const uploadResponse = await cloudinary.uploader.upload(image);
        imageUrl = uploadResponse.secure_url;
        }

        const newMessage = new Message({
            senderId,
            receiverId,
            text,
            image: imageUrl,
        })

        await newMessage.save();

        //Now the websocker logic here..

    } catch (error) {
        console.log("Error in sendMessage controller: ", error);
        res.status(500).json({ error: "Internal server error" });
    }
}