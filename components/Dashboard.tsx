import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { DashboardStatsDTO, UpcomingDeadlineDTO } from "@/dtos/DashboardDTO";
import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  LayoutAnimation,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { PieChart } from "react-native-gifted-charts";

interface DashboardProps {
  stats: DashboardStatsDTO;
}

const UpcomingDeadlines = ({
  upcomingDeadlines,
}: {
  upcomingDeadlines?: UpcomingDeadlineDTO[];
}) => {
  const isOverdue = (dateStr: string) => {
    const [day, month, year] = dateStr.split("/").map(Number);
    const deadlineDate = new Date(year, month - 1, day);
    return deadlineDate < new Date();
  };

  if (!upcomingDeadlines || upcomingDeadlines.length == 0) {
    return <></>;
  }

  return (
    <View style={styles.sectionCard}>
      <Text style={styles.sectionTitle}>PRÓXIMOS PRAZOS</Text>
      {upcomingDeadlines.map((item: any, index: number) => (
        <View key={index} style={styles.deadlineRow}>
          <View style={styles.deadlineInfo}>
            <Text style={styles.clientNameText}>
              {item.clientName || "Cliente não informado"}
            </Text>
            <Text style={styles.deadlineTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text
              style={[
                styles.deadlineDate,
                isOverdue(item.deadline) && {
                  color: "#EF4444",
                  fontWeight: "bold",
                },
              ]}
            >
              {isOverdue(item.deadline) ? "ATRASADO: " : "Entrega: "}{" "}
              {item.deadline}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const Dashboard = ({ stats }: DashboardProps) => {
  const [showSensitiveData, setShowSensitiveData] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);

  // Dados do gráfico com todos os status (exceto cancelados para não poluir o visual principal)
  const pieData = [
    { value: stats?.countBudget, color: "#94a3b8", text: "Orc." },
    { value: stats?.countMeasurement, color: "#38bdf8", text: "Med." },
    { value: stats?.countProduction, color: Colors.primary, text: "Prod." },
    { value: stats?.countAssembly, color: "#f59e0b", text: "Mont." },
    { value: stats?.countFinished, color: "#10b981", text: "Fim" },
  ];

  const toggleExpand = () => {
    // Cria a animação de transição suave
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsExpanded(!isExpanded);
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={toggleExpand} style={styles.expandToggle}>
        <View style={styles.expandTextRow}>
          <Ionicons
            name={isExpanded ? "stats-chart" : "stats-chart-outline"}
            size={16}
            color={Colors.primary}
          />
          <Text style={styles.expandLabel}>
            {isExpanded ? "RECOLHER RESUMO" : "VER RESUMO DO NEGÓCIO"}
          </Text>
        </View>
        <Ionicons
          name={isExpanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={Colors.primary}
        />
      </Pressable>
      {isExpanded && (
        <>
          {/* 1. GRÁFICO DE DISTRIBUIÇÃO */}
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>FLUXO DE TRABALHO</Text>
            <View style={styles.chartRow}>
              <PieChart
                data={pieData}
                donut
                radius={65}
                innerRadius={45}
                centerLabelComponent={() => (
                  <Text style={{ fontSize: 18, fontWeight: "bold" }}>
                    {stats?.totalProjects}
                  </Text>
                )}
              />
              <View style={styles.legendContainer}>
                <LegendItem
                  color="#94a3b8"
                  label={`Orçamentos (${stats.countBudget})`}
                />
                <LegendItem
                  color="#38bdf8"
                  label={`Em Medição (${stats.countMeasurement})`}
                />
                <LegendItem
                  color={Colors.primary}
                  label={`Em Produção (${stats.countProduction})`}
                />
                <LegendItem
                  color="#f59e0b"
                  label={`Em Montagem (${stats.countAssembly})`}
                />
                <LegendItem
                  color="#10b981"
                  label={`Concluídos (${stats.countFinished})`}
                />
                {stats.countCancelled > 0 && (
                  <LegendItem
                    color="#ef4444"
                    label={`Cancelados (${stats.countCancelled})`}
                  />
                )}
              </View>
            </View>
          </View>

          {/* 2. CARD DE LUCRO E CUSTO (DADOS SENSÍVEIS) */}
          <View
            style={[
              styles.profitCard,
              !showSensitiveData && styles.profitCardHidden,
            ]}
          >
            <View style={styles.profitHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.profitLabel}>
                  ESTIMATIVA DE PROJETOS EM ANDAMENTO
                </Text>
                <Text style={styles.infoSubtitle}>
                  (Exclui orçamentos e concluídos)
                </Text>
              </View>
              <Pressable
                onPress={() => setShowSensitiveData(!showSensitiveData)}
                style={styles.visibilityBtn}
              >
                <Ionicons
                  name={showSensitiveData ? "eye-off-outline" : "eye-outline"}
                  size={22}
                  color="#064E3B"
                />
              </Pressable>
            </View>

            <View style={styles.valueContainer}>
              <Text style={styles.valueLabel}>Lucro Estimado:</Text>
              <Text style={styles.profitValue}>
                {showSensitiveData
                  ? Number(stats?.netEarnings || 0).toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })
                  : "R$ ••••••"}
              </Text>
            </View>

            <View style={styles.costBreakdown}>
              <Text style={styles.costText}>
                Custos (Material + Fixo):
                <Text style={{ color: "#b91c1c", fontWeight: "bold" }}>
                  {" "}
                  {showSensitiveData
                    ? Number(stats?.totalBaseCosts || 0).toLocaleString(
                        "pt-BR",
                        {
                          style: "currency",
                          currency: "BRL",
                        },
                      )
                    : "R$ ••••••"}
                </Text>
              </Text>
            </View>
          </View>
          <UpcomingDeadlines upcomingDeadlines={stats.upcomingDeadlines} />
        </>
      )}
    </View>
  );
};

const LegendItem = ({ color, label }: { color: string; label: string }) => (
  <View style={styles.legendItem}>
    <View style={[styles.legendColor, { backgroundColor: color }]} />
    <Text style={styles.legendLabel}>{label}</Text>
  </View>
);

export default Dashboard;

const styles = StyleSheet.create({
  container: { flex: 1 },
  sectionCard: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    elevation: 2,
  },
  sectionTitle: {
    ...Typography.semibold,
    fontSize: 14,
    color: "#9CA3AF",
    letterSpacing: 1,
    marginBottom: 15,
  },
  chartRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  legendContainer: { gap: 8 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  legendColor: { width: 12, height: 12, borderRadius: 4 },
  legendLabel: { ...Typography.regular, fontSize: 16, color: "#4B5563" },

  profitCard: {
    backgroundColor: "#ECFDF5",
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#10B981",
    marginBottom: 15,
  },
  profitCardHidden: {
    opacity: 0.9,
  },
  profitHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 15,
  },
  visibilityBtn: {
    padding: 5,
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    borderRadius: 8,
  },
  profitLabel: {
    ...Typography.semibold,
    fontSize: 14,
    color: "#047857",
    letterSpacing: 0.5,
  },
  infoSubtitle: { fontSize: 14, color: "#059669", opacity: 0.7 },
  valueContainer: { marginBottom: 10 },
  valueLabel: { fontSize: 14, color: "#047857", marginBottom: 2 },
  profitValue: { ...Typography.semibold, fontSize: 26, color: "#064E3B" },
  costBreakdown: {
    marginTop: 5,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "rgba(16, 185, 129, 0.2)",
  },
  costText: { ...Typography.regular, fontSize: 14, color: "#064E3B" },

  deadlineRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  deadlineInfo: { flex: 1 },
  clientNameText: {
    ...Typography.semibold,
    fontSize: 12,
    color: Colors.primary,
    textTransform: "uppercase",
    marginBottom: 2,
  },
  deadlineTitle: { ...Typography.regular, fontSize: 18, color: Colors.text },
  deadlineDate: {
    ...Typography.regular,
    fontSize: 14,
    color: "#EF4444",
    marginTop: 2,
  },
  statusBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  expandToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFF",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    // Sombra leve para destacar que é clicável
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  expandTextRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  expandLabel: {
    ...Typography.semibold,
    fontSize: 12,
    color: Colors.primary,
    letterSpacing: 1,
  },
  collapsedDivider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 10,
    width: "60%",
    alignSelf: "center",
  },
});
