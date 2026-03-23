import { TrashIcon } from "@/src/core/ui/icons";
import { useI18n } from "@/src/core/i18n";
import React from "react";
import {
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    type ViewStyle,
} from "react-native";
import type { SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import Swipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import type { SharedValue } from "react-native-reanimated";

const DELETE_ACTION_WIDTH = 80;

interface SwipeableDeleteRowProps {
  children: React.ReactNode;
  onDelete: () => void;
  containerStyle?: ViewStyle;
  childrenContainerStyle?: ViewStyle;
}

function renderRightActions(
  _progress: SharedValue<number>,
  _translation: SharedValue<number>,
  _swipeableMethods: SwipeableMethods,
  onDelete: () => void,
  deleteLabel: string,
) {
  return (
    <View style={styles.deleteAction}>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={onDelete}
        activeOpacity={0.8}
      >
        <TrashIcon width={22} height={22} color="#FFFFFF" />
        <Text style={styles.deleteLabel}>{deleteLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}

export function SwipeableDeleteRow({
  children,
  onDelete,
  containerStyle,
  childrenContainerStyle,
}: SwipeableDeleteRowProps) {
  const { tr } = useI18n();
  const rightActions = React.useCallback(
    (
      progress: SharedValue<number>,
      translation: SharedValue<number>,
      methods: SwipeableMethods,
    ) => renderRightActions(progress, translation, methods, onDelete, tr("Remover")),
    [onDelete, tr],
  );

  return (
    <Swipeable
      renderRightActions={rightActions}
      overshootRight={false}
      rightThreshold={DELETE_ACTION_WIDTH / 2}
      containerStyle={[styles.container, containerStyle]}
      childrenContainerStyle={[
        styles.childrenContainer,
        childrenContainerStyle,
      ]}
    >
      {children}
    </Swipeable>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
  },
  childrenContainer: {
    backgroundColor: "#FFFFFF",
  },
  deleteAction: {
    width: DELETE_ACTION_WIDTH,
    backgroundColor: "#EF4444",
    justifyContent: "center",
    alignItems: "center",
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
    overflow: "hidden",
  },
  deleteButton: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  deleteLabel: {
    fontFamily: "Liberation Sans",
    fontWeight: "600",
    fontSize: 12,
    color: "#FFFFFF",
  },
});
