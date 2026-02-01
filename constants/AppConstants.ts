import { hp, wp } from "@/helpers/util";
import { Platform } from 'react-native';


export const AppConstants = {
  // =========================================================
  // APP INFO
  // =========================================================
  APP: {
    NAME: "Mob Gestor",
    VERSION: "v1.0.0",
    DEBUG: { ENABLED: false },
    KEYBOARD_VIEW_BEHAVIOR: Platform.OS === 'ios' ? 'padding' : 'height'
  },

  // =========================================================
  // UI CONFIG
  // =========================================================
  UI: {
    ANIMATION_TIME: 200,
    MENU: {
      WIDTH: wp(65),
    },
    SCREEN: {
      WIDTH: wp(100),
      HEIGHT: hp(100),
      PADDING_HORIZONTAL: wp(4),
      PADDING_VERTICAL: hp(1.5),
      VALID_WIDTH: wp(92)
    },
    ICON: { SIZE: wp(5) },
    BUTTON: { SIZE: hp(6.4) },
    BORDER_RADIUS: wp(1),
    BOTTOMSHEET_HANDLE_RADIUS: wp(4),
    MARGIN: wp(1.2),
    GAP: hp(1.2),

    ITEM_PADDING: {
      HORIZONTAL: hp(1),
      VERTICAL: hp(1.4),
    },

    TOAST: {
      HEIGHT: hp(8),
      WIDTH: wp(92),
      BOTTOM_OFFSET: 60,
      VISIBILITY_TIME: 2500,
      POSITION: "bottom",
    },
  },
  statusOptionsList: [
    {
      id: "budget",
      label: "Orçamento",
      icon: "file-tray-full-outline",
      color: "#6B7280",
    },
    {
      id: "measurement",
      label: "Medição",
      icon: "resize-outline",
      color: "#3B82F6",
    },
    {
      id: "production",
      label: "Produção",
      icon: "hammer-outline",
      color: "#F59E0B",
    },
    {
      id: "assembly",
      label: "Montagem",
      icon: "home-outline",
      color: "#8B5CF6",
    },
    {
      id: "finished",
      label: "Finalizado",
      icon: "checkmark-circle-outline",
      color: "#10B981",
    },
  ],
  statusOptionsMap: {
    budget: {
      label: "Orçamento",
      color: "#6B7280",
      icon: "file-tray-full-outline",
    },
    measurement: {
      label: "Medição",
      color: "#3B82F6",
      icon: "resize-outline",
    },
    production: {
      label: "Produção",
      color: "#F59E0B",
      icon: "hammer-outline",
    },
    assembly: { label: "Montagem", color: "#8B5CF6", icon: "home-outline" },
    finished: {
      label: "Finalizado",
      color: "#10B981",
      icon: "checkmark-circle-outline",
    },
    cancelled: {
      label: "Cancelado",
      color: "#EF4444",
      icon: "close-circle-outline",
    },
  },
}