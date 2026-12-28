import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useMers } from '../context/MersContext';
import { LanguageCode } from '../i18n/translations';
import {
  DAY_LABELS,
  WeekdayIndex,
  WeeklyActivity,
  normalizeTimeInput,
  useWeeklyActivities,
} from '../services/weeklyScheduleStore';
import {
  GlassAmbientOrbs,
  GlassCard,
  ScalePressable,
  isDarkColor,
  withAlpha,
} from './MersMotion';

type ScrollableRef = {
  scrollTo?: (opts: { y: number; animated?: boolean }) => void;
};

const WEEKDAYS: WeekdayIndex[] = [0, 1, 2, 3, 4, 5, 6];
const QUICK_TIMES = ['10:30', '11:00', '18:30', '19:00', '19:30', '20:00'];

const COPY: Record<
  LanguageCode,
  {
    title: string;
    subtitle: string;
    addHeading: string;
    editHeading: string;
    dayLabel: string;
    titleLabel: string;
    titlePh: string;
    presets: string[];
    inPersonLabel: string;
    inPersonPh: string;
    hasStreamLabel: string;
    streamLabel: string;
    streamPh: string;
    noteLabel: string;
    notePh: string;
    addBtn: string;
    saveBtn: string;
    cancelEdit: string;
    listTitle: string;
    emptyList: string;
    deleteTitle: string;
    deleteMsg: (name: string) => string;
    deleteBtn: string;
    cancel: string;
    errTitle: string;
    errTime: string;
    errStreamTime: string;
    addedOk: string;
    updatedOk: string;
    inPersonChip: string;
    streamChip: string;
    noPermission: string;
  }
