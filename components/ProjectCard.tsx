import { AppConstants } from "@/constants/AppConstants";
import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ProjectResponseDTO } from "@/dtos/ProjectDTO";
import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import React, { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import ConfirmModal from "./ConfirmModal";

interface ProjectCardProps {
  item: ProjectResponseDTO;
  onEdit: (item: ProjectResponseDTO) => any;
  onDelete: (item: ProjectResponseDTO) => any;
  showClientName?: boolean;
}

const getStatusInfo = (status: string) => {
  const m: any = AppConstants.statusOptionsMap;
  return m[status] || m.budget;
};

const ProjectCard = ({
  item,
  onEdit,
  onDelete,
  showClientName,
}: ProjectCardProps) => {
  const status = getStatusInfo(item.status);

  const [isModalVisible, setIsModalVisible] = useState(false);

  const handleDelete = () => {
    setIsModalVisible(false);
    onDelete(item);
  };

  const handleClientPress = () => {
    if (item.clientId) {
      router.push({
        pathname: "/(pages)/ClientDetailsPage",
        params: { id: item.clientId },
      });
    }
  };

  return (
    <View style={styles.projectCard}>
      <View style={styles.mainContent}>
        {/* Coluna de Informações */}
        <View style={styles.leftColumn}>
          {showClientName && item.clientName && (
            <Pressable
              onPress={handleClientPress}
              style={styles.clientRow}
              hitSlop={10} // Aumenta a área de toque para facilitar o clique
            >
              <Ionicons
                name="person-circle-outline"
                size={14}
                color={Colors.primary}
              />
              <Text style={styles.clientName}>
                {item.clientName.toUpperCase()}
              </Text>
              <Ionicons
                name="chevron-forward"
                size={16}
                color={Colors.primary}
              />
            </Pressable>
          )}
          <Text style={styles.projectTitle} numberOfLines={1}>
            {item.title}
          </Text>

          {item.description ? (
            <Text style={styles.descriptionSnippet} numberOfLines={1}>
              {item.description}
            </Text>
          ) : null}

          <View style={styles.metaRow}>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: status.color + "15" },
              ]}
            >
              <Ionicons name={status.icon} size={12} color={status.color} />
              <Text style={[styles.statusText, { color: status.color }]}>
                {status.label}
              </Text>
            </View>

            {item.deadline && (
              <View style={styles.deadlineBox}>
                <Ionicons name="calendar-outline" size={12} color="#6B7280" />
                <Text style={styles.deadlineText}>{item.deadline}</Text>
              </View>
            )}
          </View>

          <Text style={styles.projectPrice}>
            {item.totalValue.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </Text>
        </View>

        {/* Coluna de Ações (Editar/Excluir) */}
        <View style={styles.actionColumn}>
          <Pressable
            style={[styles.miniButton, { backgroundColor: "#E0F2FE" }]}
            onPress={() => onEdit(item)}
          >
            <Ionicons name="pencil" size={18} color="#0284C7" />
          </Pressable>

          <Pressable
            style={[styles.miniButton, { backgroundColor: "#FEE2E2" }]}
            onPress={() => setIsModalVisible(true)}
          >
            <Ionicons name="trash-outline" size={18} color="#EF4444" />
          </Pressable>
        </View>
      </View>
      <ConfirmModal
        visible={isModalVisible}
        title="Excluir Projeto"
        message={`Tem certeza que deseja excluir ${item.title}? Essa ação não pode ser desfeita.`}
        confirmText="Sim, excluir"
        isDestructive={true}
        onConfirm={handleDelete}
        onCancel={() => setIsModalVisible(false)}
      />
    </View>
  );
};

export default ProjectCard;

const styles = StyleSheet.create({
  mainContent: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  leftColumn: {
    flex: 1,
    marginRight: 12,
  },
  actionColumn: {
    justifyContent: "center",
    gap: 10,
    borderLeftWidth: 1,
    borderLeftColor: "#F3F4F6",
    paddingLeft: 12,
  },
  miniButton: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  projectPrice: {
    ...Typography.semibold,
    fontSize: 15,
    color: Colors.primary,
    marginTop: 8,
  },
  projectCard: {
    backgroundColor: "#FFF",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  rightColumn: {
    alignItems: "flex-end",
    flexDirection: "row",
    gap: 4,
  },
  projectTitle: {
    ...Typography.semibold,
    fontSize: 17,
    color: Colors.text,
    marginBottom: 2,
  },
  descriptionSnippet: {
    ...Typography.regular,
    fontSize: 13,
    color: "#6B7280",
    marginTop: 2,
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  statusText: {
    ...Typography.semibold,
    fontSize: 11,
    textTransform: "uppercase",
  },
  deadlineBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  deadlineText: {
    ...Typography.regular,
    fontSize: 12,
    color: "#6B7280",
  },
  clientRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginBottom: 4,
  },
  clientName: {
    ...Typography.semibold,
    fontSize: 11,
    color: Colors.primary,
    letterSpacing: 0.5,
  },
});
