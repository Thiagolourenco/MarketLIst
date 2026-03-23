import { ChefHatIcon } from "@/src/core/ui/icons";
import { useI18n } from "@/src/core/i18n";
import React, { useEffect } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

interface GeneratePlanViewProps {
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onClose: () => void;
}

export function GeneratePlanView({
  isLoading,
  error,
  onRetry,
  onClose,
}: GeneratePlanViewProps) {
  const { tr } = useI18n();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.9);

  useEffect(() => {
    if (isLoading) {
      scale.value = withRepeat(
        withSequence(
          withTiming(1.12, { duration: 800 }),
          withTiming(1, { duration: 800 }),
        ),
        -1,
        true,
      );
      opacity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 800 }),
          withTiming(0.7, { duration: 800 }),
        ),
        -1,
        true,
      );
    } else {
      scale.value = withTiming(1, { duration: 200 });
      opacity.value = withTiming(1, { duration: 200 });
    }
  }, [isLoading, scale, opacity]);

  const animatedIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.closeButton} onPress={onClose} activeOpacity={0.7}>
        <Text style={styles.closeText}>X</Text>
      </TouchableOpacity>
      <View style={styles.content}>
        <Animated.View style={[styles.iconWrapper, animatedIconStyle]}>
          <ChefHatIcon width={48} height={48} color="#5CCB72" />
        </Animated.View>
        <Text style={styles.title}>{tr("Crafting your perfect week")}</Text>
        <Text style={styles.subtitle}>
          {tr("Our AI chef is turning your groceries into a delicious weekly plan.")}
        </Text>

        {isLoading ? (
          <ActivityIndicator size="large" color="#34C759" style={styles.loader} />
        ) : error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={onRetry} activeOpacity={0.8}>
              <Text style={styles.retryText}>{tr("Tentar novamente")}</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAF9",
  },
  closeButton: {
    paddingHorizontal: 24,
    paddingTop: 12,
    width: 44,
  },
  closeText: {
    fontSize: 18,
    color: "#1F2925",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  iconWrapper: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "#EEF7F0",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 46,
    lineHeight: 52,
    letterSpacing: -1.2,
    color: "#4B5563",
    textAlign: "center",
    fontWeight: "700",
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 24,
    lineHeight: 34,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 28,
  },
  loader: {
    marginTop: 16,
  },
  errorContainer: {
    marginTop: 16,
    alignItems: "center",
    gap: 12,
  },
  errorText: {
    color: "#B91C1C",
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#34C759",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
});
