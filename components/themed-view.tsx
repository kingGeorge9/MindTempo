// import { View, type ViewProps } from 'react-native';

// import { useThemeColor } from '@/hooks/use-theme-color';

// export type ThemedViewProps = ViewProps & {
//   lightColor?: string;
//   darkColor?: string;
// };

// export function ThemedView({ style, lightColor, darkColor, ...otherProps }: ThemedViewProps) {
//   const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');

//   return <View style={[{ backgroundColor }, style]} {...otherProps} />;
// }

import { LinearGradient } from "expo-linear-gradient";
import { View, type ViewProps } from "react-native";

import { useColorScheme } from "@/hooks/use-color-scheme";
import { useThemeColor } from "@/hooks/use-theme-color";

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  gradient?: boolean;
};

export function ThemedView({
  style,
  lightColor,
  darkColor,
  gradient = false,
  ...otherProps
}: ThemedViewProps) {
  const backgroundColor = useThemeColor(
    { light: lightColor, dark: darkColor },
    "background"
  );
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Light mode: white → cyan → sky blue
  const lightGradient = [
    "#ffffff", // white (top)
    "#e0f2fe", // very light blue
    "#bae6fd", // lighter blue
    "#7dd3fc", // bright sky blue (bottom)
  ] as const;

  // Dark mode: deep blue → teal → cyan
  const darkGradient = [
    "#1e1f23ff",
    "#141519ff",
    "#1c2230ff",
    "#1b2f55ff",
    "#4169e1ff",
  ] as const;

  // If gradient is enabled, use LinearGradient
  if (gradient) {
    return (
      <LinearGradient
        colors={isDark ? darkGradient : lightGradient}
        style={[{ flex: 1 }, style]}
        {...otherProps}
      />
    );
  }

  // Otherwise, use regular View with backgroundColor (your original code)
  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}
