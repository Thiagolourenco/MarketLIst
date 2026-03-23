import { Button } from "@/src/core/ui";
import { useI18n } from "@/src/core/i18n";
import { BackArrowIcon } from "@/src/core/ui/icons";
import { callGeminiForPhotoRecipe, PhotoRecipe } from "@/src/features/recipes/data/generateRecipeFromPhoto";
import { CameraCapturedPicture, CameraView, useCameraPermissions } from "expo-camera";
import * as FileSystem from "expo-file-system";
import { Image } from "expo-image";
import { router } from "expo-router";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type FlowStep = "camera" | "preview" | "result";

function getMimeTypeFromUri(uri: string | undefined): string {
  if (!uri) return "image/jpeg";
  const lower = uri.toLowerCase();
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

async function ensureBase64(photo: CameraCapturedPicture): Promise<string> {
  if (photo.base64?.trim()) return photo.base64;
  return FileSystem.readAsStringAsync(photo.uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
}

export function PhotoRecipeView() {
  const { tr } = useI18n();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView | null>(null);
  const hasRequestedPermissionRef = useRef(false);
  const hasShownSettingsAlertRef = useRef(false);

  const [flowStep, setFlowStep] = useState<FlowStep>("camera");
  const [photo, setPhoto] = useState<CameraCapturedPicture | null>(null);
  const [generatedRecipe, setGeneratedRecipe] = useState<PhotoRecipe | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const isPermissionGranted = permission?.granted === true;
  const ingredients = useMemo(() => generatedRecipe?.ingredients ?? [], [generatedRecipe]);
  const steps = useMemo(() => generatedRecipe?.steps ?? [], [generatedRecipe]);

  useEffect(() => {
    if (!permission || permission.granted) return;

    if (permission.canAskAgain && !hasRequestedPermissionRef.current) {
      hasRequestedPermissionRef.current = true;
      requestPermission().catch(() => {
        Alert.alert(tr("Erro"), tr("Nao foi possivel solicitar permissao da camera."));
      });
      return;
    }

    if (!permission.canAskAgain && !hasShownSettingsAlertRef.current) {
      hasShownSettingsAlertRef.current = true;
      Alert.alert(
        tr("Permissao da camera desativada"),
        tr("Ative a camera nos ajustes do aparelho para tirar foto dos alimentos."),
        [
          { text: tr("Voltar"), style: "cancel", onPress: () => router.back() },
          { text: tr("Abrir ajustes"), onPress: () => Linking.openSettings() },
        ],
      );
    }
  }, [permission, requestPermission]);

  const handleTakePhoto = async () => {
    try {
      const captured = await cameraRef.current?.takePictureAsync({
        quality: 0.7,
        base64: true,
        shutterSound: false,
      });

      if (!captured?.uri || !captured.base64) {
        Alert.alert(tr("Nao foi possivel capturar"), tr("Tente novamente."));
        return;
      }

      setPhoto(captured);
      setFlowStep("preview");
    } catch {
      Alert.alert(tr("Erro na camera"), tr("Nao foi possivel tirar a foto."));
    }
  };

  const handleRetakePhoto = () => {
    setPhoto(null);
    setGeneratedRecipe(null);
    setFlowStep("camera");
  };

  const handleGenerateRecipe = async () => {
    if (!photo?.uri) return;

    setIsGenerating(true);
    try {
      const base64Image = await ensureBase64(photo);
      console.log("[PhotoRecipeView] submit photo", {
        mimeType: getMimeTypeFromUri(photo.uri),
        hasBase64: !!base64Image,
        base64Size: base64Image.length,
        uri: photo.uri,
      });
      const recipe = await callGeminiForPhotoRecipe(
        base64Image,
        getMimeTypeFromUri(photo.uri),
      );
      setGeneratedRecipe(recipe);
      setFlowStep("result");
    } catch (error) {
      console.log("[PhotoRecipeView] generate error", {
        message: error instanceof Error ? error.message : String(error),
        error,
      });
      const message = error instanceof Error ? error.message : tr("Erro inesperado ao gerar receita.");
      Alert.alert(tr("Falha ao gerar receita"), message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartCooking = () => {
    if (!generatedRecipe) return;

    router.push({
      pathname: "/(app)/recipe/cook/from-photo",
      params: {
        recipeName: generatedRecipe.title,
        prepTimeMinutes: String(generatedRecipe.prepTimeMinutes ?? 30),
        steps: JSON.stringify(generatedRecipe.steps.map((step) => step.description)),
        ingredients: JSON.stringify(generatedRecipe.ingredients),
        imageUrl: photo?.uri ?? "",
      },
    });
  };

  if (!permission) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#34C759" />
      </SafeAreaView>
    );
  }

  if (!isPermissionGranted) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color="#34C759" />
        <Text style={styles.centeredLabel}>{tr("Solicitando permissao da camera...")}</Text>
      </SafeAreaView>
    );
  }

  if (flowStep === "camera") {
    return (
      <View style={styles.fullscreenContainer}>
        <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="back" />

        <SafeAreaView style={styles.cameraOverlay}>
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.topBarButton} onPress={() => router.back()}>
              <BackArrowIcon width={22} height={22} color="#FFFFFF" />
            </TouchableOpacity>
            <Text style={styles.topBarTitle}>{tr("Foto dos alimentos")}</Text>
            <View style={styles.topBarPlaceholder} />
          </View>

          <View style={styles.captureArea}>
            <TouchableOpacity style={styles.captureOuterButton} onPress={handleTakePhoto}>
              <View style={styles.captureInnerButton} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  if (flowStep === "preview" && photo?.uri) {
    return (
      <SafeAreaView style={styles.previewContainer} edges={["top", "bottom"]}>
        <View style={styles.previewHeader}>
          <TouchableOpacity style={styles.previewBackButton} onPress={handleRetakePhoto}>
            <BackArrowIcon width={22} height={22} color="#0F172A" />
          </TouchableOpacity>
          <Text style={styles.previewTitle}>{tr("Confirmar foto")}</Text>
          <View style={styles.topBarPlaceholder} />
        </View>

        <Image source={{ uri: photo.uri }} style={styles.previewImage} contentFit="cover" />

        <View style={styles.previewActions}>
          <Button title={tr("Tirar novamente")} variant="secondary" onPress={handleRetakePhoto} />
          <Button
            title={tr("Usar esta foto")}
            onPress={handleGenerateRecipe}
            activeIndicator={isGenerating}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.resultContainer} edges={["top", "bottom"]}>
      <View style={styles.resultHeader}>
        <TouchableOpacity style={styles.previewBackButton} onPress={handleRetakePhoto}>
          <BackArrowIcon width={22} height={22} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.previewTitle}>{tr("Prato do dia")}</Text>
        <View style={styles.topBarPlaceholder} />
      </View>

      <ScrollView contentContainerStyle={styles.resultContent} showsVerticalScrollIndicator={false}>
        <Image source={{ uri: photo?.uri }} style={styles.resultImage} contentFit="cover" />

        <View style={styles.recipeCard}>
          <Text style={styles.recipeTitle}>{generatedRecipe?.title}</Text>
          {generatedRecipe?.summary ? (
            <Text style={styles.recipeSummary}>{generatedRecipe.summary}</Text>
          ) : null}
          <Text style={styles.prepTime}>
            {tr("Tempo estimado:")} {generatedRecipe?.prepTimeMinutes ?? 30} min
          </Text>

          {generatedRecipe?.aiTip ? (
            <View style={styles.tipCard}>
              <Text style={styles.tipTitle}>{tr("Dica da IA")}</Text>
              <Text style={styles.tipText}>{generatedRecipe.aiTip}</Text>
            </View>
          ) : null}

          <Text style={styles.sectionTitle}>{tr("Ingredientes")}</Text>
          {ingredients.map((ingredient, index) => (
            <View key={`${ingredient.name}-${index}`} style={styles.listRow}>
              <Text style={styles.listPrimary}>{ingredient.name}</Text>
              <Text style={styles.listSecondary}>{ingredient.quantity ?? ""}</Text>
            </View>
          ))}

          <Text style={[styles.sectionTitle, styles.stepsSpacing]}>{tr("Modo de preparo")}</Text>
          {steps.map((step) => (
            <Text key={step.stepNumber} style={styles.stepText}>
              {step.stepNumber}. {step.description}
            </Text>
          ))}

          <View style={styles.startCookingButtonWrap}>
            <Button title={tr("Iniciar receita")} onPress={handleStartCooking} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fullscreenContainer: {
    flex: 1,
    backgroundColor: "#000000",
  },
  cameraOverlay: {
    flex: 1,
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 28,
  },
  topBar: {
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  topBarButton: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: "rgba(0,0,0,0.4)",
    alignItems: "center",
    justifyContent: "center",
  },
  topBarTitle: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  topBarPlaceholder: {
    width: 40,
  },
  captureArea: {
    alignItems: "center",
  },
  captureOuterButton: {
    width: 84,
    height: 84,
    borderRadius: 42,
    borderWidth: 4,
    borderColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  captureInnerButton: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: "#FFFFFF",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FAFAF9",
  },
  centeredLabel: {
    marginTop: 10,
    fontSize: 14,
    color: "#64748B",
  },
  previewContainer: {
    flex: 1,
    backgroundColor: "#FAFAF9",
    paddingHorizontal: 20,
  },
  previewHeader: {
    marginTop: 8,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  previewBackButton: {
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  previewTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#0F172A",
  },
  previewImage: {
    width: "100%",
    flex: 1,
    borderRadius: 20,
    backgroundColor: "#E5E7EB",
  },
  previewActions: {
    gap: 10,
    paddingVertical: 16,
  },
  resultContainer: {
    flex: 1,
    backgroundColor: "#FAFAF9",
    paddingHorizontal: 20,
  },
  resultHeader: {
    marginTop: 8,
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  resultContent: {
    paddingBottom: 24,
    gap: 16,
  },
  resultImage: {
    width: "100%",
    height: 180,
    borderRadius: 20,
    backgroundColor: "#E5E7EB",
  },
  recipeCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    padding: 16,
  },
  recipeTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#0F172A",
  },
  recipeSummary: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    color: "#475569",
  },
  prepTime: {
    marginTop: 10,
    fontSize: 14,
    fontWeight: "600",
    color: "#16A34A",
  },
  tipCard: {
    marginTop: 14,
    borderRadius: 12,
    backgroundColor: "#E8F8EB",
    borderWidth: 1,
    borderColor: "#DCFCE7",
    padding: 12,
    gap: 4,
  },
  tipTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: "#16A34A",
  },
  tipText: {
    fontSize: 14,
    lineHeight: 20,
    color: "#14532D",
  },
  sectionTitle: {
    marginTop: 16,
    fontSize: 17,
    fontWeight: "700",
    color: "#0F172A",
  },
  listRow: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#F1F5F9",
    paddingBottom: 10,
    gap: 12,
  },
  listPrimary: {
    flex: 1,
    fontSize: 15,
    color: "#0F172A",
  },
  listSecondary: {
    fontSize: 14,
    color: "#64748B",
  },
  stepsSpacing: {
    marginBottom: 8,
  },
  stepText: {
    marginBottom: 10,
    fontSize: 15,
    lineHeight: 22,
    color: "#334155",
  },
  startCookingButtonWrap: {
    marginTop: 12,
  },
});
