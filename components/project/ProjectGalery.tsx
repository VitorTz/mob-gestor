import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";

interface ProjectGaleryProps {
  images: { id: number; path: string; type: string }[];
  openImage: (index: number) => any;
  handleDeleteAttachment: (imageId: number, path: string) => any;
}

const ProjectGalery = ({
  images,
  openImage,
  handleDeleteAttachment,
}: ProjectGaleryProps) => {
  return (
    <>
      {images.length > 0 && (
        <View style={styles.gallery}>
          {images.map((img, index) => (
            <Pressable
              key={img.id}
              style={styles.imageWrapper}
              onPress={() => openImage(index)}
            >
              <Image source={{ uri: img.path }} style={styles.thumbnail} />
              <Pressable
                onPress={() => handleDeleteAttachment(img.id, img.path)}
                style={styles.deleteFileBtn}
              >
                <Ionicons name="close-circle" size={20} color="#EF4444" />
              </Pressable>
            </Pressable>
          ))}
        </View>
      )}
    </>
  );
};

export default ProjectGalery;

const styles = StyleSheet.create({
  gallery: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 15,
  },
  imageWrapper: {
    width: "30%",
    aspectRatio: 1,
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#F3F4F6",
  },
  thumbnail: {
    width: "100%",
    height: "100%",
  },
  deleteFileBtn: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: "rgba(255,255,255,0.8)",
    borderRadius: 10,
  },
});
