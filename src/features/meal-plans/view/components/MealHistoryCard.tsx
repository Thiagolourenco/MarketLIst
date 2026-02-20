import { CheckGreenIcon } from "@/src/core/ui/icons";
import { Image } from "expo-image";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface MealHistoryCardProps {
  title: string;
  subtitle: string;
  imageUrl?: string;
  onPress?: () => void;
}

export function MealHistoryCard({
  title,
  subtitle,
  imageUrl,
  onPress,
}: MealHistoryCardProps) {
  const content = (
    <View style={styles.card}>
      <View style={styles.imageWrapper}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            contentFit="cover"
          />
        ) : (
          <View style={[styles.image, styles.placeholderImage]} />
        )}
        <View style={styles.completedBadge}>
          <CheckGreenIcon width={14} height={14} color="#FFFFFF" />
        </View>
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
    </View>
  );

  if (onPress) {
    return <TouchableOpacity onPress={onPress}>{content}</TouchableOpacity>;
  }

  return content;
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  imageWrapper: {
    width: 100,
    height: 100,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  placeholderImage: {
    backgroundColor: "#E5E7EB",
  },
  completedBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#22C55E",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    padding: 14,
    justifyContent: "center",
  },
  title: {
    fontFamily: "Nimbus Sans",
    fontWeight: "600",
    fontSize: 15,
    lineHeight: 20,
    color: "#1F2937",
    marginBottom: 4,
  },
  subtitle: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 13,
    lineHeight: 18,
    color: "#6B7280",
  },
});
