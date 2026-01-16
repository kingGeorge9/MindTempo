// app/breathing/[id].tsx
import { ThemedView } from "@/components/themed-view";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolate,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useActivity } from "../../hooks/useActivity";
// import { Activity } from "../(tabs)/storage";
import { Activity } from "../../utils/storage";

const { width } = Dimensions.get("window");
const CIRCLE_SIZE = width * 0.65;

interface BreathingPattern {
  inhale: number;
  hold1?: number;
  exhale: number;
  hold2?: number;
}

interface ExerciseConfig {
  id: string;
  name: string;
  emoji: string;
  color: string;
  category: string;
  pattern: BreathingPattern;
  description: string;
  cycles: number;
}

/* -------------------------
   EXERCISES (unchanged)
   ------------------------- */
const EXERCISES: Record<string, ExerciseConfig> = {
  "1a": {
    id: "1a",
    name: "Box Breathing",
    emoji: "🧘",
    color: "#0890b2",
    category: "Calm & Stress Relief",
    pattern: { inhale: 4, hold1: 4, exhale: 4 },
    description: "Equal 4-count breathing for balance",
    cycles: 5,
  },
  "1b": {
    id: "1b",
    name: "4-7-8 Breathing",
    emoji: "🧘",
    color: "#0890b2",
    category: "Calm & Stress Relief",
    pattern: { inhale: 4, hold1: 7, exhale: 8 },
    description: "Natural tranquilizer for the nervous system",
    cycles: 4,
  },
  "1c": {
    id: "1c",
    name: "Diaphragmatic Breathing",
    emoji: "🧘",
    color: "#0890b2",
    category: "Calm & Stress Relief",
    pattern: { inhale: 4, hold1: 2, exhale: 6 },
    description: "Deep belly breathing for relaxation",
    cycles: 5,
  },
  "2a": {
    id: "2a",
    name: "Extended Exhale",
    emoji: "🌙",
    color: "#6365f1",
    category: "Sleep",
    pattern: { inhale: 3, hold1: 2, exhale: 6 },
    description: "2:1 ratio breathing for sleep preparation",
    cycles: 6,
  },
  "2b": {
    id: "2b",
    name: "4-4-6 Relaxation",
    emoji: "🌙",
    color: "#6365f1",
    category: "Sleep",
    pattern: { inhale: 4, hold1: 4, exhale: 6 },
    description: "Gentle breathing to ease into sleep",
    cycles: 5,
  },
  "2c": {
    id: "2c",
    name: "Coherent Breathing",
    emoji: "🌙",
    color: "#6365f1",
    category: "Sleep",
    pattern: { inhale: 6, hold1: 2, exhale: 6 },
    description: "5 breaths per minute for deep calm",
    cycles: 5,
  },
  "3a": {
    id: "3a",
    name: "Stimulating Breath",
    emoji: "⚡",
    color: "#f59f0b",
    category: "Energy & Focus",
    pattern: { inhale: 2, hold1: 1, exhale: 2 },
    description: "Rapid breathing for energy boost",
    cycles: 10,
  },
  "3b": {
    id: "3b",
    name: "Breath of Fire",
    emoji: "⚡",
    color: "#f59f0b",
    category: "Energy & Focus",
    pattern: { inhale: 1, hold1: 1, exhale: 1 },
    description: "Quick, powerful breathing for alertness",
    cycles: 15,
  },
  "3c": {
    id: "3c",
    name: "3-3-3 Focus Breath",
    emoji: "⚡",
    color: "#f59f0b",
    category: "Energy & Focus",
    pattern: { inhale: 3, hold1: 3, exhale: 3 },
    description: "Rhythmic breathing for concentration",
    cycles: 6,
  },
  "4a": {
    id: "4a",
    name: "Physiological Sigh",
    emoji: "💚",
    color: "#10b981",
    category: "Anxiety & Panic",
    pattern: { inhale: 2, hold1: 1, exhale: 5 },
    description: "Double inhale for rapid calm",
    cycles: 5,
  },
  "4b": {
    id: "4b",
    name: "5-7 Breathing",
    emoji: "💚",
    color: "#10b981",
    category: "Anxiety & Panic",
    pattern: { inhale: 5, hold1: 2, exhale: 7 },
    description: "Longer exhale to reduce anxiety",
    cycles: 5,
  },
  "4c": {
    id: "4c",
    name: "Grounding Breath",
    emoji: "💚",
    color: "#10b981",
    category: "Anxiety & Panic",
    pattern: { inhale: 4, hold1: 2, exhale: 6 },
    description: "Anchoring breath for panic relief",
    cycles: 5,
  },
  "5a": {
    id: "5a",
    name: "Alternate Nostril",
    emoji: "🎯",
    color: "#ec489a",
    category: "Mindfulness",
    pattern: { inhale: 4, hold1: 4, exhale: 4 },
    description: "Balanced breathing for mental clarity",
    cycles: 5,
  },
  "5b": {
    id: "5b",
    name: "Ocean Breath",
    emoji: "🎯",
    color: "#ec489a",
    category: "Mindfulness",
    pattern: { inhale: 5, hold1: 2, exhale: 5 },
    description: "Ujjayi breathing for presence",
    cycles: 6,
  },
  "5c": {
    id: "5c",
    name: "Counting Breath",
    emoji: "🎯",
    color: "#ec489a",
    category: "Mindfulness",
    pattern: { inhale: 4, hold1: 2, exhale: 4 },
    description: "Mindful counting for awareness",
    cycles: 7,
  },
  "6a": {
    id: "6a",
    name: "Pursed-Lip Breathing",
    emoji: "💪",
    color: "#3b83f6",
    category: "Lung Expansion & Strength",
    pattern: { inhale: 3, hold1: 2, exhale: 6 },
    description: "Controlled exhale for lung strength",
    cycles: 6,
  },
  "6b": {
    id: "6b",
    name: "Deep Rib Expansion",
    emoji: "💪",
    color: "#3b83f6",
    category: "Lung Expansion & Strength",
    pattern: { inhale: 6, hold1: 3, exhale: 6 },
    description: "Full lung capacity breathing",
    cycles: 5,
  },
  "6c": {
    id: "6c",
    name: "Ladder Breathing",
    emoji: "💪",
    color: "#3b83f6",
    category: "Lung Expansion & Strength",
    pattern: { inhale: 5, hold1: 5, exhale: 5 },
    description: "Progressive breathing for endurance",
    cycles: 5,
  },
  "7a": {
    id: "7a",
    name: "Sighing Breath",
    emoji: "🫀",
    color: "#14b8a5",
    category: "Emotional Stability",
    pattern: { inhale: 4, hold1: 2, exhale: 6 },
    description: "Release tension with deep sighs",
    cycles: 5,
  },
  "7b": {
    id: "7b",
    name: "Heart-Centered Breathing",
    emoji: "🫀",
    color: "#14b8a5",
    category: "Emotional Stability",
    pattern: { inhale: 5, hold1: 2, exhale: 5 },
    description: "Harmonious breathing for balance",
    cycles: 6,
  },
  "7c": {
    id: "7c",
    name: "Resonant Breathing",
    emoji: "🫀",
    color: "#14b8a5",
    category: "Emotional Stability",
    pattern: { inhale: 5, hold1: 1, exhale: 5 },
    description: "Optimal breathing rate for coherence",
    cycles: 7,
  },
};

