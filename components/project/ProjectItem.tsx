import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ProjectItemDTO } from "@/dtos/ProjectDTO";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface ProjectItemProps {
  item: ProjectItemDTO;
  updateQuantity: (item: ProjectItemDTO, change: number) => any;
}

const ProjectItem = ({ item, updateQuantity }: ProjectItemProps) => {
  return (
    <View style={styles.itemCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemDesc}>{item.description}</Text>
        <Text style={styles.itemSub}>Preço Unit: R$ {item.unitPrice}</Text>
        <Text style={styles.itemSub}>
          Total: {item.unitPrice} x {item.quantity} = R${" "}
          {item.unitPrice * item.quantity}
        </Text>
      </View>

      {/* Controles de Quantidade */}
      <View style={styles.quantityContainer}>
        <Pressable
          onPress={() => updateQuantity(item, -1)}
          style={styles.qtyBtn}
        >
          <Ionicons
            name={item.quantity === 1 ? "trash-outline" : "remove"}
            size={18}
            color={item.quantity === 1 ? "#EF4444" : "#6B7280"}
          />
        </Pressable>

        <Text style={styles.qtyText}>{item.quantity}</Text>

        <Pressable
          onPress={() => updateQuantity(item, 1)}
          style={styles.qtyBtn}
        >
          <Ionicons name="add" size={18} color={Colors.primary} />
        </Pressable>
      </View>
    </View>
  );
};

export default ProjectItem;

const styles = StyleSheet.create({
  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: 8,
  },
  itemDesc: { ...Typography.semibold, fontSize: 15, color: Colors.text },
  itemSub: {
    ...Typography.regular,
    fontSize: 14,
    color: "#6B7280",
    marginTop: 2,
  },
  quantityContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    padding: 4,
    gap: 12,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    backgroundColor: "#FFF",
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    elevation: 1,
  },
  qtyText: {
    ...Typography.semibold,
    fontSize: 16,
    minWidth: 20,
    textAlign: "center",
  },
});
