import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface ScheduleItemProps {
  item: any;
  onToggle: any;
  onDelete: any;
}

const ScheduleItem = ({ item, onToggle, onDelete }: ScheduleItemProps) => {
  const isMeasurement = item.type === "measurement";

  return (
    <View style={[styles.schCard, item.completed && styles.schCompleted]}>
      <View style={styles.schIconBox}>
        <Ionicons
          name={isMeasurement ? "calculator" : ("hammer-outline" as any)}
          size={20}
          color={item.completed ? "#9CA3AF" : Colors.primary}
        />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={[styles.schType, item.completed && styles.schTextDone]}>
          {isMeasurement ? "MEDIÇÃO TÉCNICA" : "MONTAGEM NO LOCAL"}
        </Text>
        <Text style={styles.schDate}>{item.scheduledAt}</Text>
        {item.notes && <Text style={styles.schNotes}>{item.notes}</Text>}
      </View>

      <View style={styles.schActions}>
        <Pressable onPress={() => onToggle(item.id, item.completed ? 0 : 1)}>
          <Ionicons
            name={item.completed ? "checkbox" : "square-outline"}
            size={24}
            color={item.completed ? "#10B981" : "#D1D5DB"}
          />
        </Pressable>
        <Pressable onPress={() => onDelete(item.id)}>
          <Ionicons
            name="trash-outline"
            size={20}
            color="#EF4444"
            opacity={0.6}
          />
        </Pressable>
      </View>
    </View>
  );
};

export default ScheduleItem;

const styles = StyleSheet.create({
  schCard: {
    flexDirection: "row",
    backgroundColor: "#FFF",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  schCompleted: {
    opacity: 0.6,
    backgroundColor: "#F9FAFB",
    borderStyle: "dashed",
  },
  schIconBox: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  schType: { ...Typography.semibold, fontSize: 12, color: Colors.text },
  schDate: { ...Typography.regular, fontSize: 14, color: Colors.primary },
  schNotes: { fontSize: 12, color: "#6B7280", marginTop: 4 },
  schTextDone: { textDecorationLine: "line-through" },
  schActions: { flexDirection: "row", gap: 15, alignItems: "center" },
});
