import { ThemedView } from "@/components/themed-view";
import { useRouter } from "expo-router";
import {
  Dumbbell,
  Heart,
  Moon,
  Play,
  Shield,
  Target,
  Zap,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Dimensions,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import {
  Gesture,
  GestureDetector,
  GestureHandlerRootView,
} from "react-native-gesture-handler";
import Animated, {
  Extrapolate,
  FadeIn,
  FadeInDown,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

// ============================================================
// CONSTANTS
// ============================================================

const { width, height } = Dimensions.get("window");
const CARD_SIZE = (width - 72) / 2;
const CARD_HEIGHT = (height - 260) / 3.5;

const SWIPE_DISMISS_THRESHOLD = 120;
const SWIPE_VELOCITY_THRESHOLD = 500;

const springConfig = {
  damping: 25,
  stiffness: 250,
  mass: 0.7,
};

// ============================================================
// TYPES
// ============================================================

interface SubCategory {
  id: string;
  name: string;
}

interface Exercise {
  id: string;
  title: string;
  icon: string;
  color: string;
  subCategories: SubCategory[];
}

// ============================================================
// DATA
// ============================================================

const BREATHING_EXERCISES: ReadonlyArray<Exercise> = [
  {
    id: "1",
    title: "Calm & Stress Relief",
    icon: "heart",
    color: "#0890b2",
    subCategories: [
      { id: "1a", name: "Box Breathing (4-4-4-4)" },
      { id: "1b", name: "4-7-8 Breathing" },
      { id: "1c", name: "Diaphragmatic (Belly) Breathing" },
    ],
  },
  {
    id: "2",
    title: "Sleep",
    icon: "moon",
    color: "#6365f1",
    subCategories: [
      { id: "2a", name: "Extended Exhale Breathing (2:1 ratio)" },
      { id: "2b", name: "4-4-6 Relaxation Breathing" },
      { id: "2c", name: "Coherent Breathing (5 breaths/minute)" },
    ],
  },
  {
    id: "3",
    title: "Energy & Focus",
    icon: "zap",
    color: "#f59f0b",
    subCategories: [
      { id: "3a", name: "Stimulating Breath (Bellows Breath)" },
      { id: "3b", name: "Breath of Fire (Kapalabhati)" },
      { id: "3c", name: "3-3-3 Focus Breath" },
    ],
  },
  {
    id: "4",
    title: "Anxiety & Panic",
    icon: "shield",
    color: "#10b981",
    subCategories: [
      { id: "4a", name: "Physiological Sigh" },
      { id: "4b", name: "5-7 Breathing" },
      { id: "4c", name: "Grounding Breath" },
    ],
  },
  {
    id: "5",
    title: "Mindfulness",
    icon: "target",
    color: "#ec489a",
    subCategories: [
      { id: "5a", name: "Alternate Nostril Breathing" },
      { id: "5b", name: "Ocean Breath (Ujjayi)" },
      { id: "5c", name: "Counting Breath" },
    ],
  },
  {
    id: "6",
    title: "Lung Strength",
    icon: "dumbbell",
    color: "#3b83f6",
    subCategories: [
      { id: "6a", name: "Pursed-Lip Breathing" },
      { id: "6b", name: "Deep Rib Expansion" },
      { id: "6c", name: "Ladder Breathing" },
    ],
  },
];

// ============================================================
// ICON COMPONENT
// ============================================================

const IconComponent = ({
  name,
  color,
  size,
}: {
  name: string;
  color: string;
  size: number;
}) => {
  const props = { color, size, strokeWidth: 2 };

  switch (name) {
    case "heart":
      return <Heart {...props} />;
    case "moon":
      return <Moon {...props} />;
    case "zap":
      return <Zap {...props} />;
    case "shield":
      return <Shield {...props} />;
    case "target":
      return <Target {...props} />;
    case "dumbbell":
      return <Dumbbell {...props} />;
    default:
      return <Heart {...props} />;
  }
};

// ============================================================
// MAIN COMPONENT
// ============================================================

export default function BreathingExercise() {
  const router = useRouter();
  const isDark = useColorScheme() === "dark";

  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(
    null
  );
  const [modalVisible, setModalVisible] = useState(false);

  const translateY = useSharedValue(0);
  const modalOpacity = useSharedValue(0);

  // -----------------------
  // Theme Colors
  // -----------------------
  const theme = useMemo(
    () => ({
      background: isDark ? "#0f1117" : "#f8fafc",
      cardBg: isDark ? "#1c1e26" : "#ffffff",
      text: isDark ? "#f8fafc" : "#0f172a",
      textSecondary: isDark ? "#9ca3af" : "#64748b",
      border: isDark ? "#2d3340" : "#e2e8f0",
      modalBg: isDark ? "#1c1e26" : "#ffffff",
      overlay: isDark ? "rgba(0,0,0,0.7)" : "rgba(0,0,0,0.45)",
    }),
    [isDark]
  );

  // ============================================================
  // MODAL BEHAVIOR
  // ============================================================

  const closeModal = useCallback(() => {
    modalOpacity.value = withTiming(0, { duration: 240 });
    translateY.value = withSpring(
      height,
      { damping: 30, stiffness: 340 },
      (finished) => {
        if (finished) {
          runOnJS(setModalVisible)(false);
          runOnJS(setSelectedExercise)(null);
        }
      }
    );
  }, []);

  // Gesture for swipe-dismiss
  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .onUpdate((event) => {
          if (event.translationY > 0) {
            translateY.value = event.translationY;
            modalOpacity.value = interpolate(
              event.translationY,
              [0, 250],
              [1, 0.5],
              Extrapolate.CLAMP
            );
          }
        })
        .onEnd((event) => {
          if (
            translateY.value > SWIPE_DISMISS_THRESHOLD ||
            event.velocityY > SWIPE_VELOCITY_THRESHOLD
          ) {
            runOnJS(closeModal)();
          } else {
            translateY.value = withSpring(0, springConfig);
            modalOpacity.value = withTiming(1);
          }
        }),
    []
  );

  useEffect(() => {
    if (modalVisible) {
      translateY.value = 0;
      modalOpacity.value = withTiming(1, { duration: 260 });
    }
  }, [modalVisible]);

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: modalOpacity.value,
  }));

  // ============================================================
  // EVENT HANDLERS
  // ============================================================

  const handleCardPress = useCallback((exercise: Exercise) => {
    setSelectedExercise(exercise);
    setModalVisible(true);
  }, []);

  const handleSubCategoryPress = useCallback(
    (exercise: Exercise, sub: SubCategory) => {
      closeModal();
      router.push(`/breathing/${sub.id}` as any);
    },
    []
  );

  // ============================================================
  // RENDERERS
  // ============================================================

  const renderExerciseCard = ({
    item,
    index,
  }: {
    item: Exercise;
    index: number;
  }) => (
    <Animated.View
      entering={FadeInDown.delay(index * 80).springify()}
      style={styles.cardWrapper}
    >
      <TouchableOpacity
        style={[styles.card, { backgroundColor: theme.cardBg }]}
        activeOpacity={0.85}
        onPress={() => handleCardPress(item)}
      >
        <View
          style={[styles.cardContent, { backgroundColor: `${item.color}20` }]}
        >
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: `${item.color}25` },
            ]}
          >
            <IconComponent name={item.icon} color={item.color} size={26} />
          </View>

          <View style={styles.cardTextContainer}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              {item.title}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderSubCategory = ({
    item,
    index,
  }: {
    item: SubCategory;
    index: number;
  }) => (
    <Animated.View
      entering={FadeInDown.delay(index * 60).springify()}
      style={styles.subCategoryWrapper}
    >
      <TouchableOpacity
        activeOpacity={0.75}
        style={[styles.subCategoryCard, { backgroundColor: theme.cardBg }]}
        onPress={() =>
          selectedExercise && handleSubCategoryPress(selectedExercise, item)
        }
      >
        <Text
          numberOfLines={2}
          style={[styles.subCategoryName, { color: theme.text }]}
        >
          {item.name}
        </Text>

        <View
          style={[
            styles.playIconContainer,
            { backgroundColor: selectedExercise?.color || "#3b83f6" },
          ]}
        >
          <Play size={18} color="#fff" strokeWidth={0} fill="#ffffff" />
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  // ============================================================
  // VIEW
  // ============================================================

  return (
    // <SwipeableTabContent tabs={["index", "meditate", "Breathe"]}>
    <ThemedView
      gradient
      style={[styles.container, { backgroundColor: theme.background }]}
    >
      <View style={styles.content}>
        <Animated.View entering={FadeIn.duration(350)} style={styles.header}>
          <Text style={[styles.headerTitle, { color: theme.text }]}>
            Breathing Exercises
          </Text>
          <Text style={[styles.headerSubtitle, { color: theme.textSecondary }]}>
            Find your calm, one breath at a time
          </Text>
        </Animated.View>

        <FlatList
          data={BREATHING_EXERCISES}
          renderItem={renderExerciseCard}
          keyExtractor={(i) => i.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          scrollEnabled={false}
        />
      </View>

      {/* MODAL */}
      <Modal
        transparent
        visible={modalVisible}
        animationType="none"
        onRequestClose={closeModal}
        statusBarTranslucent
      >
        <GestureHandlerRootView style={styles.modalRoot}>
          <Animated.View
            style={[
              styles.modalOverlay,
              overlayStyle,
              { backgroundColor: theme.overlay },
            ]}
          >
            <Pressable style={styles.modalOverlayPress} onPress={closeModal} />
          </Animated.View>

          <GestureDetector gesture={panGesture}>
            <Animated.View
              style={[
                styles.modalContent,
                { backgroundColor: theme.modalBg },
                modalStyle,
              ]}
            >
              <View style={styles.modalHandleContainer}>
                <View
                  style={[
                    styles.modalHandle,
                    { backgroundColor: theme.border },
                  ]}
                />
              </View>

              {selectedExercise && (
                <>
                  <View style={styles.modalHeader}>
                    <View
                      style={[
                        styles.modalIconContainer,
                        { backgroundColor: `${selectedExercise.color}20` },
                      ]}
                    >
                      <IconComponent
                        name={selectedExercise.icon}
                        color={selectedExercise.color}
                        size={36}
                      />
                    </View>

                    <Text style={[styles.modalTitle, { color: theme.text }]}>
                      {selectedExercise.title}
                    </Text>

                    <Text
                      style={[
                        styles.modalSubtitle,
                        { color: theme.textSecondary },
                      ]}
                    >
                      Choose a technique to begin
                    </Text>
                  </View>

                  <FlatList
                    data={selectedExercise.subCategories}
                    renderItem={renderSubCategory}
                    keyExtractor={(i) => i.id}
                    contentContainerStyle={styles.subCategoryList}
                    showsVerticalScrollIndicator={false}
                    scrollEnabled={false}
                  />
                </>
              )}
            </Animated.View>
          </GestureDetector>
        </GestureHandlerRootView>
      </Modal>
    </ThemedView>
  );
}

// ============================================================
// STYLES (POLISHED)
// ============================================================

const styles = StyleSheet.create({
  container: { flex: 1 },

  // HEADER
  content: {
    flex: 1,
    paddingTop: 58,
    paddingHorizontal: 28,
  },
  header: {
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: "800",
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  headerSubtitle: {
    fontSize: 15,
    fontWeight: "800",
    opacity: 0.75,
    lineHeight: 20,
  },

  // GRID
  listContent: { paddingBottom: 40 },
  row: {
    justifyContent: "space-between",
    marginBottom: 10,
  },

  // CARDS
  cardWrapper: { width: CARD_SIZE },
  card: {
    borderRadius: 14,
    overflow: "hidden",
    height: 110,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  cardContent: {
    flex: 1,
    padding: 18,
    justifyContent: "center",
    alignItems: "center",
  },
  iconContainer: {
    width: 54,
    height: 54,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  cardTextContainer: { alignItems: "center" },
  cardTitle: {
    fontSize: 14.5,
    fontWeight: "700",
    textAlign: "center",
    lineHeight: 18,
  },

  // MODAL
  modalRoot: { flex: 1 },
  modalOverlay: { ...StyleSheet.absoluteFillObject },
  modalOverlayPress: { flex: 1 },

  modalContent: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    maxHeight: height * 0.68,
    paddingBottom: 20,
    shadowColor: "#000",
    shadowOpacity: 0.22,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },

  modalHandleContainer: {
    paddingTop: 6,
    paddingBottom: 4,
    alignItems: "center",
  },
  modalHandle: {
    width: 42,
    height: 5,
    borderRadius: 3,
    opacity: 0.5,
  },

  modalHeader: {
    paddingHorizontal: 28,
    paddingTop: 6,
    paddingBottom: 10,
    alignItems: "center",
  },
  modalIconContainer: {
    width: 78,
    height: 78,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 5,
    marginTop: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 6,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  modalSubtitle: {
    fontSize: 15,
    opacity: 0.7,
    textAlign: "center",
    lineHeight: 20,
  },

  // SUBCATEGORY LIST
  subCategoryList: {
    paddingHorizontal: 26,
    paddingBottom: 32,
  },
  subCategoryWrapper: {
    marginBottom: 14,
  },
  subCategoryCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 20,
    paddingVertical: 20,
    paddingHorizontal: 22,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  subCategoryName: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: "600",
    lineHeight: 22,
    marginRight: 16,
  },
  playIconContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
});
