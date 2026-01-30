import CostCompositionPanel from "@/components/project/CostCompositionPanel";
import ProjectItem from "@/components/project/ProjectItem";
import { AppConstants } from "@/constants/AppConstants";
import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import {
  Budget,
  ProjectDTOUpdate,
  ProjectItemDTO,
  ProjectItemDTOCreate,
} from "@/dtos/ProjectDTO";
import {
  dbCreateAttachment,
  dbCreateProjectItem,
  dbDeleteAttachment,
  dbDeleteProjectItem,
  dbGetAttachments,
  dbGetProjectDTOUpdateById,
  dbGetProjectItems,
  dbUpdateProject,
  dbUpdateProjectDeadline,
  dbUpdateProjectItem,
  dbUpdateProjectStatus,
} from "@/lib/database";
import { AppStyle } from "@/styles/AppStyle";
import Ionicons from "@expo/vector-icons/Ionicons";
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing"; // Importe no topo do arquivo
import { useSQLiteContext } from "expo-sqlite";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

const EditProjectPage = () => {
  const { id } = useLocalSearchParams();
  const db = useSQLiteContext();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<ProjectDTOUpdate | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [budget, setBudget] = useState<Budget>({
    baseCost: 0,
    netProfit: 0,
    profitMargim: 0,
    totalMaterialsCost: 0,
    totalValue: 0,
  });

  const [attachments, setAttachments] = useState<
    { id: number; path: string; type: string }[]
  >([]);
  // Estado para o novo item que está sendo digitado
  const [itemInput, setItemInput] = useState<ProjectItemDTOCreate>({
    projectId: Number(id),
    description: "",
    quantity: 1,
    unitPrice: 0.0,
  });

  const [itemsList, setItemsList] = useState<ProjectItemDTO[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isImageModalVisible, setImageModalVisible] = useState(false);

  const images = attachments.filter((a) => a.type === "image");
  const pdfs = attachments
    .filter((a) => a.type === "pdf")
    .sort((a, b) => a.path.localeCompare(b.path));

  useEffect(() => {
    loadProject();
  }, [id]);

  useEffect(() => {
    if (form) {
      calculateBudget();
    }
  }, [form, itemsList]);

  const loadProject = async () => {
    const data = await dbGetProjectDTOUpdateById(db, Number(id));
    if (data) {
      const items = await dbGetProjectItems(db, data.id);
      await loadAttachments();
      setForm(data);
      setItemsList(items);
    } else {
      Toast.show({ text1: "Projeto não encontrado", type: "error" });
      router.back();
    }
    setLoading(false);
  };

  const openImage = (path: string) => {
    setSelectedImage(path);
    setImageModalVisible(true);
  };

  const loadAttachments = async () => {
    const data = await dbGetAttachments(db, Number(id));
    setAttachments(data);
  };

  const saveFileLocally = async (uri: string, fileName: string) => {
    // 1. Caminho base usando a nova API de Paths
    const projectDirPath = `${FileSystem.Paths.document.uri}attachments/project_${id}/`;

    // 2. Cria a instância do diretório
    const dir = new FileSystem.Directory(projectDirPath);

    // 3. Verifica se existe e cria (A forma correta na nova API)
    // O método exists() retorna um booleano de forma síncrona ou dir.info()
    if (!dir.exists) {
      dir.create({ intermediates: true });
    }

    // 4. Cria as referências de arquivo
    const sourceFile = new FileSystem.File(uri);
    const destinationFile = new FileSystem.File(projectDirPath, fileName);

    // 5. Copia o arquivo
    sourceFile.copy(destinationFile);

    console.log(fileName);
    console.log(destinationFile.uri);
    return destinationFile.uri;
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.8,
      allowsEditing: false,
    });

    if (!result.canceled) {
      const asset = result.assets[0];

      const fileExtension = asset.uri.split(".").pop() || "jpg";
      const fileName = `img_${Date.now()}.${fileExtension}`;

      const localPath = await saveFileLocally(asset.uri, fileName);

      await dbCreateAttachment(db, Number(id), localPath, "image");
      loadAttachments();
    }
  };

  const pickDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: "application/pdf",
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      const localPath = await saveFileLocally(asset.uri, asset.name);

      await dbCreateAttachment(db, Number(id), localPath, "pdf");
      loadAttachments();
    }
  };

  const handleDeleteAttachment = async (attachId: number, path: string) => {
    try {
      const file = new FileSystem.File(path);
      if (file.exists) {
        file.delete();
      }
      await dbDeleteAttachment(db, attachId);
      loadAttachments();
    } catch (e) {
      Toast.show({ text1: "Erro ao deletar arquivo", type: "error" });
    }
  };

  const calculateBudget = async () => {
    const totalMaterialsCost = itemsList.reduce(
      (acc, item) => acc + item.quantity * item.unitPrice,
      0,
    );
    const profitMargim =
      form!.profitMargin != 0 ? 1 + form!.profitMargin / 100 : 1;
    const baseCost = totalMaterialsCost + form!.fixedCosts;
    const totalValue = (baseCost + form!.laborValue) * profitMargim;
    const netProfit = totalValue - totalMaterialsCost - form!.fixedCosts;
    setBudget({
      totalMaterialsCost,
      baseCost,
      netProfit,
      profitMargim,
      totalValue,
    });
    const data = { ...form!, totalValue };
    await dbUpdateProject(db, data);
  };

  const addItem = async () => {
    Keyboard.dismiss();
    if (!itemInput.description.trim()) {
      Toast.show({ text1: "Descreva o item", type: "error" });
      return;
    }
    try {
      const n = await dbCreateProjectItem(db, itemInput);
      setItemsList([n, ...itemsList]);
      setItemInput({
        projectId: Number(id),
        description: "",
        quantity: 1,
        unitPrice: 0.0,
      });
    } catch (e) {
      Toast.show({ text1: "Erro ao adicionar item", type: "error" });
    }
  };

  const removeItem = async (itemId: number) => {
    await dbDeleteProjectItem(db, itemId);
    setItemsList((p) => p.filter((i) => i.id !== itemId));
  };

  const updateQuantity = async (item: ProjectItemDTO, change: number) => {
    const newQuantity = item.quantity + change;

    if (newQuantity <= 0) {
      await removeItem(item.id);
      return;
    }

    const updatedItem = { ...item, quantity: newQuantity };
    try {
      await dbUpdateProjectItem(db, updatedItem);
      setItemsList((prev) =>
        prev.map((i) => (i.id === item.id ? updatedItem : i)),
      );
    } catch (e) {
      Toast.show({ text1: "Erro ao atualizar quantidade", type: "error" });
    }
  };

  const onDateChange = async (
    event: DateTimePickerEvent,
    selectedDate?: Date,
  ) => {
    setShowDatePicker(false);
    if (selectedDate && form) {
      const formattedDate = selectedDate.toLocaleDateString("pt-BR");
      setForm({ ...form, deadline: formattedDate });
      await dbUpdateProjectDeadline(db, Number(id), formattedDate);
    }
  };

  const onStatusChange = async (sts: string) => {
    setForm({ ...form!, status: sts as any });
    await dbUpdateProjectStatus(db, Number(id), sts);
  };

  const handleFixedCostsChange = async (value: string) => {
    const fixedCosts = Number(value.replace(",", "."));
    const newForm: ProjectDTOUpdate = {
      ...form!,
      fixedCosts,
    };
    setForm(newForm);
    await dbUpdateProject(db, newForm!);
  };

  const handleLaborChange = async (value: string) => {
    const laborValue = Number(value.replace(",", "."));
    const newForm: ProjectDTOUpdate = {
      ...form!,
      laborValue,
    };
    setForm(newForm);
    await dbUpdateProject(db, newForm!);
  };

  const handleMarginChange = async (value: string) => {
    const profitMargin = Number(value.replace(",", "."));
    const newForm: ProjectDTOUpdate = {
      ...form!,
      profitMargin,
    };
    setForm(newForm);
    await dbUpdateProject(db, newForm!);
  };

  const handleShare = async () => {
    try {
      const separator = "------------------------------------------";
      const dateNow = new Date().toLocaleDateString("pt-BR");

      // Formatação da lista de itens com preenchimento de espaços para alinhar
      const itemsText = itemsList
        .map((item) => {
          return `${item.description.toUpperCase()}\n   Quantidade: ${item.quantity} UN`;
        })
        .join("\n\n"); // Espaço extra entre itens para clareza

      const message =
        `ORÇAMENTO DE SERVIÇOS TÉCNICOS\n` +
        `EMISSÃO: ${dateNow}\n` +
        `${separator}\n\n` +
        `O.S. Nº: ${form!.id}\n` +
        `PROJETO: ${form!.title.toUpperCase()}\n` +
        `CLIENTE: ${form!.clientName.toUpperCase()}\n` +
        `${separator}\n\n` +
        `ITENS E MATERIAIS:\n\n` +
        `${itemsText || "Especificações conforme projeto executivo"}\n` +
        `${separator}\n\n` +
        `${form!.description ? `OBSERVAÇÕES ADICIONAIS:\n\n${form!.description}\n\n` : ""}` +
        `${separator}\n` +
        `PRAZO DE ENTREGA ESTIMADO: ${form!.deadline || "A DEFINIR"}\n` +
        `VALOR TOTAL: ${budget.totalValue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}\n`;

      await Share.share({
        message,
        title: `Orçamento Profissional - ${form!.title}`,
      });
    } catch (error) {
      Toast.show({ text1: "Erro ao compartilhar", type: "error" });
    }
  };

  if (loading || !form) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={AppStyle.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView keyboardShouldPersistTaps="handled">
          <Text style={styles.label}>Título do Projeto *</Text>
          <TextInput
            style={styles.input}
            value={form.title}
            onChangeText={(t) => setForm({ ...form, title: t })}
          />
          <Text style={styles.label}>Status do Projeto</Text>
          <View style={styles.statusGrid}>
            {AppConstants.statusOptionsList.map((opt) => {
              const isActive = form.status === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={async () => await onStatusChange(opt.id)}
                  style={[
                    styles.statusButton,
                    isActive && {
                      backgroundColor: opt.color,
                      borderColor: opt.color,
                    },
                  ]}
                >
                  <Ionicons
                    name={opt.icon as any}
                    size={18}
                    color={isActive ? "#FFF" : opt.color}
                  />
                  <Text
                    style={[
                      styles.statusButtonText,
                      isActive && { color: "#FFF" },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Prazo/Entrega</Text>
              <Pressable onPress={() => setShowDatePicker(true)}>
                <View style={[styles.input, styles.dateInputContainer]}>
                  <Text
                    style={[
                      styles.dateText,
                      !form.deadline && styles.placeholderText,
                    ]}
                  >
                    {form.deadline || "Selecionar data"}
                  </Text>
                  <Ionicons
                    name="calendar-outline"
                    size={20}
                    color={Colors.primary}
                  />
                </View>
              </Pressable>
            </View>

            {showDatePicker && (
              <DateTimePicker
                value={new Date()}
                mode="date"
                display="calendar"
                onChange={onDateChange}
              />
            )}
          </View>
          <CostCompositionPanel
            budget={budget}
            project={form}
            handleFixedCostsChange={handleFixedCostsChange}
            handleLaborChange={handleLaborChange}
            handleMarginChange={handleMarginChange}
          />
          {/* BOTÃO DE COMPARTILHAR */}
          <Pressable style={styles.shareBtn} onPress={handleShare}>
            <Ionicons name="share-outline" size={20} color="#FFF" />
            <Text style={styles.shareBtnText}>Compartilhar Orçamento</Text>
          </Pressable>
          <View style={styles.divider} />
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Materiais</Text>
          </View>
          <View style={styles.simpleFormContainer}>
            {/* Campo Descrição */}
            <View style={styles.inputGroup}>
              <Text style={styles.miniLabel}>Descrição do Material</Text>
              <TextInput
                style={styles.input}
                value={itemInput.description}
                onChangeText={(t) =>
                  setItemInput({ ...itemInput, description: t })
                }
              />
            </View>

            {/* Linha de Quantidade e Preço */}
            <View style={styles.row}>
              <View style={{ flex: 0.4, marginRight: 10 }}>
                <Text style={styles.miniLabel}>Qtd.</Text>
                <TextInput
                  style={styles.input}
                  keyboardType="numeric"
                  value={String(itemInput.quantity)}
                  onChangeText={(t) =>
                    setItemInput({ ...itemInput, quantity: Number(t) || 0 })
                  }
                />
              </View>

              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={styles.miniLabel}>Preço Unitário (R$)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0,00"
                  keyboardType="numeric"
                  value={itemInput.unitPrice.toString()}
                  onChangeText={(t) =>
                    setItemInput({
                      ...itemInput,
                      unitPrice: Number(t.replace(",", ".")),
                    })
                  }
                />
              </View>

              {/* Botão alinhado com o input (sem label em cima dele para manter o alinhamento) */}
              <View style={{ justifyContent: "flex-end", marginBottom: 20 }}>
                <Pressable style={styles.addBtnSmall} onPress={addItem}>
                  <Ionicons name="add" size={24} color="#FFF" />
                </Pressable>
              </View>
            </View>
          </View>
          {/* Listagem de Itens Adicionados */}
          <View style={styles.itemsContainer}>
            {itemsList.map((item) => (
              <ProjectItem
                key={item.id}
                item={item}
                updateQuantity={updateQuantity}
              />
            ))}
          </View>
          <View style={styles.divider} />
          <Text style={styles.label}>Descrição do Projeto</Text>
          <TextInput
            style={[styles.input, { height: 120 }]}
            multiline
            textAlignVertical="top"
            value={form.description}
            onChangeText={(t) => setForm({ ...form, description: t })}
          />

          <View style={styles.divider} />

          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Anexos</Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable onPress={pickImage} style={styles.attachBtnIcon}>
                <Ionicons
                  name="image-outline"
                  size={20}
                  color={Colors.primary}
                />
              </Pressable>
              <Pressable onPress={pickDocument} style={styles.attachBtnIcon}>
                <Ionicons
                  name="document-attach-outline"
                  size={20}
                  color={Colors.primary}
                />
              </Pressable>
            </View>
          </View>
          {/* Galeria de Imagens */}
          {images.length > 0 && (
            <View style={styles.gallery}>
              {images.map((img) => (
                <Pressable
                  key={img.id}
                  style={styles.imageWrapper}
                  onPress={() => openImage(img.path)}
                >
                  <Image source={{ uri: img.path }} style={styles.thumbnail} />
                  <Pressable
                    onPress={() => handleDeleteAttachment(img.id, img.path)}
                    style={styles.deleteFileBtn}
                  >
                    <Ionicons name="close-circle" size={20} color="#EF4444" />
                  </Pressable>
                </Pressable>
              ))}
            </View>
          )}
          {/* Lista de PDFs */}
          <View style={{ gap: 8, marginTop: 10 }}>
            {pdfs.map((pdf) => (
              <View key={pdf.id} style={styles.pdfItem}>
                <Ionicons name="document-text" size={24} color="#EF4444" />
                <Text style={styles.pdfName} numberOfLines={1}>
                  {pdf.path.split("/").pop()}
                </Text>
                <Pressable
                  onPress={() => handleDeleteAttachment(pdf.id, pdf.path)}
                >
                  <Ionicons name="trash-outline" size={20} color="#6B7280" />
                </Pressable>
              </View>
            ))}
          </View>
          <View style={{ height: 60 }} />
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal
        visible={isImageModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View style={styles.viewerOverlay}>
          {/* Botão para Fechar */}
          <Pressable
            style={styles.viewerCloseBtn}
            onPress={() => setImageModalVisible(false)}
          >
            <Ionicons name="close" size={30} color="#FFF" />
          </Pressable>

          {selectedImage && (
            <View style={styles.viewerContent}>
              <Image
                source={{ uri: selectedImage }}
                style={styles.fullImage}
                resizeMode="contain"
              />

              {/* Nome do arquivo no rodapé do viewer */}
              <Text style={styles.viewerFilename}>
                {selectedImage.split("/").pop()}
              </Text>
            </View>
          )}

          {/* Botão de Ação Rápida no Viewer */}
          <View style={styles.viewerFooter}>
            <Pressable
              style={styles.viewerActionBtn}
              onPress={async () => {
                if (selectedImage) {
                  // Verifica se o compartilhamento está disponível no dispositivo
                  const isAvailable = await Sharing.isAvailableAsync();

                  if (isAvailable) {
                    await Sharing.shareAsync(selectedImage, {
                      mimeType: selectedImage.endsWith(".pdf")
                        ? "application/pdf"
                        : "image/jpeg",
                      dialogTitle: "Compartilhar anexo do projeto",
                    });
                  } else {
                    Toast.show({
                      text1: "Compartilhamento não disponível",
                      type: "error",
                    });
                  }
                }
              }}
            >
              <Ionicons name="share-social-outline" size={24} color="#FFF" />
              <Text style={styles.viewerActionText}>Enviar Arquivo</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default EditProjectPage;

const styles = StyleSheet.create({
  headerTitle: {
    ...Typography.semibold,
    fontSize: 22,
    marginBottom: 25,
    color: Colors.text,
  },
  label: {
    ...Typography.semibold,
    marginBottom: 8,
    color: Colors.primary,
    opacity: 0.8,
  },
  input: {
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 20,
    color: Colors.text,
  },
  row: { flexDirection: "row", justifyContent: "space-between" },
  statusGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  statusButton: {
    flex: 1,
    minWidth: "30%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#FFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 6,
  },
  statusButtonText: { ...Typography.regular, fontSize: 12, color: "#6B7280" },
  buttonGroup: { marginTop: 10, gap: 10, marginBottom: 40 },
  saveButton: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  saveButtonText: { ...Typography.semibold, color: "#FFF", fontSize: 16 },
  cancelButton: { padding: 12, alignItems: "center" },
  cancelButtonText: { ...Typography.regular, color: "#6B7280", fontSize: 15 },
  divider: { height: 1, backgroundColor: "#E5E7EB", marginVertical: 20 },
  sectionTitle: {
    ...Typography.semibold,
    color: Colors.primary,
  },
  itemsContainer: { marginBottom: 10 },
  sectionHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateInputContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  dateText: {
    ...Typography.regular,
    fontSize: 16,
    color: Colors.text,
  },
  placeholderText: {
    color: "#9CA3AF",
  },
  miniLabel: {
    ...Typography.regular,

    color: Colors.text,
    opacity: 0.6,
    marginBottom: 4,
    marginLeft: 4,
  },
  simpleFormContainer: {
    marginBottom: 10,
  },
  inputGroup: {
    width: "100%",
  },
  addBtnSmall: {
    backgroundColor: Colors.primary,
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    elevation: 2,
  },
  shareBtn: {
    backgroundColor: Colors.primary,
    flexDirection: "row",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 15,
  },
  shareBtnText: {
    ...Typography.semibold,
    color: "#FFF",
    fontSize: 16,
  },
  attachBtnIcon: {
    padding: 8,
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
  },
  gallery: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 15,
  },
  imageWrapper: {
    width: "30%",
    aspectRatio: 1,
    borderRadius: 8,
    overflow: "hidden",
    position: "relative",
    backgroundColor: "#F3F4F6",
  },
  thumbnail: {
    width: "100%",
    height: "100%",
  },
  deleteFileBtn: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: "rgba(255,255,255,0.8)",
    borderRadius: 10,
  },
  pdfItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    gap: 10,
  },
  pdfName: {
    ...Typography.regular,
    fontSize: 14,
    color: Colors.text,
    flex: 1,
  },
  viewerOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.95)", // Fundo bem escuro para destacar a foto
    justifyContent: "center",
    alignItems: "center",
  },
  viewerCloseBtn: {
    position: "absolute",
    top: 50,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
  viewerContent: {
    width: "100%",
    height: "70%",
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: {
    width: "100%",
    height: "100%",
  },
  viewerFilename: {
    ...Typography.regular,
    color: "#9CA3AF",
    fontSize: 12,
    marginTop: 20,
  },
  viewerFooter: {
    position: "absolute",
    bottom: 50,
    width: "100%",
    alignItems: "center",
  },
  viewerActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.1)",
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  viewerActionText: {
    ...Typography.semibold,
    color: "#FFF",
    fontSize: 14,
  },
});
