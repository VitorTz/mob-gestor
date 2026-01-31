import CostCompositionPanel from "@/components/project/CostCompositionPanel";
import ProjectAttachments from "@/components/project/ProjectAttachments";
import ProjectItem from "@/components/project/ProjectItem";
import ScheduleItem from "@/components/ScheduleItem";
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
  dbCreateSchedule,
  dbDeleteAttachment,
  dbDeleteProjectItem,
  dbDeleteSchedule,
  dbGetAttachments,
  dbGetProjectDTOUpdateById,
  dbGetProjectItems,
  dbGetSchedules,
  dbUpdateProject,
  dbUpdateProjectDeadline,
  dbUpdateProjectItem,
  dbUpdateProjectStatus,
  dbUpdateScheduleStatus,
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
  Dimensions,
  FlatList,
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

const { width: SCREEN_WIDTH } = Dimensions.get("window");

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

  const [schedules, setSchedules] = useState([]);
  const [isScheduleModalVisible, setScheduleModalVisible] = useState(false);
  const [newSchedule, setNewSchedule] = useState({
    type: "measurement",
    date: "",
    notes: "",
  });
  const [showDateStep, setShowDateStep] = useState(false);
  const [showTimeStep, setShowTimeStep] = useState(false);
  const [tempDate, setTempDate] = useState(new Date());

  const loadSchedules = async () => {
    const data = await dbGetSchedules(db, Number(id));
    setSchedules(data as any);
  };

  const handleCreateSchedule = async () => {
    if (!newSchedule.date) return Toast.show({ text1: "Selecione a data" });
    await dbCreateSchedule(db, {
      projectId: Number(id),
      type: newSchedule.type,
      scheduledAt: newSchedule.date,
      notes: newSchedule.notes,
    });
    setScheduleModalVisible(false);
    loadSchedules();
  };

  const closeScheduleModal = () => {
    Keyboard.dismiss(); // 1. Tira o foco de qualquer input
    setTimeout(() => {
      // 2. Dá um tempo minúsculo para o teclado iniciar o fechamento
      setScheduleModalVisible(false);
    }, 50);
  };

  const onScheduleDateChange = (event: any, selectedDate?: Date) => {
    setShowDateStep(false);
    if (selectedDate) {
      setTempDate(selectedDate);
      // Após escolher a data, abre automaticamente o relógio
      setShowTimeStep(true);
    }
  };

  const onScheduleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimeStep(false);
    if (selectedTime) {
      const finalDate = new Date(tempDate);
      finalDate.setHours(selectedTime.getHours());
      finalDate.setMinutes(selectedTime.getMinutes());
      setTempDate(finalDate);

      // Formata para exibição no botão (Ex: 31/01/2026 14:30)
      const formatted = finalDate.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      setNewSchedule({
        ...newSchedule,
        date: formatted,
        rawDate: finalDate.toISOString(),
      } as any);
    }
  };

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
  const [viewerIndex, setViewerIndex] = useState<number>(0);
  const [isImageModalVisible, setImageModalVisible] = useState(false);

  const openImage = (index: number) => {
    setViewerIndex(index);
    setImageModalVisible(true);
  };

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
      await loadSchedules();
      setForm(data);
      setItemsList(items);
    } else {
      Toast.show({ text1: "Projeto não encontrado", type: "error" });
      router.back();
    }
    setLoading(false);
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

          <ProjectAttachments
            images={images}
            pdfs={pdfs}
            openImage={openImage}
            pickDocument={pickDocument}
            pickImage={pickImage}
            handleDeleteAttachment={handleDeleteAttachment}
          />

          <View style={{ height: 20 }} />
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Agenda de Visitas</Text>
            <Pressable
              style={styles.addBtnSmall}
              onPress={() => setScheduleModalVisible(true)}
            >
              <Ionicons name="calendar" size={20} color="#FFF" />
            </Pressable>
          </View>

          <View style={{ marginTop: 15 }}>
            {schedules.map((item: any) => (
              <ScheduleItem
                key={item.id}
                item={item}
                onToggle={async (id: any, val: any) => {
                  await dbUpdateScheduleStatus(db, id, val);
                  loadSchedules();
                }}
                onDelete={async (id: any) => {
                  await dbDeleteSchedule(db, id);
                  loadSchedules();
                }}
              />
            ))}
          </View>
          <View style={{ height: 20 }} />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* MODAL BOTTOM SHEET PARA NOVO AGENDAMENTO */}
      <Modal
        visible={isScheduleModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={closeScheduleModal}
      >
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : "padding"}
            keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
            style={styles.bottomSheetContainer}
          >
            <Pressable style={{ flex: 1 }} onPress={closeScheduleModal} />

            <View style={styles.bottomSheetContainer}>
              <ScrollView
                bounces={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={{ paddingBottom: 20 }}
              >
                <Text style={[styles.sectionTitle, { marginBottom: 20 }]}>
                  Novo Agendamento
                </Text>

                <Text style={styles.miniLabel}>Tipo de Visita</Text>
                <View style={styles.typeSelector}>
                  <Pressable
                    style={[
                      styles.typeBtn,
                      newSchedule.type === "measurement" &&
                        styles.typeBtnActive,
                    ]}
                    onPress={() =>
                      setNewSchedule({ ...newSchedule, type: "measurement" })
                    }
                  >
                    <Ionicons
                      name="calculator"
                      size={16}
                      color={
                        newSchedule.type === "measurement" ? "#FFF" : "#6B7280"
                      }
                    />
                    <Text
                      style={[
                        styles.typeBtnText,
                        newSchedule.type === "measurement" && { color: "#FFF" },
                      ]}
                    >
                      Medição
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.typeBtn,
                      newSchedule.type === "assembly" && styles.typeBtnActive,
                    ]}
                    onPress={() =>
                      setNewSchedule({ ...newSchedule, type: "assembly" })
                    }
                  >
                    <Ionicons
                      name="hammer"
                      size={16}
                      color={
                        newSchedule.type === "assembly" ? "#FFF" : "#6B7280"
                      }
                    />
                    <Text
                      style={[
                        styles.typeBtnText,
                        newSchedule.type === "assembly" && { color: "#FFF" },
                      ]}
                    >
                      Montagem
                    </Text>
                  </Pressable>
                </View>

                <Text style={styles.miniLabel}>Data e Horário</Text>
                <Pressable
                  style={styles.input}
                  onPress={() => {
                    Keyboard.dismiss();
                    setShowDateStep(true);
                  }}
                >
                  <View style={styles.dateRowInternal}>
                    <Text
                      style={
                        newSchedule.date
                          ? { color: Colors.text }
                          : { color: "#9CA3AF" }
                      }
                    >
                      {newSchedule.date || "Selecionar dia e hora..."}
                    </Text>
                    <Ionicons
                      name="time-outline"
                      size={20}
                      color={Colors.primary}
                    />
                  </View>
                </Pressable>

                <Text style={styles.miniLabel}>Observações (Opcional)</Text>
                <TextInput
                  style={[styles.input, { height: 80 }]}
                  placeholder="Ex: Levar amostras de MDF texturizado"
                  multiline
                  value={newSchedule.notes}
                  onChangeText={(t) =>
                    setNewSchedule({ ...newSchedule, notes: t })
                  }
                />

                <View style={styles.row}>
                  <Pressable
                    style={[styles.saveButton, { flex: 1 }]}
                    onPress={async () => {
                      Keyboard.dismiss();
                      await handleCreateSchedule();
                    }}
                  >
                    <Text style={styles.saveButtonText}>Confirmar Visita</Text>
                  </Pressable>

                  <Pressable
                    style={styles.cancelLink}
                    onPress={closeScheduleModal}
                  >
                    <Text style={styles.cancelLinkText}>Cancelar</Text>
                  </Pressable>
                </View>
              </ScrollView>
            </View>
          </KeyboardAvoidingView>
        </View>
        {/* Pickers Nativos continuam aqui */}
        {showDateStep && (
          <DateTimePicker
            value={tempDate}
            mode="date"
            display="calendar"
            onChange={onScheduleDateChange}
          />
        )}
        {showTimeStep && (
          <DateTimePicker
            value={tempDate}
            mode="time"
            is24Hour={true}
            display="clock"
            onChange={onScheduleTimeChange}
          />
        )}
      </Modal>
      <Modal
        visible={isImageModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <View style={styles.viewerOverlay}>
          {/* Header com contador e botão fechar */}
          <View style={styles.viewerHeader}>
            <Text style={styles.viewerCounter}>
              {viewerIndex + 1} / {images.length}
            </Text>
            <Pressable
              onPress={() => setImageModalVisible(false)}
              style={styles.viewerCloseBtn}
            >
              <Ionicons name="close" size={30} color="#FFF" />
            </Pressable>
          </View>

          <FlatList
            data={images}
            horizontal
            pagingEnabled // Faz o "snap" automático entre imagens
            showsHorizontalScrollIndicator={false}
            initialScrollIndex={viewerIndex}
            getItemLayout={(_, index) => ({
              length: SCREEN_WIDTH,
              offset: SCREEN_WIDTH * index,
              index,
            })}
            onMomentumScrollEnd={(e) => {
              const nextIndex = Math.round(
                e.nativeEvent.contentOffset.x / SCREEN_WIDTH,
              );
              setViewerIndex(nextIndex);
            }}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View
                style={{
                  width: SCREEN_WIDTH,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Image
                  source={{ uri: item.path }}
                  style={styles.fullImage}
                  resizeMode="contain"
                />
              </View>
            )}
          />

          {/* Footer com compartilhamento e nome do arquivo */}
          <View style={styles.viewerFooter}>
            <Text style={styles.viewerFilename} numberOfLines={1}>
              {images[viewerIndex]?.path.split("/").pop()}
            </Text>
            <Pressable
              style={styles.viewerActionBtn}
              onPress={() => Sharing.shareAsync(images[viewerIndex].path)}
            >
              <Ionicons name="share-social-outline" size={24} color="#FFF" />
              <Text style={styles.viewerActionText}>Enviar Foto</Text>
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
  viewerContent: {
    width: "100%",
    height: "70%",
    justifyContent: "center",
    alignItems: "center",
  },
  viewerOverlay: {
    flex: 1,
    backgroundColor: "#000",
  },
  viewerHeader: {
    position: "absolute",
    top: 50,
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    zIndex: 20,
    alignItems: "center",
  },
  viewerCounter: {
    ...Typography.semibold,
    color: "#FFF",
    fontSize: 16,
  },
  viewerCloseBtn: {
    padding: 5,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: 20,
  },
  fullImage: {
    width: SCREEN_WIDTH,
    height: "80%",
  },
  viewerFooter: {
    position: "absolute",
    bottom: 40,
    width: "100%",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  viewerFilename: {
    color: "#9CA3AF",
    fontSize: 12,
    marginBottom: 15,
  },
  viewerActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.15)",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.3)",
  },
  viewerActionText: {
    color: "#FFF",
    fontWeight: "600",
  },
  bottomSheetContainer: {
    backgroundColor: "#FFF",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 10,
    width: "100%",
    maxHeight: Dimensions.get("window").height * 0.8,
  },
  typeBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  miniLabel: {
    ...Typography.semibold,
    fontSize: 12,
    color: Colors.primary,
    marginBottom: 6,
    textTransform: "uppercase",
    opacity: 0.7,
  },
  typeSelector: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  typeBtn: {
    flex: 1,
    flexDirection: "row",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  typeBtnText: { ...Typography.regular, color: "#6B7280" },
  dateRowInternal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cancelLink: {
    padding: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelLinkText: {
    ...Typography.regular,
    color: "#EF4444",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
});