> = {
  es: {
    title: 'Horarios de la semana',
    subtitle: 'Se muestran junto a los horarios fijos en Inicio.',
    addHeading: 'Nueva actividad',
    editHeading: 'Editar actividad',
    dayLabel: 'Día',
    titleLabel: 'Actividad',
    titlePh: 'Ej: Reunión de jóvenes',
    presets: ['Oración', 'Jóvenes', 'Ensayo alabanza', 'Estudio bíblico'],
    inPersonLabel: 'Hora presencial (24h)',
    inPersonPh: '19:30',
    hasStreamLabel: 'También se transmite en vivo',
    streamLabel: 'Hora en vivo (24h)',
    streamPh: 'Igual que presencial',
    noteLabel: 'Nota (opcional)',
    notePh: 'Ej: Salón principal, traer Biblia',
    addBtn: 'Agregar actividad',
    saveBtn: 'Guardar cambios',
    cancelEdit: 'Cancelar edición',
    listTitle: 'Actividades agregadas',
    emptyList: 'Aún no hay actividades extra esta semana.',
    deleteTitle: 'Eliminar actividad',
    deleteMsg: (name) => `¿Quitar "${name}" del horario semanal?`,
    deleteBtn: 'Eliminar',
    cancel: 'Cancelar',
    errTitle: 'Escribe el nombre de la actividad.',
    errTime: 'Usa formato de 24 horas, por ejemplo 19:30.',
    errStreamTime: 'Revisa la hora en vivo (formato 19:30).',
    addedOk: 'Actividad agregada al horario.',
    updatedOk: 'Cambios guardados.',
    inPersonChip: 'Presencial',
    streamChip: 'En vivo',
    noPermission: 'Solo pastores o moderadores pueden editar horarios.',
  },
  en: {
    title: 'Weekly schedules',
    subtitle: 'Shown alongside fixed schedules on Home.',
    addHeading: 'New activity',
    editHeading: 'Edit activity',
    dayLabel: 'Day',
    titleLabel: 'Activity',
    titlePh: 'Ex: Youth meeting',
    presets: ['Prayer', 'Youth', 'Worship practice', 'Bible study'],
    inPersonLabel: 'In-person time (24h)',
    inPersonPh: '19:30',
    hasStreamLabel: 'Also streamed live',
    streamLabel: 'Live time (24h)',
    streamPh: 'Same as in-person',
    noteLabel: 'Note (optional)',
    notePh: 'Ex: Main hall',
    addBtn: 'Add activity',
    saveBtn: 'Save changes',
    cancelEdit: 'Cancel edit',
    listTitle: 'Added activities',
    emptyList: 'No extra activities added this week yet.',
    deleteTitle: 'Delete activity',
    deleteMsg: (name) => `Remove "${name}" from the weekly schedule?`,
    deleteBtn: 'Delete',
    cancel: 'Cancel',
    errTitle: 'Enter an activity name.',
    errTime: 'Use 24-hour format, e.g. 19:30.',
    errStreamTime: 'Check the livestream time (e.g. 19:30).',
    addedOk: 'Activity added to schedule.',
    updatedOk: 'Changes saved.',
    inPersonChip: 'In person',
    streamChip: 'Live',
    noPermission: 'Only pastors or moderators can edit schedules.',
  },
  pt: {
    title: 'Horários da semana',
    subtitle: 'Aparecem junto aos horários fixos no Início.',
    addHeading: 'Nova atividade',
    editHeading: 'Editar atividade',
    dayLabel: 'Dia',
    titleLabel: 'Atividade',
    titlePh: 'Ex: Encontro de jovens',
    presets: ['Oração', 'Jovens', 'Ensaio louvor', 'Estudo bíblico'],
    inPersonLabel: 'Horário presencial (24h)',
    inPersonPh: '19:30',
    hasStreamLabel: 'Também ao vivo',
    streamLabel: 'Horário ao vivo (24h)',
    streamPh: 'Igual ao presencial',
    noteLabel: 'Nota (opcional)',
    notePh: 'Ex: Salão principal',
    addBtn: 'Adicionar atividade',
    saveBtn: 'Salvar alterações',
    cancelEdit: 'Cancelar edição',
    listTitle: 'Atividades adicionadas',
    emptyList: 'Nenhuma atividade extra esta semana.',
    deleteTitle: 'Excluir atividade',
    deleteMsg: (name) => `Remover "${name}" dos horários da semana?`,
    deleteBtn: 'Excluir',
    cancel: 'Cancelar',
    errTitle: 'Informe o nome da atividade.',
    errTime: 'Use o formato 24h, por exemplo 19:30.',
    errStreamTime: 'Verifique o horário ao vivo (19:30).',
    addedOk: 'Atividade adicionada.',
    updatedOk: 'Alterações salvas.',
    inPersonChip: 'Presencial',
    streamChip: 'Ao vivo',
    noPermission: 'Apenas pastores ou moderadores podem editar horários.',
  },
  fr: {
    title: 'Horaires de la semaine',
    subtitle: 'Affichés avec les horaires fixes sur l’Accueil.',
    addHeading: 'Nouvelle activité',
    editHeading: 'Modifier l’activité',
    dayLabel: 'Jour',
    titleLabel: 'Activité',
    titlePh: 'Ex : Réunion de jeunes',
    presets: ['Prière', 'Jeunes', 'Répétition louange', 'Étude biblique'],
    inPersonLabel: 'Heure sur place (24h)',
    inPersonPh: '19:30',
    hasStreamLabel: 'Aussi en direct',
    streamLabel: 'Heure en direct (24h)',
    streamPh: 'Identique sur place',
    noteLabel: 'Note (optionnel)',
    notePh: 'Ex : Salle principale',
    addBtn: 'Ajouter l’activité',
    saveBtn: 'Enregistrer',
    cancelEdit: 'Annuler l’édition',
    listTitle: 'Activités ajoutées',
    emptyList: 'Aucune activité supplémentaire cette semaine.',
    deleteTitle: 'Supprimer l’activité',
    deleteMsg: (name) => `Retirer "${name}" des horaires de la semaine ?`,
    deleteBtn: 'Supprimer',
    cancel: 'Annuler',
    errTitle: 'Indiquez le nom de l’activité.',
    errTime: 'Utilisez le format 24h, ex. 19:30.',
    errStreamTime: 'Vérifiez l’heure du direct (19:30).',
    addedOk: 'Activité ajoutée.',
    updatedOk: 'Modifications enregistrées.',
    inPersonChip: 'Sur place',
    streamChip: 'En direct',
    noPermission: 'Seuls les pasteurs ou modérateurs peuvent modifier les horaires.',
  },
};

