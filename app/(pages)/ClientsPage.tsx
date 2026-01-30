import ClientItemList from "@/components/ClientItemList";
import ClientItemSearchBar from "@/components/ClientItemSearchBar";
import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ClientDTO, ClientResponseDTO } from "@/dtos/ClientDTO";
import {
  dbCreateClient,
  dbDeleteClient,
  dbEditClient,
  dbListClientes,
} from "@/lib/database";
import { AppStyle } from "@/styles/AppStyle";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSQLiteContext } from "expo-sqlite";
import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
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

const ClientsPageHeader = () => {
  return (
    <View style={styles.header}>
      <View>
        <Text style={Typography.semibold}>Clientes</Text>
      </View>
      <Ionicons color={Colors.primary} name="people-circle-outline" size={32} />
    </View>
  );
};

const ClientsPage = () => {
  const db = useSQLiteContext();
  const [clients, setClients] = useState<ClientResponseDTO[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [form, setForm] = useState<ClientDTO>({
    id: null,
    name: "",
    nickname: "",
    phone: "",
    email: "",
    address: "",
  });

  const isEditing = form.id !== null;

  const fetchClients = async () => {
    try {
      const data = await dbListClientes(db);
      setClients(data);
    } catch (error) {
      console.error("Error fetching clients:", error);
    }
  };

  // Carrega ao montar o componente
  useEffect(() => {
    fetchClients();
  }, []);

  const clearForm = () => {
    setForm({
      id: null,
      name: "",
      nickname: "",
      phone: "",
      email: "",
      address: "",
    });
  };

  const openNewModal = () => {
    clearForm();
    setModalVisible(true);
  };

  const closeModal = () => {
    clearForm();
    setModalVisible(false);
  };

  const handleCreateClient = async () => {
    if (!form.name.trim()) {
      Toast.show({
        text1: "Campo Obrigatório",
        text2: "O nome do cliente é necessário.",
        type: "error",
      });
      return;
    }

    try {
      if (isEditing) {
        await dbEditClient(db, form);
      } else {
        await dbCreateClient(db, form);
      }
      Toast.show({
        text1: "Sucesso!",
        text2: `Cliente ${isEditing ? "editado" : "cadastrado"} com sucesso.`,
        type: "success",
      });
      setModalVisible(false);
      clearForm();
      await fetchClients();
    } catch (error) {
      Toast.show({
        text1: "Erro no Banco",
        text2: "Não foi possível salvar o cliente.",
        type: "error",
      });
    }
  };

  const onEditItem = (client: ClientResponseDTO) => {
    setForm({
      id: client.id,
      name: client.name,
      address: client.address,
      email: client.email,
      nickname: client.nickname,
      phone: client.phone,
    });
    setModalVisible(true);
  };

  const onDeleteItem = async (clientId: number) => {
    await dbDeleteClient(db, clientId);
    fetchClients();
  };

  const applyPhoneMask = (value: string) => {
    // Remove tudo que não é dígito
    const numbers = value.replace(/\D/g, "");

    // Limita a 11 dígitos (DDD + 9 + 8 dígitos)
    const charArray = numbers.substring(0, 11).split("");
    let formatted = "";

    if (charArray.length > 0) {
      formatted += `(${charArray.slice(0, 2).join("")}`;
    }
    if (charArray.length > 2) {
      formatted += `) ${charArray.slice(2, 7).join("")}`;
    }
    if (charArray.length > 7) {
      formatted += `-${charArray.slice(7).join("")}`;
    } else if (charArray.length > 2) {
      // Se ainda não chegou no hífen do celular, mas já tem números após o DDD
      // formatted já tem o ") "
    }

    return formatted;
  };

  return (
    <SafeAreaView style={AppStyle.safeArea}>
      <ClientsPageHeader />
      <ClientItemSearchBar />
      <ClientItemList
        clients={clients}
        onEditItem={onEditItem}
        onDeleteItem={onDeleteItem}
      />

      {/* --- (FAB) --- */}
      <Pressable style={styles.fab} onPress={openNewModal}>
        <Ionicons name="add" size={32} color={Colors.backgroundColor} />
        <Text style={styles.saveButtonText}>Novo Cliente</Text>
      </Pressable>

      {/* --- ADD CLIENT MODAL --- */}
      <Modal visible={modalVisible} animationType="fade" transparent={true}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "padding"}
            style={styles.modalContent}
            keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
          >
            <View style={styles.modalHeader}>
              <Text style={Typography.semibold}>
                {isEditing ? "Editar Cliente" : "Novo Cliente"}
              </Text>
              <Pressable onPress={closeModal}>
                <Ionicons name="close" size={24} color={Colors.text} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 10 }}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.label}>Nome Completo *</Text>
              <TextInput
                style={styles.input}
                autoFocus
                value={form.name}
                onChangeText={(t) => setForm({ ...form, name: t })}
              />

              <Text style={styles.label}>Apelido</Text>
              <TextInput
                style={styles.input}
                value={form.nickname}
                onChangeText={(t) => setForm({ ...form, nickname: t })}
              />

              <Text style={styles.label}>Telefone / WhatsApp</Text>
              <TextInput
                style={styles.input}
                value={form.phone}
                keyboardType="phone-pad"
                maxLength={15}
                onChangeText={(t) => {
                  const masked = applyPhoneMask(t);
                  setForm({ ...form, phone: masked });
                }}
              />

              <Text style={styles.label}>E-mail</Text>
              <TextInput
                style={styles.input}
                value={form.email}
                autoCapitalize="none"
                keyboardType="email-address"
                onChangeText={(t) => setForm({ ...form, email: t })}
              />

              <Text style={styles.label}>Endereço</Text>
              <TextInput
                style={[styles.input, { height: 80 }]}
                multiline
                value={form.address}
                textAlignVertical="top"
                onChangeText={(t) => setForm({ ...form, address: t })}
              />

              <Pressable style={styles.saveButton} onPress={handleCreateClient}>
                <Text style={styles.saveButtonText}>Salvar</Text>
              </Pressable>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default ClientsPage;

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 100,
  },
  fab: {
    position: "absolute",
    bottom: 30,
    right: 20,
    left: 20,
    backgroundColor: Colors.primary,
    height: 60,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    gap: 10,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.backgroundColor,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  label: {
    ...Typography.regular,
    fontSize: 14,
    marginBottom: 8,
    color: Colors.text,
    opacity: 0.7,
  },
  input: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    color: Colors.text,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 20,
  },
  saveButtonText: {
    ...Typography.semibold,
    color: Colors.backgroundColor,
    fontSize: 16,
  },
});
