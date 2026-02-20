import React, { useState } from "react";
import {
    LayoutChangeEvent,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

export type ContextMenuOption = {
  label: string;
  tooltip?: string;
  onPress: () => void;
};

interface ContextMenuProps {
  trigger: React.ReactNode;
  options: ContextMenuOption[];
}

const MENU_WIDTH = 280;
const MENU_OFFSET = 4;

export function ContextMenu({ trigger, options }: ContextMenuProps) {
  const [open, setOpen] = useState(false);
  const [layout, setLayout] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const onLayout = (e: LayoutChangeEvent) => {
    const { x, y, width, height } = e.nativeEvent.layout;
    setLayout({ x, y, width, height });
  };

  const handleTriggerPress = () => setOpen((o) => !o);

  const handleOptionPress = (opt: ContextMenuOption) => {
    opt.onPress();
    setOpen(false);
  };

  const showMenu = open && layout && layout.height > 0 && options.length > 0;

  return (
    <View style={styles.wrapper} collapsable={false}>
      <TouchableOpacity
        onPress={handleTriggerPress}
        onLayout={onLayout}
        activeOpacity={0.7}
        style={styles.trigger}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
      >
        {trigger}
      </TouchableOpacity>
      {showMenu && (
        <View
          style={[
            styles.menu,
            {
              position: "absolute",
              top: layout!.y + layout!.height + MENU_OFFSET,
              left: layout!.x,
            },
          ]}
        >
          {options.map((opt) => (
            <TouchableOpacity
              key={opt.label}
              style={styles.option}
              onPress={() => handleOptionPress(opt)}
              activeOpacity={0.7}
            >
              <Text style={styles.optionTitle}>{opt.label}</Text>
              {opt.tooltip ? (
                <Text style={styles.tooltip}>{opt.tooltip}</Text>
              ) : null}
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    overflow: "visible",
  },
  trigger: {},
  menu: {
    width: MENU_WIDTH,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 9999,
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
