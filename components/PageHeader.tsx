import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface PageHeaderProps {
  title: string;
  iconName: string;
}

const PageHeader = ({ title, iconName }: PageHeaderProps) => {
  return (
    <View style={styles.container}>
      <Text style={Typography.semibold}>{title}</Text>
      <Ionicons color={Colors.primary} name={iconName as any} size={32} />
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
