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
        <View style={styles.iconWrapper}>
          <Ionicons name={iconName as any} size={32} color={Colors.primary} />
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
    backgroundColor: Colors.backgroundColor,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#E5E7EB",
  },
  container: {
    width: "100%",
    paddingVertical: 12,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  pressed: {
    backgroundColor: "#F3F4F6",
  },
  iconWrapper: {
    width: 48,
    height: 48,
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
    ...Typography.semibold,
    fontSize: 20,
    color: Colors.text,
    marginBottom: 2,
  },
  descrText: {
    ...Typography.regular,
    fontSize: 18,
    color: Colors.text,
    opacity: 0.6,
  },
});
