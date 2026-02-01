import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ClientResponseDTO } from "@/dtos/ClientDTO";
import { formatBrazilianPhoneNumber } from "@/helpers/util";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ConfirmModal from "./ConfirmModal";

interface ClientItemProps {
  item: ClientResponseDTO;
  onDelete: (id: number) => void;
}

const ClientItem = ({ item, onDelete }: ClientItemProps) => {
  const [isModalVisible, setIsModalVisible] = useState(false);

  const onEdit = () => {
    router.push({
      pathname: "/(pages)/AddClientPage",
      params: { isEditing: 1, clientId: item.id },
    });
  };

  const handleDelete = () => {
    setIsModalVisible(false);
    onDelete(item.id); // Sua função de deletar do banco
  };

  const handlePress = () => {
    router.push({
      pathname: "/(pages)/ClientDetailsPage",
      params: { id: item.id },
    });
  };

  return (
    <Pressable style={styles.clientCard} onPress={handlePress}>
      <View style={styles.textContainer}>
        <Text style={styles.title} numberOfLines={1}>
          {item.name}
        </Text>
        {item.nickname && <Text style={styles.subtitle}>{item.nickname}</Text>}
        {item.email && <Text style={styles.subtitle}>{item.email}</Text>}
        <Text style={styles.subtitle} numberOfLines={1}>
          {item.address || "Sem endereço"}
        </Text>
        <Text style={styles.phoneLabel}>
          {formatBrazilianPhoneNumber(item.phone) || "Sem telefone"}
        </Text>
      </View>

      <View style={styles.actionContainer}>
        <Pressable
          onPress={() => onEdit()}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="pencil-outline" size={18} color={Colors.text} />
        </Pressable>

        <Pressable
          onPress={() => setIsModalVisible(true)}
          style={({ pressed }) => [
            styles.actionButton,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="trash-outline" size={18} color="#EF4444" />
        </Pressable>
      </View>
      <ConfirmModal
        visible={isModalVisible}
        title="Excluir Cliente"
        message={`Tem certeza que deseja excluir ${item.name}? Essa ação não pode ser desfeita.`}
        confirmText="Sim, excluir"
        isDestructive={true}
        onConfirm={handleDelete}
        onCancel={() => setIsModalVisible(false)}
      />
    </Pressable>
  );
};

export default ClientItem;

const styles = StyleSheet.create({
  clientCard: {
    backgroundColor: Colors.backgroundColor,
    padding: 16,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    width: "100%",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  textContainer: {
    flex: 1,
    flexShrink: 1,
    marginRight: 16,
    justifyContent: "center",
  },
  title: {
    ...Typography.semibold,
    fontSize: 20,
    color: Colors.text,
    marginBottom: 4,
  },
  subtitle: {
    ...Typography.regular,
    fontSize: 15,
    color: Colors.text,
    opacity: 0.7,
    marginBottom: 4,
  },
  phoneLabel: {
    ...Typography.semibold,
    fontSize: 14,
    color: Colors.primary,
  },
  actionContainer: {
    flexDirection: "column",
    gap: 8,
  },
  actionButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  whatsappBtn: {
    backgroundColor: "#25D366",
    borderColor: "#128C7E",
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },
});
