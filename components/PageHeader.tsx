import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface PageHeaderProps {
  title: string;
  iconName: string;
}

const PageHeader = ({ title, iconName }: PageHeaderProps) => {
  return (
    <View style={styles.container}>
      <Text style={Typography.semibold}>{title}</Text>
      <Pressable onPress={() => router.back()}>
        <Ionicons
          color={Colors.primary}
          name="return-down-back-outline"
          size={32}
        />
      </Pressable>
    </View>
  );
};

export default PageHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
});
