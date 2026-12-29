import React, { useRef, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

type TriggerProps = {
  children: React.ReactNode;
  accentColor?: string;
  surfaceColor?: string;
  textColor?: string;
  mutedColor?: string;
};

export function Matthew77EasterEggTrigger({
  children,
  accentColor = "#D4AF37",
  surfaceColor = "#12161F",
  textColor = "#F3F4F6",
  mutedColor = "#9CA3AF",
}: TriggerProps) {
  const [visible, setVisible] = useState(false);
  const tapCount = useRef(0);
  const lastTap = useRef(0);

  const handlePress = () => {
    const now = Date.now();
    if (now - lastTap.current > 1500) {
      tapCount.current = 0;
    }
    lastTap.current = now;
    tapCount.current += 1;

    if (tapCount.current >= 7) {
      tapCount.current = 0;
      setVisible(true);
    }
  };

  return (
    <>
      <Pressable
        onPress={handlePress}
        onLongPress={() => setVisible(true)}
        delayLongPress={3000}
      >
        {children}
      </Pressable>

      <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
        <View style={styles.overlay}>
          <View style={[styles.card, { backgroundColor: surfaceColor, borderColor: accentColor }]}>
            <View style={styles.header}>
              <Text style={[styles.headerTitle, { color: accentColor }]}>
                Buscad, y hallaréis · Mateo 7:7
              </Text>
              <Pressable onPress={() => setVisible(false)} hitSlop={12}>
                <Ionicons name="close" size={24} color={mutedColor} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator
              contentContainerStyle={styles.scrollBody}
            >
              <Text style={[styles.italicText, { color: textColor }]}>
                {`"Cuando necesites respuesta para tu vida, primero busca aquí y encontrarás todas las respuestas. En este libro Santo encontrarás la vida y con él el verdadero propósito para tu vida. Este es mi mejor legado para ti. Con amor, tu padre.\n\nGenaro Quinteros."`}
              </Text>

              <View style={[styles.divider, { backgroundColor: accentColor }]} />

              <Text style={[styles.sectionTitle, { color: accentColor }]}>
                Reconocimientos y gracias especiales
              </Text>

              <Text style={[styles.italicText, { color: textColor }]}>
                {`Él me enseñó a volver a este libro antes de buscar en cualquier otro lado, a sostener lo que creo y a hacer las cosas bien y terminar lo que empiezo.\n\nEsta app te la dedico a ti y a todas las personas que me ayudaron a arreglarla como Gabriel Y., Migue M., Marion M. y muchos más.\n\nCon gratitud,\nAgustín Q. (Piru) — Desarrollador`}
              </Text>
            </ScrollView>

            <Pressable
              onPress={() => setVisible(false)}
              style={[styles.closeBtn, { backgroundColor: accentColor }]}
            >
              <Text style={styles.closeBtnText}>Cerrar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.78)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "80%",
    borderRadius: 22,
    borderWidth: 1,
    padding: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: "800",
    flex: 1,
    paddingRight: 8,
  },
  scrollBody: {
    paddingBottom: 10,
  },
  italicText: {
    fontSize: 15,
    lineHeight: 24,
    fontStyle: "italic",
  },
  divider: {
    height: 1,
    opacity: 0.35,
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: 10,
  },
  closeBtn: {
    marginTop: 14,
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: "center",
  },
  closeBtnText: {
    color: "#0B0E14",
    fontWeight: "800",
    fontSize: 14,
  },
});