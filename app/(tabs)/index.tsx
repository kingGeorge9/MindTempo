// import {
//   AUDIO_FILES,
//   MEDITATION_DATA,
//   MeditationType,
// } from "@/constants/meditationData";
// import { Ionicons } from "@expo/vector-icons";
// import { useFocusEffect } from "@react-navigation/native";
// import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
// import { LinearGradient } from "expo-linear-gradient";
// import { router } from "expo-router";
// import React, { useCallback, useEffect, useRef, useState } from "react";
// import {
//   ActivityIndicator,
//   Animated,
//   Appearance,
//   Dimensions,
//   ScrollView,
//   StatusBar,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   useColorScheme,
//   View,
// } from "react-native";
// import { getRandomGreeting } from "../../constants/greetings";
// import { Activity, storageService, UserStats } from "../../utils/storage";

// const { width } = Dimensions.get("window");

// export default function HomeScreen() {
//   const systemColorScheme = useColorScheme();
//   const [colorScheme, setColorScheme] = useState<"light" | "dark">(
//     systemColorScheme || "light"
//   );
//   const isDark = colorScheme === "dark";

//   const [stats, setStats] = useState<UserStats | null>(null);
//   const [recommendedMeditations, setRecommendedMeditations] = useState<
//     MeditationType[]
//   >([]);
//   const [lastMeditation, setLastMeditation] = useState<MeditationType | null>(
//     null
//   );
//   const [loading, setLoading] = useState(true);

//   // Store greeting on mount and keep it stable
//   const [dailyGreeting] = useState(() => getRandomGreeting());
//   const [timeBasedGreeting] = useState(() => {
//     const hour = new Date().getHours();
//     if (hour >= 5 && hour < 12) return "Good Morning";
//     if (hour >= 12 && hour < 17) return "Good Afternoon";
//     if (hour >= 17 && hour < 21) return "Good Evening";
//     return "Good Night";
//   });

//   // Audio player setup
//   const player = useAudioPlayer(
//     lastMeditation ? AUDIO_FILES[lastMeditation.audio] : null
//   );
//   const status = useAudioPlayerStatus(player);
//   const [isPlaying, setIsPlaying] = useState(false);
//   const [hasLoadedAudio, setHasLoadedAudio] = useState(false);
//   const previousPlayingRef = useRef(false);
//   const hasRecordedCompletionRef = useRef(false);
//   const sessionStartTimeRef = useRef<number | null>(null);
//   const isCompletingRef = useRef(false);

//   // Animation values
//   const pulseAnim = useRef(new Animated.Value(1)).current;
//   const progressAnim = useRef(new Animated.Value(0)).current;

//   const lightGradient = ["#ffffff", "#e0f2fe", "#bae6fd", "#7dd3fc"];
//   const darkGradient = ["#1e1f23ff", "#2b303fff", "#172c56ff", "#3954a5ff"];

//   const theme = {
//     background: isDark ? darkGradient : lightGradient,
//     text: isDark ? "#f8fafc" : "#0f172a",
//     textSecondary: isDark ? "#cbd5e1" : "#64748b",
//     textTertiary: isDark ? "#94a3b8" : "#94a3b8",
//     cardBg: isDark ? "#1e293b" : "#ffffff",
//     cardBgLight: isDark ? "#334155" : "#f8fafc",
//     accent: isDark ? "#67e8f9" : "#0891b2",
//     accentLight: isDark ? "#0e7490" : "#cffafe",
//     featureGradient: isDark ? ["#0891b2", "#06b6d4"] : ["#06b6d4", "#0ea5e9"],
//   };

//   // Toggle theme function
//   const toggleTheme = () => {
//     const newTheme = colorScheme === "light" ? "dark" : "light";
//     setColorScheme(newTheme);
//     Appearance.setColorScheme(newTheme);
//   };

//   // Pulse animation for playing state
//   useEffect(() => {
//     if (isPlaying) {
//       Animated.loop(
//         Animated.sequence([
//           Animated.timing(pulseAnim, {
//             toValue: 1.1,
//             duration: 1000,
//             useNativeDriver: true,
//           }),
//           Animated.timing(pulseAnim, {
//             toValue: 1,
//             duration: 1000,
//             useNativeDriver: true,
//           }),
//         ])
//       ).start();
//     } else {
//       pulseAnim.setValue(1);
//     }
//   }, [isPlaying]);

