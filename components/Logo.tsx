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
    borderRadius: 12,
    marginRight: 10,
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
    alignItems: "baseline",
  },
  brandFirst: {
    ...Typography.semibold,
    fontSize: 22,
    color: Colors.text,
    letterSpacing: -0.5,
    includeFontPadding: false,
  },
  brandSecond: {
    ...Typography.light,
    fontSize: 22,
    color: Colors.text,
    opacity: 0.7,
    marginLeft: 4,
    includeFontPadding: false,
  },
  textSmall: {
    fontSize: 16,
  },
  textLarge: {
    fontSize: 32,
  },
});
