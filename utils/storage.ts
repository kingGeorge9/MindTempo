// storage.ts - Clean, unified, error-free version
import AsyncStorage from "@react-native-async-storage/async-storage";

/* --------------------------------------------------------
   Types
-------------------------------------------------------- */
export interface Activity {
  id: string;
  title: string;
  type: "meditation" | "breathing";
  duration: number; // minutes
  // difficulty?: "Beginner" | "Intermediate" | "Advanced" | "All Levels";
  description?: string;
  emoji?: string;
}



export interface CompletedSession {
  activityId: string;
  activityTitle: string;
  activityType: "meditation" | "breathing";
  duration: number;
  completedAt: number;
}

export interface UserStats {
  currentStreak: number;
  lastActivityDate: string; // YYYY-MM-DD
  totalMinutes: number;
  totalSessions: number;
  lastPlayedActivity?: Activity | null;
}

/* --------------------------------------------------------
   Storage Keys
-------------------------------------------------------- */
const STATS_KEY = "@meditation_app:user_stats";
const SESSIONS_KEY = "@meditation_app:completed_sessions";

/* --------------------------------------------------------
   Storage Service
-------------------------------------------------------- */
class StorageService {
  /* -----------------------------
     USER STATS
  ------------------------------*/

  async getStats(): Promise<UserStats> {
    try {
      const json = await AsyncStorage.getItem(STATS_KEY);
      if (json) return JSON.parse(json);
    } catch (err) {
      console.error("getStats error:", err);
    }

    // DEFAULTS
    return {
      currentStreak: 0,
      lastActivityDate: "",
      totalMinutes: 0,
      totalSessions: 0,
      lastPlayedActivity: null,
    };
  }