//   // Sync playing state with player status
//   useEffect(() => {
//     if (status.playing !== isPlaying && !isCompletingRef.current) {
//       setIsPlaying(status.playing);
//     }
//   }, [status.playing]);

//   // Check if audio finished playing and reset
//   useEffect(() => {
//     const duration = status.duration;
//     const currentTime = status.currentTime;

//     // Check if audio finished (within 0.5 seconds of end)
//     if (
//       duration > 0 &&
//       currentTime >= duration - 0.5 &&
//       previousPlayingRef.current &&
//       !status.playing &&
//       !isCompletingRef.current
//     ) {
//       // Audio finished
//       handleAudioComplete();
//     }

//     previousPlayingRef.current = status.playing;
//   }, [status.playing, status.currentTime, status.duration]);

//   const handleAudioComplete = async () => {
//     // Prevent multiple calls
//     if (isCompletingRef.current) return;
//     isCompletingRef.current = true;

//     try {
//       // Save completed session
//       if (
//         !hasRecordedCompletionRef.current &&
//         lastMeditation &&
//         sessionStartTimeRef.current
//       ) {
//         const sessionDuration = Math.ceil(
//           (Date.now() - sessionStartTimeRef.current) / 60000
//         ); // in minutes

//         const activity: Activity = {
//           id: lastMeditation.id.toString(),
//           title: lastMeditation.title,
//           type: "meditation",
//           duration: sessionDuration,
//           description: "Guided meditation session",
//           emoji: "🧘",
//         };

//         await storageService.recordActivity(activity);
//         hasRecordedCompletionRef.current = true;

//         // Reload stats
//         await loadData();
//       }

//       // Stop and reset everything
//       await player.pause();
//       await player.seekTo(0);

//       setIsPlaying(false);
//       setHasLoadedAudio(false);
//       hasRecordedCompletionRef.current = false;
//       sessionStartTimeRef.current = null;
//     } catch (error) {
//       console.error("Error completing audio:", error);
//     } finally {
//       isCompletingRef.current = false;
//     }
//   };

//   const loadData = useCallback(async () => {
//     try {
//       setLoading(true);
//       const userStats = await storageService.getStats();
//       setStats(userStats);

//       // Get last meditation session
//       const lastActivity = userStats?.lastPlayedActivity;
//       if (lastActivity && lastActivity.type === "meditation") {
//         const meditation = MEDITATION_DATA.find(
//           (m) => m.id.toString() === lastActivity.id
//         );
//         setLastMeditation(meditation || MEDITATION_DATA[0]);
//       } else {
//         setLastMeditation(MEDITATION_DATA[0]);
//       }

//       // Get 2 random meditations for recommendations (stable selection)
//       const shuffled = [...MEDITATION_DATA].sort(() => Math.random() - 0.5);
//       setRecommendedMeditations(shuffled.slice(0, 2));
//     } catch (error) {
//       console.error("Failed to load data:", error);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useFocusEffect(
//     useCallback(() => {
//       loadData();
//       // Pause when navigating away
//       return () => {
//         if (isPlaying) {
//           player.pause();
//         }
//       };
//     }, [loadData, isPlaying])
//   );

//   const handleStopSession = async () => {
//     try {
//       await player.pause();
//       await player.seekTo(0);
//       setIsPlaying(false);
//       setHasLoadedAudio(false);
//       hasRecordedCompletionRef.current = false;
//       sessionStartTimeRef.current = null;

//       // Refresh the screen to reload data
//       await loadData();
//     } catch (error) {
//       console.error("Error stopping session:", error);
//     }
//   };

//   const handleFeaturedCardPress = async () => {
//     if (!lastMeditation) return;

//     try {
//       if (isPlaying) {
//         // Pause
//         await player.pause();
//         setIsPlaying(false);
//       } else {
//         if (hasLoadedAudio) {
//           // Resume
//           await player.play();
//           setIsPlaying(true);
//         } else {
//           // Load and play - SAVE AS LAST PLAYED IMMEDIATELY
//           await player.replace(AUDIO_FILES[lastMeditation.audio]);
//           await player.play();
//           setIsPlaying(true);
//           setHasLoadedAudio(true);
//           hasRecordedCompletionRef.current = false;
//           sessionStartTimeRef.current = Date.now();

