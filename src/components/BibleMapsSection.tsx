import React, { useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export type BibleMapItem = {
  id: string;
  title: string;
  period: string;
  url: string;
};

const BIBLE_MAPS: BibleMapItem[] = [
  {
    id: "exodo",
    title: "Ruta del Éxodo",
    period: "Antiguo Testamento",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3e/Map_of_the_Exodus.jpg/1280px-Map_of_the_Exodus.jpg",
  },
  {
    id: "doce-tribus",
    title: "Las Doce Tribus de Israel",
    period: "Canaán / Josué",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/86/12_Tribes_of_Israel_Map.svg/1024px-12_Tribes_of_Israel_Map.svg.png",
  },
  {
    id: "palestina-nt",
    title: "Palestina en tiempos de Jesús",
    period: "Nuevo Testamento",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f1/Galilee_in_Jesus%27_time.jpg/1024px-Galilee_in_Jesus%27_time.jpg",
  },
  {
    id: "viajes-pablo",
    title: "Viajes misioneros de Pablo",
    period: "Hechos de los Apóstoles",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Paul_missionary_journeys.svg/1280px-Paul_missionary_journeys.svg.png",
  },
];

export function BibleMapsSection({ accentColor = "#D4AF37", textColor = "#FFFFFF" }) {
  const [selected, setSelected] = useState<BibleMapItem | null>(null);

  return (
    <View style={styles.container}>
      <Text style={[styles.heading, { color: accentColor }]}>Mapas bíblicos</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {BIBLE_MAPS.map((map) => (
          <Pressable
            key={map.id}
            onPress={() => setSelected(map)}
            style={[styles.card, { borderColor: accentColor }]}
          >
            <Image source={{ uri: map.url }} style={styles.thumb} resizeMode="cover" />
            <Text style={[styles.cardTitle, { color: textColor }]} numberOfLines={1}>
              {map.title}
            </Text>
            <Text style={styles.cardPeriod}>{map.period}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <Modal visible={Boolean(selected)} transparent animationType="fade" onRequestClose={() => setSelected(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalTop}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalTitle, { color: accentColor }]}>{selected?.title}</Text>
              <Text style={styles.modalSubtitle}>Pellizca o desplaza para hacer zoom</Text>
            </View>
            <Pressable onPress={() => setSelected(null)} hitSlop={12}>
              <Ionicons name="close-circle" size={32} color="#FFFFFF" />
            </Pressable>
          </View>

          {selected ? (
            <ScrollView
              style={styles.zoomWrap}
              contentContainerStyle={styles.zoomContent}
              maximumZoomScale={4}
              minimumZoomScale={1}
              showsHorizontalScrollIndicator={false}
              showsVerticalScrollIndicator={false}
              centerContent
            >
              <Image source={{ uri: selected.url }} style={styles.fullImage} resizeMode="contain" />
            </ScrollView>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 18 },
  heading: { fontSize: 16, fontWeight: "800", marginBottom: 10 },
  row: { gap: 12, paddingRight: 16 },
  card: {
    width: 190,
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: 14,
    borderWidth: 1,
    overflow: "hidden",
    paddingBottom: 8,
  },
  thumb: { width: "100%", height: 110, backgroundColor: "#111827" },
  cardTitle: { fontSize: 13, fontWeight: "700", marginTop: 8, paddingHorizontal: 10 },
  cardPeriod: { fontSize: 11, color: "#9CA3AF", paddingHorizontal: 10, marginTop: 2 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.94)", paddingTop: 48, paddingBottom: 24 },
  modalTop: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    marginBottom: 10,
  },
  modalTitle: { fontSize: 18, fontWeight: "800" },
  modalSubtitle: { color: "#9CA3AF", fontSize: 12, marginTop: 2 },
  zoomWrap: { flex: 1 },
  zoomContent: { flexGrow: 1, justifyContent: "center", alignItems: "center" },
  fullImage: { width: "100%", height: 520 },
});