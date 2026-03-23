import { Button, Input } from "@/src/core/ui";
import { useI18n } from "@/src/core/i18n";
import {
  BackArrowIcon,
  EmailIcon,
  PencilIcon,
  ProfileIcon,
} from "@/src/core/ui/icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface EditProfileViewProps {
  name: string;
  email: string;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
  onSave: (name: string) => Promise<boolean>;
}

export function EditProfileView({
  name,
  email,
  isLoading,
  isSaving,
  error,
  onSave,
}: EditProfileViewProps) {
  const { tr } = useI18n();
  const [localName, setLocalName] = useState(name);

  React.useEffect(() => {
    setLocalName(name);
  }, [name]);

  const handleSave = async () => {
    const ok = await onSave(localName);
    if (ok) router.back();
  };

  return (
    <View style={styles.container}>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <BackArrowIcon width={24} height={24} color="#1F2925" />
          </TouchableOpacity>
          <Text style={styles.title}>{tr("Edit Profile")}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.keyboardView}
        >
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.avatarSection}>
              <View style={styles.avatarWrapper}>
                <View style={styles.avatarPlaceholder}>
                  <ProfileIcon width={48} height={48} color="#6B7280" />
                </View>
                <TouchableOpacity
                  style={styles.editPhotoButton}
                  activeOpacity={0.7}
                  onPress={() => {
                    /* Profile photo coming soon */
                  }}
                >
                  <PencilIcon width={12} height={12} color="#6B7280" />
                </TouchableOpacity>
              </View>
              <Text style={styles.avatarHint}>{tr("Toque no lápis para editar a foto")}</Text>
            </View>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <Input
              label={tr("Name")}
              value={localName}
              onChangeText={setLocalName}
              placeholder={tr("Your name")}
              leftIcon={<ProfileIcon width={20} height={20} color="#6B7280" />}
              editable={!isLoading}
              autoCapitalize="words"
            />

            <Input
              label={tr("Email")}
              value={email}
              placeholder={tr("Email")}
              editable={false}
              leftIcon={<EmailIcon width={20} height={20} color="#9CA3AF" />}
            />

            <Text style={styles.emailHint}>
              {tr("Email cannot be changed. Contact support if needed.")}
            </Text>

            <Button
              title={isSaving ? tr("Saving…") : tr("Save")}
              onPress={handleSave}
              disabled={isLoading || isSaving}
              activeIndicator={isSaving}
              style={styles.saveButton}
            />
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontFamily: "Nimbus Sans",
    fontWeight: "700",
    fontSize: 18,
    lineHeight: 24,
    color: "#1F2937",
    textAlign: "center",
  },
  headerSpacer: {
    width: 40,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 48,
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: 32,
  },
  avatarWrapper: {
    position: "relative",
  },
  avatarPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  editPhotoButton: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#E5E7EB",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarHint: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 8,
  },
  errorBox: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#FEE2E2",
    marginBottom: 16,
  },
  errorText: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 14,
    color: "#DC2626",
  },
  emailHint: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: -8,
    marginBottom: 24,
  },
  saveButton: {
    marginTop: 8,
  },
});
