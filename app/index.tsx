import Dashboard from "@/components/Dashboard";
import HomePageFooter from "@/components/HomePageFooter";
import HomePageItem from "@/components/HomePageItem";
import Logo from "@/components/Logo";
import PageActivityIndicator from "@/components/PageActivityIndicator";
import { DashboardStatsDTO } from "@/dtos/DashboardDTO";
import { dbGetDashboardStats } from "@/lib/database";
import { AppStyle } from "@/styles/AppStyle";
import {
  LeagueSpartan_200ExtraLight,
  LeagueSpartan_400Regular,
  LeagueSpartan_600SemiBold,
  useFonts,
} from "@expo-google-fonts/league-spartan";
import { useFocusEffect } from "expo-router";
import { useSQLiteContext } from "expo-sqlite";
import React, { useCallback, useState } from "react";
import { FlatList, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DATA = [
  {
    title: "Clientes",
    descr: "Cadastro de clientes, orçamentos e informações de contato.",
    iconName: "people-circle-outline",
    pageName: "/ClientsPage",
  },
  {
    title: "Projetos",
    descr: "Gerenciamento de móveis em produção, prazos e status de montagem.",
    iconName: "construct-outline",
    pageName: "/ProjectsPage",
  },
  {
    title: "Agenda",
    descr: "Cronograma de visitas técnicas, medições e datas de instalação.",
    iconName: "calendar-outline",
    pageName: "/SchedulePage",
  },
  {
    title: "Financeiro",
    descr: "Controle de pagamentos, entradas e orçamentos pendentes.",
    iconName: "wallet-outline",
    pageName: "/FinancePage",
  },
  {
    title: "Materiais",
    descr: "Lista de compras e controle de insumos para a oficina.",
    iconName: "cart-outline",
    pageName: "/inventory",
  },
  {
    title: "Catálogo",
    descr: "Mostre cores de MDF e projetos finalizados para seus clientes.",
    iconName: "images-outline",
    pageName: "/catalog",
  },
];

const App = () => {
  const [fontsLoaded] = useFonts({
    LeagueSpartan_200ExtraLight,
    LeagueSpartan_400Regular,
    LeagueSpartan_600SemiBold,
  });
  const db = useSQLiteContext();
  const [stats, setStats] = useState<DashboardStatsDTO>({
    countAssembly: 0,
    countBudget: 0,
    countFinished: 0,
    countMeasurement: 0,
    countProduction: 0,
    countCancelled: 0,
    inProgressCount: 0,
    netEarnings: 0,
    totalBaseCosts: 0,
    totalProjects: 0,
    upcomingDeadlines: [],
  });

  useFocusEffect(
    useCallback(() => {
      let isActive = true;
      const loadData = async () => {
        try {
          const d = await dbGetDashboardStats(db);
          if (isActive) {
            setStats(d);
          }
        } catch (error) {
          console.error("Erro ao carregar dashboard:", error);
        }
      };

      loadData();
      return () => {
        isActive = false;
      };
    }, [db]),
  );

  if (!fontsLoaded) {
    return (
      <SafeAreaView style={AppStyle.safeArea}>
        <PageActivityIndicator />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={AppStyle.safeArea}>
      <Logo size="md" />
      <View style={{ height: 12 }} />
      <FlatList
        data={DATA}
        keyExtractor={(item) => item.title}
        renderItem={({ item, index }) => (
          <HomePageItem
            title={item.title}
            descr={item.descr}
            iconName={item.iconName}
            pageName={item.pageName}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={() => <Dashboard stats={stats} />}
        ListFooterComponent={() => <HomePageFooter />}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  separator: {
    height: 12,
  },
});

export default App;
