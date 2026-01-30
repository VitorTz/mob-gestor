import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ProjectResponseDTO } from "@/dtos/ProjectDTO";
import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import ProjectCard from "./ProjectCard";

interface ProjectCardListProps {
  projects: ProjectResponseDTO[];
  onEdit: (item: ProjectResponseDTO) => any;
  onDelete: (item: ProjectResponseDTO) => any;
}

const ProjectCardList = ({
  projects,
  onEdit,
  onDelete,
}: ProjectCardListProps) => {
  return (
    <View style={styles.projectsList}>
      {projects.length > 0 ? (
        projects.map((project) => (
          <ProjectCard
            key={project.id}
            item={project}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))
      ) : (
        <View style={styles.emptyProjects}>
          <Ionicons
            name="construct-outline"
            size={40}
            color={Colors.text}
            style={{ opacity: 0.2 }}
          />
          <Text style={styles.emptyText}>Nenhum projeto encontrado.</Text>
        </View>
      )}
    </View>
  );
};

export default ProjectCardList;

const styles = StyleSheet.create({
  projectsList: {
    paddingBottom: 40,
  },
  emptyText: { ...Typography.light, fontSize: 16, opacity: 0.5, marginTop: 10 },
  emptyProjects: {
    alignItems: "center",
    padding: 40,
    backgroundColor: "#F9FAFB",

    borderRadius: 16,
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
});
