import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import { Colors, Radius, Spacing, Typography } from "../lib/theme";
import { setString, setBool, setNumber } from "../lib/storage";
import { DEFAULT_PET_STATE } from "../lib/pet";
import OwlMascot from "../components/OwlMascot";
import { requestPermissions } from "../lib/notifications";

const STEPS = 3;

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [owlName, setOwlName] = useState("Hoot");
  const [goalMinutes, setGoalMinutes] = useState("30");
  const [loading, setLoading] = useState(false);

  async function finish() {
    if (loading) return;
    setLoading(true);
    try {
      const name = owlName.trim() || "Hoot";
      const goal = parseInt(goalMinutes, 10) || 30;

      await setString("owlName", name);
      await setNumber("dailyGoalMinutes", goal);
      await setNumber("petXp", DEFAULT_PET_STATE.xp);
      await setNumber("petLevel", DEFAULT_PET_STATE.level);
      await setNumber("currentStreak", 0);
      await setNumber("longestStreak", 0);
      await setNumber("totalMinutesRead", 0);
      await setNumber("totalBooksCompleted", 0);
      await setNumber("wisdomPoints", 0);
      await setString("lastReadDate", "");
      await setBool("onboardingComplete", true);

      await requestPermissions();

      router.replace("/(tabs)");
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <View style={styles.stepContent}>
            <OwlMascot mood="happy" size={140} />
            <Text style={styles.title}>Meet Your Reading Buddy!</Text>
            <Text style={styles.subtitle}>
              This little owl will grow alongside your reading habit. The more you read, the happier
              and wiser your owl becomes!
            </Text>
            <View style={styles.featureList}>
              {[
                "📖  Track reading time with a cosy timer",
                "📚  Build your personal bookshelf",
                "🔥  Maintain daily reading streaks",
                "💡  Unlock fun book wisdom facts",
                "🦉  Watch your owl evolve through 10 levels!",
              ].map((f) => (
                <Text key={f} style={styles.feature}>{f}</Text>
              ))}
            </View>
          </View>
        );

      case 1:
        return (
          <View style={styles.stepContent}>
            <OwlMascot mood="excited" size={100} />
            <Text style={styles.title}>Name Your Owl</Text>
            <Text style={styles.subtitle}>
              Give your reading companion a name. You can always change it later!
            </Text>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Owl Name</Text>
              <TextInput
                style={styles.input}
                value={owlName}
                onChangeText={setOwlName}
                placeholder="Hoot"
                placeholderTextColor={Colors.textMuted}
                maxLength={20}
                autoFocus
              />
              <Text style={styles.inputHint}>🦉 "{owlName || "Hoot"}" it is!</Text>
            </View>
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <OwlMascot mood="reading" size={100} />
            <Text style={styles.title}>Set Your Daily Goal</Text>
            <Text style={styles.subtitle}>
              How many minutes would you like to read each day? Even 15 minutes makes a huge
              difference over time!
            </Text>
            <View style={styles.goalRow}>
              {[10, 15, 20, 30, 45, 60].map((min) => (
                <TouchableOpacity
                  key={min}
                  style={[styles.goalChip, goalMinutes === String(min) && styles.goalChipActive]}
                  onPress={() => setGoalMinutes(String(min))}
                >
                  <Text
                    style={[
                      styles.goalChipText,
                      goalMinutes === String(min) && styles.goalChipTextActive,
                    ]}
                  >
                    {min}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Custom (minutes)</Text>
              <TextInput
                style={styles.input}
                value={goalMinutes}
                onChangeText={(t) => setGoalMinutes(t.replace(/[^0-9]/g, ""))}
                keyboardType="numeric"
                placeholder="30"
                placeholderTextColor={Colors.textMuted}
                maxLength={3}
              />
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Progress dots */}
          <View style={styles.dots}>
            {Array.from({ length: STEPS }).map((_, i) => (
              <View key={i} style={[styles.dot, i === step && styles.dotActive]} />
            ))}
          </View>

          {renderStep()}

          {/* Navigation */}
          <View style={styles.navRow}>
            {step > 0 && (
              <TouchableOpacity style={styles.backBtn} onPress={() => setStep((s) => s - 1)}>
                <Text style={styles.backBtnText}>← Back</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.nextBtn, loading && { opacity: 0.7 }]}
              onPress={step < STEPS - 1 ? () => setStep((s) => s + 1) : finish}
              disabled={loading}
            >
              <Text style={styles.nextBtnText}>
                {step < STEPS - 1 ? "Next →" : "Start Reading! 🦉"}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scroll: {
    padding: Spacing.lg,
    paddingTop: Spacing.xl,
    flexGrow: 1,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: Spacing.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  dotActive: {
    backgroundColor: Colors.warmAmber,
    width: 24,
  },
  stepContent: {
    flex: 1,
    alignItems: "center",
    paddingBottom: Spacing.xl,
  },
  title: {
    ...Typography.displayM,
    color: Colors.deepBrown,
    textAlign: "center",
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: "center",
    lineHeight: 24,
    marginBottom: Spacing.xl,
    paddingHorizontal: Spacing.sm,
  },
  featureList: {
    alignSelf: "stretch",
    gap: Spacing.sm,
  },
  feature: {
    ...Typography.body,
    color: Colors.text,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inputGroup: {
    alignSelf: "stretch",
    marginTop: Spacing.md,
  },
  inputLabel: {
    ...Typography.captionBold,
    color: Colors.textSecondary,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    ...Typography.title,
    color: Colors.deepBrown,
    textAlign: "center",
  },
  inputHint: {
    ...Typography.caption,
    color: Colors.textMuted,
    textAlign: "center",
    marginTop: 6,
  },
  goalRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    justifyContent: "center",
    marginBottom: Spacing.md,
  },
  goalChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  goalChipActive: {
    backgroundColor: Colors.warmAmber,
    borderColor: Colors.warmAmber,
  },
  goalChipText: {
    ...Typography.bodyMed,
    color: Colors.textSecondary,
  },
  goalChipTextActive: {
    color: Colors.deepBrown,
    fontWeight: "700",
  },
  navRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
  },
  backBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: 14,
  },
  backBtnText: {
    ...Typography.bodyMed,
    color: Colors.textSecondary,
  },
  nextBtn: {
    flex: 1,
    backgroundColor: Colors.deepBrown,
    paddingVertical: 16,
    borderRadius: Radius.md,
    alignItems: "center",
  },
  nextBtnText: {
    ...Typography.subtitle,
    color: Colors.cream,
    fontWeight: "700",
  },
});
