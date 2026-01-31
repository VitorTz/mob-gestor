import ConfirmModal from "@/components/ConfirmModal";
import PageActivityIndicator from "@/components/PageActivityIndicator";
import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ProjectScheduleDTO } from "@/dtos/ProjectDTO";
import {
  dbDeleteSchedule,
  dbGetAllSchedules,
  dbUpdateScheduleStatus
} from "@/lib/database";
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
  const [schedules, setSchedules] = useState<ProjectScheduleDTO[]>([]);
  const [deleteModal, setDeleteModal] = useState<{
    visible: boolean;
    id: number | null;
  }>({
    visible: false,
    id: null,
  });

  useEffect(() => {
    loadSchedules();
  }, []);

  const loadSchedules = async () => {
    try {
      const data = await dbGetAllSchedules(db);
      const sortedData = data.sort((a, b) => {
        if (a.completed !== b.completed) return a.completed - b.completed;
        return (
          parseScheduleDate(a.scheduledAt).getTime() -
          parseScheduleDate(b.scheduledAt).getTime()
        );
      });

      setSchedules(sortedData);
    } catch (error) {
      Toast.show({ text1: "Erro ao carregar agenda", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.id) return;
    try {
      await dbDeleteSchedule(db, deleteModal.id);
      setSchedules((prev) => prev.filter((s) => s.id !== deleteModal.id));
      setDeleteModal({ visible: false, id: null });
      Toast.show({ text1: "Agendamento removido", type: "info" });
    } catch (e) {
      Toast.show({ text1: "Erro ao excluir", type: "error" });
    }
  };

  const toggleComplete = async (item: ProjectScheduleDTO) => {
    const newStatus = item.completed === 1 ? 0 : 1;
    try {
      await dbUpdateScheduleStatus(db, item.id, newStatus);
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

  const parseScheduleDate = (dateStr: string) => {
    try {
      // dateStr vem como "04/02/2026, 15:30"
      const [datePart, timePart] = dateStr.split(", ");
      const [day, month, year] = datePart.split("/").map(Number);
      const [hours, minutes] = timePart.split(":").map(Number);

      // Mês no JS começa em 0 (Janeiro = 0, Fevereiro = 1...)
      return new Date(year, month - 1, day, hours, minutes);
    } catch (e) {
      return new Date(); // Fallback para hoje caso a string esteja corrompida
    }
  };

  const renderScheduleItem = ({ item }: { item: ProjectScheduleDTO }) => {
    const dateObj = parseScheduleDate(item.scheduledAt);

    const dayMonth = dateObj.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
    });
    const hourMin = dateObj.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const isMeasurement = item.type === "measurement";

    return (
      <View style={[styles.card, item.completed === 1 && styles.cardCompleted]}>
        {/* LADO ESQUERDO: DATA E HORA */}
        <View style={styles.timeContainer}>
          <Text style={styles.dateLabel}>{dayMonth}</Text>
          <Text style={styles.timeText}>{hourMin}</Text>
          <View
            style={[
              styles.typeBadge,
              { backgroundColor: isMeasurement ? "#E0F2FE" : "#FEF3C7" },
            ]}
          >
            <Text
              style={[
                styles.typeText,
                { color: isMeasurement ? "#0369A1" : "#B45309" },
              ]}
            >
              {isMeasurement ? "MEDIR" : "MONTAR"}
            </Text>
          </View>
        </View>

        {/* CENTRO: INFOS */}
        <View style={styles.infoContainer}>
          <Text
            style={[
              styles.projectTitle,
              item.completed === 1 && styles.textStrike,
            ]}
            numberOfLines={1}
          >
            {item.projectTitle}
          </Text>
          <Text style={styles.clientName}>👤 {item.clientName}</Text>
          {item.notes ? (
            <Text style={styles.notes} numberOfLines={2}>
              {item.notes}
            </Text>
          ) : null}
        </View>

        {/* LADO DIREITO: AÇÕES */}
        <View style={styles.actionColumn}>
          <Pressable
            onPress={() => toggleComplete(item)}
            style={styles.actionBtn}
          >
            <Ionicons
              name={
                item.completed === 1 ? "checkmark-circle" : "ellipse-outline"
              }
              size={28}
              color={item.completed === 1 ? "#22C55E" : "#D1D5DB"}
            />
          </Pressable>

          <Pressable
            onPress={() => setDeleteModal({ visible: true, id: item.id })}
            style={styles.actionBtn}
          >
            <Ionicons
              name="trash-outline"
              size={20}
              color="#EF4444"
              opacity={0.5}
            />
          </Pressable>
        </View>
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

      <ConfirmModal
        visible={deleteModal.visible}
        title="Remover Visita"
        message="Deseja realmente excluir este agendamento da agenda?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ visible: false, id: null })}
        isDestructive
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
  dateLabel: {
    ...Typography.semibold,
    fontSize: 12,
    color: Colors.primary,
    marginBottom: 2,
  },
  actionColumn: {
    justifyContent: "space-between",
    alignItems: "center",
    paddingLeft: 10,
  },
  actionBtn: {
    padding: 5,
  },
});

export default SchedulePage;
