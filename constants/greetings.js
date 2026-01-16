export const GREETINGS = {
  morning: [
    "Breathe into a fresh start.",
    "A new day. Let's begin with calm and clarity.",
    "Rise gently. Your mind deserves peace this morning.",
    "Let's create space for stillness.",
    "Take a moment to center yourself before the day begins.",
    "Let's awaken with intention and ease.",
    "Center your thoughts and energize your spirit.",
    "Find calmness before the world gets loud.",
    "May your morning be peaceful and grounding.",
  ],
  afternoon: [
    "Pause, breathe, and return to yourself.",
    "Take a moment to reset your energy.",
    "Let's realign your focus.",
    "You've made it this far today — breathe and continue with clarity.",
    "Let's release stress and refresh your mind.",
    "This afternoon is yours to realign.",
    "Pause for a moment — your breath is your anchor.",
    "Let's reset your energy for the rest of the day.",
  ],
  evening: [
    "Let's unwind and soften the mind.",
    "Breathe deeply — the day is slowing down.",
    "Let go of anything heavy.",
    "This moment is yours to relax.",
    "Settle into your evening with calm and stillness.",
    "Let's transition into a peaceful evening.",
    "Take a slow breath — the day is behind you now.",
    "Find tranquility as the day comes to a close.",
    "Let's cultivate calm before nightfall.",
  ],
  night: [
    "Let's release the day and ease into rest.",
    "Allow your mind to become quiet and peaceful.",
    "Breathe slowly and soften your thoughts.",
    "Let's prepare your mind and body for deep rest.",
    "Let's drift into calm before sleep.",
    "Rest gently — tonight invites peace.",
    "Find stillness as you prepare for sleep.",
    "Let go of the day's worries and embrace peace.",
    "May your night be filled with calm and restful sleep.",
  ],
};

// Helper function to get random greeting based on time
export const getRandomGreeting = () => {
  const hour = new Date().getHours();
  let timeOfDay;

  if (hour >= 5 && hour < 12) timeOfDay = "morning";
  else if (hour >= 12 && hour < 17) timeOfDay = "afternoon";
  else if (hour >= 17 && hour < 21) timeOfDay = "evening";
  else timeOfDay = "night";

  const greetingsArray = GREETINGS[timeOfDay];
  const randomIndex = Math.floor(Math.random() * greetingsArray.length);
  
  return greetingsArray[randomIndex];
};