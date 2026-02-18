import React, { useEffect, useRef } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import type { OwlMood, OwlAccessory } from "../lib/types";
import { Colors } from "../lib/theme";

interface Props {
  mood: OwlMood;
  accessory?: OwlAccessory;
  size?: number;
  animate?: boolean;
}

const MOOD_EYES: Record<OwlMood, string> = {
  reading: "◉ ◉",
  happy: "◉ ◉",
  sleepy: "— —",
  sad: "◠ ◠",
  excited: "★ ★",
};

const MOOD_BEAK: Record<OwlMood, string> = {
  reading: "▾",
  happy: "▴",
  sleepy: "▾",
  sad: "⌣",
  excited: "▴",
};

const MOOD_COLOR: Record<OwlMood, string> = {
  reading: "#D4A574",
  happy: "#C9A96E",
  sleepy: "#B8966E",
  sad: "#7A5C40",
  excited: "#8B6914",
};

const ACCESSORY_EMOJI: Partial<Record<OwlAccessory, string>> = {
  "detective-hat": "🕵️",
  "space-helmet": "🪐",
  "bow-tie": "🎀",
  "wizard-hat": "🧙",
  "crown": "👑",
  "glasses": "🤓",
  "monocle": "🧐",
  "scarf": "🧣",
};

const MOOD_ANIMATION: Record<OwlMood, { type: "bob" | "shake" | "pulse" | "none" }> = {
  reading: { type: "bob" },
  happy: { type: "bob" },
  sleepy: { type: "pulse" },
  sad: { type: "none" },
  excited: { type: "shake" },
};

