import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { Budget, ProjectDTOUpdate } from "@/dtos/ProjectDTO";
import React from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";

interface CostCompositionPanelProps {
  project: ProjectDTOUpdate;
  budget: Budget;
  handleFixedCostsChange: (value: string) => any;
  handleLaborChange: (value: string) => any;
  handleMarginChange: (value: string) => any;
}

const CostCompositionPanel = ({
  project,
  budget,
  handleFixedCostsChange,
  handleLaborChange,
  handleMarginChange,
}: CostCompositionPanelProps) => {
  return (
    <View style={styles.financePanel}>
      <View style={styles.priceContainer}>
        {/* Cabeçalho */}
        <View style={styles.priceHeader}>
          <View style={styles.headerIndicator} />
          <Text style={styles.priceLabel}>COMPOSIÇÃO DE CUSTOS</Text>
        </View>

        {/* Grupo de Custos (O que sai do bolso) */}
        <View style={styles.costBox}>
          <View style={styles.breakdownRow}>
            <Text style={styles.costItemLabel}>📦 Materiais</Text>
            <Text style={styles.costItemValue}>
              {budget.totalMaterialsCost.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={styles.costItemLabel}>🚚 Custos Extras</Text>
            <Text style={styles.costItemValue}>
              {project.fixedCosts.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </Text>
          </View>
          <View style={styles.breakdownRow}>
            <Text style={styles.costItemLabel}>🛠️ Mão de Obra</Text>
            <Text style={styles.costItemValue}>
              {project.laborValue.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </Text>
          </View>

          <View style={styles.costTotalRow}>
            <Text style={styles.costTotalLabel}>Custo Total Base</Text>
            <Text style={styles.costTotalValue}>
              {(
                budget.totalMaterialsCost +
                project.fixedCosts +
                project.laborValue
              ).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </Text>
          </View>
        </View>

        {/* Seção de Margem e Fechamento */}
        <View style={styles.finalSection}>
          <View style={styles.breakdownRow}>
            <Text style={styles.marginLabel}>
              Margem de Lucro ({project.profitMargin}%)
            </Text>
            <Text style={styles.marginValue}>
              {(
                (budget.totalMaterialsCost +
                  project.fixedCosts +
                  project.laborValue) *
                (project.profitMargin / 100)
              ).toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </Text>
          </View>

          <View style={styles.priceDivider} />

          <View style={styles.finalPriceRow}>
            <Text style={styles.finalPriceLabel}>VALOR FINAL DO PROJETO</Text>
            <Text style={styles.finalPriceText}>
              {budget.totalValue.toLocaleString("pt-BR", {
                style: "currency",
                currency: "BRL",
              })}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.financeGrid}>
        {/* Materiais */}
        <View style={styles.financeItem}>
          <Text style={styles.financeLabel}>Materiais</Text>
          <Text style={styles.financeValueStatic}>
            {budget.totalMaterialsCost.toLocaleString("pt-BR", {
              style: "currency",
              currency: "BRL",
            })}
          </Text>
        </View>

        {/* Custos Fixos (Luz/Frete) */}
        <View style={styles.financeItem}>
          <Text style={styles.financeLabel}>Custos Extras (R$)</Text>
          <TextInput
            style={styles.miniInput}
            keyboardType="numeric"
            value={String(project.fixedCosts)}
            onChangeText={handleFixedCostsChange}
          />
        </View>
      </View>

      <View style={[styles.financeGrid, { marginTop: 10 }]}>
        {/* Mão de Obra */}
        <View style={styles.financeItem}>
          <Text style={styles.financeLabel}>Mão de Obra (R$)</Text>
          <TextInput
            style={styles.miniInput}
            keyboardType="numeric"
            value={String(project.laborValue)}
            onChangeText={handleLaborChange}
          />
        </View>

        {/* Margem de Lucro */}
        <View style={styles.financeItem}>
          <Text style={styles.financeLabel}>Margem de Lucro (%)</Text>
          <TextInput
            style={styles.miniInput}
            keyboardType="numeric"
            value={project.profitMargin.toString()}
            onChangeText={handleMarginChange}
          />
        </View>
      </View>
    </View>
  );
};

export default CostCompositionPanel;

const styles = StyleSheet.create({
  financePanel: {
    backgroundColor: "#F9FAFB",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginVertical: 10,
  },
  priceContainer: {
    backgroundColor: "#FFF",
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginVertical: 15,
  },
  priceHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  headerIndicator: {
    width: 4,
    height: 16,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  priceLabel: {
    ...Typography.semibold,
    fontSize: 12,
    color: "#6B7280",
    letterSpacing: 1.2,
  },
  costBox: {
    backgroundColor: "#F9FAFB",
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  costItemLabel: {
    ...Typography.regular,
    fontSize: 14,
    color: "#4B5563",
  },
  costItemValue: {
    ...Typography.regular,
    fontSize: 14,
    color: Colors.text,
  },
  costTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
  costTotalLabel: {
    ...Typography.semibold,
    fontSize: 14,
    color: Colors.text,
  },
  costTotalValue: {
    ...Typography.semibold,
    fontSize: 14,
    color: Colors.text,
  },
  finalSection: {
    marginTop: 16,
    paddingHorizontal: 4,
  },
  marginLabel: {
    ...Typography.regular,
    fontSize: 14,
    color: "#059669",
  },
  marginValue: {
    ...Typography.semibold,
    fontSize: 14,
    color: "#059669",
  },
  priceDivider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginVertical: 16,
    borderStyle: "dashed", // Dá um ar de recibo
    borderWidth: 1,
    borderRadius: 1,
  },
  finalPriceRow: {
    alignItems: "flex-end",
  },
  finalPriceLabel: {
    ...Typography.semibold,
    fontSize: 11,
    color: Colors.primary,
    marginBottom: 4,
  },
  finalPriceText: {
    ...Typography.semibold,
    fontSize: 32,
    color: Colors.text,
  },
  financeGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 15,
  },
  financeItem: { flex: 1 },
  financeLabel: {
    ...Typography.regular,
    fontSize: 16,
    color: "#6B7280",
    marginBottom: 4,
  },
  financeValueText: {
    ...Typography.semibold,
    fontSize: 16,
    color: Colors.text,
    paddingTop: 10,
  },
  miniInput: {
    ...Typography.semibold,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 8,
    padding: 8,
    fontSize: 15,
  },
  financeValueStatic: {
    ...Typography.semibold,
    fontSize: 16,
    color: Colors.text,
    paddingVertical: 10,
  },
});
