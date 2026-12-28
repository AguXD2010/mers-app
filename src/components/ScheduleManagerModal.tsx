import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMers } from '../context/MersContext';
import type { LanguageCode } from '../i18n/translations';
import {
  DAY_LABELS,
  UnifiedScheduleItem,
  WEEK_DAYS_ORDER,
  WeekDay,
  useUnifiedSchedule,
} from '../services/weeklyScheduleStore';
import { useMersDialog } from './MersDialogProvider';
import {
  GlassAmbientOrbs,
  GlassCard,
  ScalePressable,
  isDarkColor,
  withAlpha,
} from './MersMotion';

const ROW_HEIGHT = 90;
const ROW_GAP = 10;
const SLOT_STEP = ROW_HEIGHT + ROW_GAP;

const COPY: Record<
  LanguageCode,
  {
    header: string;
    dragHint: string;
    addBtn: string;
    editTitle: string;
    newTitle: string;
    titlePh: string;
    notePh: string;
    inPersonPh: string;
    streamPh: string;
    save: string;
    cancel: string;
    deleteConfirmTitle: string;
    deleteConfirmMsg: string;
    deleteBtn: string;
    resetBtn: string;
    resetTitle: string;
    resetMsg: string;
    validationMsg: string;
    defaultLabel: string;
    savedToast: string;
    reorderedToast: string;
  }
> = {
  es: {
    header: 'Gestionar horarios',
    dragHint: 'Mantén y arrastra el ícono ☰ para reordenar los bloques.',
    addBtn: 'Agregar bloque',
    editTitle: 'Editar horario',
    newTitle: 'Nuevo horario / actividad',
    titlePh: 'Título (opcional en base, ej. Culto General)',
    notePh: 'Descripción / nota (opcional)',
    inPersonPh: 'Hora presencial (ej. 19:30 h)',
    streamPh: 'Hora transmisión (opcional, ej. 20:00 h)',
    save: 'Guardar',
    cancel: 'Cancelar',
    deleteConfirmTitle: 'Eliminar horario',
    deleteConfirmMsg: '¿Seguro que deseas eliminar este bloque del horario?',
    deleteBtn: 'Eliminar',
    resetBtn: 'Restaurar base',
    resetTitle: 'Restaurar horarios base',
    resetMsg: 'Esto dejará solo Domingo, Martes y Jueves con sus horas originales.',
    validationMsg: 'Ingresa al menos la hora presencial.',
    defaultLabel: 'Base',
    savedToast: 'Horario actualizado',
    reorderedToast: 'Orden guardado',
  },
  en: {
    header: 'Manage schedules',
    dragHint: 'Hold and drag the ☰ handle to reorder blocks.',
    addBtn: 'Add block',
    editTitle: 'Edit schedule',
    newTitle: 'New schedule / activity',
    titlePh: 'Title (optional for defaults)',
    notePh: 'Description / note (optional)',
    inPersonPh: 'In-person time (e.g. 19:30 h)',
    streamPh: 'Stream time (optional, e.g. 20:00 h)',
    save: 'Save',
    cancel: 'Cancel',
    deleteConfirmTitle: 'Delete schedule',
    deleteConfirmMsg: 'Remove this block from the schedule?',
    deleteBtn: 'Delete',
    resetBtn: 'Restore defaults',
    resetTitle: 'Restore default schedules',
    resetMsg: 'Resets to Sunday, Tuesday and Thursday with original times.',
    validationMsg: 'Enter at least an in-person time.',
    defaultLabel: 'Default',
    savedToast: 'Schedule updated',
    reorderedToast: 'Order saved',
  },
  pt: {
    header: 'Gerenciar horários',
    dragHint: 'Segure e arraste o ícone ☰ para reordenar os blocos.',
    addBtn: 'Adicionar bloco',
    editTitle: 'Editar horário',
    newTitle: 'Novo horário / atividade',
    titlePh: 'Título (opcional nos padrões)',
    notePh: 'Descrição / nota (opcional)',
    inPersonPh: 'Hora presencial (ex. 19:30 h)',
    streamPh: 'Hora transmissão (opcional, ex. 20:00 h)',
    save: 'Salvar',
    cancel: 'Cancelar',
    deleteConfirmTitle: 'Excluir horário',
    deleteConfirmMsg: 'Remover este bloco do horário?',
    deleteBtn: 'Excluir',
    resetBtn: 'Restaurar padrão',
    resetTitle: 'Restaurar horários padrão',
    resetMsg: 'Restaura Domingo, Terça e Quinta com os horários originais.',
    validationMsg: 'Informe ao menos o horário presencial.',
    defaultLabel: 'Padrão',
    savedToast: 'Horário atualizado',
    reorderedToast: 'Ordem salva',
  },
  fr: {
    header: 'Gérer les horaires',
    dragHint: 'Maintenez et glissez ☰ pour réorganiser les blocs.',
    addBtn: 'Ajouter un bloc',
    editTitle: 'Modifier l’horaire',
    newTitle: 'Nouvel horaire / activité',
    titlePh: 'Titre (optionnel pour les bases)',
    notePh: 'Description / note (optionnel)',
    inPersonPh: 'Heure présentiel (ex. 19:30 h)',
    streamPh: 'Heure direct (optionnel, ex. 20:00 h)',
    save: 'Enregistrer',
    cancel: 'Annuler',
    deleteConfirmTitle: 'Supprimer l’horaire',
    deleteConfirmMsg: 'Supprimer ce bloc de l’horaire ?',
    deleteBtn: 'Supprimer',
    resetBtn: 'Réinitialiser',
    resetTitle: 'Restaurer les horaires de base',
    resetMsg: 'Remet Dimanche, Mardi et Jeudi avec leurs horaires initiaux.',
    validationMsg: 'Indiquez au moins l’heure en présentiel.',
    defaultLabel: 'Base',
    savedToast: 'Horaire mis à jour',
    reorderedToast: 'Ordre enregistré',
  },
};

