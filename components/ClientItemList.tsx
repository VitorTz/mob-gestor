import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ClientResponseDTO } from "@/dtos/ClientDTO";
import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import ClientItem from "./ClientItem";

interface ClientItemListProps {
  clients: ClientResponseDTO[];
  onEditItem: (item: ClientResponseDTO) => any;
  onDeleteItem: (itemId: number) => any;
}

const ClientItemList = ({
  clients,
  onEditItem,
  onDeleteItem,
}: ClientItemListProps) => {
  return (
    <FlatList
      data={clients}
      keyExtractor={(item) => item.id.toString()}
      showsVerticalScrollIndicator={false}
      ListEmptyComponent={
        <View style={styles.emptyContent}>
          <Ionicons
            name="person-add-outline"
            size={64}
            color={Colors.text}
            style={{ opacity: 0.4 }}
          />
          <Text style={Typography.light}>Nenhum cliente cadastrado</Text>
        </View>
      }
      renderItem={({ item }) => (
        <ClientItem item={item} onEdit={onEditItem} onDelete={onDeleteItem} />
      )}
      contentContainerStyle={{ paddingBottom: 100 }}
    />
  );
};

export default ClientItemList;

const styles = StyleSheet.create({
  emptyContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 100,
    opacity: 0.5,
  },
});