//           // Save as last played immediately when starting playback
//           const activity: Activity = {
//             id: lastMeditation.id.toString(),
//             title: lastMeditation.title,
//             type: "meditation",
//             duration: 0,
//             description: "Guided meditation session",
//             emoji: "🧘",
//           };
//           await storageService.setLastPlayed(activity);
//         }
//       }
//     } catch (error) {
//       console.error("Error playing audio:", error);
//     }
//   };

//   const openMeditationDetails = async (meditation: MeditationType) => {
//     // Stop current playback if any
//     if (isPlaying) {
//       await player.pause();
//       await player.seekTo(0);
//       setIsPlaying(false);
//       setHasLoadedAudio(false);
//     }

//     // Save this meditation as the last played activity
//     const activity: Activity = {
//       id: meditation.id.toString(),
//       title: meditation.title,
//       type: "meditation",
//       duration: 0,
//       description: "Guided meditation session",
//       emoji: "🧘",
//     };
//     await storageService.setLastPlayed(activity);

//     // Update last meditation immediately
//     setLastMeditation(meditation);

//     // Navigate to meditation details screen
//     router.push(`/meditation/${meditation.id}`);
//   };

//   const formatTime = (millis: number) => {
//     const minutes = Math.floor(millis / 60000);
//     const seconds = Math.floor((millis % 60000) / 1000);
//     return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
//   };

//   if (loading) {
//     return (
//       <LinearGradient
//         colors={theme.background as any}
//         style={[styles.container, styles.centered]}
//       >
//         <ActivityIndicator size="large" color={theme.accent} />
//       </LinearGradient>
//     );
//   }

//   const position = status.currentTime * 1000; // Convert to milliseconds
//   const duration = status.duration * 1000; // Convert to milliseconds
//   const progress = duration > 0 ? position / duration : 0;

//   return (
//     <LinearGradient
//       colors={theme.background as any}
//       style={styles.container}
//       start={{ x: 0, y: 0 }}
//       end={{ x: 0, y: 1 }}
//     >
//       <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

//       {/* Fixed Header */}
//       <View style={styles.header}>
//         <View style={styles.headerContent}>
//           <Text style={[styles.timeGreeting, { color: theme.textSecondary }]}>
//             {timeBasedGreeting}
//           </Text>
//           <Text style={[styles.dailyMessage, { color: theme.text }]}>
//             {dailyGreeting}
//           </Text>
//         </View>

//         {/* Theme Toggle Button */}
//         <TouchableOpacity
//           style={[styles.themeToggle, { backgroundColor: theme.cardBg }]}
//           onPress={toggleTheme}
//           activeOpacity={0.7}
//         >
//           <Ionicons
//             name={isDark ? "sunny" : "moon"}
//             size={22}
//             color={theme.accent}
//           />
//         </TouchableOpacity>
//       </View>

//       <ScrollView
//         showsVerticalScrollIndicator={false}
//         style={styles.scrollView}
//       >
//         {/* ENHANCED FEATURED CARD - Embedded Player */}
//         {lastMeditation && (
//           <TouchableOpacity
//             style={styles.featuredCard}
//             onPress={handleFeaturedCardPress}
//             activeOpacity={0.9}
//           >
//             <LinearGradient
//               colors={theme.featureGradient as any}
//               start={{ x: 0, y: 0 }}
//               end={{ x: 1, y: 1 }}
//               style={styles.gradientCard}
//             >
//               <View style={styles.featuredContent}>
//                 <View style={styles.featuredHeader}>
//                   <View style={styles.featuredTextContainer}>
//                     <Text style={styles.featuredLabel}>
//                       {isPlaying
//                         ? "NOW PLAYING"
//                         : hasLoadedAudio
//                         ? "PAUSED"
//                         : "YOUR LAST MEDITATION"}
//                     </Text>
//                     <Text style={styles.featuredTitle}>
//                       {lastMeditation.title}
//                     </Text>
//                   </View>
//                 </View>

