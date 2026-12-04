import { useRef } from "react";
import { Alert, StyleSheet, useColorScheme } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { WebView, WebViewMessageEvent } from "react-native-webview";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";
import TextRecognition from "@react-native-ml-kit/text-recognition";
import kasaHtml from "./src/kasaHtml";

const XLSX = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const KLASOR_DOSYASI = FileSystem.documentDirectory + "kayit-klasoru.txt";

type Kutu = [number, number, number, number];

export default function App() {
  const web = useRef<WebView>(null);
  const koyu = useColorScheme() === "dark";
  const zemin = koyu ? "#0e1514" : "#f3f6f5";

  const sayfaya = (fn: string, ...arg: unknown[]) =>
    web.current?.injectJavaScript(`window.${fn}(${arg.map((a) => JSON.stringify(a)).join(",")});true;`);

  async function goruntuSec() {
    const sonuc = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsMultipleSelection: true,
      selectionLimit: 10,
      base64: true,
      quality: 1,
      exif: false,
    });
    if (sonuc.canceled || !sonuc.assets?.length) {
      sayfaya("kasaDurum", "");
      return;
    }
    let sira = 0;
    for (const a of sonuc.assets) {
      sira++;
      sayfaya("kasaDurum", `${sira}/${sonuc.assets.length} okunuyor…`);
      try {
        const okuma = await TextRecognition.recognize(a.uri);
        const kutu = (f?: { left: number; top: number; width: number; height: number }): Kutu | null =>
          f ? [f.left, f.top, f.width, f.height] : null;
        const ocr = okuma.blocks.flatMap((b) =>
          b.lines.map((l) => ({
            t: l.text,
            k: kutu(l.frame),
            e: l.elements.map((e) => ({ t: e.text, k: kutu(e.frame) })),
          }))
        );
        const tur = a.mimeType || "image/jpeg";
        sayfaya("kasaGoruntu", { id: Date.now() + sira, ad: a.fileName || "", src: `data:${tur};base64,${a.base64}`, ocr });
      } catch (e: any) {
        sayfaya("kasaDurum", "Görüntü okunamadı: " + (e?.message ?? e), true);
      }
    }
  }

  async function klasoreYaz(ad: string, veri: string, yeniKlasor = false): Promise<boolean> {
    const SAF = FileSystem.StorageAccessFramework;
    let klasor = "";
    if (!yeniKlasor) {
      try {
        klasor = (await FileSystem.readAsStringAsync(KLASOR_DOSYASI)).trim();
      } catch {}
    }
    if (!klasor) {
      const izin = await SAF.requestDirectoryPermissionsAsync();
      if (!izin.granted) return false;
      klasor = izin.directoryUri;
      await FileSystem.writeAsStringAsync(KLASOR_DOSYASI, klasor);
    }
    try {
      const uri = await SAF.createFileAsync(klasor, ad.replace(/\.xlsx$/i, ""), XLSX);
      await FileSystem.writeAsStringAsync(uri, veri, { encoding: FileSystem.EncodingType.Base64 });
      return true;
    } catch {
      if (!yeniKlasor) return klasoreYaz(ad, veri, true); // izin düşmüşse klasörü yeniden sor
      throw new Error("Dosya yazılamadı");
    }
  }

  async function paylas(ad: string, veri: string) {
    const yol = FileSystem.cacheDirectory + ad;
    await FileSystem.writeAsStringAsync(yol, veri, { encoding: FileSystem.EncodingType.Base64 });
    await Sharing.shareAsync(yol, { mimeType: XLSX, dialogTitle: ad, UTI: "org.openxmlformats.spreadsheetml.sheet" });
  }

  function excel(ad: string, veri: string) {
    Alert.alert("Excel hazır", ad, [
      {
        text: "Paylaş",
        onPress: () => paylas(ad, veri).catch((e) => sayfaya("kasaDurum", "Paylaşılamadı: " + e?.message, true)),
      },
      {
        text: "Telefona kaydet",
        onPress: async () => {
          try {
            const ok = await klasoreYaz(ad, veri);
            sayfaya("kasaDurum", ok ? `${ad} kaydedildi.` : "Kaydetme iptal edildi.", !ok);
          } catch (e: any) {
            sayfaya("kasaDurum", "Kaydedilemedi: " + (e?.message ?? e), true);
          }
        },
      },
      { text: "Vazgeç", style: "cancel" },
    ]);
  }

  const mesaj = (e: WebViewMessageEvent) => {
    let m: any;
    try {
      m = JSON.parse(e.nativeEvent.data);
    } catch {
      return;
    }
    if (m.tip === "sec") goruntuSec().catch((err) => sayfaya("kasaDurum", "Seçilemedi: " + err?.message, true));
    else if (m.tip === "excel") excel(m.ad, m.veri);
  };

  return (
    <SafeAreaProvider>
      <StatusBar style={koyu ? "light" : "dark"} />
      <SafeAreaView style={[s.kok, { backgroundColor: zemin }]}>
        <WebView
          ref={web}
          source={{ html: kasaHtml, baseUrl: "https://kasa-excel.app/" }}
          originWhitelist={["*"]}
          javaScriptEnabled
          domStorageEnabled
          textZoom={100}
          style={{ backgroundColor: zemin }}
          onMessage={mesaj}
          setSupportMultipleWindows={false}
        />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({ kok: { flex: 1 } });
