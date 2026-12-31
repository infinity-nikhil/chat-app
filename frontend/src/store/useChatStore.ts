//there is some bugs in the small functions like set active tab, toggle sound and set selected user
// the bug is around data types and local storage issue

//And also in the repo it's isUser loading and is msg loading mine one is simply isLoading
//lets see will that cause any prob or not

import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

//ok Now the APIS 
//the endpoints we need -> get it from the backend -> getAll contacts, get my contacts, getuser by id, send user by id
//to 4 functions in total i.e. 4 api calls

interface allContacts{
    _id: string,
    profilePic: string,
    fullName: string,
}

interface messaages{
    _id: string,
    senderId: Number,
    text: string,
    receiverId: Number,
    image: string,
    createdAt: string,
}

interface chats{
    _id: string,
    profilePic: string,
    fullName: string,
}

interface chatStore{
    isLoading: boolean,
    allContacts: allContacts[],
    chats: chats[],
    messages: messaages[],
    activeTab: String,
    selectedUser: any,
    isSoundEnabled: boolean, // didn't get this feature

    //function
    getAllContacts: () => Promise<void>;
    getMyChatPartners: () => Promise<void>;
    setActiveTab: (tab: String) => void;
    setSelectedUser: (selectedUser: any) => void;
    toggleSound: () => void;
    getMessageByUserId: (userId: string) => Promise<void>;
}

export const useChatStore = create<chatStore>((set, get) => ({
    isLoading: false,
    allContacts: [],
    chats: [],
    messages: [],
    activeTab: "",
    selectedUser: [],
    isSoundEnabled: JSON.parse(localStorage.getItem("isSoundEnabled") ?? "false") === true,
    //or we could simply have done 
    //isSoundEnabled: JSON.parse(localStorage.getItem("isSoundEnabled")!) === true,

    //toggle sound
    toggleSound: () => {
        localStorage.setItem("isSoundEnabled", (!get().isSoundEnabled).toString());
        set({ isSoundEnabled: !get().isSoundEnabled });
    },

    setActiveTab: (tab: String) => set({ activeTab: tab }),

    setSelectedUser: (selectedUser: any) => set({ selectedUser }),

    //get all the users from the db: fariely simple just a bd call
    getAllContacts: async () => {
        set({ isLoading: true });

        try {
            const res = await axiosInstance.get("/messages/contacts");
            set({ allContacts: res.data })
        } catch (error) {
            console.log("There was some error getting the user", error);
            toast.error("There was some error");
        } finally {
            set({ isLoading: false });
        }
    },

    // Now again a simple one get my chat partners
    getMyChatPartners: async () => {
        set({ isLoading: true })
        try {
            const res = await axiosInstance.get("/messages/chats");
            set({ chats: res.data });
        } catch (error) {
            console.log("There was error getting the chats", error);
            toast.error("There was some error in getting the chats");
        } finally {
            set({ isLoading: false });
        }
    },

    getMessageByUserId: async (userId: string) => {
        set({ isLoading: true });
        try {
            const res = await axiosInstance.post(`/messages/${userId}`);
            set({ messages: res.data});
        } catch (error) {
            console.log("Error in getting the user", error);
            toast.error("Error in getting the user message");
        } finally {
            set({ isLoading: false });
        }
    },
}))