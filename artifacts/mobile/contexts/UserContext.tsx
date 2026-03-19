import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";

export type UserPrefs = {
  email: string;
  maxBudget: number;
  regions: string[];
  notificationsEnabled: boolean;
};

type UserContextType = {
  user: UserPrefs | null;
  isLoading: boolean;
  setUser: (user: UserPrefs | null) => void;
  clearUser: () => void;
};

const UserContext = createContext<UserContextType>({
  user: null,
  isLoading: true,
  setUser: () => {},
  clearUser: () => {},
});

const USER_KEY = "@den_deals_user";

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<UserPrefs | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(USER_KEY).then((val) => {
      if (val) setUserState(JSON.parse(val));
    }).finally(() => setIsLoading(false));
  }, []);

  const setUser = (u: UserPrefs | null) => {
    setUserState(u);
    if (u) {
      AsyncStorage.setItem(USER_KEY, JSON.stringify(u));
    } else {
      AsyncStorage.removeItem(USER_KEY);
    }
  };

  const clearUser = () => setUser(null);

  return (
    <UserContext.Provider value={{ user, isLoading, setUser, clearUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
