import type { TextStyle } from "react-native";

export const color = {
  ink: "#1A1A1A",
  mute: "#62625E",
  line: "#D9D9D6",
  bg: "#F1F1EF",
  card: "#FAFAF8",
  white: "#FFFFFF",
  onGloss: "#111111",
  acc: "#FF5A1F",
  ok: "#3FA650",
  red: "#D9453B",
  redInk: "#A8281E",
  redTint: "#FDEDEB",
  amber: "#FBE9B8",
  amberInk: "#6B4A00",
  amberDot: "#E0A100",
  blue: "#2F6FC9",
  blueTint: "#E4EDF9",
  okTint: "#E3F3E5",
  okInk: "#2B7A38",
  purple: "#8E5BC4",
  purpleSoft: "#EFE6F8",
  teal: "#1F8A83",
  scrim: "#00000080",
  slate: "#5D6B7A",
  nav: "#1E1E1C",
  navActive: "#3A3A37",
} as const;

/** Member avatars and rooms take the next colour in order; the index is what D1 stores. */
export const palette = [
  color.acc,
  color.slate,
  color.teal,
  color.purple,
  color.blue,
  color.red,
  color.ok,
  color.amberInk,
];
export const roomPalette = [color.red, color.blue, color.ok, color.purple, color.teal, color.slate];

export const fontScales = [0.85, 1, 1.15, 1.3, 1.5] as const;

export const toFontScale = (fontSize: number | undefined): number => fontScales[fontSize ?? 1] ?? 1;

export const font = {
  text: "AtkinsonHyperlegibleNext_400Regular",
  textSemi: "AtkinsonHyperlegibleNext_600SemiBold",
  textBold: "AtkinsonHyperlegibleNext_700Bold",
  mono: "AtkinsonHyperlegibleMono_400Regular",
  monoBold: "AtkinsonHyperlegibleMono_700Bold",
} as const;

export const type = {
  body: { fontFamily: font.text, fontSize: 15, lineHeight: 22, color: color.ink },
  name: { fontFamily: font.textSemi, fontSize: 15, lineHeight: 22, color: color.ink },
  sender: { fontFamily: font.monoBold, fontSize: 12, lineHeight: 18, color: color.ink },
  title: { fontFamily: font.monoBold, fontSize: 16, lineHeight: 22, color: color.ink, letterSpacing: 0.5 },
  sub: { fontFamily: font.mono, fontSize: 11, lineHeight: 16, color: color.mute },
  label: {
    fontFamily: font.mono,
    fontSize: 11,
    lineHeight: 16,
    color: color.mute,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  button: {
    fontFamily: font.monoBold,
    fontSize: 14,
    lineHeight: 18,
    color: color.onGloss,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  heading: { fontFamily: font.textBold, fontSize: 22, lineHeight: 28, color: color.ink },
  small: { fontFamily: font.text, fontSize: 13, lineHeight: 18, color: color.mute },
  caption: { fontFamily: font.monoBold, fontSize: 13, lineHeight: 18, color: color.ink, letterSpacing: 0.5 },
  display: { fontFamily: font.textBold, fontSize: 28, lineHeight: 34, color: color.ink },
  lead: { fontFamily: font.text, fontSize: 18, lineHeight: 27, color: color.ink },
  wordmark: { fontFamily: font.textBold, fontSize: 40, lineHeight: 48, color: color.ink },
  taskTitle: { fontFamily: font.textBold, fontSize: 30, lineHeight: 37.5, color: color.ink },
  taskMessage: { fontFamily: font.text, fontSize: 20, lineHeight: 28, color: color.ink },
  taskButton: {
    fontFamily: font.monoBold,
    fontSize: 22,
    lineHeight: 26,
    color: color.onGloss,
    letterSpacing: 3,
    textTransform: "uppercase",
  },
  emptyLine: { fontFamily: font.text, fontSize: 18, lineHeight: 22, color: color.mute },
  notice: { fontFamily: font.text, fontSize: 18, color: color.white },
  message: { fontFamily: font.text, fontSize: 16, lineHeight: 24, color: color.ink },
  messageBig: { fontFamily: font.text, fontSize: 26, lineHeight: 35, color: color.ink },
  newsBody: { fontFamily: font.textBold, fontSize: 20, lineHeight: 27, color: color.ink },
  byline: { fontFamily: font.mono, fontSize: 12, color: color.mute, letterSpacing: 1.5 },
  newTag: { fontFamily: font.monoBold, fontSize: 10, color: color.white },
  replyButton: {
    fontFamily: font.monoBold,
    fontSize: 18,
    lineHeight: 18,
    color: color.onGloss,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  replyInput: { fontFamily: font.text, fontSize: 24, color: color.ink },
  rowTitle: { fontFamily: font.textSemi, fontSize: 18, color: color.ink },
  score: { fontFamily: font.monoBold, fontSize: 34, color: color.ok },
  scoreLabel: { fontFamily: font.monoBold, fontSize: 14, letterSpacing: 1.5, color: color.white },
  roomName: { fontFamily: font.monoBold, fontSize: 17, lineHeight: 22, color: color.ink, letterSpacing: 0.5 },
  timeLarge: { fontFamily: font.mono, fontSize: 13, lineHeight: 16, color: color.mute },
  clock: { fontFamily: font.mono, fontSize: 13, color: color.mute },
  senderLarge: { fontFamily: font.monoBold, fontSize: 14, lineHeight: 18, color: color.ink },
  option: { fontFamily: font.textBold, fontSize: 20, color: color.ink },
  preview: { fontFamily: font.text, fontSize: 22, lineHeight: 30.8, color: color.ink },
  plus: { fontFamily: font.monoBold, fontSize: 11, color: color.purple },
  count: { fontFamily: font.monoBold, fontSize: 13, color: color.white },
} satisfies Record<string, TextStyle>;

export function toScaled(style: TextStyle, scale: number): TextStyle {
  const lineHeight = style.lineHeight === undefined ? undefined : style.lineHeight * scale;

  return { ...style, fontSize: (style.fontSize ?? 0) * scale, lineHeight };
}
