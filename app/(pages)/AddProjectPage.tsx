import Ionicons from "@expo/vector-icons/Ionicons";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ClientResponseDTO } from "@/dtos/ClientDTO";
import { ProjectDTOCreate } from "@/dtos/ProjectDTO";
import { dbCreateProject, dbGetClientById } from "@/lib/database";
import { AppStyle } from "@/styles/AppStyle";

const AddProjectPage = () => {
  const { clientId } = useLocalSearchParams();
  const db = useSQLiteContext();
  const router = useRouter();

  const [client, setClient] = useState<ClientResponseDTO | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [date, setDate] = useState(new Date());

  const [form, setForm] = useState<ProjectDTOCreate>({
    clientId: Number(clientId),
    title: "",
    description: "",
    deadline: "",
  });

  useEffect(() => {
    const loadClient = async () => {
      const data = await dbGetClientById(db, Number(clientId));
      setClient(data);
    };
    loadClient();
  }, [clientId]);

  const onDateChange = (event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDate(selectedDate);
      setForm({ ...form, deadline: selectedDate.toLocaleDateString("pt-BR") });
    }
  };

  const clearDate = () => {
    setDate(new Date());
    setForm({ ...form, deadline: "" });
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      Toast.show({ text1: "Título obrigatório", type: "error" });
      return;
    }
    try {
      await dbCreateProject(db, form);
      Toast.show({ text1: "Projeto criado!", type: "success" });
      router.back();
    } catch (error) {
      Toast.show({ text1: "Erro ao salvar", type: "error" });
    }
  };

  return (
    <SafeAreaView style={AppStyle.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* --- INFO DO CLIENTE --- */}
          <View style={styles.clientSummary}>
            <Text style={styles.clientLabel}>Projeto para:</Text>
            <Text style={styles.clientName}>{client?.name || "..."}</Text>
          </View>

          <Text style={styles.label}>Título do Projeto *</Text>
          <TextInput
            style={styles.input}
            value={form.title}
            onChangeText={(t) => setForm({ ...form, title: t })}
          />

          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Data de Entrega</Text>
              <View style={styles.dateInputContainer}>
                <Pressable
                  style={[styles.input, { flex: 1, marginBottom: 0 }]}
                  onPress={() => setShowDatePicker(true)}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Text
                      style={{ color: form.deadline ? Colors.text : "#9CA3AF" }}
                    >
                      {form.deadline || "Selecionar"}
                    </Text>
                    {!form.deadline && (
                      <Ionicons
                        name="calendar-outline"
                        size={20}
                        color={Colors.primary}
                      />
                    )}
                  </View>
                </Pressable>

                {/* Clear Button: only visible if a date is selected */}
                {!!form.deadline && (
                  <Pressable style={styles.clearButton} onPress={clearDate}>
                    <Ionicons name="close-circle" size={24} color="#9CA3AF" />
                  </Pressable>
                )}
              </View>
            </View>
          </View>

          {showDatePicker && (
            <DateTimePicker
              value={date}
              mode="date"
              display="calendar"
              onChange={onDateChange}
            />
          )}

          <Text style={styles.label}>Descrição / Detalhes</Text>
          <TextInput
            style={[styles.input, { height: 120 }]}
            multiline
            textAlignVertical="top"
            value={form.description}
            onChangeText={(t) => setForm({ ...form, description: t })}
          />

          <View style={styles.buttonGroup}>
            <Pressable style={styles.saveButton} onPress={handleSave}>
              <Ionicons name="save-outline" size={20} color="#FFF" />
              <Text style={styles.saveButtonText}>Criar Projeto</Text>
            </Pressable>
            <Pressable
              style={styles.cancelButton}
              onPress={() => router.back()}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddProjectPage;

const styles = StyleSheet.create({
  clientSummary: {
    backgroundColor: "#F3F4F6",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  clientLabel: { ...Typography.light, color: "#6B7280" },
  clientName: { ...Typography.semibold, color: Colors.text },

  label: {
    ...Typography.regular,
    fontSize: 18,
    marginBottom: 8,
    color: Colors.text,
    opacity: 0.7,
  },
  input: {
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 20,
    color: Colors.text,
    justifyContent: "center",
  },
  row: { flexDirection: "row", justifyContent: "space-between" },

  buttonGroup: { marginTop: 10, gap: 10, marginBottom: 40 },
  saveButton: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  saveButtonText: { ...Typography.semibold, color: "#FFF", fontSize: 16 },
  cancelButton: { padding: 12, alignItems: "center" },
  cancelButtonText: { ...Typography.regular, color: "#6B7280", fontSize: 15 },
  dateInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
  },
  clearButton: {
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
  },
});
