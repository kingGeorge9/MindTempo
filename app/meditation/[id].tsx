// import { ThemedText } from "@/components/themed-text";
// import { ThemedView } from "@/components/themed-view";
// import { AUDIO_FILES, MEDITATION_DATA } from "@/constants/meditationData";
// import { Ionicons } from "@expo/vector-icons";
// import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
// import { Image } from "expo-image";
// import { LinearGradient } from "expo-linear-gradient";
// import { router, useLocalSearchParams } from "expo-router";
// import React, { useEffect, useRef, useState } from "react";
// import {
//   Animated,
//   Dimensions,
//   StyleSheet,
//   TouchableOpacity,
//   View,
//   useColorScheme,
// } from "react-native";
// import { useActivity } from "../../hooks/useActivity";
// import { Activity, storageService } from "../../utils/storage";

// const { width, height } = Dimensions.get("window");

// // Static image mapping (required for React Native)
// const IMAGE_FILES: { [key: string]: any } = {
//   "trees.webp": require("@/assets/meditation-images/trees.webp"),
//   "river.webp": require("@/assets/meditation-images/river.webp"),
//   "meditate-under-tree.webp": require("@/assets/meditation-images/meditate-under-tree.webp"),
//   "beach.webp": require("@/assets/meditation-images/beach.webp"),
//   "yosemite-stars.webp": require("@/assets/meditation-images/yosemite-stars.webp"),
//   "waterfall.webp": require("@/assets/meditation-images/waterfall.webp"),
//   "mountain-meditate-2.webp": require("@/assets/meditation-images/mountain-meditate-2.webp"),
// };

// export default function MeditationDetailScreen() {
//   const { id } = useLocalSearchParams();
//   const colorScheme = useColorScheme();
//   const isDark = colorScheme === "dark";
//   const { recordCompletedActivity } = useActivity();

//   // Find the meditation data
//   const meditation = MEDITATION_DATA.find((m) => m.id === Number(id));

//   // Audio player setup
//   const audioSource = meditation ? AUDIO_FILES[meditation.audio] : null;
//   const player = useAudioPlayer(audioSource || "");
//   const status = useAudioPlayerStatus(player);

//   const [isPlaying, setIsPlaying] = useState(false);
//   const [hasStarted, setHasStarted] = useState(false);
//   const [hasRecordedCompletion, setHasRecordedCompletion] = useState(false);
//   const previousPlayingRef = useRef(false);
//   const sessionStartTimeRef = useRef<number | null>(null);
//   const isCompletingRef = useRef(false);

//   // Animation values
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const scaleAnim = useRef(new Animated.Value(0.9)).current;
//   const pulseAnim = useRef(new Animated.Value(1)).current;
//   const circleScaleAnim = useRef(new Animated.Value(0.7)).current;
//   const stopButtonAnim = useRef(new Animated.Value(0)).current;

//   useEffect(() => {
//     // Entrance animations
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 1,
//         duration: 800,
//         useNativeDriver: true,
//       }),
//       Animated.spring(scaleAnim, {
//         toValue: 1,
//         tension: 50,
//         friction: 7,
//         useNativeDriver: true,
//       }),
//     ]).start();
//   }, []);

//   // Sync playing state with player status
//   useEffect(() => {
//     if (status.playing !== isPlaying && !isCompletingRef.current) {
//       setIsPlaying(status.playing);
//     }
//   }, [status.playing]);

//   // Check if audio finished playing - RESET TO INITIAL STATE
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
//       // Audio finished - handle completion and reset
//       handleAudioComplete();
//     }

//     previousPlayingRef.current = status.playing;
//   }, [status.playing, status.currentTime, status.duration]);

//   useEffect(() => {
//     if (isPlaying) {
//       // Scale up and pulse animation when playing
//       Animated.parallel([
//         Animated.spring(circleScaleAnim, {
//           toValue: 1,
//           tension: 40,
//           friction: 8,
//           useNativeDriver: true,
//         }),
//         Animated.loop(
//           Animated.sequence([
//             Animated.timing(pulseAnim, {
//               toValue: 1.05,
//               duration: 1000,
//               useNativeDriver: true,
//             }),
//             Animated.timing(pulseAnim, {
//               toValue: 1,
//               duration: 1000,
//               useNativeDriver: true,
//             }),
//           ])
//         ),
//       ]).start();
//     } else {
//       // Scale down when paused/stopped
//       pulseAnim.setValue(1);
//       Animated.spring(circleScaleAnim, {
//         toValue: 0.7,
//         tension: 40,
//         friction: 8,
//         useNativeDriver: true,
//       }).start();
//     }
//   }, [isPlaying]);

