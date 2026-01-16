// import { Href, useRouter, useSegments } from "expo-router";
// import React, { useRef } from "react";
// import { PanResponder, StyleSheet, View } from "react-native";

// interface SwipeableTabContentProps {
//   children: React.ReactNode;
//   tabs: string[];
// }

// export default function SwipeableTabContent({
//   children,
//   tabs,
// }: SwipeableTabContentProps) {
//   const router = useRouter();
//   const segments = useSegments();

//   const getCurrentIndex = () => {
//     const currentTab = segments[segments.length - 1];
//     return tabs.indexOf(currentTab);
//   };

//   const panResponder = useRef(
//     PanResponder.create({
//       onStartShouldSetPanResponder: () => true,
//       onMoveShouldSetPanResponder: () => true,
//       onPanResponderRelease: (evt, gestureState) => {
//         const currentIndex = getCurrentIndex();
//         const swipeThreshold = 50;

//         if (
//           gestureState.dx < -swipeThreshold &&
//           currentIndex < tabs.length - 1
//         ) {
//           // Swipe left - go to next tab
//           router.push(`/(tabs)/${tabs[currentIndex + 1]}` as Href);
//         } else if (gestureState.dx > swipeThreshold && currentIndex > 0) {
//           // Swipe right - go to previous tab
//           router.push(`/(tabs)/${tabs[currentIndex - 1]}` as Href);
//         }
//       },
//     })
//   ).current;

//   return (
//     <View style={styles.container} {...panResponder.panHandlers}>
//       {children}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//   },
// });

import { Href, useRouter, useSegments } from "expo-router";
import React, { useRef } from "react";
import { PanResponder, StyleSheet, View } from "react-native";

interface SwipeableTabContentProps {
  children: React.ReactNode;
  tabs: string[];
}

export default function SwipeableTabContent({
  children,
  tabs,
}: SwipeableTabContentProps) {
  const router = useRouter();
  const segments = useSegments();

  const getCurrentIndex = () => {
    const currentTab = segments[segments.length - 1];
    return tabs.indexOf(currentTab);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderRelease: (evt, gestureState) => {
        const currentIndex = getCurrentIndex();
        const swipeThreshold = 50;

        if (
          gestureState.dx < -swipeThreshold &&
          currentIndex < tabs.length - 1
        ) {
          const nextTab = tabs[currentIndex + 1];
          if (nextTab === "index") {
            router.push("/(tabs)" as Href); // Navigate to index without /index
          } else {
            router.push(`/(tabs)/${nextTab}` as Href);
          }
        } else if (gestureState.dx > swipeThreshold && currentIndex > 0) {
          const prevTab = tabs[currentIndex - 1];
          if (prevTab === "index") {
            router.push("/(tabs)" as Href); // Navigate to index without /index
          } else {
            router.push(`/(tabs)/${prevTab}` as Href);
          }
        }
      },
    })
  ).current;

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