/* -------------------------
   Component
   ------------------------- */
export default function BreathingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { recordCompletedActivity } = useActivity();

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentPhase, setCurrentPhase] = useState<string>("Ready");
  const [cyclesRemaining, setCyclesRemaining] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);
  const animationFrameRef = useRef<number | null>(null);

  // Reanimated shared values
  const scale = useSharedValue(0.7); // breathing circle main scale
  const opacity = useSharedValue(0.6); // breathing circle opacity
  const rotation = useSharedValue(0); // rotating border
  const fadeAnim = useSharedValue(0); // back button / header fade

  // pattern animated background value (0 -> resting, 1 -> played)
  const bgAnim = useSharedValue(0);

  const exercise = EXERCISES[id || "1a"] || EXERCISES["1a"];

  const theme = useMemo(
    () => ({
      background: isDark ? "#1e1f23" : "#f8fafc",
      text: isDark ? "#f8fafc" : "#0f172a",
      textSecondary: isDark ? "#cbd5e1" : "#64748b",
      cardBg: isDark ? "#2b303f" : "#ffffff",
    }),
    [isDark]
  );

  useEffect(() => {
    fadeAnim.value = withDelay(300, withTiming(1, { duration: 500 }));
  }, []);

  const getTotalCycleDuration = () => {
    const { inhale, hold1 = 0, exhale, hold2 = 0 } = exercise.pattern;
    return (inhale + hold1 + exhale + hold2) * 1000;
  };

  const calculateDuration = () => {
    const { inhale, hold1 = 0, exhale, hold2 = 0 } = exercise.pattern;
    const totalSeconds = (inhale + hold1 + exhale + hold2) * exercise.cycles;
    return Math.ceil(totalSeconds / 60); // Convert to minutes
  };

  const saveCompletedSession = async () => {
    const activity: Activity = {
      id: exercise.id,
      title: exercise.name,
      type: "breathing",
      duration: calculateDuration(),
      // difficulty: "All Levels",
      description: exercise.description,
      emoji: exercise.emoji,
    };

    await recordCompletedActivity(activity);
    console.log("Breathing session saved:", exercise.name);
  };

  const startBreathingCycle = useCallback(() => {
    const { inhale, hold1, exhale, hold2 } = exercise.pattern;
    const phases: Array<{
      name: string;
      duration: number;
      scale: number;
      opacity: number;
    }> = [];

    phases.push({
      name: "Inhale",
      duration: inhale * 1000,
      scale: 1,
      opacity: 1,
    });

    if (hold1) {
      phases.push({
        name: "Hold",
        duration: hold1 * 1000,
        scale: 1,
        opacity: 1,
      });
    }

    phases.push({
      name: "Exhale",
      duration: exhale * 1000,
      scale: 0.7,
      opacity: 0.6,
    });

    if (hold2) {
      phases.push({
        name: "Hold",
        duration: hold2 * 1000,
        scale: 0.7,
        opacity: 0.6,
      });
    }

    // build scale sequence and opacity sequence
    let sequence: any[] = [];
    phases.forEach((phase) =>
      sequence.push(
        withTiming(phase.scale, {
          duration: phase.duration,
          easing: Easing.inOut(Easing.ease),
        })
      )
    );

    let opacitySequence: any[] = [];
    phases.forEach((phase) =>
      opacitySequence.push(
        withTiming(phase.opacity, {
          duration: phase.duration,
          easing: Easing.inOut(Easing.ease),
        })
      )
    );

    scale.value = withRepeat(withSequence(...sequence), exercise.cycles, false);
    opacity.value = withRepeat(
      withSequence(...opacitySequence),
      exercise.cycles,
      false
    );

    rotation.value = withRepeat(
      withTiming(360, {
        duration: getTotalCycleDuration() * 2,
        easing: Easing.linear,
      }),
      Math.ceil(exercise.cycles / 2),
      false
    );

    // track phases and cycles
    let startTime = Date.now();
    let completedCycles = 0;

    const updatePhase = () => {
      if (!isPlaying) {
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
        return;
      }

      const elapsed = Date.now() - startTime;
      const totalCycleDuration = getTotalCycleDuration();
      const currentCycle = Math.floor(elapsed / totalCycleDuration);
      const cycleTime = elapsed % totalCycleDuration;

      if (currentCycle !== completedCycles) {
        completedCycles = currentCycle;
        setCyclesRemaining(Math.max(0, exercise.cycles - completedCycles));

        if (completedCycles >= exercise.cycles) {
          // session complete - save to storage
          setIsPlaying(false);
          setIsCompleted(true);
          cancelAnimation(scale);
          cancelAnimation(opacity);
          cancelAnimation(rotation);
          scale.value = withTiming(0.7, { duration: 500 });
          opacity.value = withTiming(0.6, { duration: 500 });
          bgAnim.value = withTiming(0, { duration: 400 });
          setCurrentPhase("Complete");

          // Save the completed session
          saveCompletedSession();

          if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
          }
          return;
        }
      }

      // determine current phase within cycle
      let accumulated = 0;
      for (const p of phases) {
        if (cycleTime < accumulated + p.duration) {
          setCurrentPhase(p.name);
          break;
        }
        accumulated += p.duration;
      }

      animationFrameRef.current = requestAnimationFrame(updatePhase);
    };

    animationFrameRef.current = requestAnimationFrame(updatePhase);
  }, [
    exercise.pattern,
    exercise.cycles,
    isPlaying,
    scale,
    opacity,
    rotation,
    bgAnim,
  ]);

  useEffect(() => {
    if (isPlaying) {
      setCyclesRemaining(exercise.cycles);
      setIsCompleted(false);
      setCurrentPhase("Inhale");
      // trigger bg anim to "fall back"
      bgAnim.value = withTiming(1, {
        duration: 400,
        easing: Easing.out(Easing.ease),
      });
      startBreathingCycle();
    } else {
      // stop frame
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
        animationFrameRef.current = null;
      }
      // if not completed, reset animations
      if (!isCompleted) {
        cancelAnimation(scale);
        cancelAnimation(opacity);
        cancelAnimation(rotation);
        scale.value = withTiming(0.7, { duration: 300 });
        opacity.value = withTiming(0.6, { duration: 300 });
        bgAnim.value = withTiming(0, { duration: 300 });
        setCurrentPhase("Ready");
        setCyclesRemaining(exercise.cycles);
      }
    }
  }, [
    isPlaying,
    startBreathingCycle,
    exercise.cycles,
    isCompleted,
    scale,
    opacity,
    rotation,
    bgAnim,
  ]);

  // cleanup
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      cancelAnimation(scale);
      cancelAnimation(opacity);
      cancelAnimation(rotation);
    };
  }, []);

  // Animated styles
  const circleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const pulseStyle = useAnimatedStyle(() => {
    const pulseScale = interpolate(
      scale.value,
      [0.7, 1],
      [1, 1.12],
      Extrapolate.CLAMP
    );
    return {
      transform: [{ scale: pulseScale }],
      opacity: interpolate(
        scale.value,
        [0.7, 1],
        [0.28, 0.6],
        Extrapolate.CLAMP
      ),
    };
  });

  const rotatingBorderStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  // pattern "fall back" animated style (scale/opacity/translateY)
  const patternAnimatedStyle = useAnimatedStyle(() => {
    // bgAnim: 0 (rest) -> 1 (playing)
    const s = interpolate(bgAnim.value, [0, 1], [1, 0.92], Extrapolate.CLAMP);
    const o = interpolate(bgAnim.value, [0, 1], [1, 0.55], Extrapolate.CLAMP);
    const ty = interpolate(bgAnim.value, [0, 1], [0, 14], Extrapolate.CLAMP);
    return {
      transform: [{ scale: s }, { translateY: ty }],
      opacity: o,
    };
  });

  const backButtonStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
  }));

  const handlePlayPause = () => {
    if (isCompleted) {
      setIsCompleted(false);
      setCyclesRemaining(exercise.cycles);
    }
    setIsPlaying((p) => !p);
  };

  /* -------------------------
     Render
     ------------------------- */
  return (
    <ThemedView gradient style={styles.container}>
      {/* Back Button */}
      <Animated.View style={[styles.backButton, backButtonStyle]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButtonTouch}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color={isDark ? "#fff" : "#0f172a"}
          />
        </TouchableOpacity>
      </Animated.View>

      {/* Header - keep above circle at all times */}
      <View style={[styles.header, { zIndex: 50 }]}>
        <Text style={[styles.category, { color: theme.text }]}>
          {exercise.category}
        </Text>
        <Text style={[styles.exerciseName, { color: theme.text }]}>
          {exercise.name}
        </Text>
        <Text style={[styles.description, { color: theme.textSecondary }]}>
          {isCompleted
            ? "You have completed this session. Want another go?"
            : exercise.description}
        </Text>
      </View>

      {/* Animation container - allow circle to overlap bottom area when playing */}
      <View style={styles.animationWrapper}>
        {/* Pulse (behind breathingCircle) */}
        <Animated.View
          style={[
            styles.pulseCircle,
            {
              backgroundColor: `${exercise.color}20`,
              borderColor: `${exercise.color}30`,
            },
            pulseStyle,
            // stacking: when playing circle should be above pattern; we'll set zIndex on main circle container below
          ]}
        />

        {/* Rotating border (subtle) */}
        <Animated.View style={[styles.rotatingBorder, rotatingBorderStyle]} />

        {/* Breathing Circle */}
        <Animated.View
          style={[
            styles.breathingCircle,
            { backgroundColor: `${exercise.color}40` },
            circleStyle,
            // Put circle on top while playing, otherwise lower zIndex
            { zIndex: isPlaying ? 20 : 5 },
          ]}
        >
          <View style={styles.circleContent}>
            <Text style={styles.phaseText}>{currentPhase}</Text>
            {isPlaying && (
              <Text style={styles.cycleCount}>
                {cyclesRemaining} cycle{cyclesRemaining !== 1 ? "s" : ""} left
              </Text>
            )}
          </View>
        </Animated.View>
      </View>

      {/* Bottom section: pattern info + controls */}
      <View style={styles.bottomSection}>
        {/* Pattern info - Animated.View so it can fade+shrink while remaining interactive */}
        <Animated.View
          style={[
            styles.patternInfo,
            { backgroundColor: theme.cardBg },
            patternAnimatedStyle,
            // pattern should be behind circle while playing
            { zIndex: isPlaying ? 1 : 10 },
          ]}
        >
          <View style={styles.patternHeader}>
            <Text style={[styles.patternTitle, { color: theme.text }]}>
              Breathing Pattern
            </Text>
            <Text style={[styles.totalCycles, { color: theme.textSecondary }]}>
              {exercise.cycles} cycles
            </Text>
          </View>

          <View style={styles.patternDetails}>
            <View style={styles.patternItem}>
              <Text
                style={[styles.patternLabel, { color: theme.textSecondary }]}
              >
                Inhale
              </Text>
              <Text style={[styles.patternValue, { color: exercise.color }]}>
                {exercise.pattern.inhale}s
              </Text>
            </View>

            <View style={styles.patternItem}>
              <Text
                style={[styles.patternLabel, { color: theme.textSecondary }]}
              >
                Hold
              </Text>
              <Text style={[styles.patternValue, { color: exercise.color }]}>
                {exercise.pattern.hold1 || 2}s
              </Text>
            </View>

            <View style={styles.patternItem}>
              <Text
                style={[styles.patternLabel, { color: theme.textSecondary }]}
              >
                Exhale
              </Text>
              <Text style={[styles.patternValue, { color: exercise.color }]}>
                {exercise.pattern.exhale}s
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Controls */}
        <View style={styles.controls}>
          <Pressable
            onPress={handlePlayPause}
            style={[
              styles.playButton,
              { backgroundColor: exercise.color },
              isPlaying && styles.playButtonActive,
            ]}
          >
            <Text style={styles.playButtonText}>
              {isPlaying ? "■" : isCompleted ? "↻" : "▶"}
            </Text>
          </Pressable>
        </View>
      </View>
    </ThemedView>
  );
}