//   useEffect(() => {
//     // Show/hide stop button
//     if (hasStarted) {
//       Animated.timing(stopButtonAnim, {
//         toValue: 1,
//         duration: 300,
//         useNativeDriver: true,
//       }).start();
//     } else {
//       Animated.timing(stopButtonAnim, {
//         toValue: 0,
//         duration: 300,
//         useNativeDriver: true,
//       }).start();
//     }
//   }, [hasStarted]);

//   const handleAudioComplete = async () => {
//     // Prevent multiple calls
//     if (isCompletingRef.current) return;
//     isCompletingRef.current = true;

//     try {
//       // Save completed session
//       if (!hasRecordedCompletion && meditation && sessionStartTimeRef.current) {
//         const sessionDuration = Math.ceil(
//           (Date.now() - sessionStartTimeRef.current) / 60000
//         ); // in minutes

//         const activity: Activity = {
//           id: meditation.id.toString(),
//           title: meditation.title,
//           type: "meditation",
//           duration: sessionDuration,
//           description: "Guided meditation session",
//           emoji: "🧘",
//         };

//         await recordCompletedActivity(activity);
//         setHasRecordedCompletion(true);
//         console.log("Meditation session saved:", meditation.title);
//       }

//       // Stop the audio completely and reset to initial state
//       await player.pause();
//       await player.seekTo(0);

//       setIsPlaying(false);
//       setHasStarted(false);
//       sessionStartTimeRef.current = null;
//     } catch (error) {
//       console.error("Error completing audio:", error);
//     } finally {
//       isCompletingRef.current = false;
//     }
//   };

//   const loadAndPlayAudio = async () => {
//     try {
//       if (isPlaying) {
//         // Pause
//         await player.pause();
//         setIsPlaying(false);
//       } else {
//         if (hasStarted) {
//           // Resume from current position
//           await player.play();
//           setIsPlaying(true);
//         } else {
//           // Start playing from beginning - SAVE AS LAST PLAYED IMMEDIATELY
//           await player.seekTo(0);
//           await player.play();
//           setIsPlaying(true);
//           setHasStarted(true);
//           setHasRecordedCompletion(false);
//           sessionStartTimeRef.current = Date.now();

//           // Save as last played immediately when user starts playing
//           if (meditation) {
//             const activity: Activity = {
//               id: meditation.id.toString(),
//               title: meditation.title,
//               type: "meditation",
//               duration: 0,
//               description: "Guided meditation session",
//               emoji: "🧘",
//             };
//             await storageService.setLastPlayed(activity);
//             console.log("Saved as last played:", meditation.title);
//           }
//         }
//       }
//     } catch (error) {
//       console.error("Error playing audio:", error);
//     }
//   };

//   const stopSession = async () => {
//     try {
//       await player.pause();
//       await player.seekTo(0);
//       setIsPlaying(false);
//       setHasStarted(false);
//       setHasRecordedCompletion(false);
//       sessionStartTimeRef.current = null;
//     } catch (error) {
//       console.error("Error stopping audio:", error);
//     }
//   };

//   const formatTime = (seconds: number) => {
//     const minutes = Math.floor(seconds / 60);
//     const secs = Math.floor(seconds % 60);
//     return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
//   };

//   if (!meditation) {
//     return (
//       <ThemedView style={styles.container}>
//         <ThemedText>Meditation not found</ThemedText>
//       </ThemedView>
//     );
//   }

//   const position = status.currentTime;
//   const duration = status.duration;
//   const progress = duration > 0 ? position / duration : 0;
//   const imageSource = IMAGE_FILES[meditation.image];

