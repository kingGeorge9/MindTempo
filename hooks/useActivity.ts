
// useActivity.ts - Hook for recording completed activities
import { Activity, storageService } from "../utils/storage";

export const useActivity = () => {
  const recordCompletedActivity = async (activity: Activity) => {
    try {
      await storageService.recordActivity(activity);
      console.log("Activity recorded successfully:", activity.title);
    } catch (error) {
      console.error("Failed to record activity:", error);
    }
  };

  return {
    recordCompletedActivity,
  };
};