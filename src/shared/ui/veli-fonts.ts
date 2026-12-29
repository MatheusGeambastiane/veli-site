import localFont from "next/font/local";

export const script = localFont({
  src: "../../features/home/fonts/Fineday-StyleOne.ttf",
  variable: "--font-veli-script",
  display: "swap",
});

export const veliFontClassName = script.variable;
