import PageHeader from "@/components/PageHeader";
import ProjectCard from "@/components/ProjectCard";
import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ProjectResponseDTO } from "@/dtos/ProjectDTO";
import { dbDeleteProject, dbSearchProjects } from "@/lib/database";
import { AppStyle } from "@/styles/AppStyle";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import React, { useCallback, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ProjectsPage = () => {
  const db = useSQLiteContext();
  const router = useRouter();

  const [projects, setProjects] = useState<ProjectResponseDTO[]>([]);
  const [search, setSearch] = useState("");

  const loadData = async (term = "") => {
    const projectData = await dbSearchProjects(db, term);
    setProjects(projectData);
  };

  useFocusEffect(
    useCallback(() => {
      loadData(search);
    }, [search]),
  );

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

  return (
    <SafeAreaView style={AppStyle.safeArea}>
      <PageHeader title="Projetos" iconName="construct-outline" />
      <View style={styles.container}>
        {/* HEADER DE BUSCA FIXO */}
        <View style={styles.searchHeader}>
          <View style={styles.searchBar}>
            <Ionicons name="search" size={20} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Buscar projeto ou cliente..."
              value={search}
              onChangeText={setSearch}
              placeholderTextColor="#9CA3AF"
            />
            {search !== "" && (
              <Pressable onPress={() => setSearch("")}>
                <Ionicons name="close-circle" size={20} color="#9CA3AF" />
              </Pressable>
            )}
          </View>
        </View>

        <FlatList
          data={projects}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <ProjectCard
              item={item}
              onEdit={oneEditProject}
              onDelete={oneDeleteProject}
              showClientName
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="construct-outline" size={48} color="#E5E7EB" />
              <Text style={styles.emptyText}>Nenhum projeto encontrado</Text>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
};

export default ProjectsPage;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  searchHeader: {
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 15,
    height: 50,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    ...Typography.regular,
    fontSize: 16,
    color: Colors.text,
  },
  listContent: { paddingBottom: 100 },
  emptyContainer: {
    alignItems: "center",
    marginTop: 50,
    gap: 10,
  },
  emptyText: {
    ...Typography.regular,
    color: "#9CA3AF",
    fontSize: 16,
  },
});