//                 {/* Player Controls */}
//                 <View style={styles.playerControls}>
//                   {/* Time Display - Left */}
//                   <View style={styles.timeDisplayLeft}>
//                     {hasLoadedAudio && duration > 0 ? (
//                       <Text style={styles.timeText}>
//                         {formatTime(position)}
//                       </Text>
//                     ) : (
//                       <View style={styles.playingIndicator} />
//                     )}
//                   </View>

//                   {/* Play/Pause Button - Center */}
//                   <Animated.View
//                     style={[
//                       styles.playButton,
//                       isPlaying && { transform: [{ scale: pulseAnim }] },
//                     ]}
//                   >
//                     <Ionicons
//                       name={isPlaying ? "pause" : "play"}
//                       size={32}
//                       color={theme.accent}
//                     />
//                   </Animated.View>

//                   {/* Stop Button - Right */}
//                   <View style={styles.timeDisplayRight}>
//                     {hasLoadedAudio ? (
//                       <TouchableOpacity
//                         style={styles.stopButton}
//                         onPress={handleStopSession}
//                         activeOpacity={0.7}
//                       >
//                         <Ionicons name="stop" size={20} color="#ef4444" />
//                       </TouchableOpacity>
//                     ) : (
//                       <View style={styles.stopButtonPlaceholder} />
//                     )}
//                   </View>
//                 </View>

//                 {/* Progress Bar */}
//                 {hasLoadedAudio && duration > 0 && (
//                   <View style={styles.progressBarContainer}>
//                     <View style={styles.progressBarTrack}>
//                       <View
//                         style={[
//                           styles.progressBarFill,
//                           {
//                             width: `${progress * 100}%`,
//                           },
//                         ]}
//                       />
//                     </View>
//                     <Text style={styles.durationText}>
//                       {formatTime(duration)}
//                     </Text>
//                   </View>
//                 )}
//               </View>
//             </LinearGradient>
//           </TouchableOpacity>
//         )}

//         {/* Stats */}
//         <View style={styles.statsContainer}>
//           <View style={[styles.statCard, { backgroundColor: theme.cardBg }]}>
//             <View
//               style={[
//                 styles.statIconContainer,
//                 { backgroundColor: theme.accentLight },
//               ]}
//             >
//               <Ionicons name="flame" size={20} color={theme.accent} />
//             </View>
//             <Text style={[styles.statValue, { color: theme.text }]}>
//               {stats?.currentStreak || 0}
//             </Text>
//             <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
//               Day Streak
//             </Text>
//           </View>

//           <View style={[styles.statCard, { backgroundColor: theme.cardBg }]}>
//             <View
//               style={[
//                 styles.statIconContainer,
//                 { backgroundColor: isDark ? "#14532d" : "#d1fae5" },
//               ]}
//             >
//               <Ionicons
//                 name="time"
//                 size={20}
//                 color={isDark ? "#4ade80" : "#10b981"}
//               />
//             </View>
//             <Text style={[styles.statValue, { color: theme.text }]}>
//               {stats?.totalMinutes || 0}
//             </Text>
//             <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
//               Minutes
//             </Text>
//           </View>

//           <View style={[styles.statCard, { backgroundColor: theme.cardBg }]}>
//             <View
//               style={[
//                 styles.statIconContainer,
//                 { backgroundColor: isDark ? "#451a03" : "#fef3c7" },
//               ]}
//             >
//               <Ionicons
//                 name="checkmark-circle"
//                 size={20}
//                 color={isDark ? "#fbbf24" : "#f59e0b"}
//               />
//             </View>
//             <Text style={[styles.statValue, { color: theme.text }]}>
//               {stats?.totalSessions || 0}
//             </Text>
//             <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
//               Sessions Completed
//             </Text>
//           </View>
//         </View>

//         {/* Recommended Meditations */}
//         <View style={styles.section}>
//           <View style={styles.sectionHeader}>
//             <Text style={[styles.sectionTitle, { color: theme.text }]}>
//               Recommended
//             </Text>
//           </View>

//           {recommendedMeditations.map((meditation) => (
//             <TouchableOpacity
//               key={meditation.id}
//               style={[styles.meditationCard, { backgroundColor: theme.cardBg }]}
//               onPress={() => openMeditationDetails(meditation)}
//               activeOpacity={0.7}
//             >
//               <View
//                 style={[
//                   styles.meditationIcon,
//                   { backgroundColor: theme.accentLight },
//                 ]}
//               >
//                 <Ionicons name="leaf" size={28} color={theme.accent} />
//               </View>