//   return (
//     <View style={styles.container}>
//       {/* Background Image with Overlay */}
//       <Image
//         source={imageSource}
//         style={styles.backgroundImage}
//         contentFit="cover"
//       />
//       <LinearGradient
//         colors={["rgba(0,0,0,0.3)", "rgba(0,0,0,0.7)", "rgba(0,0,0,0.9)"]}
//         style={styles.gradient}
//       />

//       {/* Top Bar - Back Button and Stop Session */}
//       <View style={styles.topBar}>
//         {/* Back Button */}
//         <Animated.View style={[styles.backButton, { opacity: fadeAnim }]}>
//           <TouchableOpacity
//             onPress={() => router.back()}
//             style={styles.backButtonTouch}
//           >
//             <Ionicons name="arrow-back" size={24} color="#fff" />
//           </TouchableOpacity>
//         </Animated.View>

//         {/* Stop Session Button */}
//         <Animated.View
//           style={[
//             styles.stopButton,
//             {
//               opacity: stopButtonAnim,
//               transform: [
//                 {
//                   translateX: stopButtonAnim.interpolate({
//                     inputRange: [0, 1],
//                     outputRange: [50, 0],
//                   }),
//                 },
//               ],
//             },
//           ]}
//         >
//           <TouchableOpacity
//             onPress={stopSession}
//             style={styles.stopButtonTouch}
//             activeOpacity={0.8}
//           >
//             <Ionicons name="stop-circle-outline" size={20} color="#fff" />
//             <ThemedText style={styles.stopButtonText}>Stop Session</ThemedText>
//           </TouchableOpacity>
//         </Animated.View>
//       </View>

//       {/* Content */}
//       <Animated.View
//         style={[
//           styles.content,
//           {
//             opacity: fadeAnim,
//             transform: [{ scale: scaleAnim }],
//           },
//         ]}
//       >
//         {/* Title */}
//         <View style={styles.titleContainer}>
//           <ThemedText type="title" style={styles.title}>
//             {meditation.title}
//           </ThemedText>
//         </View>

//         {/* Animated Circle - Play/Pause Button */}
//         <TouchableOpacity
//           style={styles.circleContainer}
//           onPress={loadAndPlayAudio}
//           activeOpacity={0.9}
//         >
//           <Animated.View
//             style={[
//               styles.circle,
//               {
//                 transform: [
//                   { scale: Animated.multiply(circleScaleAnim, pulseAnim) },
//                 ],
//               },
//             ]}
//           >
//             <Ionicons
//               name={isPlaying ? "pause" : "play"}
//               size={80}
//               color="#fff"
//             />
//           </Animated.View>
//         </TouchableOpacity>

