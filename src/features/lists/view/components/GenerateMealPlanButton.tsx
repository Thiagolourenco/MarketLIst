import React from "react";
import { StyleSheet, Text, TouchableOpacity } from "react-native";
import { SparklesIcon } from "@/src/core/ui/icons";
import { useI18n } from "@/src/core/i18n";

interface GenerateMealPlanButtonProps {
  onPress: () => void;
}

export function GenerateMealPlanButton({
  onPress,
}: GenerateMealPlanButtonProps) {
  const { tr } = useI18n();
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <SparklesIcon width={20} height={20} color="#FFFFFF" />
      <Text style={styles.text}>{tr("Generate Meal Plan")}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginHorizontal: 24,
    marginBottom: 16,
    borderRadius: 12,
    backgroundColor: "#34C759",
  },
  text: {
    fontFamily: "Liberation Sans",
    fontStyle: "normal",
    fontWeight: "600",
    fontSize: 16,
    lineHeight: 24,
    color: "#FFFFFF",
    marginLeft: 8,
  },
});
