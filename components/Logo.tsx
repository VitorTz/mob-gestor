import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import Ionicons from "@expo/vector-icons/Ionicons";
import React from "react";
import { StyleSheet, Text, View } from "react-native";

interface LogoProps {
  size?: "sm" | "md" | "lg";
}

const Logo = ({ size = "md" }: LogoProps) => {
  // Scaling logic based on size prop
  const isSmall = size === "sm";
  const isLarge = size === "lg";

  return (
    <View style={styles.container}>
      {/* Icon representing a stylized structure or furniture piece */}
      <View style={[styles.iconBox, isSmall && styles.iconBoxSmall]}>
        <Ionicons
          name="cube"
          size={isSmall ? 18 : isLarge ? 32 : 24}
          color={Colors.backgroundColor}
        />
      </View>

      <View style={styles.textWrapper}>
        <Text
          style={[
            styles.brandFirst,
            isSmall && styles.textSmall,
            isLarge && styles.textLarge,
          ]}
        >
          MOB
        </Text>
        <Text
          style={[
            styles.brandSecond,
            isSmall && styles.textSmall,
            isLarge && styles.textLarge,
          ]}
        >
          GESTOR
        </Text>
      </View>
    </View>
  );
};

export default Logo;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
  },
  iconBox: {
    backgroundColor: Colors.primary,
    padding: 8,
    borderRadius: 32,
    marginRight: 10,
    // Simple shadow for the icon
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  iconBoxSmall: {
    padding: 4,
    borderRadius: 6,
    marginRight: 6,
  },
  textWrapper: {
    flexDirection: "row",
  },
  brandFirst: {
    ...Typography.semibold, // Import your 600 weight font
    fontSize: 22,
    color: Colors.text,
    letterSpacing: -0.5,
  },
  brandSecond: {
    ...Typography.light, // Import your 200/300 weight font
    fontSize: 22,
    color: Colors.text,
    opacity: 0.7,
    marginLeft: 4,
  },
  textSmall: {
    fontSize: 16,
  },
  textLarge: {
    fontSize: 32,
  },
});
