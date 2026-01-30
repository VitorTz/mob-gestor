import HomePageItem from "@/components/HomePageItem";
import Logo from "@/components/Logo";
import PageActivityIndicator from "@/components/PageActivityIndicator";
import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { dbGetDashboardStats } from "@/lib/database";
import { AppStyle } from "@/styles/AppStyle";
import {
  LeagueSpartan_200ExtraLight,
  LeagueSpartan_400Regular,
  LeagueSpartan_600SemiBold,
  useFonts,
} from "@expo-google-fonts/league-spartan";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSQLiteContext } from "expo-sqlite";
import React, { useEffect, useState } from "react";
import {
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Dashboard = ({ stats }: { stats: any }) => {
  return (
    <View style={styles.dashContainer}>
      <Text style={styles.dashTitle}>RESUMO DO MÊS</Text>

      <View style={styles.mainStatCard}>
        <Text style={styles.mainStatLabel}>Total a Receber</Text>
        <Text style={styles.mainStatValue}>
          {Number(stats?.totalReceivable || 0).toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
          })}
        </Text>
      </View>

      <View style={styles.statGrid}>
        <View style={[styles.miniCard, { borderLeftColor: "#FBBF24" }]}>
          <Text style={styles.miniLabel}>Pendentes</Text>
          <Text style={styles.miniValue}>{stats?.pending || 0}</Text>
        </View>

        <View style={[styles.miniCard, { borderLeftColor: "#3B82F6" }]}>
          <Text style={styles.miniLabel}>Em Produção</Text>
          <Text style={styles.miniValue}>{stats?.production || 0}</Text>
        </View>

        <View style={[styles.miniCard, { borderLeftColor: "#EF4444" }]}>
          <Text style={styles.miniLabel}>Atrasados</Text>
          <Text style={[styles.miniValue, { color: "#EF4444" }]}>
            {stats?.overdue || 0}
          </Text>
        </View>
      </View>
    </View>
  );
};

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
    iconName: "file-tray-stacked-outline",
    pageName: "/projects",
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
    pageName: "/finance",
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
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    const init = async () => {
      const d = await dbGetDashboardStats(db);
      setStats(d);
    };
  }, []);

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
      <View style={{ height: 10 }} />
      <Dashboard stats={stats} />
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
        ListFooterComponent={() => (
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
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  separator: {
    height: 12,
  },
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
  dashContainer: {
    padding: 20,
    backgroundColor: "#FFF",
    borderRadius: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    elevation: 2,
  },
  dashTitle: {
    ...Typography.semibold,
    fontSize: 12,
    color: "#9CA3AF",
    letterSpacing: 1.5,
    marginBottom: 15,
  },
  mainStatCard: {
    marginBottom: 20,
  },
  mainStatLabel: {
    ...Typography.regular,
    fontSize: 14,
    color: "#6B7280",
  },
  mainStatValue: {
    ...Typography.semibold,
    fontSize: 32,
    color: Colors.text,
  },
  statGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  miniCard: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    padding: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
  },
  miniLabel: {
    ...Typography.regular,
    fontSize: 10,
    color: "#6B7280",
    textTransform: "uppercase",
  },
  miniValue: {
    ...Typography.semibold,
    fontSize: 18,
    color: Colors.text,
    marginTop: 4,
  },
});

export default App;