  async saveStats(stats: UserStats): Promise<void> {
    try {
      await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch (err) {
      console.error("saveStats error:", err);
    }
  }

  /** NEW: Update only lastPlayedActivity */
  async setLastPlayed(activity: Activity): Promise<void> {
    try {
      const stats = await this.getStats();
      const updated = { ...stats, lastPlayedActivity: activity };
      await this.saveStats(updated);
    } catch (err) {
      console.error("setLastPlayed error:", err);
    }
  }

  /* -----------------------------
     SESSIONS HISTORY
  ------------------------------*/

  async getSessions(): Promise<CompletedSession[]> {
    try {
      const json = await AsyncStorage.getItem(SESSIONS_KEY);
      if (json) return JSON.parse(json);
    } catch (err) {
      console.error("getSessions error:", err);
    }
    return [];
  }

  async saveSessions(sessions: CompletedSession[]): Promise<void> {
    try {
      await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    } catch (err) {
      console.error("saveSessions error:", err);
    }
  }

  /* -----------------------------
     RECORD NEW ACTIVITY
  ------------------------------*/

  async recordActivity(activity: Activity): Promise<void> {
    const stats = await this.getStats();
    const sessions = await this.getSessions();

    const now = new Date();
    const today = now.toISOString().split("T")[0];

    // ---- Streak Calculation ----
    let newStreak = stats.currentStreak;
    if (stats.lastActivityDate) {
      const last = new Date(stats.lastActivityDate);
      const diff = Math.floor(
        (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diff === 0) newStreak = stats.currentStreak;
      else if (diff === 1) newStreak = stats.currentStreak + 1;
      else newStreak = 1;
    } else {
      newStreak = 1; // first activity ever
    }

    // ---- New Session Entry ----
    const newSession: CompletedSession = {
      activityId: activity.id,
      activityTitle: activity.title,
      activityType: activity.type,
      duration: activity.duration,
      completedAt: now.getTime(),
    };

    sessions.unshift(newSession);
    if (sessions.length > 100) sessions.splice(100);

    // ---- Save Updated Stats ----
    const updatedStats: UserStats = {
      currentStreak: newStreak,
      lastActivityDate: today,
      totalMinutes: stats.totalMinutes + activity.duration,
      totalSessions: stats.totalSessions + 1,
      lastPlayedActivity: activity,
    };

    await this.saveStats(updatedStats);
    await this.saveSessions(sessions);
  }

  /* -----------------------------
     RESET (optional)
  ------------------------------*/

  async resetAllData(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([STATS_KEY, SESSIONS_KEY]);
    } catch (err) {
      console.error("resetAllData error:", err);
    }
  }

async getAllKeys(): Promise<readonly string[]> {
  try {
    return await AsyncStorage.getAllKeys();
  } catch (err) {
    console.error("getAllKeys error:", err);
    return [];
  }
}
}

export const storageService = new StorageService();




// // storage.ts - Clean, unified, error-free version
// import AsyncStorage from "@react-native-async-storage/async-storage";

// /* --------------------------------------------------------
//    Types
// -------------------------------------------------------- */
// export interface Activity {
//   id: string;
//   title: string;
//   type: "meditation" | "breathing";
//   duration: number;
//   description?: string;
//   emoji?: string;
// }

// export interface CompletedSession {
//   activityId: string;
//   activityTitle: string;
//   activityType: "meditation" | "breathing";
//   duration: number;
//   completedAt: number;
// }

// export interface UserStats {
//   currentStreak: number;
//   lastActivityDate: string; // YYYY-MM-DD
//   totalMinutes: number;
//   totalSessions: number;
//   lastPlayedActivity?: Activity | null;
// }

// /* --------------------------------------------------------
//    Storage Keys
// -------------------------------------------------------- */
// const STATS_KEY = "@meditation_app:user_stats";
// const SESSIONS_KEY = "@meditation_app:completed_sessions";

// /* --------------------------------------------------------
//    Storage Service
// -------------------------------------------------------- */
// class StorageService {
//   /* -----------------------------
//      USER STATS
//   ------------------------------*/

//   async getStats(): Promise<UserStats> {
//     try {
//       const json = await AsyncStorage.getItem(STATS_KEY);
//       if (json) return JSON.parse(json);
//     } catch (err) {
//       console.error("getStats error:", err);
//     }

//     // DEFAULTS
//     return {
//       currentStreak: 0,
//       lastActivityDate: "",
//       totalMinutes: 0,
//       totalSessions: 0,
//       lastPlayedActivity: null,
//     };
//   }

//   async saveStats(stats: UserStats): Promise<void> {
//     try {
//       await AsyncStorage.setItem(STATS_KEY, JSON.stringify(stats));
//     } catch (err) {
//       console.error("saveStats error:", err);
//     }
//   }

//   /** Update only lastPlayedActivity - IMMEDIATELY when audio starts */
//   async setLastPlayed(activity: Activity): Promise<void> {
//     try {
//       const stats = await this.getStats();
//       const updated = { ...stats, lastPlayedActivity: activity };
//       await this.saveStats(updated);
//       console.log("Last played updated:", activity.title);
//     } catch (err) {
//       console.error("setLastPlayed error:", err);
//     }
//   }

//   /* -----------------------------
//      SESSIONS HISTORY
//   ------------------------------*/

//   async getSessions(): Promise<CompletedSession[]> {
//     try {
//       const json = await AsyncStorage.getItem(SESSIONS_KEY);
//       if (json) return JSON.parse(json);
//     } catch (err) {
//       console.error("getSessions error:", err);
//     }
//     return [];
//   }

//   async saveSessions(sessions: CompletedSession[]): Promise<void> {
//     try {
//       await AsyncStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
//     } catch (err) {
//       console.error("saveSessions error:", err);
//     }
//   }

//   /* -----------------------------
//      RECORD NEW ACTIVITY (for completed sessions only)
//   ------------------------------*/

//   async recordActivity(activity: Activity): Promise<void> {
//     const stats = await this.getStats();
//     const sessions = await this.getSessions();

//     const now = new Date();
//     const today = now.toISOString().split("T")[0];

//     // ---- Streak Calculation ----
//     let newStreak = stats.currentStreak;
//     if (stats.lastActivityDate) {
//       const last = new Date(stats.lastActivityDate);
//       const diff = Math.floor(
//         (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24)
//       );

//       if (diff === 0) newStreak = stats.currentStreak;
//       else if (diff === 1) newStreak = stats.currentStreak + 1;
//       else newStreak = 1;
//     } else {
//       newStreak = 1; // first activity ever
//     }

//     // ---- New Session Entry ----
//     const newSession: CompletedSession = {
//       activityId: activity.id,
//       activityTitle: activity.title,
//       activityType: activity.type,
//       duration: activity.duration,
//       completedAt: now.getTime(),
//     };

//     sessions.unshift(newSession);
//     if (sessions.length > 100) sessions.splice(100);

//     // ---- Save Updated Stats ----
//     const updatedStats: UserStats = {
//       currentStreak: newStreak,
//       lastActivityDate: today,
//       totalMinutes: stats.totalMinutes + activity.duration,
//       totalSessions: stats.totalSessions + 1,
//       lastPlayedActivity: activity,
//     };

//     await this.saveStats(updatedStats);
//     await this.saveSessions(sessions);
//   }

//   /* -----------------------------
//      RESET (optional)
//   ------------------------------*/

//   async resetAllData(): Promise<void> {
//     try {
//       await AsyncStorage.multiRemove([STATS_KEY, SESSIONS_KEY]);
//     } catch (err) {
//       console.error("resetAllData error:", err);
//     }
//   }

//   async getAllKeys(): Promise<readonly string[]> {
//     try {
//       return await AsyncStorage.getAllKeys();
//     } catch (err) {
//       console.error("getAllKeys error:", err);
//       return [];
//     }
//   }
// }

// export const storageService = new StorageService();