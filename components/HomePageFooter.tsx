import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { Ionicons } from "@expo/vector-icons";
import React from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";

const HomePageFooter = () => {
  return (
    <View style={styles.footer}>
      <Text style={styles.footerText}>Desenvolvido por</Text>
      <Pressable
        onPress={() => Linking.openURL("https://github.com/vitortz")}
        style={styles.githubButton}
      >
        <Ionicons name="logo-github" size={16} color={Colors.primary} />
        <Text style={styles.githubUser}>vitortz</Text>
      </Pressable>
    </View>
  );
};

export default HomePageFooter;

const styles = StyleSheet.create({
  footer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    opacity: 0.6,
  },
  footerText: {
    ...Typography.regular,
    fontSize: 12,
    color: Colors.text,
  },
  githubButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  githubUser: {
    ...Typography.semibold,
    fontSize: 14,
    color: Colors.primary,
    textDecorationLine: "underline",
  },
});
