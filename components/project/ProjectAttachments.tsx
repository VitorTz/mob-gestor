import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import PdfList from "./PdfList";
import ProjectGalery from "./ProjectGalery";

interface ProjectAttachmentsProps {
  images: { id: number; path: string; type: string }[];
  pdfs: { id: number; path: string; type: string }[];
  openImage: (index: number) => any;
  pickImage: () => any;
  pickDocument: () => any;
  handleDeleteAttachment: (id: number, path: string) => any;
}

const ProjectAttachments = ({
  images,
  pdfs,
  openImage,
  pickImage,
  pickDocument,
  handleDeleteAttachment,
}: ProjectAttachmentsProps) => {
  // Verifica se o projeto está totalmente sem anexos
  const hasNoAttachments = images.length === 0 && pdfs.length === 0;

  return (
    <>
      <View style={styles.sectionHeaderRow}>
        <Text style={styles.sectionTitle}>Anexos</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable onPress={pickImage} style={styles.attachBtnIcon}>
            <Ionicons name="image-outline" size={20} color={Colors.primary} />
          </Pressable>
          <Pressable onPress={pickDocument} style={styles.attachBtnIcon}>
            <Ionicons
              name="document-attach-outline"
              size={20}
              color={Colors.primary}
            />
          </Pressable>
        </View>
      </View>

      {hasNoAttachments ? (
        /* Aviso de lista vazia */
        <View style={styles.emptyContainer}>
          <Ionicons name="folder-open-outline" size={32} color="#D1D5DB" />
          <Text style={styles.emptyText}>Nenhuma foto ou PDF anexado.</Text>
        </View>
      ) : (
        <>
          {/* Galeria de Imagens */}
          <ProjectGalery
            images={images}
            openImage={openImage}
            handleDeleteAttachment={handleDeleteAttachment}
          />
          {/* Lista de PDFs */}
          <PdfList
            pdfs={pdfs}
            handleDeleteAttachment={handleDeleteAttachment}
          />
        </>
      )}
    </>
  );
};

export default ProjectAttachments;

const styles = StyleSheet.create({
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    ...Typography.semibold,
    color: Colors.primary,
  },
  attachBtnIcon: {
    padding: 8,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    marginTop: 10,
    backgroundColor: "#F9FAFB",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    borderStyle: "dashed", // Estilo tracejado fica bem profissional para áreas vazias
  },
  emptyText: {
    ...Typography.regular,
    fontSize: 14,
    color: "#9CA3AF",
    marginTop: 8,
  },
});
