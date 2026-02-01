import PageHeader from "@/components/PageHeader";
import { AppStyle } from "@/styles/AppStyle";
import React from "react";
import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const FinancePage = () => {
  return (
    <SafeAreaView style={AppStyle.safeArea}>
      <PageHeader title="Financeiro" iconName="wallet-outline" />
    </SafeAreaView>
  );
};

export default FinancePage;

const styles = StyleSheet.create({});
