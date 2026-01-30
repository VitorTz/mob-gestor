import { hp } from "@/helpers/util";
import { StyleSheet } from "react-native";
import { Colors } from "./Colors";


export const FontSizes = {
  pp: hp(1.4),
  xs: hp(1.8),
  sm: hp(2.2),
  md: hp(2.4),
  lg: hp(2.7),
  xl: hp(3),
};


export const Typography = StyleSheet.create({
  light: {
    fontFamily: "LeagueSpartan_200ExtraLight",
    fontWeight: "200",
    fontSize: FontSizes.xs,
    color: Colors.text
  },  
  lightUnderline: {
    fontFamily: "LeagueSpartan_200ExtraLight",
    fontWeight: "200",
    fontSize: FontSizes.xs,
    color: Colors.text,
    textDecorationLine: "underline"
  },
  regular: {
    fontFamily: "LeagueSpartan_400Regular",
    fontWeight: "400",
    fontSize: FontSizes.sm,
    color: Colors.text
  },
  semibold: {
    fontFamily: "LeagueSpartan_600SemiBold",
    fontWeight: "600",
    fontSize: FontSizes.lg,
    color: Colors.text
  },    
  lightSm: {
    fontFamily: "LeagueSpartan_200ExtraLight",
    color: Colors.text,
    fontSize: FontSizes.sm,
  },
  lightMd: {
    fontFamily: "LeagueSpartan_200ExtraLight",
    color: Colors.text,
    fontSize: FontSizes.md,
  },
  regularMd: {
    fontFamily: "LeagueSpartan_400Regular",
    color: Colors.text,
    fontSize: FontSizes.md,
  },
  regularLg: {
    fontFamily: "LeagueSpartan_400Regular",
    color: Colors.text,
    fontSize: FontSizes.lg,
  },
  semiboldLg: {
    fontFamily: "LeagueSpartan_600SemiBold",
    color: Colors.text,
    fontSize: FontSizes.lg,
  },
  semiboldXl: {
    fontFamily: "LeagueSpartan_600SemiBold",
    color: Colors.text,
    fontSize: FontSizes.xl,
  },
});