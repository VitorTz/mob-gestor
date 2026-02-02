import { AppConstants } from "@/constants/AppConstants";
import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ProjectCatalogDTO } from "@/dtos/ProjectDTO";
import { dbGetProjectImages } from "@/lib/database";
import { Ionicons } from "@expo/vector-icons";
import { useSQLiteContext } from "expo-sqlite";
import React, { useState } from "react";
import {
    Dimensions,
    FlatList,
    Image,
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface ProjectCatalogCardProps {
  item: ProjectCatalogDTO;
}

const ProjectCatalogCard = ({ item }: ProjectCatalogCardProps) => {
  const db = useSQLiteContext();
  const [galleryVisible, setGalleryVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [images, setImages] = useState<string[]>([]);

  const getStatusInfo = (status: string) => {
    const m: any = AppConstants.statusOptionsMap;
    return m[status] || m.budget;
  };

  const status = getStatusInfo(item.status);

  const handleOpenGallery = async () => {
    const projectImages = await dbGetProjectImages(db, item.id);
    if (projectImages.length > 0) {
      setImages(projectImages);
      setActiveIndex(0);
      setGalleryVisible(true);
    }
  };

  const onScroll = (event: any) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(contentOffsetX / SCREEN_WIDTH);
    if (currentIndex !== activeIndex) {
      setActiveIndex(currentIndex);
    }
  };

  return (
    <>
      <Pressable onPress={handleOpenGallery} style={styles.card}>
        <Image
          source={{ uri: item.thumbnailPath }}
          style={styles.projectImage}
          resizeMode="cover"
        />

        <View style={styles.content}>
          <Text style={styles.clientName}>
            {item.clientName?.toUpperCase() || "CLIENTE"}
          </Text>
          <Text style={styles.title} numberOfLines={1}>
            {item.title}
          </Text>

          <View style={styles.footer}>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: status.color + "15" },
              ]}
            >
              <Text style={[styles.statusText, { color: status.color }]}>
                {status.label}
              </Text>
            </View>
            <Ionicons name="images" size={16} color="#9CA3AF" />
          </View>
        </View>
      </Pressable>

      {/* --- FULLSCREEN GALLERY MODAL --- */}
      <Modal visible={galleryVisible} transparent={true} animationType="fade">
        <View style={styles.modalBackground}>
          <View style={styles.galleryHeader}>
            <View style={styles.headerTextContainer}>
              <Text style={styles.galleryTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.pageIndicator}>
                {activeIndex + 1} / {images.length}
              </Text>
            </View>
            <Pressable
              onPress={() => setGalleryVisible(false)}
              style={styles.closeButton}
            >
              <Ionicons name="close-circle" size={32} color="#FFF" />
            </Pressable>
          </View>

          <FlatList
            data={images}
            keyExtractor={(img) => img}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={onScroll}
            renderItem={({ item: imgUri }) => (
              <View style={styles.imageContainer}>
                <Image
                  source={{ uri: imgUri }}
                  style={styles.fullImage}
                  resizeMode="contain"
                />
              </View>
            )}
          />

          <View style={styles.galleryFooter}>
            <Text style={styles.footerText}>Deslize para ver mais fotos</Text>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  date: { ...Typography.regular, fontSize: 12, color: "#9CA3AF" },
  card: {
    backgroundColor: "#FFF",
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    elevation: 2,
  },
  projectImage: { width: "100%", height: 180, backgroundColor: "#F3F4F6" },
  content: { padding: 16 },
  clientName: {
    ...Typography.semibold,
    fontSize: 10,
    color: Colors.primary,
    marginBottom: 4,
  },
  title: { ...Typography.semibold, fontSize: 18, color: Colors.text },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  statusText: {
    ...Typography.semibold,
    fontSize: 10,
    textTransform: "uppercase",
  },

  // --- Estilos da Galeria ---
  modalBackground: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.95)", // Fundo preto bem escuro para destacar a foto
  },
  galleryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: 20,
    zIndex: 10,
  },
  galleryTitle: {
    ...Typography.semibold,
    color: "#FFF",
    fontSize: 16,
    flex: 1,
  },
  closeButton: {
    padding: 5,
  },
  imageContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT * 0.7,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  fullImage: {
    width: "100%",
    height: "100%",
  },
  galleryFooter: {
    paddingBottom: 40,
    alignItems: "center",
  },
  footerText: {
    ...Typography.regular,
    color: "#6B7280",
    fontSize: 12,
  },
  pageIndicator: {
    ...Typography.regular,
    color: Colors.primary,
    fontSize: 14,
    marginTop: 2,
  },
  headerTextContainer: { flex: 1 },
});

export default ProjectCatalogCard;