//         {/* Progress Bar */}
//         <View style={styles.progressContainer}>
//           <View style={styles.timeContainer}>
//             <ThemedText style={styles.timeText}>
//               {formatTime(position)}
//             </ThemedText>
//             <ThemedText style={styles.timeText}>
//               {formatTime(duration)}
//             </ThemedText>
//           </View>
//           <View style={styles.progressBar}>
//             <View
//               style={[styles.progressFill, { width: `${progress * 100}%` }]}
//             />
//           </View>
//         </View>
//       </Animated.View>
//     </View>
//   );
// }

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { AUDIO_FILES, MEDITATION_DATA } from "@/constants/meditationData";
import { Ionicons } from "@expo/vector-icons";
import { useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { Image } from "expo-image";
import { useKeepAwake } from "expo-keep-awake";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";
import { useActivity } from "../../hooks/useActivity";
import { Activity, storageService } from "../../utils/storage";

const { width, height } = Dimensions.get("window");

// Static image mapping (required for React Native)
const IMAGE_FILES: { [key: string]: any } = {
  "trees.webp": require("@/assets/meditation-images/trees.webp"),
  "river.webp": require("@/assets/meditation-images/river.webp"),
  "meditate-under-tree.webp": require("@/assets/meditation-images/meditate-under-tree.webp"),
  "beach.webp": require("@/assets/meditation-images/beach.webp"),
  "yosemite-stars.webp": require("@/assets/meditation-images/yosemite-stars.webp"),
  "waterfall.webp": require("@/assets/meditation-images/waterfall.webp"),
  "mountain-meditate-2.webp": require("@/assets/meditation-images/mountain-meditate-2.webp"),
};

export default function MeditationDetailScreen() {
  const { id } = useLocalSearchParams();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { recordCompletedActivity } = useActivity();

  // Keep screen awake while on this screen
  useKeepAwake("meditation-session", { suppressDeactivateWarnings: true });

  // Find the meditation data
  const meditation = MEDITATION_DATA.find((m) => m.id === Number(id));

  // Audio player setup
  const audioSource = meditation ? AUDIO_FILES[meditation.audio] : null;
  const player = useAudioPlayer(audioSource || "");
  const status = useAudioPlayerStatus(player);

  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [hasRecordedCompletion, setHasRecordedCompletion] = useState(false);
  const previousPlayingRef = useRef(false);
  const sessionStartTimeRef = useRef<number | null>(null);
  const isCompletingRef = useRef(false);

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const circleScaleAnim = useRef(new Animated.Value(0.7)).current;
  const stopButtonAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Sync playing state with player status
  useEffect(() => {
    if (status.playing !== isPlaying && !isCompletingRef.current) {
      setIsPlaying(status.playing);
    }
  }, [status.playing]);

  // Check if audio finished playing - RESET TO INITIAL STATE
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
      // Audio finished - handle completion and reset
      handleAudioComplete();
    }

    previousPlayingRef.current = status.playing;
  }, [status.playing, status.currentTime, status.duration]);

  useEffect(() => {
    if (isPlaying) {
      // Scale up and pulse animation when playing
      Animated.parallel([
        Animated.spring(circleScaleAnim, {
          toValue: 1,
          tension: 40,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnim, {
              toValue: 1.05,
              duration: 1000,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnim, {
              toValue: 1,
              duration: 1000,
              useNativeDriver: true,
            }),
          ])
        ),
      ]).start();
    } else {
      // Scale down when paused/stopped
      pulseAnim.setValue(1);
      Animated.spring(circleScaleAnim, {
        toValue: 0.7,
        tension: 40,
        friction: 8,
        useNativeDriver: true,
      }).start();
    }
  }, [isPlaying]);

  useEffect(() => {
    // Show/hide stop button
    if (hasStarted) {
      Animated.timing(stopButtonAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(stopButtonAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [hasStarted]);

  const handleAudioComplete = async () => {
    // Prevent multiple calls
    if (isCompletingRef.current) return;
    isCompletingRef.current = true;

    try {
      // Save completed session
      if (!hasRecordedCompletion && meditation && sessionStartTimeRef.current) {
        const sessionDuration = Math.ceil(
          (Date.now() - sessionStartTimeRef.current) / 60000
        ); // in minutes

        const activity: Activity = {
          id: meditation.id.toString(),
          title: meditation.title,
          type: "meditation",
          duration: sessionDuration,
          description: "Guided meditation session",
          emoji: "🧘",
        };

        await recordCompletedActivity(activity);
        setHasRecordedCompletion(true);
        console.log("Meditation session saved:", meditation.title);
      }

      // Stop the audio completely and reset to initial state
      await player.pause();
      await player.seekTo(0);

      setIsPlaying(false);
      setHasStarted(false);
      sessionStartTimeRef.current = null;
    } catch (error) {
      console.error("Error completing audio:", error);
    } finally {
      isCompletingRef.current = false;
    }
  };

  const loadAndPlayAudio = async () => {
    try {
      if (isPlaying) {
        // Pause
        await player.pause();
        setIsPlaying(false);
      } else {
        if (hasStarted) {
          // Resume from current position
          await player.play();
          setIsPlaying(true);
        } else {
          // Start playing from beginning - SAVE AS LAST PLAYED IMMEDIATELY
          await player.seekTo(0);
          await player.play();
          setIsPlaying(true);
          setHasStarted(true);
          setHasRecordedCompletion(false);
          sessionStartTimeRef.current = Date.now();

          // Save as last played immediately when user starts playing
          if (meditation) {
            const activity: Activity = {
              id: meditation.id.toString(),
              title: meditation.title,
              type: "meditation",
              duration: 0,
              description: "Guided meditation session",
              emoji: "🧘",
            };
            await storageService.setLastPlayed(activity);
            console.log("Saved as last played:", meditation.title);
          }
        }
      }
    } catch (error) {
      console.error("Error playing audio:", error);
    }
  };

  const stopSession = async () => {
    try {
      await player.pause();
      await player.seekTo(0);
      setIsPlaying(false);
      setHasStarted(false);
      setHasRecordedCompletion(false);
      sessionStartTimeRef.current = null;
    } catch (error) {
      console.error("Error stopping audio:", error);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes}:${secs < 10 ? "0" : ""}${secs}`;
  };

  if (!meditation) {
    return (
      <ThemedView style={styles.container}>
        <ThemedText>Meditation not found</ThemedText>
      </ThemedView>
    );
  }

  const position = status.currentTime;
  const duration = status.duration;
  const progress = duration > 0 ? position / duration : 0;
  const imageSource = IMAGE_FILES[meditation.image];

  return (
    <View style={styles.container}>
      {/* Background Image with Overlay */}
      <Image
        source={imageSource}
        style={styles.backgroundImage}
        contentFit="cover"
      />
      <LinearGradient
        colors={["rgba(0,0,0,0.3)", "rgba(0,0,0,0.7)", "rgba(0,0,0,0.9)"]}
        style={styles.gradient}
      />

      {/* Top Bar - Back Button and Stop Session */}
      <View style={styles.topBar}>
        {/* Back Button */}
        <Animated.View style={[styles.backButton, { opacity: fadeAnim }]}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButtonTouch}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        </Animated.View>

        {/* Stop Session Button */}
        <Animated.View
          style={[
            styles.stopButton,
            {
              opacity: stopButtonAnim,
              transform: [
                {
                  translateX: stopButtonAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [50, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <TouchableOpacity
            onPress={stopSession}
            style={styles.stopButtonTouch}
            activeOpacity={0.8}
          >
            <Ionicons name="stop-circle-outline" size={20} color="#fff" />
            <ThemedText style={styles.stopButtonText}>Stop Session</ThemedText>
          </TouchableOpacity>
        </Animated.View>
      </View>

      {/* Content */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        {/* Title */}
        <View style={styles.titleContainer}>
          <ThemedText type="title" style={styles.title}>
            {meditation.title}
          </ThemedText>
        </View>

        {/* Animated Circle - Play/Pause Button */}
        <TouchableOpacity
          style={styles.circleContainer}
          onPress={loadAndPlayAudio}
          activeOpacity={0.9}
        >
          <Animated.View
            style={[
              styles.circle,
              {
                transform: [
                  { scale: Animated.multiply(circleScaleAnim, pulseAnim) },
                ],
              },
            ]}
          >
            <Ionicons
              name={isPlaying ? "pause" : "play"}
              size={80}
              color="#fff"
            />
          </Animated.View>
        </TouchableOpacity>

        {/* Progress Bar */}
        <View style={styles.progressContainer}>
          <View style={styles.timeContainer}>
            <ThemedText style={styles.timeText}>
              {formatTime(position)}
            </ThemedText>
            <ThemedText style={styles.timeText}>
              {formatTime(duration)}
            </ThemedText>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[styles.progressFill, { width: `${progress * 100}%` }]}
            />
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  backgroundImage: {
    position: "absolute",
    width: width,
    height: height,
  },
  gradient: {
    position: "absolute",
    width: width,
    height: height,
  },
  topBar: {
    position: "absolute",
    top: 50,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    zIndex: 10,
  },
  backButton: {
    zIndex: 10,
  },
  backButtonTouch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  stopButton: {
    zIndex: 10,
  },
  stopButtonTouch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "rgba(220, 38, 38, 0.61)",
  },
  stopButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  content: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 24,
    paddingTop: 100,
    paddingBottom: 60,
  },
  titleContainer: {
    alignItems: "center",
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#fff",
    textAlign: "center",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
  },
  circleContainer: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  circle: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderWidth: 3,
    borderColor: "rgba(255,255,255,0.3)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#fff",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  progressContainer: {
    width: "100%",
  },
  timeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  timeText: {
    fontSize: 14,
    color: "rgba(255,255,255,0.7)",
  },
  progressBar: {
    height: 6,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#667eea",
    borderRadius: 3,
  },
});
