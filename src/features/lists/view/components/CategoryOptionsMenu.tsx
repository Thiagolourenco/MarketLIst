import React from "react";
import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useI18n } from "@/src/core/i18n";

interface CategoryOptionsMenuProps {
  visible: boolean;
  onClose: () => void;
  onRemove: () => void;
  /** 'modal' = Modal próprio (tela de detalhes). 'overlay' = View absoluta (dentro de BottomSheet). */
  variant?: "modal" | "overlay";
}

const TOOLTIP = "Remove esta categoria e seus itens da lista.";

function MenuContent({
  onClose,
  onRemove,
}: {
  onClose: () => void;
  onRemove: () => void;
}) {
  const { tr } = useI18n();
  const handleRemove = () => {
    onRemove();
    onClose();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />
      <View style={styles.centered} pointerEvents="box-none">
        <View style={styles.menu}>
          <TouchableOpacity
            style={styles.option}
            onPress={handleRemove}
            activeOpacity={0.7}
          >
            <Text style={styles.optionTitle}>{tr("Remover categoria")}</Text>
            <Text style={styles.tooltip}>{tr(TOOLTIP)}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export function CategoryOptionsMenu({
  visible,
  onClose,
  onRemove,
  variant = "modal",
}: CategoryOptionsMenuProps) {
  if (!visible) return null;

  if (variant === "overlay") {
    return (
      <View style={styles.overlay}>
        <MenuContent onClose={onClose} onRemove={onRemove} />
      </View>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <MenuContent onClose={onClose} onRemove={onRemove} />
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    elevation: 9999,
  },
  container: {
    flex: 1,
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  menu: {
    width: 280,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  option: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  optionTitle: {
    fontFamily: "Nimbus Sans",
    fontWeight: "600",
    fontSize: 16,
    lineHeight: 22,
    color: "#1F2925",
  },
  tooltip: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 13,
    lineHeight: 18,
    color: "#6B7280",
    marginTop: 4,
  },
});
