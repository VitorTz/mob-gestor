import { AppConstants } from "@/constants/AppConstants";
import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { dbMigrate } from "@/lib/database";
import { Stack } from "expo-router";
import { SQLiteProvider } from "expo-sqlite";
import React, { useMemo } from "react";
import { StatusBar, StyleSheet, Text, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Toast from "react-native-toast-message";

const ToastMessage = ({
  text1,
  text2,
  color,
  secondary,
}: {
  text1: string;
  text2?: string;
  color: string;
  secondary?: boolean;
}) => (
  <View
    style={[
      styles.toast,
      secondary && {
        backgroundColor: Colors.backgroundColor,
        borderWidth: 1,
        borderColor: color,
      },
    ]}
  >
    {/* Barra Lateral - Reta e Fina */}
    <View style={[styles.leftBar, { backgroundColor: color }]} />

    <View style={styles.textWrapper}>
      <Text numberOfLines={1} style={styles.title}>
        {text1}
      </Text>
      {text2 && (
        <Text numberOfLines={1} style={styles.description}>
          {text2}
        </Text>
      )}
    </View>
  </View>
);

const RootLayout = () => {
  const TOAST_CONFIG = useMemo(
    () => ({
      success: (props: any) => (
        <ToastMessage {...props} color={Colors.success} />
      ),
      success1: (props: any) => (
        <ToastMessage {...props} color={Colors.success} secondary />
      ),
      error: (props: any) => <ToastMessage {...props} color={Colors.error} />,
      error1: (props: any) => (
        <ToastMessage {...props} color={Colors.error} secondary />
      ),
      info: (props: any) => <ToastMessage {...props} color={Colors.info} />,
      info1: (props: any) => (
        <ToastMessage {...props} color={Colors.info} secondary />
      ),
    }),
    [],
  );

  return (
    <SQLiteProvider databaseName="mobgestor.db" onInit={dbMigrate}>
      <GestureHandlerRootView style={styles.container}>
        <Stack
          initialRouteName="index"
          screenOptions={{ headerShown: false, animation: "ios_from_right" }}
        >
          <Stack.Screen name="(pages)/ClientsPage" />
        </Stack>
        <StatusBar hidden barStyle="light-content" />
        <Toast
          position={AppConstants.UI.TOAST.POSITION as any}
          config={TOAST_CONFIG}
          bottomOffset={AppConstants.UI.TOAST.BOTTOM_OFFSET}
          visibilityTime={AppConstants.UI.TOAST.VISIBILITY_TIME}
          avoidKeyboard
          swipeable
        />
      </GestureHandlerRootView>
    </SQLiteProvider>
  );
};

export default RootLayout;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.backgroundColor,
  },
  toast: {
    // Altura Fixa Conforme Solicitado
    height: 70,
    width: "92%",
    paddingHorizontal: 16,
    // Border Radius menos agressivo (Professional style)
    borderRadius: 8,
    backgroundColor: Colors.backgroundColor,
    flexDirection: "row",
    alignItems: "center",
    // Sombras mais discretas
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.08)",
    overflow: "hidden",
  },
  leftBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4, // Mais fina para elegância
  },
  textWrapper: {
    marginLeft: 12,
    flex: 1,
    justifyContent: "center",
  },
  title: {
    ...Typography.semibold,
    fontSize: 16,
    color: Colors.text,
    lineHeight: 20,
  },
  description: {
    ...Typography.regular,
    fontSize: 14,
    color: Colors.text,
    opacity: 0.6,
    marginTop: 1,
  },
});
