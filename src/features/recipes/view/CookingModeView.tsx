import {
  ArrowRightIcon,
  BackArrowIcon,
  PlayIcon,
  TimerIcon,
} from "@/core/ui/icons";
import { useI18n } from "@/src/core/i18n";
import * as Haptics from "expo-haptics";
import { Image } from "expo-image";
import * as Speech from "expo-speech";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface CookingModeViewProps {
  recipeName: string;
  steps: string[];
  prepTimeMinutes?: number;
  ingredients: { name: string; quantity?: string }[];
  imageUrl?: string;
  onBack?: () => void;
  onFinish?: () => void;
}

function formatRemaining(seconds: number) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function resolveStepIngredients(
  stepDescription: string,
  ingredients: { name: string; quantity?: string }[],
) {
  const description = stepDescription.toLowerCase();
  const matched = ingredients.filter((ingredient) =>
    description.includes(ingredient.name.toLowerCase()),
  );

  if (matched.length > 0) return matched.slice(0, 3);
  return ingredients.slice(0, 3);
}

export function CookingModeView({
  recipeName,
  steps,
  prepTimeMinutes = 30,
  ingredients,
  imageUrl,
  onBack,
  onFinish,
}: CookingModeViewProps) {
  const { language, tr } = useI18n();
  const normalizedSteps = useMemo(
    () =>
      steps.length > 0 ? steps : [tr("Siga os passos da receita para cozinhar.")],
    [steps, tr],
  );
  const [stepIndex, setStepIndex] = useState(0);

  const suggestedMealMinutes = useMemo(
    () => Math.max(1, Math.round(prepTimeMinutes)),
    [prepTimeMinutes],
  );

  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const hasStartedTimerRef = useRef(false);
  const hasHandledCompletionRef = useRef(false);

  const currentStepNumber = stepIndex + 1;
  const totalSteps = normalizedSteps.length;
  const canGoBack = stepIndex > 0;
  const canGoNext = stepIndex < totalSteps - 1;
  const currentStepDescription = normalizedSteps[stepIndex];
  const currentStepIngredients = resolveStepIngredients(
    currentStepDescription,
    ingredients,
  );

  useEffect(() => {
    if (!isTimerRunning || remainingSeconds <= 0) return;

    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isTimerRunning, remainingSeconds]);

  const handleTimerEnd = useCallback(async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Speech.speak(tr("Time is up"), {
      language: language === "pt" ? "pt-BR" : "en-US",
      pitch: 1,
      rate: 0.95,
    });
    Alert.alert(tr("Timer finished"), tr("Time to continue to the next step."));
  }, [language, tr]);

  useEffect(() => {
    if (remainingSeconds > 0) {
      hasHandledCompletionRef.current = false;
      return;
    }

    if (isTimerRunning) return;
    if (!hasStartedTimerRef.current) return;
    if (hasHandledCompletionRef.current) return;

    hasHandledCompletionRef.current = true;
    void handleTimerEnd();
  }, [remainingSeconds, isTimerRunning, handleTimerEnd]);

  const handleSetTimerPress = () => {
    if (!isTimerRunning && remainingSeconds === 0) {
      hasStartedTimerRef.current = true;
      setRemainingSeconds(suggestedMealMinutes * 60);
      setIsTimerRunning(true);
      return;
    }

    setIsTimerRunning((prev) => !prev);
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    setRemainingSeconds(0);
    hasStartedTimerRef.current = false;
    hasHandledCompletionRef.current = false;
  };

  const goToPreviousStep = () => {
    if (!canGoBack) return;
    setStepIndex((prev) => prev - 1);
  };

  const goToNextStep = () => {
    if (!canGoNext) {
      onFinish?.();
      return;
    }
    setStepIndex((prev) => prev + 1);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerIconButton}
          onPress={onBack}
          activeOpacity={0.8}
        >
          <BackArrowIcon width={22} height={22} color="#1F2925" />
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <Text style={styles.stepCounterText}>
            STEP {currentStepNumber} OF {totalSteps}
          </Text>
          <View style={styles.stepProgressRow}>
            {normalizedSteps.map((_, index) => (
              <View
                key={`step-progress-${index}`}
                style={[
                  styles.progressSegment,
                  index <= stepIndex && styles.progressSegmentActive,
                ]}
              />
            ))}
          </View>
        </View>

        <View style={styles.headerIconButtonPlaceholder} />
      </View>

      {remainingSeconds > 0 && (
        <View style={styles.fixedTimerBanner}>
          <View style={styles.fixedTimerLeft}>
            <TimerIcon width={16} height={16} color="#34C759" />
            <Text style={styles.fixedTimerText}>
              Timer: {formatRemaining(remainingSeconds)}
            </Text>
          </View>
          <View style={styles.fixedTimerActions}>
            <Pressable onPress={handleSetTimerPress}>
              <Text style={styles.fixedTimerActionText}>
                {isTimerRunning ? tr("Pause") : tr("Resume")}
              </Text>
            </Pressable>
            <Pressable onPress={resetTimer}>
              <Text style={styles.fixedTimerActionText}>{tr("Cancel")}</Text>
            </Pressable>
          </View>
        </View>
      )}

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.mediaCard}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.mediaImage}
              contentFit="cover"
            />
          ) : (
            <View style={[styles.mediaImage, styles.mediaPlaceholder]} />
          )}
          <View style={styles.playOverlay}>
            <PlayIcon width={28} height={28} color="#1F2925" />
          </View>
        </View>

        <Text style={styles.stepTitle}>
          {language === "pt" ? "Passo" : "Step"} {currentStepNumber}
        </Text>
        <Text style={styles.recipeName}>{recipeName}</Text>
        <Text style={styles.stepDescription}>{currentStepDescription}</Text>

        <View style={styles.ingredientsCard}>
          <Text style={styles.ingredientsTitle}>{tr("NEEDED FOR THIS STEP")}</Text>
          <View style={styles.ingredientsList}>
            {currentStepIngredients.map((ingredient) => (
              <View key={ingredient.name} style={styles.ingredientItem}>
                <Text style={styles.ingredientName}>{ingredient.name}</Text>
                {ingredient.quantity ? (
                  <Text style={styles.ingredientQuantity}>
                    {ingredient.quantity}
                  </Text>
                ) : null}
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity
          style={styles.timerButton}
          onPress={handleSetTimerPress}
          activeOpacity={0.85}
        >
          <View style={styles.timerButtonLeft}>
            <View style={styles.timerButtonIconCircle}>
              <TimerIcon width={20} height={20} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.timerButtonTitle}>
                {remainingSeconds > 0
                  ? isTimerRunning
                    ? tr("Timer running")
                    : tr("Timer paused")
                  : tr("Set Timer")}
              </Text>
              <Text style={styles.timerButtonSubtitle}>
                {remainingSeconds > 0
                  ? `${formatRemaining(remainingSeconds)} restantes`
                  : `Opcional: ${suggestedMealMinutes} min total`}
              </Text>
            </View>
          </View>
          <PlayIcon width={22} height={22} color="#34C759" />
        </TouchableOpacity>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.backStepButton, !canGoBack && styles.disabledButton]}
          onPress={goToPreviousStep}
          activeOpacity={0.85}
          disabled={!canGoBack}
        >
          <BackArrowIcon width={24} height={24} color="#6B7280" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.nextStepButton}
          onPress={goToNextStep}
          activeOpacity={0.85}
        >
          <View style={styles.nextStepContent}>
            <Text style={styles.nextStepText}>
              {canGoNext ? tr("Next Step") : tr("Completed")}
            </Text>
            {canGoNext ? (
              <ArrowRightIcon width={28} height={28} color="#FAFAF9" />
            ) : null}
          </View>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAF9",
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FAFAF9",
  },
  headerIconButton: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  headerIconButtonPlaceholder: {
    width: 40,
    height: 40,
  },
  headerCenter: {
    flex: 1,
    paddingHorizontal: 16,
  },
  stepCounterText: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: "700",
    color: "#4B5563",
    marginBottom: 8,
  },
  stepProgressRow: {
    flexDirection: "row",
    gap: 6,
  },
  progressSegment: {
    flex: 1,
    height: 6,
    borderRadius: 9999,
    backgroundColor: "#E5E7EB",
  },
  progressSegmentActive: {
    backgroundColor: "#34C759",
  },
  fixedTimerBanner: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#D1FAE5",
    backgroundColor: "#ECFDF3",
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  fixedTimerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  fixedTimerText: {
    color: "#065F46",
    fontWeight: "600",
    fontSize: 14,
  },
  fixedTimerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  fixedTimerActionText: {
    color: "#059669",
    fontSize: 13,
    fontWeight: "700",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  mediaCard: {
    marginTop: 8,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    position: "relative",
  },
  mediaImage: {
    width: "100%",
    height: 170,
  },
  mediaPlaceholder: {
    backgroundColor: "#E5E7EB",
  },
  playOverlay: {
    position: "absolute",
    width: 64,
    height: 64,
    borderRadius: 9999,
    backgroundColor: "rgba(255,255,255,0.85)",
    top: "50%",
    left: "50%",
    marginLeft: -32,
    marginTop: -32,
    alignItems: "center",
    justifyContent: "center",
  },
  stepTitle: {
    marginTop: 24,
    fontSize: 42,
    lineHeight: 48,
    fontWeight: "700",
    color: "#1F2925",
  },
  stepDescription: {
    marginTop: 12,
    fontSize: 20,
    lineHeight: 34,
    color: "#1F2925",
  },
  recipeName: {
    marginTop: 10,
    fontSize: 16,
    lineHeight: 22,
    color: "#6B7280",
    fontWeight: "500",
  },
  ingredientsCard: {
    marginTop: 28,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F5F5F4",
    padding: 16,
  },
  ingredientsTitle: {
    color: "#6B7280",
    fontSize: 14,
    fontWeight: "700",
    letterSpacing: 0.8,
  },
  ingredientsList: {
    marginTop: 12,
    gap: 10,
  },
  ingredientItem: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
  },
  ingredientName: {
    fontSize: 18,
    lineHeight: 26,
    color: "#1F2925",
    fontWeight: "600",
  },
  ingredientQuantity: {
    marginTop: 4,
    fontSize: 16,
    lineHeight: 24,
    color: "#6B7280",
  },
  timerButton: {
    marginTop: 20,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#BBF7D0",
    backgroundColor: "#E8F6EB",
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  timerButtonLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  timerButtonIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 9999,
    backgroundColor: "#34C759",
    alignItems: "center",
    justifyContent: "center",
  },
  timerButtonTitle: {
    color: "#34C759",
    fontSize: 18,
    lineHeight: 26,
    fontWeight: "700",
  },
  timerButtonSubtitle: {
    marginTop: 2,
    color: "#1F2925",
    fontSize: 14,
    lineHeight: 20,
  },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 32,
    flexDirection: "row",
    gap: 10,
  },
  backStepButton: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  nextStepButton: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: "#34C759",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    shadowColor: "#34C759",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 8,
  },
  nextStepContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  nextStepText: {
    fontSize: 17,
    lineHeight: 24,
    color: "#FFFFFF",
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.55,
  },
});
