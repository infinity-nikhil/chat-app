import { create } from "zustand";
import { axiosInstance } from "../lib/axios";
import toast from "react-hot-toast";

//A catch here in authUser i have defined an age feature but in db no such feild exists
interface AuthStore {
  authUser: {
    fullName: string;
    _id: String;
    age: number;
    profilePic: string;
  } | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  isCheckingAuth: boolean;
  isSigningUp: boolean;
  isLoggingIn: boolean;
  loginTest: () => void;
  checkAuth: () => void;
  signup: (data: any) => Promise<void>;
  login: (data: any) => Promise<void>;
  logout: () => void;
  updateProfile: (data: any) => Promise<void>;
}

//This is just a function
export const useAuthStore = create<AuthStore>((set) => ({
  authUser: { fullName: "john", _id: "123", age: 25, profilePic: "just Something"},
  isLoggedIn: false,
  isLoading: false,
  isCheckingAuth: true,
  isSigningUp: false,
  isLoggingIn: false,

  //this function is good for test and learning purpose but it won't do a thing
  loginTest: () => {
    console.log("We just logged in");
    set({ isLoggedIn: true, isLoading: true });
  },

  //the real checkAuth function 
  checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/auth/check"); //make sure this endpoint is ready in backend
      set({ authUser: res.data });
    } catch (error) {
      console.log("Error in authCheck", error);
      set({ authUser: null });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  //Now the signup function 
  signup: async(data: any) => {
    set({ isSigningUp: true});
    try {
      const res = await axiosInstance.post("/auth/signup", data);
      set({ authUser: res.data });

      console.log("Account created sucessfully!!!");
      toast.success("Account created successfully!");
    } catch (error) {
      console.log("There was an error creating user", error);
      toast.error("There was an error in signup");
    } finally {
      set({ isSigningUp: false });
    }
  },

  login: async(data: any) => {
    set({ isLoggingIn: true });

    try {
      const res = await axiosInstance.post("/auth/login", data);
      set({ authUser: res.data });

      toast.success("Logged in successfully");
    } catch (error) {
      toast.error("Error in logging in");
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
      set({ authUser: null });
      toast.success("Logged out successfully");
    } catch (error) {
      toast.error("Error logging out");
      console.log("Logout error:", error);
    }
  },

  updateProfile: async(data: any) => {
    try {
      const res = await axiosInstance.post("auth/update-profile", data);
      set({ authUser: res.data });
      toast.success("Profile Updated");
    } catch (error) {
      console.log("There was some error updoalding the image");
      toast.error("Some error occured while updating the profile");
    }
  },
  
}));