import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface HomePageItemProps {
  title: string;
  descr: string;
  iconName: string;
  pageName: string;
}

const HomePageItem = ({
  title,
  descr,
  iconName,
  pageName,
}: HomePageItemProps) => {
  const router = useRouter();

  return (
    <View style={styles.wrapper}>
      <Pressable
        style={({ pressed }) => [styles.container, pressed && styles.pressed]}
        onPress={() => router.push(pageName as any)}
      >
        {/* Left accent border to give a "premium" craft feel */}
        {/* <View style={styles.accentBar} /> */}

        <View style={styles.iconWrapper}>
          <Ionicons name={iconName as any} size={26} color={Colors.primary} />
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.titleText}>{title}</Text>
          <Text style={styles.descrText}>{descr}</Text>
        </View>

        <Ionicons
          name="chevron-forward"
          size={18}
          color={Colors.text}
          style={{ opacity: 0.3 }}
        />
      </Pressable>
    </View>
  );
};

export default HomePageItem;

const styles = StyleSheet.create({
  wrapper: {
    // Subtle lift from the background
    backgroundColor: Colors.backgroundColor,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E5E7EB", // Very light grey border
  },
  container: {
    width: "100%",
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  pressed: {
    borderRadius: 32,
    backgroundColor: "#F3F4F6", // Slight grey on press
  },
  accentBar: {
    position: "absolute",
    left: 0,
    top: "0%",
    bottom: "0%",
    width: 4,
    backgroundColor: Colors.primary,
    borderTopRightRadius: 32,
    borderBottomRightRadius: 32,
  },
  iconWrapper: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
    marginRight: 8,
  },
  titleText: {
    ...Typography.semibold, // Assumes a weight of 600
    fontSize: 18,
    color: Colors.text,
    marginBottom: 2,
  },
  descrText: {
    ...Typography.light,

    color: Colors.text,
    opacity: 0.6,
  },
});