export function ScheduleManagerModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { theme, language, scFont, scSpace, currentAccount, isModerator, isPastor } =
    useMers();
  const { activities, addActivity, updateActivity, deleteActivity } =
    useWeeklyActivities();

  const isDark = isDarkColor(theme.bg);
  const glassControlBg = withAlpha('#FFFFFF', isDark ? 0.08 : 0.45);
  const glassControlBorder = withAlpha('#FFFFFF', isDark ? 0.14 : 0.44);
  const c = COPY[language];
  const canManage = isModerator || isPastor;

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const feedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [day, setDay] = useState<WeekdayIndex>(6); // Domingo por defecto
  const [title, setTitle] = useState('');
  const [inPersonTime, setInPersonTime] = useState('19:30');
  const [hasStream, setHasStream] = useState(false);
  const [streamTime, setStreamTime] = useState('');
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!visible) {
      setEditingId(null);
      setFeedback(null);
    }
  }, [visible]);

  const showFeedback = (msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = setTimeout(() => setFeedback(null), 2200);
  };

  const resetForm = (keepDay = true) => {
    setEditingId(null);
    if (!keepDay) setDay(6);
    setTitle('');
    setHasStream(false);
    setStreamTime('');
    setNote('');
  };

  const handleSubmit = async () => {
    if (!canManage) {
      Alert.alert(c.title, c.noPermission);
      return;
    }

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      Alert.alert(c.title, c.errTitle);
      return;
    }

    const normInPerson = normalizeTimeInput(inPersonTime);
    if (!normInPerson) {
      Alert.alert(c.title, c.errTime);
      return;
    }

    let normStream: string | undefined;
    if (hasStream) {
      const candidate = streamTime.trim() || normInPerson;
      const parsed = normalizeTimeInput(candidate);
      if (!parsed) {
        Alert.alert(c.title, c.errStreamTime);
        return;
      }
      normStream = parsed;
    }

    if (editingId) {
      await updateActivity(editingId, {
        day,
        title: cleanTitle,
        note,
        inPersonTime: normInPerson,
        streamTime: normStream,
      });
      resetForm(true);
      showFeedback(c.updatedOk);
    } else {
      await addActivity({
        day,
        title: cleanTitle,
        note,
        inPersonTime: normInPerson,
        streamTime: normStream,
        createdByRole: isPastor ? 'pastor' : 'moderator',
        createdByName: currentAccount?.displayName,
      });
      setInPersonTime(normInPerson);
      resetForm(true);
      showFeedback(c.addedOk);
    }
  };

  const handleEdit = (item: WeeklyActivity) => {
    setEditingId(item.id);
    setDay(item.day);
    setTitle(item.title);
    setInPersonTime(item.inPersonTime);
    setHasStream(Boolean(item.streamTime));
    setStreamTime(item.streamTime ?? '');
    setNote(item.note ?? '');
    (scrollRef.current as unknown as ScrollableRef | null)?.scrollTo?.({
      y: 0,
      animated: true,
    });
  };

  const handleDelete = (item: WeeklyActivity) => {
    Alert.alert(c.deleteTitle, c.deleteMsg(item.title), [
      { text: c.cancel, style: 'cancel' },
      {
        text: c.deleteBtn,
        style: 'destructive',
        onPress: () => {
          deleteActivity(item.id).catch(() => undefined);
          if (editingId === item.id) resetForm(true);
        },
      },
    ]);
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView
        edges={['top', 'bottom', 'left', 'right']}
        style={[styles.safeArea, { backgroundColor: theme.bg }]}
      >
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
              { backgroundColor: withAlpha(theme.surface, isDark ? 0.62 : 0.78) },
            ]}
          />
          <View style={styles.flexOne}>
            <Text style={[styles.headerTitle, { color: theme.text, fontSize: scFont(17) }]}>
              {c.title}
            </Text>
            <Text style={[styles.meta, { color: theme.textMuted, fontSize: scFont(11.5) }]}>
              {c.subtitle}
            </Text>
          </View>
          <Pressable hitSlop={10} onPress={onClose}>
            <Ionicons name="close" size={24} color={theme.text} />
          </Pressable>
        </View>

        <KeyboardAvoidingView
          style={styles.flexOne}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            ref={scrollRef}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              padding: scSpace(16),
              paddingBottom: scSpace(32),
              gap: scSpace(14),
            }}
          >
            {/* Formulario rápido */}
            <GlassCard
              radius={20}
              isDark={isDark}
              surfaceColor={theme.surface}
              borderColor={withAlpha(theme.borderStrong, 0.88)}
              intensity={34}
              contentStyle={{ padding: scSpace(15), gap: scSpace(11) }}
            >
              <View style={styles.rowBetween}>
                <Text style={[styles.cardTitle, { color: theme.text, fontSize: scFont(15.5) }]}>
                  {editingId ? c.editHeading : c.addHeading}
                </Text>
                {editingId ? (
                  <Pressable hitSlop={6} onPress={() => resetForm(true)}>
                    <Text style={{ color: theme.textMuted, fontSize: scFont(12), fontWeight: '700' }}>
                      {c.cancelEdit}
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              <Text style={[styles.label, { color: theme.textMuted, fontSize: scFont(12) }]}>
                {c.dayLabel}
              </Text>
              <View style={styles.daysWrap}>
                {WEEKDAYS.map((d) => {
                  const active = day === d;
                  return (
                    <ScalePressable
                      key={d}
                      onPress={() => setDay(d)}
                      style={[
                        styles.dayChip,
                        {
                          backgroundColor: active ? theme.primary : glassControlBg,
                          borderColor: active ? theme.primary : glassControlBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayChipText,
                          {
                            color: active ? theme.primaryText : theme.textSoft,
                            fontSize: scFont(12),
                          },
                        ]}
                      >
                        {DAY_LABELS[language].short[d]}
                      </Text>
                    </ScalePressable>
                  );
                })}
              </View>

              <Text style={[styles.label, { color: theme.textMuted, fontSize: scFont(12) }]}>
                {c.titleLabel}
              </Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                maxLength={60}
                placeholder={c.titlePh}
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                    color: theme.text,
                    fontSize: scFont(14),
                  },
                ]}
              />
              <View style={styles.chipsWrap}>
                {c.presets.map((preset) => (
                  <Pressable
                    key={preset}
                    onPress={() => setTitle(preset)}
                    style={[
                      styles.quickChip,
                      {
                        backgroundColor: withAlpha(theme.secondary, isDark ? 0.16 : 0.14),
                        borderColor: withAlpha(theme.secondary, 0.35),
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: theme.secondary,
                        fontSize: scFont(11.5),
                        fontWeight: '700',
                      }}
                    >
                      + {preset}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Text style={[styles.label, { color: theme.textMuted, fontSize: scFont(12) }]}>
                {c.inPersonLabel}
              </Text>
              <TextInput
                value={inPersonTime}
                onChangeText={setInPersonTime}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
                placeholder={c.inPersonPh}
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                    color: theme.text,
                    fontSize: scFont(14),
                  },
                ]}
              />
              <View style={styles.chipsWrap}>
                {QUICK_TIMES.map((timeOpt) => {
                  const selected = inPersonTime.trim() === timeOpt;
                  return (
                    <Pressable
                      key={timeOpt}
                      onPress={() => {
                        setInPersonTime(timeOpt);
                        if (hasStream && !streamTime.trim()) {
                          setStreamTime(timeOpt);
                        }
                      }}
                      style={[
                        styles.quickChip,
                        {
                          backgroundColor: selected
                            ? withAlpha(theme.primary, 0.22)
                            : glassControlBg,
                          borderColor: selected ? theme.primary : glassControlBorder,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: selected ? theme.primary : theme.textSoft,
                          fontSize: scFont(11.5),
                          fontWeight: '700',
                        }}
                      >
                        {timeOpt}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.switchRow}>
                <Text style={[styles.switchLabel, { color: theme.text, fontSize: scFont(13) }]}>
                  {c.hasStreamLabel}
                </Text>
                <Switch
                  value={hasStream}
                  onValueChange={(val) => {
                    setHasStream(val);
                    if (val && !streamTime.trim()) {
                      setStreamTime(inPersonTime);
                    }
                  }}
                  trackColor={{ false: theme.border, true: theme.secondary }}
                  thumbColor="#FFFFFF"
                />
              </View>

              {hasStream ? (
                <>
                  <Text style={[styles.label, { color: theme.textMuted, fontSize: scFont(12) }]}>
                    {c.streamLabel}
                  </Text>
                  <TextInput
                    value={streamTime}
                    onChangeText={setStreamTime}
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                    placeholder={c.streamPh}
                    placeholderTextColor={theme.textMuted}
                    style={[
                      styles.input,
                      {
                        backgroundColor: glassControlBg,
                        borderColor: glassControlBorder,
                        color: theme.text,
                        fontSize: scFont(14),
                      },
                    ]}
                  />
                </>
              ) : null}

              <Text style={[styles.label, { color: theme.textMuted, fontSize: scFont(12) }]}>
                {c.noteLabel}
              </Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                maxLength={80}
                placeholder={c.notePh}
                placeholderTextColor={theme.textMuted}
                style={[
                  styles.input,
                  {
                    backgroundColor: glassControlBg,
                    borderColor: glassControlBorder,
                    color: theme.text,
                    fontSize: scFont(14),
                  },
                ]}
              />

              {feedback ? (
                <View
                  style={[
                    styles.feedbackPill,
                    { backgroundColor: 'rgba(52, 211, 153, 0.16)', borderColor: '#34D399' },
                  ]}
                >
                  <Ionicons name="checkmark-circle" size={16} color="#34D399" />
                  <Text style={{ color: '#34D399', fontSize: scFont(12.5), fontWeight: '700' }}>
                    {feedback}
                  </Text>
                </View>
              ) : null}

              <ScalePressable
                style={[styles.primaryBtn, { backgroundColor: theme.primary }]}
                onPress={() => {
                  void handleSubmit();
                }}
              >
                <Ionicons
                  name={editingId ? 'save-outline' : 'add-circle-outline'}
                  size={18}
                  color={theme.primaryText}
                />
                <Text
                  style={[
                    styles.primaryBtnText,
                    { color: theme.primaryText, fontSize: scFont(14) },
                  ]}
                >
                  {editingId ? c.saveBtn : c.addBtn}
                </Text>
              </ScalePressable>
            </GlassCard>

            {/* Lista de actividades */}
            <Text style={[styles.sectionTitle, { color: theme.text, fontSize: scFont(15.5) }]}>
              {c.listTitle} ({activities.length})
            </Text>

            {activities.length === 0 ? (
              <GlassCard
                radius={16}
                isDark={isDark}
                surfaceColor={theme.surface}
                intensity={28}
                contentStyle={styles.emptyInner}
              >
                <Text style={[styles.meta, { color: theme.textMuted, fontSize: scFont(12.5) }]}>
                  {c.emptyList}
                </Text>
              </GlassCard>
            ) : (
              activities.map((item) => (
                <GlassCard
                  key={item.id}
                  radius={18}
                  isDark={isDark}
                  surfaceColor={theme.surface}
                  borderColor={
                    editingId === item.id ? withAlpha(theme.primary, 0.85) : undefined
                  }
                  intensity={30}
                  contentStyle={{ padding: scSpace(14), gap: 8 }}
                >
                  <View style={styles.rowBetween}>
                    <View
                      style={[
                        styles.dayTag,
                        { backgroundColor: withAlpha(theme.primary, 0.16) },
                      ]}
                    >
                      <Text
                        style={{
                          color: theme.primary,
                          fontSize: scFont(11),
                          fontWeight: '800',
                        }}
                      >
                        {DAY_LABELS[language].full[item.day]}
                      </Text>
                    </View>

                    <View style={styles.itemActions}>
                      <Pressable
                        hitSlop={8}
                        onPress={() => handleEdit(item)}
                        style={[
                          styles.iconBtn,
                          { backgroundColor: glassControlBg, borderColor: glassControlBorder },
                        ]}
                      >
                        <Ionicons name="create-outline" size={16} color={theme.textSoft} />
                      </Pressable>
                      <Pressable
                        hitSlop={8}
                        onPress={() => handleDelete(item)}
                        style={[
                          styles.iconBtn,
                          {
                            backgroundColor: 'rgba(248,113,113,0.14)',
                            borderColor: 'rgba(248,113,113,0.45)',
                          },
                        ]}
                      >
                        <Ionicons name="trash-outline" size={16} color="#F87171" />
                      </Pressable>
                    </View>
                  </View>

                  <Text style={[styles.itemTitle, { color: theme.text, fontSize: scFont(14.5) }]}>
                    {item.title}
                  </Text>
                  {item.note ? (
                    <Text style={[styles.meta, { color: theme.textMuted, fontSize: scFont(12) }]}>
                      {item.note}
                    </Text>
                  ) : null}

                  <View style={styles.chipsWrap}>
                    <View style={[styles.timeBadge, { backgroundColor: glassControlBg }]}>
                      <Ionicons name="people-outline" size={12} color={theme.primary} />
                      <Text
                        style={{
                          color: theme.primary,
                          fontSize: scFont(11.5),
                          fontWeight: '700',
                        }}
                      >
                        {c.inPersonChip} {item.inPersonTime}
                      </Text>
                    </View>
                    {item.streamTime ? (
                      <View
                        style={[styles.timeBadge, { backgroundColor: theme.secondarySoft }]}
                      >
                        <Ionicons name="radio-outline" size={12} color={theme.secondary} />
                        <Text
                          style={{
                            color: theme.secondary,
                            fontSize: scFont(11.5),
                            fontWeight: '700',
                          }}
                        >
                          {c.streamChip} {item.streamTime}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </GlassCard>
              ))
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  flexOne: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  headerTitle: { fontWeight: '800' },
  cardTitle: { fontWeight: '800' },
  sectionTitle: { fontWeight: '800', marginTop: 2 },
  label: { fontWeight: '700' },
  meta: {},
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  daysWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  dayChip: {
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  dayChipText: { fontWeight: '800' },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  quickChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  switchLabel: { fontWeight: '700', flex: 1 },
  feedbackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  primaryBtnText: { fontWeight: '800' },
  emptyInner: { padding: 18, alignItems: 'center' },
  dayTag: {
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  itemActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: { fontWeight: '700' },
  timeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
});