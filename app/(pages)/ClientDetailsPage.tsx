import ProjectCardList from "@/components/ProjectCardList";
import { AppConstants } from "@/constants/AppConstants";
import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ClientResponseDTO } from "@/dtos/ClientDTO";
import { ProjectResponseDTO } from "@/dtos/ProjectDTO";
import {
  formatBrazilianPhoneNumber,
  handleCall,
  handleEmail,
  openMap,
  openWhatsApp,
} from "@/helpers/util";
import {
  dbDeleteProject,
  dbGetClientById,
  dbListProjectsByClient,
} from "@/lib/database";
import { AppStyle } from "@/styles/AppStyle";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import React, { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type SortOption = "recent" | "deadline";

const SortButton = ({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: any;
  active: boolean;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={[styles.sortBtn, active && styles.sortBtnActive]}
  >
    <Ionicons name={icon} size={14} color={active ? "#FFF" : "#6B7280"} />
    <Text style={[styles.sortBtnText, active && styles.sortBtnTextActive]}>
      {label}
    </Text>
  </Pressable>
);
const ClientDetailsPage = () => {
  const { id } = useLocalSearchParams();
  const db = useSQLiteContext();
  const router = useRouter();

  const [client, setClient] = useState<ClientResponseDTO | null>(null);
  const [projects, setProjects] = useState<ProjectResponseDTO[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  // useFocusEffect garante que a lista atualize quando você volta da tela "AddProjectPage"
  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [id]),
  );

  const loadData = async () => {
    const clientData = await dbGetClientById(db, Number(id));
    const projectData = await dbListProjectsByClient(db, Number(id));
    setClient(clientData);
    setProjects(projectData);
  };

  const getSortedProjects = () => {
    return [...projects].sort((a, b) => {
      if (sortBy === "recent") {
        // Ordena por ID decrescente (mais recentes primeiro)
        return (b.id || 0) - (a.id || 0);
      }
      if (sortBy === "deadline") {
        // Ordena por data de prazo (mais próximos primeiro)
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return a.deadline.localeCompare(b.deadline);
      }
      if (sortBy === "status") {
        // Ordena por status (agrupa os status iguais)
        return a.status.localeCompare(b.status);
      }
      return 0;
    });
  };

  const getProcessedProjects = () => {
    // 1. Criamos uma cópia para não mutar o estado original
    let processed = [...projects];

    // 2. Filtramos pelo status (ALL ignora o filtro)
    if (statusFilter !== "ALL") {
      processed = processed.filter((p) => p.status === statusFilter);
    }

    // 3. Ordenamos o resultado filtrado
    processed.sort((a, b) => {
      if (sortBy === "recent") {
        // Assume que IDs maiores são mais recentes
        return (b.id || 0) - (a.id || 0);
      }

      if (sortBy === "deadline") {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;

        // Converte DD/MM/YYYY para YYYYMMDD para comparar strings
        const dateA = a.deadline.split("/").reverse().join("");
        const dateB = b.deadline.split("/").reverse().join("");
        return dateA.localeCompare(dateB);
      }
      return 0;
    });

    return processed;
  };

  const openNewProjectPage = () => {
    router.push({
      pathname: "/(pages)/AddProjectPage",
      params: { clientId: client!.id },
    });
  };

  const oneEditProject = (item: ProjectResponseDTO) => {
    router.push({
      pathname: "/(pages)/EditProjectPage",
      params: { id: item.id },
    });
  };

  const oneDeleteProject = async (item: ProjectResponseDTO) => {
    await dbDeleteProject(db, item.id);
    setProjects((p) => p.filter((i) => i.id != item.id));
  };

  if (!client) return null;

  return (
    <SafeAreaView style={AppStyle.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* --- INFO CARD --- */}
        <View style={styles.profileSection}>
          <Text style={styles.clientName}>{client.name}</Text>
          {client.nickname && (
            <Text style={styles.nickname}>"{client.nickname}"</Text>
          )}
        </View>

        {/* --- AÇÕES RÁPIDAS --- */}
        <View style={styles.quickActions}>
          <Pressable
            style={styles.actionItem}
            onPress={() => handleCall(client.phone)}
          >
            <View style={[styles.actionIcon, { backgroundColor: "#E0F2FE" }]}>
              <Ionicons name="call" size={22} color="#0284C7" />
            </View>
            <Text style={styles.actionLabel}>Ligar</Text>
          </Pressable>
          <Pressable
            style={styles.actionItem}
            onPress={async () => await openWhatsApp(client.phone)}
          >
            <View style={[styles.actionIcon, { backgroundColor: "#DCFCE7" }]}>
              <Ionicons name="logo-whatsapp" size={22} color="#16A34A" />
            </View>
            <Text style={styles.actionLabel}>WhatsApp</Text>
          </Pressable>

          {/* BOTÃO DE E-MAIL CONDICIONAL */}
          {client.email && (
            <Pressable
              style={styles.actionItem}
              onPress={() => handleEmail(client.email)}
            >
              <View style={[styles.actionIcon, { backgroundColor: "#FFEDD5" }]}>
                <Ionicons name="mail" size={22} color="#EA580C" />
              </View>
              <Text style={styles.actionLabel}>E-mail</Text>
            </Pressable>
          )}

          <Pressable
            style={styles.actionItem}
            onPress={async () => await openMap(client.address)}
          >
            <View style={[styles.actionIcon, { backgroundColor: "#F3F4F6" }]}>
              <Ionicons name="location" size={22} color={Colors.text} />
            </View>
            <Text style={styles.actionLabel}>Mapa</Text>
          </Pressable>
        </View>

        {/* --- DETALHES --- */}
        <View style={styles.detailsSection}>
          <DetailItem
            icon="mail-outline"
            label="E-mail"
            value={client.email || "Não informado"}
          />
          <DetailItem
            icon="phone-portrait-outline"
            label="Telefone"
            value={formatBrazilianPhoneNumber(client.phone) || "Não informado"}
          />
          <DetailItem
            icon="home-outline"
            label="Endereço"
            value={client.address || "Não informado"}
          />
        </View>

        {/* --- SEÇÃO DE PROJETOS --- */}
        <View style={styles.projectsHeader}>
          <Text style={styles.sectionTitle}>Projetos</Text>
          <Pressable
            style={styles.addProjectButton}
            onPress={openNewProjectPage}
          >
            <Ionicons name="add" size={20} color={Colors.backgroundColor} />
            <Text style={styles.addProjectText}>Novo Projeto</Text>
          </Pressable>
        </View>

        {/* SEÇÃO DE ORGANIZAÇÃO */}
        <View style={styles.organizeSection}>
          {/* LINHA 1: ORDENAÇÃO */}
          <View style={styles.organizeRow}>
            <View style={styles.pillContainer}>
              <SortButton
                label="Recentes"
                icon="time-outline"
                active={sortBy === "recent"}
                onPress={() => setSortBy("recent")}
              />
              <SortButton
                label="Prazos"
                icon="calendar-outline"
                active={sortBy === "deadline"}
                onPress={() => setSortBy("deadline")}
              />
            </View>
          </View>

          {/* LINHA 2: FILTRO POR STATUS (Scroll Horizontal para não apertar os botões) */}
          <View style={styles.organizeRow}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterScroll}
            >
              <Pressable
                style={[
                  styles.filterPill,
                  statusFilter === "ALL" && styles.filterPillActive,
                ]}
                onPress={() => setStatusFilter("ALL")}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    statusFilter === "ALL" && styles.filterPillTextActive,
                  ]}
                >
                  Todos
                </Text>
              </Pressable>

              {AppConstants.statusOptionsList.map((opt) => (
                <Pressable
                  key={opt.id}
                  style={[
                    styles.filterPill,
                    statusFilter === opt.id && {
                      backgroundColor: opt.color,
                      borderColor: opt.color,
                    },
                  ]}
                  onPress={() => setStatusFilter(opt.id)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      statusFilter === opt.id && {
                        color: "#FFF",
                        fontWeight: "bold",
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>

        <ProjectCardList
          projects={getProcessedProjects()}
          onEdit={oneEditProject}
          onDelete={oneDeleteProject}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

// Componente Auxiliar para as linhas de informação
const DetailItem = ({
  icon,
  label,
  value,
}: {
  icon: any;
  label: string;
  value: string;
}) => (
  <View style={styles.detailItem}>
    <Ionicons
      name={icon}
      size={20}
      color={Colors.primary}
      style={{ marginTop: 2 }}
    />
    <View style={{ marginLeft: 12, flex: 1 }}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  </View>
);

export default ClientDetailsPage;

const styles = StyleSheet.create({
  profileSection: { alignItems: "center", marginBottom: 25 },

  clientName: { ...Typography.semibold, fontSize: 24, color: Colors.text },
  nickname: { ...Typography.light, fontSize: 16, opacity: 0.6 },

  quickActions: {
    flexDirection: "row",

    justifyContent: "space-around",
    marginBottom: 25,
  },
  actionItem: { alignItems: "center" },
  actionIcon: {
    width: 50,
    height: 50,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  actionLabel: { ...Typography.regular, fontSize: 12, opacity: 0.8 },

  detailsSection: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },
  detailItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  detailLabel: {
    ...Typography.light,
    fontSize: 12,
    opacity: 0.5,
    textTransform: "uppercase",
  },
  detailValue: {
    ...Typography.regular,
    fontSize: 16,
    color: Colors.text,
    marginTop: 2,
  },

  projectsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",

    marginBottom: 15,
  },
  sectionTitle: { ...Typography.semibold, fontSize: 20 },
  addProjectButton: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 4,
  },
  addProjectText: {
    ...Typography.regular,
    color: Colors.backgroundColor,
    fontSize: 14,
  },
  sortBar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
    backgroundColor: "#F9FAFB",
    padding: 8,
    borderRadius: 10,
  },
  sortLabel: {
    ...Typography.regular,
    fontSize: 12,
    color: "#6B7280",
    marginRight: 10,
  },
  sortOptions: {
    flexDirection: "row",
    gap: 8,
  },
  sortSection: {
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  sortHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
    opacity: 0.6,
  },
  sortTitle: {
    ...Typography.semibold,
    fontSize: 11,
    color: Colors.text,
    letterSpacing: 1,
  },
  organizeSection: {
    marginBottom: 20,
    gap: 12,
  },
  organizeRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  organizeLabel: {
    ...Typography.semibold,
    fontSize: 10,
    color: "#9CA3AF",
    width: 60,
    letterSpacing: 0.5,
  },
  pillContainer: {
    flexDirection: "row",
    gap: 8,
  },
  filterScroll: {
    gap: 8,
    paddingRight: 20,
  },
  // Botão de Ordenação (ajustado)
  sortBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
  },
  sortBtnActive: {
    backgroundColor: Colors.primary,
  },
  sortBtnText: {
    ...Typography.regular,
    fontSize: 15,
    color: "#6B7280",
  },
  sortBtnTextActive: {
    color: "#FFF",
    fontWeight: "bold",
  },
  // Pílulas de Filtro
  filterPill: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFF",
  },
  filterPillActive: {
    backgroundColor: Colors.text,
    borderColor: Colors.text,
  },
  filterPillText: {
    ...Typography.regular,
    fontSize: 15,
    color: "#6B7280",
  },
  filterPillTextActive: {
    color: "#FFF",
  },
});
