import { Colors } from "@/constants/Colors";
import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { StyleSheet, TextInput, View } from "react-native";

const ClientItemSearchBar = () => {
  return (
    <View style={styles.searchContainer}>
      <Ionicons
        name="search-outline"
        size={20}
        color={Colors.text}
        style={{ opacity: 0.4 }}
      />
      <TextInput
        placeholder="Buscar por nome ou apelido..."
        placeholderTextColor="#9CA3AF"
        style={styles.searchInput}
      />
    </View>
  );
};

export default ClientItemSearchBar;

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 15,
    borderRadius: 12,
    height: 50,
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: Colors.text,
  },
});
