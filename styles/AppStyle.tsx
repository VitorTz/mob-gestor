import { StyleSheet } from "react-native";
import { ButtonsStyle } from "./ButtonStyle";
import { GridStyle } from "./GridStyle";
import { InputsStyle } from "./InputStyle";
import { TypographyStyle } from "./TypographyStyle";
import { UtilitiesStyle } from "./UtilitiesStyle";

export const AppStyle = StyleSheet.create({
  ...InputsStyle,
  ...ButtonsStyle,
  ...TypographyStyle,
  ...GridStyle,
  ...UtilitiesStyle,
});
