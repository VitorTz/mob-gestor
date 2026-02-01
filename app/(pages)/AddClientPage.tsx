import PageHeader from "@/components/PageHeader";
import { Colors } from "@/constants/Colors";
import { Typography } from "@/constants/typography";
import { ClientDTO } from "@/dtos/ClientDTO";
import { applyCpfMask, applyPhoneMask } from "@/helpers/util";
import { dbCreateClient, dbEditClient, dbGetClientById } from "@/lib/database";
import { AppStyle } from "@/styles/AppStyle";
import { router } from "expo-router";
import { useLocalSearchParams } from "expo-router/build/hooks";
import { useSQLiteContext } from "expo-sqlite";
import React, { useEffect, useState } from "react";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

const AddClientPage = () => {
  const db = useSQLiteContext();
  const { isEditing, clientId } = useLocalSearchParams();

  const editActive = (isEditing as any) == 1;
  const clientIdInt = clientId ? parseInt(clientId as any) : null;

  const [form, setForm] = useState<ClientDTO>({
    id: null,
    name: "",
    nickname: "",
    phone: "",
    email: "",
    address: "",
    observation: "",
    cpf: "",
  });

  useEffect(() => {
    const init = async () => {
      const c = await dbGetClientById(db, clientIdInt!);
      if (c) {
        setForm(c);
      }
    };
    if (clientIdInt) {
      init();
    }
  }, [clientIdInt]);

  const clearForm = () => {
    setForm({
      id: null,
      name: "",
      nickname: "",
      phone: "",
      email: "",
      address: "",
      observation: "",
      cpf: "",
    });
  };

  const handleCreateClient = async () => {
    if (!form.name.trim()) {
      Toast.show({
        text1: "Campo Obrigatório",
        text2: "O nome do cliente é necessário.",
        type: "error",
      });
      return;
    }

    try {
      if (editActive) {
        await dbEditClient(db, { ...form, id: clientIdInt });
      } else {
        await dbCreateClient(db, form);
      }
      Toast.show({
        text1: "Sucesso!",
        text2: `Cliente ${editActive ? "editado" : "cadastrado"} com sucesso.`,
        type: "success",
      });
      clearForm();
      router.back();
    } catch (error) {
      Toast.show({
        text1: "Erro no Banco",
        text2: "Não foi possível salvar o cliente.",
        type: "error",
      });
    }
  };

  const pageTitle = editActive ? "Editar Cliente" : "Novo Cliente";

  return (
    <SafeAreaView style={AppStyle.safeArea}>
      <PageHeader title={pageTitle} iconName="people-circle-outline" />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "padding"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 10 }}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.label}>Nome Completo *</Text>
          <TextInput
            style={styles.input}
            autoFocus
            value={form.name}
            onChangeText={(t) => setForm({ ...form, name: t })}
          />

          <Text style={styles.label}>Apelido</Text>
          <TextInput
            style={styles.input}
            value={form.nickname}
            onChangeText={(t) => setForm({ ...form, nickname: t })}
          />

          <Text style={styles.label}>Telefone / WhatsApp</Text>
          <TextInput
            style={styles.input}
            value={form.phone}
            keyboardType="phone-pad"
            maxLength={15}
            onChangeText={(t) => {
              const masked = applyPhoneMask(t);
              setForm({ ...form, phone: masked });
            }}
          />

          <Text style={styles.label}>E-mail</Text>
          <TextInput
            style={styles.input}
            value={form.email}
            autoCapitalize="none"
            keyboardType="email-address"
            onChangeText={(t) => setForm({ ...form, email: t })}
          />

          <Text style={styles.label}>Endereço</Text>
          <TextInput
            style={[styles.input, { height: 80 }]}
            multiline
            value={form.address}
            textAlignVertical="top"
            onChangeText={(t) => setForm({ ...form, address: t })}
          />

          <Text style={styles.label}>CPF (para Contratos)</Text>
          <TextInput
            style={styles.input}
            value={form.cpf}
            keyboardType="numeric"
            onChangeText={(t) => setForm({ ...form, cpf: applyCpfMask(t) })}
          />

          <Text style={styles.label}>Observações Técnicas / Logística</Text>
          <TextInput
            style={[styles.input, { height: 100 }]}
            multiline
            value={form.observation}
            textAlignVertical="top"
            onChangeText={(t) => setForm({ ...form, observation: t })}
          />

          <Pressable style={styles.saveButton} onPress={handleCreateClient}>
            <Text style={styles.saveButtonText}>Salvar</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default AddClientPage;

const styles = StyleSheet.create({
  label: {
    ...Typography.regular,
    fontSize: 16,
    marginBottom: 8,
    color: Colors.text,
    opacity: 0.7,
  },
  input: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    color: Colors.text,
  },
  saveButton: {
    backgroundColor: Colors.primary,
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
    marginBottom: 20,
  },
  saveButtonText: {
    ...Typography.semibold,
    color: Colors.backgroundColor,
    fontSize: 16,
  },
});
