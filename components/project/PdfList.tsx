import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { handleOpenPdf } from "@/helpers/util";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface PdfListProps {
  pdfs: { id: number; path: string; type: string }[];
  handleDeleteAttachment: (pdfId: number, pdfPath: string) => any;
}

const PdfList = ({ pdfs, handleDeleteAttachment }: PdfListProps) => {
  return (
    <View style={{ gap: 8, marginTop: 10 }}>
      {pdfs.map((pdf) => (
        <View key={pdf.id} style={styles.pdfItem}>
          {/* Tornamos o ícone e o nome clicáveis para abrir */}
          <Pressable
            style={styles.pdfClickArea}
            onPress={() => handleOpenPdf(pdf.path)}
          >
            <Ionicons name="document-text" size={24} color="#EF4444" />
            <Text style={styles.pdfName} numberOfLines={1}>
              {pdf.path.split("/").pop()}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => handleDeleteAttachment(pdf.id, pdf.path)}
            style={styles.deleteBtn}
          >
            <Ionicons name="trash-outline" size={20} color="#6B7280" />
          </Pressable>
        </View>
      ))}
    </View>
  );
};

export default PdfList;

const styles = StyleSheet.create({
  pdfItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 10,
  },
  pdfName: {
    ...Typography.regular,
    fontSize: 14,
    color: Colors.text,
    flex: 1,
  },
  pdfClickArea: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 10,
  },
  deleteBtn: {
    padding: 12,
  },
});
