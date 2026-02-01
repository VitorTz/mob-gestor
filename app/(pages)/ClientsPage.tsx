import ClientItemList from "@/components/ClientItemList";
import ClientItemSearchBar from "@/components/ClientItemSearchBar";
import PageHeader from "@/components/PageHeader";
import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ClientResponseDTO } from "@/dtos/ClientDTO";
import { dbDeleteClient, dbListClientes } from "@/lib/database";
import { AppStyle } from "@/styles/AppStyle";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router, useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import React, { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ClientsPage = () => {
  const db = useSQLiteContext();
  const [clients, setClients] = useState<ClientResponseDTO[]>([]);

  const fetchClients = async () => {
    try {
      const data = await dbListClientes(db);
      setClients(data);
    } catch (error) {
      console.error("Error fetching clients:", error);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchClients();
    }, []),
  );

  const onDeleteItem = async (clientId: number) => {
    await dbDeleteClient(db, clientId);
    setClients((p) => p.filter((c) => c.id != clientId));
    fetchClients();
  };

  return (
    <SafeAreaView style={AppStyle.safeArea}>
      <PageHeader title="Clientes" iconName="people-circle-outline" />
      <ClientItemSearchBar />
      <ClientItemList clients={clients} onDeleteItem={onDeleteItem} />
      <Pressable
        style={styles.fab}
        onPress={() => router.push("/(pages)/AddClientPage")}
      >
        <Ionicons name="add" size={32} color={Colors.backgroundColor} />
        <Text style={styles.saveButtonText}>Novo Cliente</Text>
      </Pressable>
    </SafeAreaView>
  );
};

export default ClientsPage;

const styles = StyleSheet.create({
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
