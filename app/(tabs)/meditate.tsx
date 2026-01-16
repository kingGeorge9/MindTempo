import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useRef } from "react";
import {
  Animated,
  Dimensions,
  StyleSheet,
  TouchableOpacity,
  View,
  useColorScheme,
} from "react-native";

const screenWidth = Dimensions.get("window").width;
const CARD_WIDTH = screenWidth - 32;
const HEADER_HEIGHT = 250;
const TITLE_HEIGHT = 60;

const meditations = [
  {
    id: "1",
    title: "Morning Scan",
    duration: "4:48",
    image: require("@/assets/meditation-images/trees.webp"),
  },
  {
    id: "2",
    title: "Inner Energy",
    duration: "2:00",
    image: require("@/assets/meditation-images/river.webp"),
  },
  {
    id: "3",
    title: "Voice of your body",
    duration: "4:31",
    image: require("@/assets/meditation-images/yosemite-stars.webp"),
  },
  {
    id: "4",
    title: "Focused Mind",
    duration: "2:11",
    image: require("@/assets/meditation-images/beach.webp"),
  },
  {
    id: "5",
    title: "Tranquil",
    duration: "2:55",
    image: require("@/assets/meditation-images/meditate-under-tree.webp"),
  },
  {
    id: "6",
    title: "Loving Kindness",
    duration: "9:31",
    image: require("@/assets/meditation-images/waterfall.webp"),
  },
  {
    id: "7",
    title: "Heal",
    duration: "6:55",
    image: require("@/assets/meditation-images/mountain-meditate-2.webp"),
  },
];

export default function MeditationScreen() {
  const scrollY = useRef(new Animated.Value(0)).current;
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const handlePress = (item: (typeof meditations)[0]) => {
    router.push({
      pathname: "/meditation/[id]",
      params: { id: item.id },
    });
  };

  // Parallax effect for header image
  const headerTranslateY = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT],
    outputRange: [0, -HEADER_HEIGHT / 2],
    extrapolate: "clamp",
  });

  // Fade out header image as user scrolls
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT / 2, HEADER_HEIGHT],
    outputRange: [1, 0.5, 0],
    extrapolate: "clamp",
  });

  // Title sticks at top when it reaches the top
  const titleTranslateY = scrollY.interpolate({
    inputRange: [0, HEADER_HEIGHT],
    outputRange: [0, -HEADER_HEIGHT],
    extrapolate: "clamp",
  });

  // Show background only when title is stuck at top
  const titleBackgroundOpacity = scrollY.interpolate({
    inputRange: [HEADER_HEIGHT - 10, HEADER_HEIGHT],
    outputRange: [0, 1],
    extrapolate: "clamp",
  });

  return (
    // <SwipeableTabContent tabs={["index", "meditate", "Breathe"]}>
    <ThemedView gradient style={styles.container}>
      {/* Parallax Header Image */}
      <Animated.View
        style={[
          styles.headerContainer,
          {
            transform: [{ translateY: headerTranslateY }],
            opacity: headerOpacity,
          },
        ]}
      >
        <Image
          source={require("@/assets/affirmation-images/mountain-meditate-4.webp")}
          contentFit="cover"
          style={styles.headerImage}
        />
        <View style={styles.headerOverlay} />
      </Animated.View>

      {/* Sticky Title */}
      <Animated.View
        style={[
          styles.stickyTitleContainer,
          {
            transform: [{ translateY: titleTranslateY }],
          },
        ]}
      >
        <Animated.View
          style={[
            styles.titleBackground,
            {
              opacity: titleBackgroundOpacity,
              backgroundColor: isDark ? "#1b1d21ff" : "#ffffff",
            },
          ]}
        />
        <ThemedView style={styles.titleContainer}>
          <ThemedText type="title" style={isDark && styles.darkTitle}>
            Your Meditation Space
          </ThemedText>
        </ThemedView>
      </Animated.View>

      {/* Scrollable Content */}
      <Animated.ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
      >
        {/* Spacer for header and title */}
        <View style={styles.headerSpacer} />

        <View style={styles.meditationList}>
          {meditations.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              onPress={() => handlePress(item)}
              activeOpacity={0.8}
            >
              <Image
                source={item.image}
                style={styles.cardImage}
                contentFit="cover"
              />

              {/* Dark gradient overlay for better text readability */}
              <View style={styles.cardGradientOverlay} />

              {/* Content Overlay */}
              <View style={styles.cardOverlay}>
                {/* Title */}
                <ThemedText type="default" style={styles.cardTitle}>
                  {item.title}
                </ThemedText>

                {/* Duration Badge */}
                <View style={styles.durationBadge}>
                  <Ionicons name="time-outline" size={14} color="#ffffff" />
                  <ThemedText style={styles.durationText}>
                    {item.duration}
                  </ThemedText>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Bottom spacing */}
        <View style={styles.bottomSpacer} />
      </Animated.ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: HEADER_HEIGHT,
    zIndex: 0,
  },
  headerImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  headerOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    backgroundColor: "transparent",
  },
  stickyTitleContainer: {
    position: "absolute",
    top: HEADER_HEIGHT,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  titleBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 16,
    paddingBottom: 8,
    backgroundColor: "transparent",
    height: TITLE_HEIGHT,
  },
  darkTitle: {
    color: "#ffffff",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  headerSpacer: {
    height: HEADER_HEIGHT + TITLE_HEIGHT,
  },
  meditationList: {
    paddingHorizontal: 16,
    gap: 16,
  },
  card: {
    width: CARD_WIDTH,
    height: 140,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8,
    marginBottom: 5,
  },
  cardImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  cardGradientOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: "100%",
    backgroundColor: "rgba(0, 0, 0, 0.35)",
  },
  cardOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingVertical: 16,
    paddingHorizontal: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardContent: {
    flex: 1,
    gap: 8,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#ffffff",
    textAlign: "left",
    letterSpacing: 0.3,
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
    flex: 1,
  },
  durationBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255, 255, 255, 0.25)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    alignSelf: "flex-start",
    backdropFilter: "blur(10px)",
  },
  durationText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#ffffff",
    letterSpacing: 0.5,
  },
  playButtonContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  playButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.5)",
    backdropFilter: "blur(10px)",
  },
  bottomSpacer: {
    height: 40,
  },
});