//               <View style={styles.meditationInfo}>
//                 <Text style={[styles.meditationTitle, { color: theme.text }]}>
//                   {meditation.title}
//                 </Text>
//                 <Text
//                   style={[
//                     styles.meditationDescription,
//                     { color: theme.textSecondary },
//                   ]}
//                 >
//                   Meditation session
//                 </Text>
//               </View>

//               <Ionicons
//                 name="play-circle"
//                 size={36}
//                 color={theme.accent}
//                 style={styles.playIcon}
//               />
//             </TouchableOpacity>
//           ))}
//         </View>

//         <View style={{ height: 40 }} />
//       </ScrollView>
//     </LinearGradient>
//   );
// }

import {
  AUDIO_FILES,
  MEDITATION_DATA,
  MeditationType,
} from "@/constants/meditationData";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Appearance,
  Dimensions,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { getRandomGreeting } from "../../constants/greetings";
import { Activity, storageService, UserStats } from "../../utils/storage";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const systemColorScheme = useColorScheme();
  const [colorScheme, setColorScheme] = useState<"light" | "dark">(
    systemColorScheme || "light"
  );
  const isDark = colorScheme === "dark";

  const [stats, setStats] = useState<UserStats | null>(null);
  const [recommendedMeditations, setRecommendedMeditations] = useState<
    MeditationType[]
  >([]);
  const [lastMeditation, setLastMeditation] = useState<MeditationType | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  // Store greeting on mount and keep it stable
  const [dailyGreeting] = useState(() => getRandomGreeting());
  const [timeBasedGreeting] = useState(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Good Morning";
    if (hour >= 12 && hour < 17) return "Good Afternoon";
    if (hour >= 17 && hour < 21) return "Good Evening";
    return "Good Night";
  });

  // Audio player setup
  const player = useAudioPlayer(
    lastMeditation ? AUDIO_FILES[lastMeditation.audio] : null
  );
  const status = useAudioPlayerStatus(player);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasLoadedAudio, setHasLoadedAudio] = useState(false);
  const previousPlayingRef = useRef(false);
  const hasRecordedCompletionRef = useRef(false);
  const sessionStartTimeRef = useRef<number | null>(null);
  const isCompletingRef = useRef(false);

  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const lightGradient = ["#ffffff", "#e0f2fe", "#bae6fd", "#7dd3fc"];
  const darkGradient = ["#1e1f23ff", "#2b303fff", "#172c56ff", "#3954a5ff"];

  const theme = {
    background: isDark ? darkGradient : lightGradient,
    text: isDark ? "#f8fafc" : "#0f172a",
    textSecondary: isDark ? "#cbd5e1" : "#64748b",
    textTertiary: isDark ? "#94a3b8" : "#94a3b8",
    cardBg: isDark ? "#1e293b" : "#ffffff",
    cardBgLight: isDark ? "#334155" : "#f8fafc",
    accent: isDark ? "#67e8f9" : "#0891b2",
    accentLight: isDark ? "#0e7490" : "#cffafe",
    featureGradient: isDark ? ["#0891b2", "#06b6d4"] : ["#06b6d4", "#0ea5e9"],
  };

  // Toggle theme function
  const toggleTheme = () => {
    const newTheme = colorScheme === "light" ? "dark" : "light";
    setColorScheme(newTheme);

    // Only call setColorScheme on native platforms (iOS/Android)
    if (Platform.OS !== "web") {
      Appearance.setColorScheme(newTheme);
    }
  };

  // Pulse animation for playing state
  useEffect(() => {
    if (isPlaying) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [isPlaying]);

  // Sync playing state with player status
  useEffect(() => {
    if (status.playing !== isPlaying && !isCompletingRef.current) {
      setIsPlaying(status.playing);
    }
  }, [status.playing]);

  // Check if audio finished playing and reset
  useEffect(() => {
    const duration = status.duration;
    const currentTime = status.currentTime;

    // Check if audio finished (within 0.5 seconds of end)
    if (
      duration > 0 &&
      currentTime >= duration - 0.5 &&
      previousPlayingRef.current &&
      !status.playing &&
      !isCompletingRef.current
    ) {
      // Audio finished
      handleAudioComplete();
    }

    previousPlayingRef.current = status.playing;
  }, [status.playing, status.currentTime, status.duration]);

  const handleAudioComplete = async () => {
    // Prevent multiple calls
    if (isCompletingRef.current) return;
    isCompletingRef.current = true;

    try {
      // Save completed session
      if (
        !hasRecordedCompletionRef.current &&
        lastMeditation &&
        sessionStartTimeRef.current
      ) {
        const sessionDuration = Math.ceil(
          (Date.now() - sessionStartTimeRef.current) / 60000
        ); // in minutes

        const activity: Activity = {
          id: lastMeditation.id.toString(),
          title: lastMeditation.title,
          type: "meditation",
          duration: sessionDuration,
          description: "Guided meditation session",
          emoji: "🧘",
        };

        await storageService.recordActivity(activity);
        hasRecordedCompletionRef.current = true;

        // Reload stats
        await loadData();
      }

      // Stop and reset everything
      await player.pause();
      await player.seekTo(0);

      setIsPlaying(false);
      setHasLoadedAudio(false);
      hasRecordedCompletionRef.current = false;
      sessionStartTimeRef.current = null;
    } catch (error) {
      console.error("Error completing audio:", error);
    } finally {
      isCompletingRef.current = false;
    }
  };

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      const userStats = await storageService.getStats();
      setStats(userStats);

      // Get last meditation session
      const lastActivity = userStats?.lastPlayedActivity;
      if (lastActivity && lastActivity.type === "meditation") {
        const meditation = MEDITATION_DATA.find(
          (m) => m.id.toString() === lastActivity.id
        );
        setLastMeditation(meditation || MEDITATION_DATA[0]);
      } else {
        setLastMeditation(MEDITATION_DATA[0]);
      }

      // Get 2 random meditations for recommendations (stable selection)
      const shuffled = [...MEDITATION_DATA].sort(() => Math.random() - 0.5);
      setRecommendedMeditations(shuffled.slice(0, 2));
    } catch (error) {
      console.error("Failed to load data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
      // Pause when navigating away
      return () => {
        if (isPlaying) {
          player.pause();
        }
      };
    }, [loadData, isPlaying])
  );

  const handleStopSession = async () => {
    try {
      await player.pause();
      await player.seekTo(0);
      setIsPlaying(false);
      setHasLoadedAudio(false);
      hasRecordedCompletionRef.current = false;
      sessionStartTimeRef.current = null;

      // Refresh the screen to reload data
      await loadData();
    } catch (error) {
      console.error("Error stopping session:", error);
    }
  };

  const handleFeaturedCardPress = async () => {
    if (!lastMeditation) return;

    try {
      if (isPlaying) {
        // Pause
        await player.pause();
        setIsPlaying(false);
      } else {
        if (hasLoadedAudio) {
          // Resume
          await player.play();
          setIsPlaying(true);
        } else {
          // Load and play - SAVE AS LAST PLAYED IMMEDIATELY
          await player.replace(AUDIO_FILES[lastMeditation.audio]);
          await player.play();
          setIsPlaying(true);
          setHasLoadedAudio(true);
          hasRecordedCompletionRef.current = false;
          sessionStartTimeRef.current = Date.now();

          // Save as last played immediately when starting playback
          const activity: Activity = {
            id: lastMeditation.id.toString(),
            title: lastMeditation.title,
            type: "meditation",
            duration: 0,
            description: "Guided meditation session",
            emoji: "🧘",
          };
          await storageService.setLastPlayed(activity);
        }
      }
    } catch (error) {
      console.error("Error playing audio:", error);
    }
  };

  const openMeditationDetails = async (meditation: MeditationType) => {
    // Stop current playback if any
    if (isPlaying) {
      await player.pause();
      await player.seekTo(0);
      setIsPlaying(false);
      setHasLoadedAudio(false);
    }

    // Save this meditation as the last played activity
    const activity: Activity = {
      id: meditation.id.toString(),
      title: meditation.title,
      type: "meditation",
      duration: 0,
      description: "Guided meditation session",
      emoji: "🧘",
    };
    await storageService.setLastPlayed(activity);

    // Update last meditation immediately
    setLastMeditation(meditation);

    // Navigate to meditation details screen
    router.push(`/meditation/${meditation.id}`);
  };

  const formatTime = (millis: number) => {
    const minutes = Math.floor(millis / 60000);
    const seconds = Math.floor((millis % 60000) / 1000);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  if (loading) {
    return (
      <LinearGradient
        colors={theme.background as any}
        style={[styles.container, styles.centered]}
      >
        <ActivityIndicator size="large" color={theme.accent} />
      </LinearGradient>
    );
  }

  const position = status.currentTime * 1000; // Convert to milliseconds
  const duration = status.duration * 1000; // Convert to milliseconds
  const progress = duration > 0 ? position / duration : 0;

  return (
    <LinearGradient
      colors={theme.background as any}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />

      {/* Fixed Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={[styles.timeGreeting, { color: theme.textSecondary }]}>
            {timeBasedGreeting}
          </Text>
          <Text style={[styles.dailyMessage, { color: theme.text }]}>
            {dailyGreeting}
          </Text>
        </View>

        {/* Theme Toggle Button */}
        <TouchableOpacity
          style={[styles.themeToggle, { backgroundColor: theme.cardBg }]}
          onPress={toggleTheme}
          activeOpacity={0.7}
        >
          <Ionicons
            name={isDark ? "sunny" : "moon"}
            size={22}
            color={theme.accent}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        style={styles.scrollView}
      >
        {/* ENHANCED FEATURED CARD - Embedded Player */}
        {lastMeditation && (
          <TouchableOpacity
            style={styles.featuredCard}
            onPress={handleFeaturedCardPress}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={theme.featureGradient as any}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradientCard}
            >
              <View style={styles.featuredContent}>
                <View style={styles.featuredHeader}>
                  <View style={styles.featuredTextContainer}>
                    <Text style={styles.featuredLabel}>
                      {isPlaying
                        ? "NOW PLAYING"
                        : hasLoadedAudio
                        ? "PAUSED"
                        : "YOUR LAST MEDITATION"}
                    </Text>
                    <Text style={styles.featuredTitle}>
                      {lastMeditation.title}
                    </Text>
                  </View>
                </View>

                {/* Player Controls */}
                <View style={styles.playerControls}>
                  {/* Time Display - Left */}
                  <View style={styles.timeDisplayLeft}>
                    {hasLoadedAudio && duration > 0 ? (
                      <Text style={styles.timeText}>
                        {formatTime(position)}
                      </Text>
                    ) : (
                      <View style={styles.playingIndicator} />
                    )}
                  </View>

                  {/* Play/Pause Button - Center */}
                  <Animated.View
                    style={[
                      styles.playButton,
                      isPlaying && { transform: [{ scale: pulseAnim }] },
                    ]}
                  >
                    <Ionicons
                      name={isPlaying ? "pause" : "play"}
                      size={32}
                      color={theme.accent}
                    />
                  </Animated.View>

                  {/* Stop Button - Right */}
                  <View style={styles.timeDisplayRight}>
                    {hasLoadedAudio ? (
                      <TouchableOpacity
                        style={styles.stopButton}
                        onPress={handleStopSession}
                        activeOpacity={0.7}
                      >
                        <Ionicons name="stop" size={20} color="#ef4444" />
                      </TouchableOpacity>
                    ) : (
                      <View style={styles.stopButtonPlaceholder} />
                    )}
                  </View>
                </View>

                {/* Progress Bar */}
                {hasLoadedAudio && duration > 0 && (
                  <View style={styles.progressBarContainer}>
                    <View style={styles.progressBarTrack}>
                      <View
                        style={[
                          styles.progressBarFill,
                          {
                            width: `${progress * 100}%`,
                          },
                        ]}
                      />
                    </View>
                    <Text style={styles.durationText}>
                      {formatTime(duration)}
                    </Text>
                  </View>
                )}
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={[styles.statCard, { backgroundColor: theme.cardBg }]}>
            <View
              style={[
                styles.statIconContainer,
                { backgroundColor: theme.accentLight },
              ]}
            >
              <Ionicons name="flame" size={20} color={theme.accent} />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>
              {stats?.currentStreak || 0}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Day Streak
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.cardBg }]}>
            <View
              style={[
                styles.statIconContainer,
                { backgroundColor: isDark ? "#14532d" : "#d1fae5" },
              ]}
            >
              <Ionicons
                name="time"
                size={20}
                color={isDark ? "#4ade80" : "#10b981"}
              />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>
              {stats?.totalMinutes || 0}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Minutes
            </Text>
          </View>

          <View style={[styles.statCard, { backgroundColor: theme.cardBg }]}>
            <View
              style={[
                styles.statIconContainer,
                { backgroundColor: isDark ? "#451a03" : "#fef3c7" },
              ]}
            >
              <Ionicons
                name="checkmark-circle"
                size={20}
                color={isDark ? "#fbbf24" : "#f59e0b"}
              />
            </View>
            <Text style={[styles.statValue, { color: theme.text }]}>
              {stats?.totalSessions || 0}
            </Text>
            <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
              Sessions Completed
            </Text>
          </View>
        </View>

        {/* Recommended Meditations */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              Recommended
            </Text>
          </View>

          {recommendedMeditations.map((meditation) => (
            <TouchableOpacity
              key={meditation.id}
              style={[styles.meditationCard, { backgroundColor: theme.cardBg }]}
              onPress={() => openMeditationDetails(meditation)}
              activeOpacity={0.7}
            >
              <View
                style={[
                  styles.meditationIcon,
                  { backgroundColor: theme.accentLight },
                ]}
              >
                <Ionicons name="leaf" size={28} color={theme.accent} />
              </View>

              <View style={styles.meditationInfo}>
                <Text style={[styles.meditationTitle, { color: theme.text }]}>
                  {meditation.title}
                </Text>
                <Text
                  style={[
                    styles.meditationDescription,
                    { color: theme.textSecondary },
                  ]}
                >
                  Meditation session
                </Text>
              </View>

              <Ionicons
                name="play-circle"
                size={36}
                color={theme.accent}
                style={styles.playIcon}
              />
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </LinearGradient>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 24,
    zIndex: 10,
  },
  headerContent: {
    gap: 4,
  },

  themeToggle: {
    position: "absolute",
    right: 25, // Distance from right edge
    top: 33, // Distance from top (adjust as needed)
    width: 46,
    height: 46,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  timeGreeting: {
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  dailyMessage: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.2,
    lineHeight: 24,
  },
  scrollView: {
    marginTop: 140,
  },
  featuredCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 10,
    overflow: "hidden",
    shadowColor: "#06b6d4",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  gradientCard: {
    padding: 28,
    minHeight: 200,
    position: "relative",
  },
  featuredContent: {
    flex: 1,
    justifyContent: "space-between",
  },
  featuredHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  featuredTextContainer: {
    flex: 1,
  },
  featuredLabel: {
    fontSize: 11,
    color: "#e0f2fe",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  featuredTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "#ffffff",
    letterSpacing: -0.5,
  },
  playerControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 24,
    marginBottom: 16,
  },
  timeDisplayLeft: {
    width: 80,
    alignItems: "flex-start",
  },
  timeDisplayRight: {
    width: 80,
    alignItems: "flex-end",
  },
  timeText: {
    fontSize: 20,
    color: "#e0f2fe",
    fontWeight: "700",
  },
  playButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#ffffff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  stopButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  stopButtonPlaceholder: {
    width: 44,
    height: 44,
  },
  progressBarContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  progressBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    borderRadius: 3,
  },
  durationText: {
    fontSize: 13,
    color: "#e0f2fe",
    fontWeight: "600",
    minWidth: 45,
    textAlign: "right",
  },
  playingIndicator: {
    height: 24,
  },
  statsContainer: {
    flexDirection: "row",
    paddingHorizontal: 20,
    marginBottom: 32,
    gap: 12,
  },
  statCard: {
    flex: 1,
    borderRadius: 20,
    padding: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  statIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 28,
    fontWeight: "800",
    marginTop: 4,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 12,
    marginTop: 6,
    fontWeight: "500",
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  meditationCard: {
    flexDirection: "row",
    borderRadius: 20,
    padding: 18,
    marginBottom: 14,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  meditationIcon: {
    width: 68,
    height: 68,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  meditationInfo: {
    flex: 1,
    justifyContent: "center",
  },
  meditationTitle: {
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  meditationDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  playIcon: {
    marginLeft: 8,
  },
});