export default function OwlMascot({ mood, accessory = "none", size = 120, animate = true }: Props) {
  const bobAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!animate) return;
    const animType = MOOD_ANIMATION[mood].type;

    if (animType === "bob") {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(bobAnim, { toValue: -8, duration: 800, useNativeDriver: true }),
          Animated.timing(bobAnim, { toValue: 0, duration: 800, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }

    if (animType === "pulse") {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(scaleAnim, { toValue: 0.95, duration: 1500, useNativeDriver: true }),
          Animated.timing(scaleAnim, { toValue: 1.0, duration: 1500, useNativeDriver: true }),
        ])
      );
      loop.start();
      return () => loop.stop();
    }

    if (animType === "shake") {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(shakeAnim, { toValue: 4, duration: 100, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: -4, duration: 100, useNativeDriver: true }),
          Animated.timing(shakeAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
          Animated.delay(1200),
        ])
      );
      loop.start();
      return () => loop.stop();
    }

    return undefined;
  }, [mood, animate]);

  const owlColor = MOOD_COLOR[mood];
  const scaledSize = size;
  const bodySize = scaledSize;
  const eyeSize = bodySize * 0.18;
  const fs = bodySize * 0.22;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            { translateY: bobAnim },
            { scale: scaleAnim },
            { translateX: shakeAnim },
          ],
        },
      ]}
    >
      {/* Accessory above owl */}
      {accessory !== "none" && ACCESSORY_EMOJI[accessory] && (
        <Text style={{ fontSize: bodySize * 0.28, textAlign: "center", marginBottom: -4 }}>
          {ACCESSORY_EMOJI[accessory]}
        </Text>
      )}

      {/* Owl body */}
      <View
        style={[
          styles.body,
          {
            width: bodySize,
            height: bodySize * 1.1,
            borderRadius: bodySize * 0.5,
            backgroundColor: owlColor,
          },
        ]}
      >
        {/* Belly */}
        <View
          style={[
            styles.belly,
            {
              width: bodySize * 0.55,
              height: bodySize * 0.6,
              borderRadius: bodySize * 0.3,
              backgroundColor: Colors.cream,
              top: bodySize * 0.28,
            },
          ]}
        />

        {/* Eyes */}
        <View style={[styles.eyeRow, { top: bodySize * 0.2 }]}>
          {/* Left eye */}
          <View style={[styles.eyeOuter, { width: eyeSize * 1.8, height: eyeSize * 1.8, borderRadius: eyeSize }]}>
            <View style={[styles.eyeInner, { width: eyeSize, height: eyeSize, borderRadius: eyeSize / 2 }]} />
            {mood !== "sleepy" && <View style={styles.eyeShine} />}
          </View>
          <View style={{ width: bodySize * 0.05 }} />
          {/* Right eye */}
          <View style={[styles.eyeOuter, { width: eyeSize * 1.8, height: eyeSize * 1.8, borderRadius: eyeSize }]}>
            <View style={[styles.eyeInner, { width: eyeSize, height: eyeSize, borderRadius: eyeSize / 2 }]} />
            {mood !== "sleepy" && <View style={styles.eyeShine} />}
          </View>
        </View>

        {/* Sleepy lines */}
        {mood === "sleepy" && (
          <View style={[styles.eyeRow, { top: bodySize * 0.23 }]}>
            <View style={[styles.sleepyLine, { width: eyeSize * 1.5 }]} />
            <View style={{ width: bodySize * 0.1 }} />
            <View style={[styles.sleepyLine, { width: eyeSize * 1.5 }]} />
          </View>
        )}

        {/* Beak */}
        <View style={[styles.beak, { top: bodySize * 0.45, borderLeftWidth: bodySize * 0.05, borderRightWidth: bodySize * 0.05, borderTopWidth: bodySize * 0.07 }]} />

        {/* Reading book (when in reading mood) */}
        {mood === "reading" && (
          <View style={[styles.book, { bottom: -bodySize * 0.05, width: bodySize * 0.55, height: bodySize * 0.2 }]}>
            <View style={[styles.bookLeft, { backgroundColor: Colors.deepBrown }]} />
            <View style={[styles.bookRight, { backgroundColor: Colors.midBrown }]} />
            <View style={styles.bookSpine} />
          </View>
        )}
      </View>

      {/* Ears / horns */}
      <View style={[styles.ears, { top: bodySize * -0.08, width: bodySize * 0.8 }]}>
        <View style={[styles.ear, { width: bodySize * 0.2, height: bodySize * 0.22, backgroundColor: owlColor }]} />
        <View style={[styles.ear, { width: bodySize * 0.2, height: bodySize * 0.22, backgroundColor: owlColor }]} />
      </View>

      {/* Feet */}
      <View style={styles.feet}>
        <Text style={{ fontSize: fs * 0.5 }}>🦶</Text>
        <Text style={{ fontSize: fs * 0.5 }}>🦶</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
  },
  body: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  belly: {
    position: "absolute",
    opacity: 0.7,
  },
  eyeRow: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  eyeOuter: {
    backgroundColor: "#FFF8F0",
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  eyeInner: {
    backgroundColor: "#3D2B1F",
  },
  eyeShine: {
    position: "absolute",
    top: "15%",
    right: "15%",
    width: "25%",
    height: "25%",
    backgroundColor: "#fff",
    borderRadius: 99,
  },
  sleepyLine: {
    height: 3,
    backgroundColor: "#3D2B1F",
    borderRadius: 2,
  },
  beak: {
    position: "absolute",
    width: 0,
    height: 0,
    borderLeftColor: "transparent",
    borderRightColor: "transparent",
    borderTopColor: "#8B6914",
    alignSelf: "center",
  },
  ears: {
    position: "absolute",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  ear: {
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },
  feet: {
    flexDirection: "row",
    marginTop: 2,
    gap: 8,
  },
  book: {
    position: "absolute",
    flexDirection: "row",
    borderRadius: 4,
    overflow: "hidden",
  },
  bookLeft: {
    flex: 1,
    borderRadius: 2,
  },
  bookRight: {
    flex: 1,
    borderRadius: 2,
  },
  bookSpine: {
    width: 2,
    backgroundColor: "#2D5016",
  },
});
