import PageActivityIndicator from "@/components/PageActivityIndicator";
import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ScheduleResponseDTO } from "@/dtos/ScheduleDTO";
import { dbGetSchedules, dbUpdateSchedule } from "@/lib/database";
import { AppStyle } from "@/styles/AppStyle";
import { Ionicons } from "@expo/vector-icons";
import { useSQLiteContext } from "expo-sqlite";
import React, { useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

const SchedulePage = () => {
  const db = useSQLiteContext();
  const [loading, setLoading] = useState(true);
  const [schedules, setSchedules] = useState<ScheduleResponseDTO[]>([]);

  useEffect(() => {
    loadSchedules();
  }, []);

  const loadSchedules = async () => {
    try {
      const data = await dbGetSchedules(db);
      setSchedules(data);
    } catch (error) {
      Toast.show({ text1: "Erro ao carregar agenda", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const toggleComplete = async (item: ScheduleResponseDTO) => {
    const newStatus = item.completed === 1 ? 0 : 1;
    try {
      await dbUpdateSchedule(db, { id: item.id, completed: newStatus });
      setSchedules((prev) =>
        prev.map((s) =>
          s.id === item.id ? { ...s, completed: newStatus } : s,
        ),
      );
      Toast.show({
        text1: newStatus === 1 ? "Concluído!" : "Marcado como pendente",
        type: "success",
      });
    } catch (e) {
      Toast.show({ text1: "Erro ao atualizar", type: "error" });
    }
  };

  const renderScheduleItem = ({ item }: { item: ScheduleResponseDTO }) => {
    const date = new Date(item.scheduledAt);
    const isMeasurement = item.type === "measurement";

    return (
      <View style={[styles.card, item.completed === 1 && styles.cardCompleted]}>
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>
            {date.toLocaleTimeString("pt-BR", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
          <View
            style={[
              styles.typeBadge,
              { backgroundColor: isMeasurement ? "#E0F2FE" : "#FEF3C7" },
            ]}
          >
            <Ionicons
              name={
                isMeasurement ? "ruler-outline" : ("construct-outline" as any)
              }
              size={14}
              color={isMeasurement ? "#0369A1" : "#B45309"}
            />
            <Text
              style={[
                styles.typeText,
                { color: isMeasurement ? "#0369A1" : "#B45309" },
              ]}
            >
              {isMeasurement ? "MEDIÇÃO" : "MONTAGEM"}
            </Text>
          </View>
        </View>

        <View style={styles.infoContainer}>
          <Text
            style={[
              styles.projectTitle,
              item.completed === 1 && styles.textStrike,
            ]}
          >
            {item.projectTitle}
          </Text>
          <Text style={styles.clientName}>👤 {item.clientName}</Text>
          {item.notes ? (
            <Text style={styles.notes}>📝 {item.notes}</Text>
          ) : null}
        </View>

        <Pressable onPress={() => toggleComplete(item)} style={styles.checkBtn}>
          <Ionicons
            name={item.completed === 1 ? "checkmark-circle" : "ellipse-outline"}
            size={28}
            color={item.completed === 1 ? "#22C55E" : "#D1D5DB"}
          />
        </Pressable>
      </View>
    );
  };

  if (loading) return <PageActivityIndicator />;

  return (
    <SafeAreaView style={AppStyle.safeArea}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Minha Agenda</Text>
        <Text style={styles.headerSub}>Compromissos técnicos e obras</Text>
      </View>

      <FlatList
        data={schedules}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderScheduleItem}
        contentContainerStyle={{ paddingBottom: 40 }}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="calendar-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyText}>
              Nenhum agendamento para os próximos dias.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: { marginBottom: 20 },
  headerTitle: { ...Typography.semibold, fontSize: 24, color: Colors.text },
  headerSub: { ...Typography.regular, fontSize: 14, color: "#6B7280" },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    padding: 16,
    flexDirection: "row",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardCompleted: { opacity: 0.6, backgroundColor: "#F9FAFB" },
  timeContainer: { alignItems: "center", marginRight: 16, width: 70 },
  timeText: { ...Typography.semibold, fontSize: 16, color: Colors.text },
  typeBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
    marginTop: 8,
    gap: 4,
  },
  typeText: { ...Typography.semibold, fontSize: 9 },
  infoContainer: { flex: 1, justifyContent: "center" },
  projectTitle: { ...Typography.semibold, fontSize: 16, color: Colors.text },
  clientName: {
    ...Typography.regular,
    fontSize: 13,
    color: "#4B5563",
    marginTop: 2,
  },
  notes: {
    ...Typography.regular,
    fontSize: 12,
    color: "#6B7280",
    marginTop: 6,
    fontStyle: "italic",
  },
  textStrike: { textDecorationLine: "line-through" },
  checkBtn: { justifyContent: "center", marginLeft: 10 },
  emptyContainer: { alignItems: "center", marginTop: 100 },
  emptyText: {
    ...Typography.regular,
    color: "#9CA3AF",
    marginTop: 16,
    textAlign: "center",
  },
});

export default SchedulePage;
