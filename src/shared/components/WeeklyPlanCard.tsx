import { ArrowUpRightIcon } from "@/core/ui/icons";
import { useI18n } from "@/src/core/i18n";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface WeeklyPlanCardProps {
  currentDay: number;
  totalDays: number;
  completedMeals?: number;
  onPress?: () => void;
}

export function WeeklyPlanCard({
  currentDay,
  totalDays,
  completedMeals,
  onPress,
}: WeeklyPlanCardProps) {
  const { tr } = useI18n();
  const progressBase = completedMeals ?? currentDay;
  const progress = totalDays > 0 ? (progressBase / totalDays) * 100 : 0;

  const content = (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{tr("Weekly Plan")}</Text>
        <TouchableOpacity
          style={styles.iconButton}
          activeOpacity={0.7}
          onPress={onPress}
          disabled={!onPress}
          hitSlop={{ top: 8, right: 8, bottom: 8, left: 8 }}
        >
          <ArrowUpRightIcon width={16} height={16} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.daySection}>
        <Text style={styles.dayText}>{tr("Day")} {currentDay}</Text>
        <Text style={styles.progressText}>{tr("of")} {totalDays} {tr("days planned")}</Text>
      </View>

      <View style={styles.progressBarWrapper}>
        <View style={styles.progressBarContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={styles.pressable}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
  },
  container: {
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: 16,
    flex: 1,
    height: 196.88,
    backgroundColor: "#34C759",
    borderRadius: 16,
    shadowColor: "#7C9A92",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    marginBottom: 0,
  },
  title: {
    fontFamily: "Liberation Sans",
    fontStyle: "normal",
    fontWeight: "600",
    fontSize: 14,
    lineHeight: 20,
    color: "#FFFFFF",
    opacity: 0.9,
  },
  iconButton: {
    width: 16,
    height: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  daySection: {
    flexDirection: "column",
    alignItems: "flex-start",
  },
  dayText: {
    fontFamily: "Liberation Sans",
    fontStyle: "normal",
    fontWeight: "700",
    fontSize: 24,
    lineHeight: 32,
    color: "#FFFFFF",
  },
  progressText: {
    fontFamily: "Liberation Sans",
    fontStyle: "normal",
    fontWeight: "400",
    fontSize: 12,
    lineHeight: 16,
    color: "#FFFFFF",
    marginTop: 4,
  },
  progressBarWrapper: {
    width: "100%",
    alignItems: "flex-start",
  },
  progressBarContainer: {
    width: "100%",
    height: 6,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderRadius: 9999,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 9999,
  },
});
