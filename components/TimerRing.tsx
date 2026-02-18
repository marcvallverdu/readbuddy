import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors, Typography } from "../lib/theme";
import { formatTime } from "../lib/timer";

interface Props {
  elapsedSeconds: number;
  goalSeconds: number;
  isRunning: boolean;
  size?: number;
}

export default function TimerRing({ elapsedSeconds, goalSeconds, isRunning, size = 220 }: Props) {
  const progress = goalSeconds > 0 ? Math.min(1, elapsedSeconds / goalSeconds) : 0;
  const strokeWidth = size * 0.055;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const center = size / 2;

  // SVG-like arc using a simple visual approach with borders
  // Since we can't use SVG in RN without a library, we'll use a creative CSS approach
  const arcDegrees = progress * 360;

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {/* Outer ring (track) */}
      <View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: Colors.border,
          },
        ]}
      />

      {/* Progress arc overlay using rotating views */}
      <ArcProgress progress={progress} size={size} strokeWidth={strokeWidth} />

      {/* Center content */}
      <View style={styles.center}>
        <Text style={[styles.timeText, { fontSize: size * 0.17 }]}>
          {formatTime(elapsedSeconds)}
        </Text>
        <Text style={[styles.statusText, { fontSize: size * 0.065 }]}>
          {isRunning ? "📖 Reading..." : elapsedSeconds > 0 ? "⏸ Paused" : "Tap to start"}
        </Text>
        {goalSeconds > 0 && (
          <Text style={[styles.goalText, { fontSize: size * 0.055 }]}>
            Goal: {formatTime(goalSeconds)}
          </Text>
        )}
      </View>
    </View>
  );
}

function ArcProgress({
  progress,
  size,
  strokeWidth,
}: {
  progress: number;
  size: number;
  strokeWidth: number;
}) {
  const degrees = progress * 360;
  const color = progress >= 1 ? Colors.forestGreen : Colors.warmAmber;

  if (degrees <= 0) return null;

  // Render progress as two half-circle clips
  const half1Rotation = Math.min(degrees, 180);
  const half2Rotation = Math.max(0, degrees - 180);

  return (
    <View style={[StyleSheet.absoluteFillObject, { borderRadius: size / 2, overflow: "hidden" }]}>
      {/* Left half */}
      <View style={[styles.halfCircleContainer, { left: 0 }]}>
        <View
          style={[
            styles.halfCircle,
            {
              width: size / 2,
              height: size,
              borderTopLeftRadius: size / 2,
              borderBottomLeftRadius: size / 2,
              borderColor: color,
              borderRightWidth: 0,
              borderWidth: strokeWidth,
              transform: [{ rotate: `${Math.min(degrees - 180, 0)}deg` }],
              opacity: degrees > 180 ? 1 : 0,
            },
          ]}
        />
      </View>
      {/* Right half */}
      <View style={[styles.halfCircleContainer, { right: 0 }]}>
        <View
          style={[
            styles.halfCircle,
            {
              width: size / 2,
              height: size,
              borderTopRightRadius: size / 2,
              borderBottomRightRadius: size / 2,
              borderColor: color,
              borderLeftWidth: 0,
              borderWidth: strokeWidth,
              transform: [{ rotate: `${half1Rotation - 180}deg` }],
              opacity: degrees > 0 ? 1 : 0,
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  ring: {
    position: "absolute",
  },
  halfCircleContainer: {
    position: "absolute",
    top: 0,
    bottom: 0,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  halfCircle: {
    position: "absolute",
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
    zIndex: 10,
  },
  timeText: {
    fontWeight: "800",
    color: Colors.deepBrown,
    letterSpacing: -1,
  },
  statusText: {
    color: Colors.textSecondary,
    fontWeight: "500",
    marginTop: 4,
  },
  goalText: {
    color: Colors.textMuted,
    marginTop: 2,
  },
});
