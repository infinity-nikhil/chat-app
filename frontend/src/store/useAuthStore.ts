import { create } from "zustand";

interface AuthStore {
  authUser: {
    name: string;
    _id: number;
    age: number;
  };
  isLoggedIn: boolean;
  isLoading: boolean;
  login: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  authUser: { name: "john", _id: 123, age: 25 },
  isLoggedIn: false,
  isLoading: false,

  login: () => {
    console.log("We just logged in");
    set({ isLoggedIn: true, isLoading: true });
  },
}));