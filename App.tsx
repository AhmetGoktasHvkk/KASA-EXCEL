import { useCallback, useEffect, useRef, useState } from "react";
import { Linking, Pressable, StyleSheet, Text, useColorScheme, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import * as WebBrowser from "expo-web-browser";

// Claude'daki "Kasa Görüntüsü → Excel" sayfası: kasa ekran görüntüsünü okuyup Excel'e çevirir.
const AJANDA = "https://claude.ai/artifact/3tJShJt7XWpYqvo5TvsQuZ";

// Sayfa, telefonun Chrome'unun uygulama içi sekmesinde açılır.
// Chrome'da Claude'a zaten girişliysen tekrar giriş istemez; Google ile giriş de çalışır.
export default function App() {
  const koyu = useColorScheme() === "dark";
  const zemin = koyu ? "#0E1520" : "#E8ECF2";
  const yazi = koyu ? "#E8EDF5" : "#14213A";
  const acik = useRef(false);
  const [hata, setHata] = useState(false);

  const ac = useCallback(async () => {
    if (acik.current) return;
    acik.current = true;
    setHata(false);
    try {
      await WebBrowser.openBrowserAsync(AJANDA, {
        toolbarColor: zemin,
        controlsColor: koyu ? "#6FCF97" : "#1D6F42",
        showTitle: false,
        enableBarCollapsing: true,
        createTask: false,
      });
    } catch {
      // Uygulama içi sekme açılamazsa normal tarayıcıda aç
      try {
        await Linking.openURL(AJANDA);
      } catch {
        setHata(true);
      }
    } finally {
      acik.current = false;
    }
  }, [zemin, koyu]);

  // Uygulama açılınca sayfayı hemen aç
  useEffect(() => {
    ac();
  }, []);

  return (
    <View style={[s.kok, { backgroundColor: zemin }]}>
      <StatusBar style={koyu ? "light" : "dark"} />
      <Text style={[s.baslik, { color: yazi }]}>Kasa Görüntüsü → Excel</Text>
      <Text style={[s.aciklama, { color: yazi }]}>
        {hata
          ? "Sayfa açılamadı. İnternet bağlantını kontrol edip tekrar dene."
          : "Sayfa Chrome içinde açılır. Ekran görüntüsünü seç, Excel olarak indir."}
      </Text>
      <Pressable style={s.dugme} onPress={ac}>
        <Text style={s.dugmeYazi}>Aç</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  kok: { flex: 1, alignItems: "center", justifyContent: "center", padding: 28 },
  baslik: { fontSize: 24, fontWeight: "800", marginBottom: 10 },
  aciklama: { fontSize: 15, textAlign: "center", lineHeight: 22, opacity: 0.8 },
  dugme: { marginTop: 22, backgroundColor: "#1D6F42", paddingHorizontal: 26, paddingVertical: 13, borderRadius: 10 },
  dugmeYazi: { color: "#fff", fontWeight: "700", fontSize: 16 },
});
