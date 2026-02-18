import React, { useCallback, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Switch,
  Alert,
  Platform,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { Colors, Radius, Spacing, Typography } from "../../lib/theme";
import {
  getNumber,
  getString,
  setNumber,
  setString,
  getBool,
  setBool,
  resetAll,
} from "../../lib/storage";
import {
  requestPermissions,
  scheduleReadingReminder,
  cancelReadingReminder,
} from "../../lib/notifications";

const GOAL_OPTIONS = [10, 15, 20, 30, 45, 60, 90, 120];

export default function SettingsTab() {
  const [owlName, setOwlNameState] = useState("Hoot");
  const [dailyGoal, setDailyGoal] = useState(30);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderHour, setReminderHour] = useState(20);
  const [reminderMinute, setReminderMinute] = useState(0);

  useFocusEffect(
    useCallback(() => {
      loadSettings();
    }, [])
  );

  async function loadSettings() {
    const name = (await getString("owlName")) ?? "Hoot";
    setOwlNameState(name);

    const goal = await getNumber("dailyGoalMinutes", 30);
    setDailyGoal(goal);

    const remEnabled = await getBool("reminderEnabled", false);
    setReminderEnabled(remEnabled);

    const remTime = (await getString("reminderTime")) ?? "20:00";
    const [h, m] = remTime.split(":").map(Number);
    setReminderHour(h || 20);
    setReminderMinute(m || 0);
  }

  async function handleToggleReminder(val: boolean) {
    setReminderEnabled(val);
    await setBool("reminderEnabled", val);
    if (val) {
      const granted = await requestPermissions();
      if (!granted) {
        Alert.alert(
          "Permissions needed",
          "Please enable notifications in your device settings to receive reading reminders."
        );
        setReminderEnabled(false);
        await setBool("reminderEnabled", false);
        return;
      }
      const id = await scheduleReadingReminder(reminderHour, reminderMinute);
      await setString("reminderNotificationId", id);
    } else {
      await cancelReadingReminder();
    }
  }

  async function handleGoalChange(mins: number) {
    setDailyGoal(mins);
    await setNumber("dailyGoalMinutes", mins);
  }

  function handleReminderTimeChange(direction: "hour" | "minute", delta: number) {
    if (direction === "hour") {
      const newH = (reminderHour + delta + 24) % 24;
      setReminderHour(newH);
      updateReminder(newH, reminderMinute);
    } else {
      const newM = (reminderMinute + delta + 60) % 60;
      setReminderMinute(newM);
      updateReminder(reminderHour, newM);
    }
  }

  async function updateReminder(h: number, m: number) {
    const timeStr = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    await setString("reminderTime", timeStr);
    if (reminderEnabled) {
      await scheduleReadingReminder(h, m);
    }
  }

  async function handleReset() {
    Alert.alert(
      "Reset everything?",
      "This will delete all your reading data, books, and Hoot's progress. This cannot be undone!",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Reset",
          style: "destructive",
          onPress: async () => {
            await cancelReadingReminder();
            await resetAll();
            Alert.alert("Reset complete", "The app has been reset. Restart to complete setup.");
          },
        },
      ]
    );
  }

  const timeLabel = `${String(reminderHour).padStart(2, "0")}:${String(reminderMinute).padStart(2, "0")}`;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.headerSub}>Preferences</Text>
        <Text style={styles.headerTitle}>⚙️ Settings</Text>

        {/* Daily goal */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📅 Daily Reading Goal</Text>
          <View style={styles.goalGrid}>
            {GOAL_OPTIONS.map((mins) => (
              <TouchableOpacity
                key={mins}
                style={[styles.goalChip, dailyGoal === mins && styles.goalChipActive]}
                onPress={() => handleGoalChange(mins)}
              >
                <Text
                  style={[
                    styles.goalChipText,
                    dailyGoal === mins && styles.goalChipTextActive,
                  ]}
                >
                  {mins}m
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.settingHint}>
            Current goal: {dailyGoal} minutes per day
          </Text>
        </View>

        {/* Reminder */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔔 Daily Reading Reminder</Text>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Enable Reminder</Text>
            <Switch
              value={reminderEnabled}
              onValueChange={handleToggleReminder}
              trackColor={{ false: Colors.border, true: Colors.warmAmber }}
              thumbColor={reminderEnabled ? Colors.deepBrown : Colors.textMuted}
            />
          </View>

          {reminderEnabled && (
            <View style={styles.timePicker}>
              <Text style={styles.timePickerLabel}>Reminder time</Text>
              <View style={styles.timePickerRow}>
                {/* Hour */}
                <View style={styles.timeUnit}>
                  <TouchableOpacity onPress={() => handleReminderTimeChange("hour", 1)}>
                    <Text style={styles.timeArrow}>▲</Text>
                  </TouchableOpacity>
                  <Text style={styles.timeValue}>{String(reminderHour).padStart(2, "0")}</Text>
                  <TouchableOpacity onPress={() => handleReminderTimeChange("hour", -1)}>
                    <Text style={styles.timeArrow}>▼</Text>
                  </TouchableOpacity>
                </View>
                <Text style={styles.timeSep}>:</Text>
                {/* Minute */}
                <View style={styles.timeUnit}>
                  <TouchableOpacity onPress={() => handleReminderTimeChange("minute", 5)}>
                    <Text style={styles.timeArrow}>▲</Text>
                  </TouchableOpacity>
                  <Text style={styles.timeValue}>{String(reminderMinute).padStart(2, "0")}</Text>
                  <TouchableOpacity onPress={() => handleReminderTimeChange("minute", -5)}>
                    <Text style={styles.timeArrow}>▼</Text>
                  </TouchableOpacity>
                </View>
              </View>
              <Text style={styles.settingHint}>
                🦉 Hoot will remind you to read at {timeLabel} every day!
              </Text>
            </View>
          )}
        </View>

        {/* About */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📖 About Read Buddy</Text>
          <View style={styles.aboutCard}>
            <Text style={styles.aboutText}>
              Read Buddy helps you build a consistent reading habit through your adorable
              owl companion, Hoot. The more you read, the happier and wiser Hoot becomes!
            </Text>
            <View style={styles.versionRow}>
              <Text style={styles.versionText}>Version 1.0.0</Text>
              <Text style={styles.versionText}>Bundle: com.marcvallverdu.readbuddy</Text>
            </View>
          </View>
        </View>

        {/* Genre accessories guide */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🦉 Genre Accessories</Text>
          <Text style={styles.settingHint}>
            Hoot wears different accessories based on your current book's genre!
          </Text>
          <View style={styles.accessoryList}>
            {[
              ["Mystery", "🕵️ Detective Hat"],
              ["Sci-Fi", "🚀 Space Helmet"],
              ["Romance", "🎀 Bow Tie"],
              ["Fantasy", "🧙 Wizard Hat"],
              ["Biography", "🧐 Monocle"],
              ["History", "👑 Crown"],
              ["Self-Help", "🤓 Glasses"],
              ["Non-Fiction", "🧣 Cosy Scarf"],
            ].map(([genre, acc]) => (
              <View key={genre} style={styles.accessoryRow}>
                <Text style={styles.accessoryGenre}>{genre}</Text>
                <Text style={styles.accessoryLabel}>{acc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Danger zone */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: Colors.error }]}>⚠️ Danger Zone</Text>
          <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
            <Text style={styles.resetBtnText}>Reset All Data</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  scroll: { padding: Spacing.lg, paddingTop: Spacing.md, paddingBottom: 100 },
  headerSub: { ...Typography.caption, color: Colors.textMuted, textTransform: "uppercase", letterSpacing: 0.5 },
  headerTitle: { ...Typography.displayM, color: Colors.deepBrown, marginBottom: Spacing.lg },
  section: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: { ...Typography.bodyMed, color: Colors.deepBrown, fontWeight: "700", marginBottom: Spacing.md },
  goalGrid: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, marginBottom: Spacing.sm },
  goalChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
    backgroundColor: Colors.background,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  goalChipActive: { backgroundColor: Colors.warmAmber, borderColor: Colors.warmAmber },
  goalChipText: { ...Typography.bodyMed, color: Colors.textSecondary },
  goalChipTextActive: { color: Colors.deepBrown, fontWeight: "700" },
  settingHint: { ...Typography.caption, color: Colors.textMuted, lineHeight: 20 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: Spacing.sm },
  rowLabel: { ...Typography.bodyMed, color: Colors.text },
  timePicker: { marginTop: Spacing.sm, alignItems: "center" },
  timePickerLabel: { ...Typography.captionBold, color: Colors.textMuted, marginBottom: Spacing.sm },
  timePickerRow: { flexDirection: "row", alignItems: "center", gap: Spacing.lg, marginBottom: Spacing.sm },
  timeUnit: { alignItems: "center", gap: 4 },
  timeArrow: { ...Typography.title, color: Colors.warmAmber, paddingHorizontal: 12 },
  timeValue: { ...Typography.displayM, color: Colors.deepBrown, fontVariant: ["tabular-nums"] },
  timeSep: { ...Typography.displayM, color: Colors.deepBrown },
  aboutCard: { gap: Spacing.sm },
  aboutText: { ...Typography.body, color: Colors.textSecondary, lineHeight: 24 },
  versionRow: { gap: 4 },
  versionText: { ...Typography.micro, color: Colors.textMuted },
  accessoryList: { gap: Spacing.sm, marginTop: Spacing.sm },
  accessoryRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  accessoryGenre: { ...Typography.bodyMed, color: Colors.text },
  accessoryLabel: { ...Typography.body, color: Colors.textSecondary },
  resetBtn: {
    backgroundColor: Colors.error + "15",
    borderWidth: 1,
    borderColor: Colors.error,
    borderRadius: Radius.md,
    paddingVertical: 14,
    alignItems: "center",
  },
  resetBtnText: { ...Typography.bodyMed, color: Colors.error, fontWeight: "700" },
});