function moveArrayItem<T>(list: T[], from: number, to: number): T[] {
  const copy = [...list];
  const [moved] = copy.splice(from, 1);
  copy.splice(to, 0, moved);
  return copy;
}

function DraggableScheduleRow({
  item,
  index,
  total,
  isDragging,
  shiftOffset,
  dragY,
  onDragStart,
  onDragMove,
  onDragEnd,
  onMoveStep,
  onEdit,
  onDelete,
  displayTitle,
  displayNote,
  dayFull,
  defaultLabel,
}: {
  item: UnifiedScheduleItem;
  index: number;
  total: number;
  isDragging: boolean;
  shiftOffset: number;
  dragY: Animated.Value;
  onDragStart: (idx: number) => void;
  onDragMove: (dy: number) => void;
  onDragEnd: () => void;
  onMoveStep: (idx: number, delta: -1 | 1) => void;
  onEdit: (item: UnifiedScheduleItem) => void;
  onDelete: (item: UnifiedScheduleItem) => void;
  displayTitle: string;
  displayNote: string;
  dayFull: string;
  defaultLabel: string;
}) {
  const { theme, scFont } = useMers();
  const isDark = isDarkColor(theme.bg);
  const shiftAnim = useRef(new Animated.Value(0)).current;

  const callbacksRef = useRef({
    index,
    onDragStart,
    onDragMove,
    onDragEnd,
  });
  callbacksRef.current = { index, onDragStart, onDragMove, onDragEnd };

  useEffect(() => {
    Animated.spring(shiftAnim, {
      toValue: isDragging ? 0 : shiftOffset,
      damping: 20,
      stiffness: 240,
      useNativeDriver: true,
    }).start();
  }, [shiftOffset, isDragging, shiftAnim]);

  const handlePan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        callbacksRef.current.onDragStart(callbacksRef.current.index);
      },
      onPanResponderMove: (_, g) => {
        callbacksRef.current.onDragMove(g.dy);
      },
      onPanResponderRelease: () => {
        callbacksRef.current.onDragEnd();
      },
      onPanResponderTerminate: () => {
        callbacksRef.current.onDragEnd();
      },
    })
  ).current;

  return (
    <Animated.View
      style={[
        styles.rowSlot,
        {
          zIndex: isDragging ? 100 : 1,
          elevation: isDragging ? 10 : 0,
          transform: [
            { translateY: isDragging ? dragY : shiftAnim },
            { scale: isDragging ? 1.03 : 1 },
          ],
        },
      ]}
    >
      <GlassCard
        radius={16}
        isDark={isDark}
        surfaceColor={theme.surface}
        borderColor={
          isDragging ? theme.gold : withAlpha(theme.borderStrong, 0.75)
        }
        intensity={isDragging ? 48 : 28}
        contentStyle={styles.rowInner}
      >
        {/* Asa para arrastrar bloque */}
        <View
          {...handlePan.panHandlers}
          style={[
            styles.dragHandle,
            {
              backgroundColor: isDragging
                ? theme.goldSoft
                : withAlpha(theme.surfaceAlt, isDark ? 0.55 : 0.7),
            },
          ]}
        >
          <Ionicons
            name="reorder-three-outline"
            size={22}
            color={isDragging ? theme.gold : theme.textMuted}
          />
        </View>

        <View style={styles.rowInfo}>
          <View style={styles.rowTitleLine}>
            <Text
              numberOfLines={1}
              style={[
                styles.rowDay,
                { color: theme.gold, fontSize: Math.min(scFont(13.5), 17) },
              ]}
            >
              {dayFull}
            </Text>
            {item.isDefault ? (
              <View
                style={[
                  styles.defaultChip,
                  { backgroundColor: theme.goldSoft },
                ]}
              >
                <Text style={[styles.defaultChipText, { color: theme.gold }]}>
                  {defaultLabel}
                </Text>
              </View>
            ) : null}
          </View>
          <Text
            numberOfLines={1}
            style={[
              styles.rowSubtitle,
              { color: theme.text, fontSize: Math.min(scFont(12.5), 16) },
            ]}
          >
            {displayTitle || displayNote}
          </Text>
          <Text
            numberOfLines={1}
            style={[styles.rowTimes, { color: theme.textMuted }]}
          >
            {item.inPersonTime}
            {item.streamTime ? ` · En vivo ${item.streamTime}` : ''}
          </Text>
        </View>

        {/* Controles rápidos: subir/bajar, editar, eliminar */}
        <View style={styles.rowActions}>
          <View style={styles.arrowCol}>
            <Pressable
              hitSlop={6}
              disabled={index === 0}
              onPress={() => onMoveStep(index, -1)}
              style={{ opacity: index === 0 ? 0.25 : 1 }}
            >
              <Ionicons name="chevron-up" size={16} color={theme.textSoft} />
            </Pressable>
            <Pressable
              hitSlop={6}
              disabled={index === total - 1}
              onPress={() => onMoveStep(index, 1)}
              style={{ opacity: index === total - 1 ? 0.25 : 1 }}
            >
              <Ionicons name="chevron-down" size={16} color={theme.textSoft} />
            </Pressable>
          </View>
          <Pressable hitSlop={6} onPress={() => onEdit(item)}>
            <Ionicons name="pencil-outline" size={17} color={theme.primary} />
          </Pressable>
          <Pressable hitSlop={6} onPress={() => onDelete(item)}>
            <Ionicons
              name="trash-outline"
              size={17}
              color={isDark ? '#F87171' : '#DC2626'}
            />
          </Pressable>
        </View>
      </GlassCard>
    </Animated.View>
  );
}

