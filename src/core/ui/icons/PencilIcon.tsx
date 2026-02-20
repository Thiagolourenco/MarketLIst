import React from "react";
import Svg, { Path } from "react-native-svg";

interface PencilIconProps {
  width?: number;
  height?: number;
  color?: string;
}

export function PencilIcon({
  width = 14,
  height = 14,
  color = "#6B7280",
}: PencilIconProps) {
  return (
    <Svg width={width} height={height} viewBox="0 0 14 14" fill="none">
      <Path
        d="M9.5 2.5L11.5 4.5M2 12L2.5 11.5L10 4L10.5 4.5L3 12H2Z"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M8 4L10 6"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
