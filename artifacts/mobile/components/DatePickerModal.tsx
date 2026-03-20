import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Colors from "@/constants/colors";

export type DateRange = {
  departure: Date | null;
  returnDate: Date | null;
};

type DatePickerModalProps = {
  visible: boolean;
  onClose: () => void;
  onConfirm: (range: DateRange) => void;
  initialRange?: DateRange;
};

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
}

function isBetween(date: Date, start: Date, end: Date) {
  return date > start && date < end;
}

function startOfDay(d: Date) {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function DatePickerModal({ visible, onClose, onConfirm, initialRange }: DatePickerModalProps) {
  const insets = useSafeAreaInsets();
  const today = startOfDay(new Date());

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [departure, setDeparture] = useState<Date | null>(initialRange?.departure ?? null);
  const [returnDate, setReturnDate] = useState<Date | null>(initialRange?.returnDate ?? null);
  const [selecting, setSelecting] = useState<"departure" | "return">("departure");

  const goMonth = (delta: number) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m > 11) { m = 0; y++; }
    if (m < 0) { m = 11; y--; }
    setViewMonth(m);
    setViewYear(y);
  };

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const handleDayPress = (day: number) => {
    Haptics.selectionAsync();
    const selected = startOfDay(new Date(viewYear, viewMonth, day));
    if (selected < today) return;

    if (selecting === "departure") {
      setDeparture(selected);
      setReturnDate(null);
      setSelecting("return");
    } else {
      if (departure && selected <= departure) {
        setDeparture(selected);
        setReturnDate(null);
        setSelecting("return");
      } else {
        setReturnDate(selected);
        setSelecting("departure");
      }
    }
  };

  const handleClear = () => {
    setDeparture(null);
    setReturnDate(null);
    setSelecting("departure");
  };

  const handleConfirm = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onConfirm({ departure, returnDate });
    onClose();
  };

  const formatDate = (d: Date | null) =>
    d ? `${MONTHS[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}` : null;

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const isDisabled = (day: number) => {
    const d = startOfDay(new Date(viewYear, viewMonth, day));
    return d < today;
  };

  const isDeparture = (day: number) => {
    if (!departure) return false;
    return isSameDay(new Date(viewYear, viewMonth, day), departure);
  };

  const isReturn = (day: number) => {
    if (!returnDate) return false;
    return isSameDay(new Date(viewYear, viewMonth, day), returnDate);
  };

  const isInRange = (day: number) => {
    if (!departure || !returnDate) return false;
    const d = new Date(viewYear, viewMonth, day);
    return isBetween(d, departure, returnDate);
  };

  const canConfirm = departure !== null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>

          {/* Handle */}
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Select Travel Dates</Text>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Feather name="x" size={20} color={Colors.light.textSecondary} />
            </Pressable>
          </View>

          {/* Step indicator */}
          <View style={styles.stepRow}>
            <Pressable
              onPress={() => setSelecting("departure")}
              style={[styles.stepBox, selecting === "departure" && styles.stepBoxActive]}
            >
              <Text style={styles.stepLabel}>DEPARTURE</Text>
              <Text style={[styles.stepDate, departure && styles.stepDateSet]}>
                {formatDate(departure) ?? "Select date"}
              </Text>
            </Pressable>
            <Feather name="arrow-right" size={14} color={Colors.light.border} />
            <Pressable
              onPress={() => departure && setSelecting("return")}
              style={[styles.stepBox, selecting === "return" && styles.stepBoxActive]}
            >
              <Text style={styles.stepLabel}>RETURN</Text>
              <Text style={[styles.stepDate, returnDate && styles.stepDateSet]}>
                {formatDate(returnDate) ?? "Select date"}
              </Text>
            </Pressable>
          </View>

          {/* Month nav */}
          <View style={styles.monthNav}>
            <Pressable
              onPress={() => goMonth(-1)}
              style={({ pressed }) => [styles.navBtn, pressed && { opacity: 0.6 }]}
            >
              <Feather name="chevron-left" size={20} color={Colors.light.text} />
            </Pressable>
            <Text style={styles.monthLabel}>{MONTHS[viewMonth]} {viewYear}</Text>
            <Pressable
              onPress={() => goMonth(1)}
              style={({ pressed }) => [styles.navBtn, pressed && { opacity: 0.6 }]}
            >
              <Feather name="chevron-right" size={20} color={Colors.light.text} />
            </Pressable>
          </View>

          {/* Day headers */}
          <View style={styles.dayHeaders}>
            {DAYS.map((d) => (
              <Text key={d} style={styles.dayHeader}>{d}</Text>
            ))}
          </View>

          {/* Calendar grid */}
          <View style={styles.grid}>
            {cells.map((day, idx) => {
              if (!day) return <View key={`empty-${idx}`} style={styles.cell} />;
              const disabled = isDisabled(day);
              const dep = isDeparture(day);
              const ret = isReturn(day);
              const inRange = isInRange(day);
              const selected = dep || ret;

              return (
                <Pressable
                  key={`day-${idx}`}
                  onPress={() => !disabled && handleDayPress(day)}
                  style={[
                    styles.cell,
                    inRange && styles.cellInRange,
                    dep && styles.cellRangeStart,
                    ret && styles.cellRangeEnd,
                  ]}
                >
                  <View style={[styles.dayCircle, selected && styles.dayCircleSelected]}>
                    <Text
                      style={[
                        styles.dayText,
                        disabled && styles.dayTextDisabled,
                        selected && styles.dayTextSelected,
                        inRange && !selected && styles.dayTextInRange,
                      ]}
                    >
                      {day}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          {/* Hint */}
          <Text style={styles.hint}>
            {selecting === "departure"
              ? "Tap a date to set your departure"
              : "Now tap your return date (or leave blank for one-way)"}
          </Text>

          {/* Actions */}
          <View style={styles.actions}>
            <Pressable onPress={handleClear} style={styles.clearBtn}>
              <Text style={styles.clearText}>Clear</Text>
            </Pressable>
            <Pressable
              onPress={handleConfirm}
              disabled={!canConfirm}
              style={({ pressed }) => [
                styles.confirmBtn,
                !canConfirm && styles.confirmBtnDisabled,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Feather name="search" size={15} color="#fff" />
              <Text style={styles.confirmText}>Search Deals</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const CELL_SIZE = 44;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
  },
  sheet: {
    backgroundColor: Colors.light.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.light.border,
    alignSelf: "center",
    marginTop: 12,
    marginBottom: 4,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
  },
  sheetTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  stepBox: {
    flex: 1,
    backgroundColor: Colors.light.background,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    gap: 3,
  },
  stepBoxActive: {
    borderColor: Colors.light.primary,
    backgroundColor: Colors.light.primaryLight,
  },
  stepLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textTertiary,
    letterSpacing: 0.8,
  },
  stepDate: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    color: Colors.light.textSecondary,
  },
  stepDateSet: {
    color: Colors.light.text,
    fontFamily: "Inter_600SemiBold",
  },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.surfaceSecondary,
    alignItems: "center",
    justifyContent: "center",
  },
  monthLabel: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: Colors.light.text,
  },
  dayHeaders: {
    flexDirection: "row",
    marginBottom: 4,
  },
  dayHeader: {
    width: CELL_SIZE,
    textAlign: "center",
    fontSize: 11,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textTertiary,
    paddingBottom: 4,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    alignItems: "center",
    justifyContent: "center",
  },
  cellInRange: {
    backgroundColor: Colors.light.primaryLight,
  },
  cellRangeStart: {
    backgroundColor: Colors.light.primaryLight,
    borderTopLeftRadius: CELL_SIZE / 2,
    borderBottomLeftRadius: CELL_SIZE / 2,
  },
  cellRangeEnd: {
    backgroundColor: Colors.light.primaryLight,
    borderTopRightRadius: CELL_SIZE / 2,
    borderBottomRightRadius: CELL_SIZE / 2,
  },
  dayCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  dayCircleSelected: {
    backgroundColor: Colors.light.primary,
  },
  dayText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    color: Colors.light.text,
  },
  dayTextDisabled: {
    color: Colors.light.textTertiary,
  },
  dayTextSelected: {
    color: "#fff",
    fontFamily: "Inter_700Bold",
  },
  dayTextInRange: {
    color: Colors.light.primary,
    fontFamily: "Inter_600SemiBold",
  },
  hint: {
    textAlign: "center",
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    color: Colors.light.textSecondary,
    marginVertical: 10,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  clearBtn: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.light.border,
    alignItems: "center",
    justifyContent: "center",
  },
  clearText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    color: Colors.light.textSecondary,
  },
  confirmBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.light.primary,
    borderRadius: 12,
    paddingVertical: 14,
  },
  confirmBtnDisabled: {
    opacity: 0.45,
  },
  confirmText: {
    fontSize: 15,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
});