export function ScheduleManagerModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { theme, t, language, scFont } = useMers();
  const { showToast, showAlert } = useMersDialog();
  const isDark = isDarkColor(theme.bg);
  const c = COPY[language];

  const {
    items,
    addScheduleItem,
    updateScheduleItem,
    reorderScheduleItems,
    deleteScheduleItem,
    resetScheduleToDefaults,
  } = useUnifiedSchedule();

  const [draggingIdx, setDraggingIdx] = useState<number | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const dragY = useRef(new Animated.Value(0)).current;
  const draggingIdxRef = useRef<number | null>(null);
  const hoverIdxRef = useRef<number | null>(null);
  const itemsRef = useRef(items);
  itemsRef.current = items;

  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formDay, setFormDay] = useState<WeekDay>('sun');
  const [formTitle, setFormTitle] = useState('');
  const [formNote, setFormNote] = useState('');
  const [formInPerson, setFormInPerson] = useState('');
  const [formStream, setFormStream] = useState('');
  const [kbHeight, setKbHeight] = useState(0);

  useEffect(() => {
    const showEv = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEv = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const s1 = Keyboard.addListener(showEv, (e) => {
      setKbHeight(e.endCoordinates?.height ?? 0);
    });
    const s2 = Keyboard.addListener(hideEv, () => setKbHeight(0));
    return () => {
      s1.remove();
      s2.remove();
    };
  }, []);

  const handleDragStart = (idx: number) => {
    dragY.setValue(0);
    draggingIdxRef.current = idx;
    hoverIdxRef.current = idx;
    setDraggingIdx(idx);
    setHoverIdx(idx);
  };

  const handleDragMove = (dy: number) => {
    const start = draggingIdxRef.current;
    if (start === null) return;
    dragY.setValue(dy);
    const len = itemsRef.current.length;
    const rawTarget = start + Math.round(dy / SLOT_STEP);
    const clamped = Math.max(0, Math.min(len - 1, rawTarget));
    if (clamped !== hoverIdxRef.current) {
      hoverIdxRef.current = clamped;
      setHoverIdx(clamped);
    }
  };

  const handleDragEnd = async () => {
    const start = draggingIdxRef.current;
    const target = hoverIdxRef.current;
    draggingIdxRef.current = null;
    hoverIdxRef.current = null;
    setDraggingIdx(null);
    setHoverIdx(null);
    dragY.setValue(0);

    if (start !== null && target !== null && start !== target) {
      const next = moveArrayItem(itemsRef.current, start, target);
      await reorderScheduleItems(next);
      showToast({ title: c.reorderedToast, tone: 'gold', durationMs: 1800 });
    }
  };

  const handleMoveStep = async (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= items.length) return;
    const next = moveArrayItem(items, idx, target);
    await reorderScheduleItems(next);
  };

  const openNewForm = () => {
    setEditingId(null);
    setFormDay('fri');
    setFormTitle('');
    setFormNote('');
    setFormInPerson('');
    setFormStream('');
    setFormOpen(true);
  };

  const openEditForm = (item: UnifiedScheduleItem) => {
    setEditingId(item.id);
    setFormDay(item.day);
    setFormTitle(
      item.title || (item.dayKey ? t.schedules[item.dayKey] : '')
    );
    setFormNote(
      item.note || (item.noteKey ? t.schedules[item.noteKey] : '')
    );
    setFormInPerson(item.inPersonTime);
    setFormStream(item.streamTime ?? '');
    setFormOpen(true);
  };

  const handleSaveForm = async () => {
    if (!formInPerson.trim()) {
      showAlert({ title: c.header, message: c.validationMsg, tone: 'gold' });
      return;
    }

    if (editingId) {
      await updateScheduleItem(editingId, {
        day: formDay,
        title: formTitle,
        note: formNote,
        inPersonTime: formInPerson,
        streamTime: formStream,
      });
    } else {
      await addScheduleItem({
        day: formDay,
        title: formTitle,
        note: formNote,
        inPersonTime: formInPerson,
        streamTime: formStream,
      });
    }

    Keyboard.dismiss();
    setFormOpen(false);
    setEditingId(null);
    showToast({ title: c.savedToast, tone: 'success', durationMs: 2000 });
  };

  const confirmDelete = (item: UnifiedScheduleItem) => {
    showAlert({
      title: c.deleteConfirmTitle,
      message: c.deleteConfirmMsg,
      tone: 'danger',
      buttons: [
        { text: c.cancel, style: 'cancel' },
        {
          text: c.deleteBtn,
          style: 'destructive',
          onPress: async () => {
            const res = await deleteScheduleItem(item.id);
            if (!res.ok && res.error) {
              showToast({
                title: c.deleteConfirmTitle,
                message: res.error,
                tone: 'warning',
              });
            }
          },
        },
      ],
    });
  };

  const confirmReset = () => {
    showAlert({
      title: c.resetTitle,
      message: c.resetMsg,
      tone: 'gold',
      buttons: [
        { text: c.cancel, style: 'cancel' },
        {
          text: c.resetBtn,
          style: 'default',
          onPress: async () => {
            await resetScheduleToDefaults();
            showToast({ title: c.savedToast, tone: 'gold', durationMs: 2000 });
          },
        },
      ],
    });
  };

  const controlBg = withAlpha(theme.surfaceAlt, isDark ? 0.56 : 0.72);
  const controlBorder = withAlpha(isDark ? '#FFFFFF' : '#18181B', 0.14);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={[styles.safe, { backgroundColor: theme.bg }]}>
        <GlassAmbientOrbs
          primary={theme.primary}
          secondary={theme.secondary}
          glow={theme.accentGlow}
        />

        <View
          style={[
            styles.header,
            { borderBottomColor: withAlpha(theme.border, 0.8) },
          ]}
        >
          <BlurView
            intensity={42}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: withAlpha(
                  theme.surface,
                  isDark ? 0.65 : 0.88
                ),
              },
            ]}
          />
          <Text
            style={[
              styles.headerTitle,
              { color: theme.gold, fontSize: Math.min(scFont(17), 23) },
            ]}
          >
            {c.header}
          </Text>
          <Pressable hitSlop={8} onPress={onClose}>
            <Ionicons name="close" size={24} color={theme.text} />
          </Pressable>
        </View>

        <ScrollView
          scrollEnabled={draggingIdx === null}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollBody,
            { paddingBottom: 40 + kbHeight },
          ]}
        >
          <Text style={[styles.hint, { color: theme.textMuted }]}>
            {c.dragHint}
          </Text>

          <View style={styles.listWrap}>
            {items.map((item, idx) => {
              let shift = 0;
              if (draggingIdx !== null && hoverIdx !== null) {
                if (draggingIdx < hoverIdx && idx > draggingIdx && idx <= hoverIdx) {
                  shift = -SLOT_STEP;
                } else if (
                  draggingIdx > hoverIdx &&
                  idx >= hoverIdx &&
                  idx < draggingIdx
                ) {
                  shift = SLOT_STEP;
                }
              }

              const dayFull = DAY_LABELS[language].full[item.day];
              const displayTitle =
                item.title || (item.dayKey ? t.schedules[item.dayKey] : '');
              const displayNote =
                item.note || (item.noteKey ? t.schedules[item.noteKey] : '');

              return (
                <DraggableScheduleRow
                  key={item.id}
                  item={item}
                  index={idx}
                  total={items.length}
                  isDragging={draggingIdx === idx}
                  shiftOffset={shift}
                  dragY={dragY}
                  onDragStart={handleDragStart}
                  onDragMove={handleDragMove}
                  onDragEnd={handleDragEnd}
                  onMoveStep={handleMoveStep}
                  onEdit={openEditForm}
                  onDelete={confirmDelete}
                  displayTitle={displayTitle}
                  displayNote={displayNote}
                  dayFull={dayFull}
                  defaultLabel={c.defaultLabel}
                />
              );
            })}
          </View>

          <View style={styles.topBtns}>
            <ScalePressable
              style={[
                styles.addBtn,
                { backgroundColor: theme.primary, flex: 1 },
              ]}
              onPress={openNewForm}
            >
              <Ionicons
                name="add-circle-outline"
                size={18}
                color={theme.primaryText}
              />
              <Text style={[styles.addBtnText, { color: theme.primaryText }]}>
                {c.addBtn}
              </Text>
            </ScalePressable>

            <ScalePressable
              style={[
                styles.resetBtn,
                { backgroundColor: controlBg, borderColor: controlBorder },
              ]}
              onPress={confirmReset}
            >
              <Ionicons name="refresh-outline" size={16} color={theme.text} />
              <Text style={[styles.resetBtnText, { color: theme.text }]}>
                {c.resetBtn}
              </Text>
            </ScalePressable>
          </View>

          {formOpen ? (
            <GlassCard
              radius={20}
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={theme.goldBorder}
              intensity={38}
              contentStyle={{ padding: 15, gap: 11 }}
            >
              <Text style={[styles.formTitle, { color: theme.gold }]}>
                {editingId ? c.editTitle : c.newTitle}
              </Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.daysRow}
              >
                {WEEK_DAYS_ORDER.map((day) => {
                  const active = formDay === day;
                  return (
                    <Pressable
                      key={day}
                      onPress={() => setFormDay(day)}
                      style={[
                        styles.dayChip,
                        {
                          backgroundColor: active ? theme.gold : controlBg,
                          borderColor: active ? theme.gold : controlBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayChipText,
                          {
                            color: active
                              ? isDark
                                ? '#0C0C0D'
                                : '#FFFFFF'
                              : theme.textSoft,
                          },
                        ]}
                      >
                        {DAY_LABELS[language].short[day]}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <TextInput
                value={formTitle}
                onChangeText={setFormTitle}
                placeholder={c.titlePh}
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: controlBg,
                    borderColor: controlBorder,
                    color: theme.text,
                  },
                ]}
              />
              <TextInput
                value={formNote}
                onChangeText={setFormNote}
                placeholder={c.notePh}
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: controlBg,
                    borderColor: controlBorder,
                    color: theme.text,
                  },
                ]}
              />
              <TextInput
                value={formInPerson}
                onChangeText={setFormInPerson}
                placeholder={c.inPersonPh}
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: controlBg,
                    borderColor: controlBorder,
                    color: theme.text,
                  },
                ]}
              />
              <TextInput
                value={formStream}
                onChangeText={setFormStream}
                placeholder={c.streamPh}
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: controlBg,
                    borderColor: controlBorder,
                    color: theme.text,
                  },
                ]}
              />

              <View style={styles.formBtnRow}>
                <ScalePressable
                  style={[
                    styles.resetBtn,
                    {
                      flex: 1,
                      backgroundColor: controlBg,
                      borderColor: controlBorder,
                    },
                  ]}
                  onPress={() => {
                    Keyboard.dismiss();
                    setFormOpen(false);
                    setEditingId(null);
                  }}
                >
                  <Text style={[styles.resetBtnText, { color: theme.text }]}>
                    {c.cancel}
                  </Text>
                </ScalePressable>
                <ScalePressable
                  style={[
                    styles.addBtn,
                    { flex: 1, backgroundColor: theme.gold },
                  ]}
                  onPress={handleSaveForm}
                >
                  <Text
                    style={[
                      styles.addBtnText,
                      { color: isDark ? '#0C0C0D' : '#FFFFFF' },
                    ]}
                  >
                    {c.save}
                  </Text>
                </ScalePressable>
              </View>
            </GlassCard>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  headerTitle: { fontWeight: '800' },
  scrollBody: { padding: 16, gap: 14 },
  hint: { fontSize: 12.5, lineHeight: 18 },
  listWrap: { gap: ROW_GAP },
  rowSlot: { height: ROW_HEIGHT },
  rowInner: {
    height: ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    gap: 10,
  },
  dragHandle: {
    width: 34,
    height: 56,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowInfo: { flex: 1, gap: 2 },
  rowTitleLine: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowDay: { fontWeight: '800' },
  defaultChip: { borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1 },
  defaultChipText: { fontSize: 10, fontWeight: '800' },
  rowSubtitle: { fontWeight: '700' },
  rowTimes: { fontSize: 11.5 },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingRight: 2,
  },
  arrowCol: { alignItems: 'center', justifyContent: 'center', gap: 2 },
  topBtns: { flexDirection: 'row', gap: 10 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  addBtnText: { fontWeight: '800', fontSize: 13.5 },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  resetBtnText: { fontWeight: '700', fontSize: 13 },
  formTitle: { fontSize: 15.5, fontWeight: '800' },
  daysRow: { gap: 8, paddingVertical: 2 },
  dayChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  dayChipText: { fontSize: 12.5, fontWeight: '800' },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
  },
  formBtnRow: { flexDirection: 'row', gap: 10, marginTop: 2 },
});