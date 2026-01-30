import { Colors } from "@/constants/Colors";
import React from "react";
import { StyleSheet, View } from "react-native";
import CustomActivityIndicator from "./CustomActivityIndicator";

interface PageActivityIndicatorProps {
  color?: string;
}

const PageActivityIndicator = ({
  color = Colors.primary,
}: PageActivityIndicatorProps) => {
  return (
    <View style={styles.container}>
      <CustomActivityIndicator color={color} />
    </View>
  );
};

export default PageActivityIndicator;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