/* -------------------------
   Styles
   ------------------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backButton: {
    position: "absolute",
    top: 50,
    left: 20,
    zIndex: 60,
  },
  backButtonTouch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 14,
    alignItems: "center",
  },
  category: {
    fontSize: 14,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  exerciseName: {
    fontSize: 20,
    fontWeight: "700",
    textAlign: "center",
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    fontWeight: "500",
    textAlign: "center",
    lineHeight: 18,
    paddingHorizontal: 15,
  },

  /* animation wrapper sits in the middle of the screen and does not push bottom section */
  animationWrapper: {
    width: CIRCLE_SIZE * 1.4,
    height: CIRCLE_SIZE * 1.4,
    justifyContent: "center",
    alignItems: "center",
    alignSelf: "center",
    marginTop: 6, // keep it slightly below header so expansion won't reach header
  },

  pulseCircle: {
    position: "absolute",
    width: CIRCLE_SIZE * 1.35,
    height: CIRCLE_SIZE * 1.35,
    borderRadius: (CIRCLE_SIZE * 1.35) / 2,
    borderWidth: 2,
  },
  rotatingBorder: {
    position: "absolute",
    width: CIRCLE_SIZE * 1.05,
    height: CIRCLE_SIZE * 1.05,
    borderRadius: (CIRCLE_SIZE * 1.05) / 2,
    borderWidth: 2,
    borderStyle: "dashed",
    opacity: 0,
  },
  breathingCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
    elevation: 8,
  },
  circleContent: {
    alignItems: "center",
    gap: 6,
  },
  phaseText: {
    fontSize: 32,
    fontWeight: "700",
    color: "#ffffff",
    textShadowColor: "rgba(0, 0, 0, 0.3)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  cycleCount: {
    fontSize: 15,
    fontWeight: "600",
    color: "#ffffff",
    opacity: 0.95,
  },

  bottomSection: {
    flex: 1,
    justifyContent: "flex-end",
  },

  patternInfo: {
    marginHorizontal: 24,
    marginBottom: 15,
    padding: 12,
    borderRadius: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
    // ensure pattern is positioned so circle can overlap it visually
    position: "relative",
  },
  patternHeader: {
    marginBottom: 8,
  },
  patternTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 4,
    paddingLeft: 6,
  },
  totalCycles: {
    fontSize: 13,
    fontWeight: "600",
    paddingLeft: 6,
  },
  patternDetails: {
    flexDirection: "row",
    justifyContent: "space-around",
    gap: 12,
  },
  patternItem: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },
  patternLabel: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  patternValue: {
    fontSize: 24,
    fontWeight: "700",
  },

  controls: {
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: "center",
  },

  playButton: {
    width: 70,
    height: 70,
    borderRadius: 999,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    elevation: 8,
  },
  playButtonActive: {
    transform: [{ scale: 0.98 }],
  },
  playButtonText: {
    fontSize: 28,
    color: "#ffffff",
    fontWeight: "700",
    textAlign: "center",
  },
});
