import PageHeader from "@/components/PageHeader";
import ProjectCatalogCard from "@/components/project/ProjectCatalogCard";
import { Typography } from "@/constants/typography";
import { ProjectCatalogDTO } from "@/dtos/ProjectDTO";
import { dbListProjectsWithImages } from "@/lib/database";
import { AppStyle } from "@/styles/AppStyle";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSQLiteContext } from "expo-sqlite";
import React, { useEffect, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const CatalogPage = () => {
  const db = useSQLiteContext();
  const [projects, setProjects] = useState<ProjectCatalogDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCatalog = async () => {
      try {
        const data = await dbListProjectsWithImages(db);
        setProjects(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadCatalog();
  }, []);

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="images-outline" size={64} color="#D1D5DB" />
      <Text style={styles.emptyTitle}>Nenhuma foto encontrada</Text>
      <Text style={styles.emptyText}>
        Anexe fotos nos detalhes dos projetos para que eles apareçam aqui no seu
        catálogo de vendas.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={AppStyle.safeArea}>
      <PageHeader title="Catálogo" iconName="images-outline" />

      <FlatList
        data={projects}
        keyExtractor={(item) => item.id?.toString()}
        renderItem={({ item }) => <ProjectCatalogCard item={item} />}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={!loading ? renderEmpty : null}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default CatalogPage;

const styles = StyleSheet.create({
  listContent: { paddingBottom: 40 },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 100,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    ...Typography.semibold,
    textAlign: "center",
    color: "#4B5563",
    marginTop: 16,
  },
  emptyText: {
    ...Typography.regular,
    color: "#9CA3AF",
    textAlign: "center",
    marginTop: 8,
  },
});
