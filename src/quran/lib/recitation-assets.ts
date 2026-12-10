import { Capacitor, registerPlugin } from "@capacitor/core";
export type AssetState = {
  status: "ready" | "preparing" | "missing" | "error" | "wifi" | "confirmation";
  progress: number;
  assetsPath?: string;
};
export const RecitationAssets = registerPlugin<{
  getState(): Promise<AssetState>;
  start(): Promise<void>;
  confirm(): Promise<void>;
}>("RecitationAssets");
let audioRoot = "/audio/murattal";
export function setRecitationAssetsPath(path: string) {
  audioRoot = `${Capacitor.convertFileSrc(`file://${path}`)}/audio/murattal`;
}
export function localRecitationFile(filename: string) { return `${audioRoot}/${filename}`; }
export function isNativeRecitationDelivery() { return Capacitor.getPlatform() === "android"; }
