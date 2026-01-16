import React, { createContext, useContext, useState } from "react";
import { Activity } from "../utils/storage";

interface PlayerContextType {
  currentActivity: Activity | null;
  play: (activity: Activity) => void;
}

const PlayerContext = createContext<PlayerContextType>({
  currentActivity: null,
  play: () => {},
});

export const PlayerProvider = ({ children }: any) => {
  const [currentActivity, setCurrentActivity] = useState<Activity | null>(null);

  const play = (activity: Activity) => {
    setCurrentActivity(activity);
    // You can trigger audio, animation, breathing, etc. here
  };

  return (
    <PlayerContext.Provider value={{ currentActivity, play }}>
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => useContext(PlayerContext);
