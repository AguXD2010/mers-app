import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BlurView } from 'expo-blur';
import { syncBroadcastPushToken } from "../services/pushTokenService";
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  PanResponder,
  Animated,
  Image,
  KeyboardAvoidingView,
  Linking,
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
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { CustomThemePicker } from '../components/CustomThemePicker';
import {
  BrandAvatar,
  FadeSlideIn,
  FloatingOrb,
  GlassAmbientOrbs,
  GlassCard,
  GlassSheet,
  ScalePressable,
  getFloatingTabClearance,
  isDarkColor,
  withAlpha,
} from '../components/MersMotion';
import { ReactionBurst } from '../components/ReactionBurst';
import { MERS_THEMES, THEME_LIST } from '../constants/mersTheme';
import { UI_SCALE_OPTIONS, useMers } from '../context/MersContext';
import {
  DAILY_VERSE_REFERENCES,
  formatDateEs,
  getRvr1960ReadUrl,
} from '../data/mersData';
import { LANGUAGE_OPTIONS, LanguageCode } from '../i18n/translations';
import {
  NOTIFICATION_COPY,
  NotificationPrefs,
  sendTestNotification,
} from '../services/notifications';

type ProfileTab = 'videos' | 'versiculos' | 'mensajes';
type AuthMode = 'login' | 'register';
type ModTab = 'reportados' | 'publicos';

const CUSTOM_THEME_STORAGE_KEY = '@mers_custom_theme_v1';

const ACCENT_OPTIONS = [
  '#F4F4F5',
  '#D4D4D8',
  '#A1A1AA',
  '#71717A',
  '#52525B',
  '#27272A',
  '#D4AF37',
  '#3B82F6',
  '#10B981',
  '#EF4444',
];

function resolveGrayscaleAccent(color: string, fallback: string): string {
  const clean = color.trim().toLowerCase();
  return ACCENT_OPTIONS.some((opt) => opt.toLowerCase() === clean) ? color : fallback;
}

const SCALE_LABELS: Record<LanguageCode, { title: string; normal: string; large: string; xlarge: string }> = {
  es: { title: 'Tamaño de interfaz', normal: 'Normal', large: 'Grande', xlarge: 'Muy grande' },
  en: { title: 'Interface size', normal: 'Normal', large: 'Large', xlarge: 'Extra large' },
  pt: { title: 'Tamanho da interface', normal: 'Normal', large: 'Grande', xlarge: 'Muito grande' },
  fr: { title: 'Taille de l’interface', normal: 'Normal', large: 'Grand', xlarge: 'Très grand' },
};

const EXTRA_COPY: Record<
  LanguageCode,
  {
    accountTitle: string;
    accountSubtitle: string;
    loginTab: string;
    registerTab: string;
    userOrEmailPh: string;
    passwordPh: string;
    rememberLabel: string;
    loginBtn: string;
    registerBtn: string;
    forgetCreds: string;
    optionalEmailPh: string;
    staffTitle: string;
    staffHint: string;
    modMode: string;
    pastorMode: string;
    backToMember: string;
    codeModalTitleMod: string;
    codeModalTitlePastor: string;
    codePh: string;
    unlockBtn: string;
    roleMember: string;
    roleMod: string;
    rolePastor: string;
    roleAdmin: string;
    noReports: string;
    noPublic: string;
    noPrivate: string;
    dismissReport: string;
    deleteMsg: string;
    attended: string;
    pending: string;
    markAttended: string;
    reopen: string;
    pastorNotePh: string;
    saveNote: string;
    reportedTab: string;
    allPublicTab: string;
  }
> = {
  es: {
    accountTitle: 'Tu cuenta MERS',
    accountSubtitle: 'Guarda tus me gusta, videos favoritos y mensajes.',
    loginTab: 'Iniciar sesión',
    registerTab: 'Registrarse',
    userOrEmailPh: 'Usuario o correo',
    passwordPh: 'Contraseña (mín. 6 caracteres)',
    rememberLabel: 'Recordar usuario y contraseña',
    loginBtn: 'Entrar',
    registerBtn: 'Crear cuenta',
    forgetCreds: 'Olvidar credenciales guardadas',
    optionalEmailPh: 'Correo (opcional)',
    staffTitle: 'Gestión MERS',
    staffHint: 'Acceso a herramientas de moderación y atención pastoral.',
    modMode: 'Modo Moderador',
    pastorMode: 'Modo Pastores',
    backToMember: 'Volver a vista miembro',
    codeModalTitleMod: 'Acceso · Modo Moderador',
    codeModalTitlePastor: 'Acceso · Modo Pastores',
    codePh: 'Código de acceso',
    unlockBtn: 'Ingresar',
    roleMember: 'Miembro',
    roleMod: 'Moderador',
    rolePastor: 'Pastor',
    roleAdmin: 'Administrador',
    noReports: 'No hay mensajes reportados.',
    noPublic: 'No hay publicaciones públicas.',
    noPrivate: 'No hay peticiones privadas aún.',
    dismissReport: 'Quitar reporte',
    deleteMsg: 'Eliminar',
    attended: 'Atendido',
    pending: 'Pendiente',
    markAttended: 'Marcar atendido',
    reopen: 'Reabrir',
    pastorNotePh: 'Nota pastoral (opcional)...',
    saveNote: 'Guardar nota',
    reportedTab: 'Reportados',
    allPublicTab: 'Públicos',
  },
  en: {
    accountTitle: 'Your MERS account',
    accountSubtitle: 'Keep your likes, saved videos and messages.',
    loginTab: 'Sign in',
    registerTab: 'Register',
    userOrEmailPh: 'Username or email',
    passwordPh: 'Password (min. 6 chars)',
    rememberLabel: 'Remember username & password',
    loginBtn: 'Sign in',
    registerBtn: 'Create account',
    forgetCreds: 'Forget saved credentials',
    optionalEmailPh: 'Email (optional)',
    staffTitle: 'MERS Management',
    staffHint: 'Moderation and pastoral care tools.',
    modMode: 'Moderator Mode',
    pastorMode: 'Pastors Mode',
    backToMember: 'Switch to member view',
    codeModalTitleMod: 'Access · Moderator Mode',
    codeModalTitlePastor: 'Access · Pastors Mode',
    codePh: 'Access code',
    unlockBtn: 'Enter',
    roleMember: 'Member',
    roleMod: 'Moderator',
    rolePastor: 'Pastor',
    roleAdmin: 'Administrator',
    noReports: 'No reported messages.',
    noPublic: 'No public messages.',
    noPrivate: 'No private requests yet.',
    dismissReport: 'Clear report',
    deleteMsg: 'Delete',
    attended: 'Handled',
    pending: 'Pending',
    markAttended: 'Mark handled',
    reopen: 'Reopen',
    pastorNotePh: 'Pastoral note (optional)...',
    saveNote: 'Save note',
    reportedTab: 'Reported',
    allPublicTab: 'Public',
  },
  pt: {
    accountTitle: 'Sua conta MERS',
    accountSubtitle: 'Salve suas curtidas, vídeos favoritos e mensagens.',
    loginTab: 'Entrar',
    registerTab: 'Cadastrar',
    userOrEmailPh: 'Usuário ou e-mail',
    passwordPh: 'Senha (mín. 6 caracteres)',
    rememberLabel: 'Lembrar usuário e senha',
    loginBtn: 'Entrar',
    registerBtn: 'Criar conta',
    forgetCreds: 'Esquecer credenciais salvas',
    optionalEmailPh: 'E-mail (opcional)',
    staffTitle: 'Gestão MERS',
    staffHint: 'Ferramentas de moderação e cuidado pastoral.',
    modMode: 'Modo Moderador',
    pastorMode: 'Modo Pastores',
    backToMember: 'Voltar ao modo membro',
    codeModalTitleMod: 'Acesso · Modo Moderador',
    codeModalTitlePastor: 'Acesso · Modo Pastores',
    codePh: 'Código de acesso',
    unlockBtn: 'Entrar',
    roleMember: 'Membro',
    roleMod: 'Moderador',
    rolePastor: 'Pastor',
    roleAdmin: 'Administrador',
    noReports: 'Sem mensagens denunciadas.',
    noPublic: 'Sem publicações públicas.',
    noPrivate: 'Sem pedidos privados ainda.',
    dismissReport: 'Remover denúncia',
    deleteMsg: 'Excluir',
    attended: 'Atendido',
    pending: 'Pendente',
    markAttended: 'Marcar atendido',
    reopen: 'Reabrir',
    pastorNotePh: 'Nota pastoral (opcional)...',
    saveNote: 'Salvar nota',
    reportedTab: 'Denunciados',
    allPublicTab: 'Públicos',
  },
  fr: {
    accountTitle: 'Votre compte MERS',
    accountSubtitle: 'Conservez vos j’aime, favoris et messages.',
    loginTab: 'Connexion',
    registerTab: 'Inscription',
    userOrEmailPh: 'Utilisateur ou e-mail',
    passwordPh: 'Mot de passe (min. 6 car.)',
    rememberLabel: 'Mémoriser mes identifiants',
    loginBtn: 'Se connecter',
    registerBtn: 'Créer le compte',
    forgetCreds: 'Oublier les identifiants enregistrés',
    optionalEmailPh: 'E-mail (optionnel)',
    staffTitle: 'Gestion MERS',
    staffHint: 'Outils de modération et suivi pastoral.',
    modMode: 'Mode Modérateur',
    pastorMode: 'Mode Pasteurs',
    backToMember: 'Vue membre',
    codeModalTitleMod: 'Accès · Mode Modérateur',
    codeModalTitlePastor: 'Accès · Mode Pasteurs',
    codePh: 'Code d’accès',
    unlockBtn: 'Entrer',
    roleMember: 'Membre',
    roleMod: 'Modérateur',
    rolePastor: 'Pasteur',
    roleAdmin: 'Administrateur',
    noReports: 'Aucun message signalé.',
    noPublic: 'Aucun message public.',
    noPrivate: 'Aucune demande privée.',
    dismissReport: 'Retirer signalement',
    deleteMsg: 'Supprimer',
    attended: 'Traité',
    pending: 'En attente',
    markAttended: 'Marquer traité',
    reopen: 'Rouvrir',
    pastorNotePh: 'Note pastorale (optionnel)...',
    saveNote: 'Enregistrer',
    reportedTab: 'Signalés',
    allPublicTab: 'Publics',
  },
};

function extractYouTubeId(url?: string, fallbackId?: string): string {
  if (url) {
    const match = url.match(/(?:v=|youtu\.be\/|embed\/|live\/)([a-zA-Z0-9_-]{11})/);
    if (match?.[1]) return match[1];
  }
  if (fallbackId && /^[a-zA-Z0-9_-]{11}$/.test(fallbackId)) return fallbackId;
  return '';
}

const SCALE_STEPS = [
  { label: 'Normal', value: 1 },
  { label: 'Grande', value: 1.15 },
  { label: 'Muy grande', value: 1.32 },
  { label: 'Hipergrande', value: 1.52 },
] as const;

function FontSizeSlider({
  value,
  onChange,
  gold,
  goldSoft,
  trackBg,
  textColor,
  mutedColor,
}: {
  value: number;
  onChange: (next: number) => void;
  gold: string;
  goldSoft: string;
  trackBg: string;
  textColor: string;
  mutedColor: string;
}) {
  const [width, setWidth] = useState(0);
  const widthRef = useRef(0);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const activeIdx = useMemo(() => {
    let best = 0;
    let minDiff = Math.abs(SCALE_STEPS[0].value - value);
    for (let i = 1; i < SCALE_STEPS.length; i++) {
      const diff = Math.abs(SCALE_STEPS[i].value - value);
      if (diff < minDiff) {
        minDiff = diff;
        best = i;
      }
    }
    return best;
  }, [value]);

  const progress = useRef(
    new Animated.Value(activeIdx / (SCALE_STEPS.length - 1))
  ).current;

  useEffect(() => {
    Animated.spring(progress, {
      toValue: activeIdx / (SCALE_STEPS.length - 1),
      damping: 18,
      stiffness: 220,
      useNativeDriver: false,
    }).start();
  }, [activeIdx, progress]);

  const updateFromX = useCallback(
    (locationX: number) => {
      const w = widthRef.current;
      if (w <= 0) return;
      const clamped = Math.max(0, Math.min(1, (locationX - 11) / Math.max(1, w - 22)));
      const stepIdx = Math.round(clamped * (SCALE_STEPS.length - 1));
      progress.setValue(clamped);
      onChangeRef.current(SCALE_STEPS[stepIdx].value);
    },
    [progress]
  );

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (e) => updateFromX(e.nativeEvent.locationX),
      onPanResponderMove: (e) => updateFromX(e.nativeEvent.locationX),
      onPanResponderRelease: (e) => {
        const w = widthRef.current;
        if (w <= 0) return;
        const clamped = Math.max(0, Math.min(1, (e.nativeEvent.locationX - 11) / Math.max(1, w - 22)));
        const stepIdx = Math.round(clamped * (SCALE_STEPS.length - 1));
        onChangeRef.current(SCALE_STEPS[stepIdx].value);
        Animated.spring(progress, {
          toValue: stepIdx / (SCALE_STEPS.length - 1),
          damping: 18,
          stiffness: 220,
          useNativeDriver: false,
        }).start();
      },
    })
  ).current;

  const fillWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, Math.max(0, width - 22)],
  });

  return (
    <View style={{ gap: 10 }}>
      <View
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          widthRef.current = w;
          setWidth(w);
        }}
        {...panResponder.panHandlers}
        style={{
          height: 40,
          justifyContent: 'center',
          borderRadius: 20,
          backgroundColor: trackBg,
          paddingHorizontal: 11,
        }}
      >
        <View
          pointerEvents="none"
          style={{
            height: 6,
            borderRadius: 3,
            backgroundColor: 'rgba(255,255,255,0.16)',
            overflow: 'hidden',
          }}
        >
          <Animated.View
            style={{
              height: 6,
              borderRadius: 3,
              backgroundColor: gold,
              width: fillWidth,
            }}
          />
        </View>
        <Animated.View
          pointerEvents="none"
          style={{
            position: 'absolute',
            left: 0,
            transform: [{ translateX: fillWidth }],
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: gold,
            borderWidth: 2,
            borderColor: '#FFFFFF',
          }}
        />
      </View>

      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {SCALE_STEPS.map((step, i) => {
          const active = i === activeIdx;
          return (
            <Pressable
              key={step.label}
              onPress={() => onChange(step.value)}
              style={{
                paddingHorizontal: 8,
                paddingVertical: 4,
                borderRadius: 999,
                backgroundColor: active ? goldSoft : 'transparent',
              }}
            >
              <Text
                style={{
                  color: active ? gold : mutedColor,
                  fontSize: active ? 12 : 11,
                  fontWeight: active ? '800' : '600',
                }}
              >
                {step.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={{ color: textColor, fontSize: 13 * value, fontWeight: '600' }}>
        Vista previa: {SCALE_STEPS[activeIdx].label}
      </Text>
    </View>
  );
}

export default function PerfilScreen() {
  const {
    theme,
    themeId,
    setThemeId,
    uiScale,
    setUiScale,
    scFont,
    scSpace,
    t,
    language,
    setLanguage,
    notificationPrefs,
    setNotificationPrefs,
    accounts,
    currentAccount,
    savedCredentials,
    isModerator,
    isPastor,
    openInAppVideo,
    videos,
    communityPosts,
    publicCommunityPosts,
    reportedCommunityPosts,
    privatePastorPosts,
    pastorMeta,
    registerAccount,
    loginWithCredentials,
    activateStaffMode,
    resetRoleToUser,
    signOut,
    clearSavedCredentials,
    updateProfile,
    updateAvatar,
    toggleVideoLike,
    toggleFavoriteVideo,
    toggleFavoriteVerse,
    deletePostAsModerator,
    dismissPostReports,
    savePastorMeta,
  } = useMers();

  const [customTheme, setCustomTheme] = useState<{
    enabled: boolean;
    base: string;
    secondary: string;
  }>({
    enabled: false,
    base: '#0B0E14',
    secondary: '#D4AF37',
  });
  const [customPickerOpen, setCustomPickerOpen] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(CUSTOM_THEME_STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as {
          enabled?: boolean;
          base?: string;
          secondary?: string;
        };
        if (parsed?.base && parsed?.secondary) {
          setCustomTheme({
            enabled: Boolean(parsed.enabled),
            base: parsed.base,
            secondary: parsed.secondary,
          });
        }
      })
      .catch(() => undefined);
  }, []);

  const handleApplyCustomTheme = useCallback((baseColor: string, secondaryColor: string) => {
    const next = { enabled: true, base: baseColor, secondary: secondaryColor };
    setCustomTheme(next);
    AsyncStorage.setItem(CUSTOM_THEME_STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
  }, []);

  const effectiveTheme = useMemo(() => {
    if (!customTheme.enabled) return theme;
    const baseIsDark = isDarkColor(customTheme.base);
    return {
      ...theme,
      bg: customTheme.base,
      surface: baseIsDark ? withAlpha(customTheme.secondary, 0.12) : '#FFFFFF',
      surfaceAlt: baseIsDark ? withAlpha(customTheme.secondary, 0.18) : '#F3F4F6',
      primary: customTheme.secondary,
      primaryText: baseIsDark ? '#0B0E14' : '#FFFFFF',
      secondary: customTheme.secondary,
      gold: customTheme.secondary,
      goldSoft: withAlpha(customTheme.secondary, 0.18),
      goldBorder: withAlpha(customTheme.secondary, 0.55),
      border: withAlpha(customTheme.secondary, 0.35),
      borderStrong: withAlpha(customTheme.secondary, 0.7),
      accentGlow: withAlpha(customTheme.secondary, 0.25),
      text: baseIsDark ? '#F9FAFB' : '#111827',
      textSoft: baseIsDark ? '#E5E7EB' : '#374151',
      textMuted: baseIsDark ? '#9CA3AF' : '#6B7280',
      profileGradient: [customTheme.base, customTheme.secondary] as [string, string],
    };
  }, [customTheme, theme]);

  useEffect(() => {
    void syncBroadcastPushToken({
      userId: currentAccount?.id ?? null,
      role: currentAccount?.role ?? "user",
      difusionEnabled: true,
    });
  }, [currentAccount?.id, currentAccount?.role]);

  const insets = useSafeAreaInsets();
  const isDark = isDarkColor(effectiveTheme.bg);
  const bottomClearance = getFloatingTabClearance(insets.bottom, scSpace);
  const glassControlBg = withAlpha(effectiveTheme.surfaceAlt, isDark ? 0.54 : 0.72);
  const glassControlBorder = withAlpha(isDark ? '#FFFFFF' : '#18181B', 0.14);
  const switchOffTrack = isDark ? '#3F3F46' : '#D4D4D8';
  const switchOffThumb = isDark ? '#E4E4E7' : '#FFFFFF';
  const dangerColor = isDark ? '#F87171' : '#DC2626';
  const defaultAvatarAccent = isDark ? '#3F3F46' : '#52525B';
  const pastorActiveText = isDark ? '#0C0C0D' : '#FAFAFA';
  const modalBackdropColor = isDark ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0.35)';

  const nCopy = NOTIFICATION_COPY[language];
  const eCopy = EXTRA_COPY[language];
  const sCopy = SCALE_LABELS[language];

  const [tab, setTab] = useState<ProfileTab>('videos');
  const [authMode, setAuthMode] = useState<AuthMode>('login');

  const [loginUser, setLoginUser] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberCreds, setRememberCreds] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const didPrefillCreds = useRef(false);

  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [draftAvatarUri, setDraftAvatarUri] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editAccent, setEditAccent] = useState(ACCENT_OPTIONS[4]);
  const [editAvatarUri, setEditAvatarUri] = useState<string | null>(null);

  const [codeTarget, setCodeTarget] = useState<'moderator' | 'pastor' | null>(null);
  const [codeInput, setCodeInput] = useState('');
  const [modModalOpen, setModModalOpen] = useState(false);
  const [modTab, setModTab] = useState<ModTab>('reportados');
  const [pastorModalOpen, setPastorModalOpen] = useState(false);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (didPrefillCreds.current) return;
    if (savedCredentials) {
      didPrefillCreds.current = true;
      setLoginUser(savedCredentials.username);
      setLoginPassword(savedCredentials.password);
    }
  }, [savedCredentials]);

  const roleBadgeLabel = useMemo(() => {
    if (!currentAccount) return '';
    if (currentAccount.role === 'admin') return eCopy.roleAdmin;
    if (currentAccount.role === 'pastor') return eCopy.rolePastor;
    if (currentAccount.role === 'moderator') return eCopy.roleMod;
    return eCopy.roleMember;
  }, [currentAccount, eCopy]);

  const handleToggleNotif = async (patch: Partial<NotificationPrefs>) => {
    const res = await setNotificationPrefs(patch);
    if (!res.ok && res.error) {
      Alert.alert(nCopy.sectionTitle, res.error);
    }
  };

  const handleTestNotif = async (kind: 'culto' | 'difusion') => {
    const ok = await sendTestNotification(kind, language);
    if (ok) {
      Alert.alert(nCopy.testSentTitle, nCopy.testSentBody);
    } else {
      Alert.alert(nCopy.sectionTitle, nCopy.permissionDenied);
    }
  };

  const pickImageFromLibrary = async (): Promise<string | null> => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(t.profile.permissionTitle, t.profile.permissionMsg);
        return null;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
      });

      if (result.canceled || !result.assets?.[0]?.uri) return null;
      return result.assets[0].uri;
    } catch {
      Alert.alert(t.common.openErrorTitle, t.profile.photoErrorMsg);
      return null;
    }
  };

  const handlePickDraftPhoto = async () => {
    const uri = await pickImageFromLibrary();
    if (uri) setDraftAvatarUri(uri);
  };

  const handleChangeCurrentPhoto = async () => {
    const uri = await pickImageFromLibrary();
    if (uri) updateAvatar(uri);
  };

  const handlePickEditPhoto = async () => {
    const uri = await pickImageFromLibrary();
    if (uri) setEditAvatarUri(uri);
  };

  const handleLoginSubmit = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      const res = await loginWithCredentials({
        identifier: loginUser,
        password: loginPassword,
        rememberCredentials: rememberCreds,
      });
      if (!res.ok) {
        Alert.alert(t.profile.checkDataTitle, res.error ?? 'Error al iniciar sesión.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleRegisterSubmit = async () => {
    if (authBusy) return;
    setAuthBusy(true);
    try {
      const res = await registerAccount({
        displayName: regName,
        username: regUsername,
        email: regEmail,
        password: regPassword,
        avatarUri: draftAvatarUri,
        rememberCredentials: rememberCreds,
      });
      if (!res.ok) {
        Alert.alert(t.profile.checkDataTitle, res.error ?? 'Error al registrar.');
        return;
      }
      setRegName('');
      setRegUsername('');
      setRegEmail('');
      setRegPassword('');
      setDraftAvatarUri(null);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleOpenStaffPanel = (mode: 'moderator' | 'pastor') => {
    if (mode === 'moderator' && isModerator) {
      setModModalOpen(true);
      return;
    }
    if (mode === 'pastor' && isPastor) {
      setPastorModalOpen(true);
      return;
    }
    setCodeInput('');
    setCodeTarget(mode);
  };

  const handleUnlockStaff = () => {
    if (!codeTarget) return;
    const res = activateStaffMode(codeTarget, codeInput);
    if (!res.ok) {
      Alert.alert(eCopy.staffTitle, res.error ?? 'Código incorrecto.');
      return;
    }
    const target = codeTarget;
    setCodeTarget(null);
    setCodeInput('');
    if (target === 'moderator') setModModalOpen(true);
    else setPastorModalOpen(true);
  };

  const handlePlayVideo = (url: string, fallbackId: string, title: string) => {
    const videoId = extractYouTubeId(url, fallbackId);
    if (videoId) {
      openInAppVideo({ videoId, title, isLive: false });
    } else if (url) {
      Linking.openURL(url).catch(() => undefined);
    }
  };

  const likedVideos = useMemo(() => {
    if (!currentAccount) return [];
    return currentAccount.likedVideoIds
      .map((id) => videos.find((v) => v.id === id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));
  }, [currentAccount, videos]);

  const likedVerses = useMemo(() => {
    if (!currentAccount) return [];
    return currentAccount.likedVerseIds
      .map((id) => DAILY_VERSE_REFERENCES.find((v) => v.id === id))
      .filter((v): v is NonNullable<typeof v> => Boolean(v));
  }, [currentAccount]);

  const myPosts = useMemo(() => {
    if (!currentAccount) return [];
    return communityPosts.filter((p) => p.authorId === currentAccount.id);
  }, [communityPosts, currentAccount]);

  const favoriteVideo = useMemo(
    () =>
      currentAccount?.favoriteVideoId
        ? videos.find((v) => v.id === currentAccount.favoriteVideoId) ?? null
        : null,
    [currentAccount?.favoriteVideoId, videos]
  );

  const favoriteVerse = useMemo(
    () =>
      currentAccount?.favoriteVerseId
        ? DAILY_VERSE_REFERENCES.find((v) => v.id === currentAccount.favoriteVerseId) ?? null
        : null,
    [currentAccount?.favoriteVerseId]
  );

  const openEditModal = () => {
    if (!currentAccount) return;
    setEditName(currentAccount.displayName);
    setEditUsername(currentAccount.username);
    setEditBio(currentAccount.bio);
    setEditAccent(resolveGrayscaleAccent(currentAccount.accentColor, defaultAvatarAccent));
    setEditAvatarUri(currentAccount.avatarUri);
    setEditOpen(true);
  };

  const saveEdit = () => {
    const res = updateProfile({
      displayName: editName,
      username: editUsername,
      bio: editBio,
      accentColor: editAccent,
      avatarUri: editAvatarUri,
    });
    if (!res.ok) {
      Alert.alert(t.profile.couldNotSave, res.error ?? t.common.openErrorMsg);
      return;
    }
    setEditOpen(false);
  };

  const AppearanceControls = (
    <GlassCard
      radius={20}
      isDark={isDark}
      surfaceColor={effectiveTheme.surface}
      intensity={32}
      contentStyle={{ padding: scSpace(15), gap: scSpace(10) }}
    >
      <View style={styles.rowStart}>
        <Ionicons name="contrast-outline" size={17} color={effectiveTheme.primary} />
        <Text style={[styles.cardTitle, { color: effectiveTheme.text, fontSize: scFont(16) }]}>
          {t.profile.appearanceTitle}
        </Text>
      </View>

      <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
        {t.common.language}
      </Text>
      <View style={styles.wrapRow}>
        {LANGUAGE_OPTIONS.map((opt) => {
          const active = language === opt.code;
          return (
            <ScalePressable
              key={opt.code}
              onPress={() => setLanguage(opt.code)}
              style={[
                styles.langChip,
                {
                  backgroundColor: active ? effectiveTheme.primary : glassControlBg,
                  borderColor: active ? effectiveTheme.primary : glassControlBorder,
                  paddingHorizontal: scSpace(13),
                  paddingVertical: scSpace(7),
                },
              ]}
            >
              <Text
                style={[
                  styles.langChipText,
                  { color: active ? effectiveTheme.primaryText : effectiveTheme.textSoft, fontSize: scFont(12.5) },
                ]}
              >
                {opt.label}
              </Text>
            </ScalePressable>
          );
        })}
      </View>

      <Text style={[styles.meta, { color: effectiveTheme.textMuted, marginTop: 4, fontSize: scFont(12) }]}>
        {sCopy.title}
      </Text>
      <FontSizeSlider
        value={uiScale}
        onChange={setUiScale}
        gold={effectiveTheme.gold}
        goldSoft={effectiveTheme.goldSoft}
        trackBg={glassControlBg}
        textColor={effectiveTheme.text}
        mutedColor={effectiveTheme.textMuted}
      />

      <View style={styles.rowBetween}>
        <Text style={[styles.meta, { color: effectiveTheme.textMuted, marginTop: 4, fontSize: scFont(12) }]}>
          {t.common.palette}
        </Text>
        <ScalePressable
          onPress={() => setCustomPickerOpen(true)}
          style={[
            styles.customThemeBtn,
            {
              backgroundColor: customTheme.enabled ? effectiveTheme.goldSoft : glassControlBg,
              borderColor: customTheme.enabled ? effectiveTheme.goldBorder : glassControlBorder,
            },
          ]}
        >
          <Ionicons name="color-palette-outline" size={14} color={effectiveTheme.primary} />
          <Text style={[styles.customThemeBtnText, { color: effectiveTheme.primary, fontSize: scFont(12) }]}>
            Personalizado
          </Text>
        </ScalePressable>
      </View>
      <View style={styles.themesGrid}>
        {THEME_LIST.map((id) => {
          const item = MERS_THEMES[id];
          const active = !customTheme.enabled && themeId === id;
          return (
            <ScalePressable
              key={id}
              onPress={() => {
                setCustomTheme((prev) => {
                  const next = { ...prev, enabled: false };
                  AsyncStorage.setItem(CUSTOM_THEME_STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
                  return next;
                });
                setThemeId(id);
              }}
              style={styles.themeTileWrap}
            >
              <View
                style={[
                  styles.themeTileInner,
                  {
                    backgroundColor: glassControlBg,
                    borderColor: active ? effectiveTheme.primary : glassControlBorder,
                    borderWidth: active ? 1.5 : 1,
                    paddingVertical: scSpace(11),
                    paddingHorizontal: scSpace(10),
                  },
                ]}
              >
                <View style={styles.swatchTriplet}>
                  {item.swatches.map((hex, i) => (
                    <View
                      key={`${id}-${i}`}
                      style={[
                        styles.miniSwatch,
                        {
                          backgroundColor: hex,
                          borderColor: withAlpha(isDark ? '#FFFFFF' : '#18181B', 0.24),
                        },
                      ]}
                    />
                  ))}
                </View>
                <Text
                  numberOfLines={1}
                  style={[styles.themeTileText, { color: effectiveTheme.text, fontSize: scFont(12.5) }]}
                >
                  {t.themeNames[id]}
                </Text>
              </View>
            </ScalePressable>
          );
        })}
      </View>
    </GlassCard>
  );

  const NotificationsCard = (
    <GlassCard
      radius={20}
      isDark={isDark}
      surfaceColor={effectiveTheme.surface}
      intensity={32}
      contentStyle={{ padding: scSpace(15), gap: scSpace(10) }}
    >
      <View style={styles.rowStart}>
        <Ionicons name="notifications-outline" size={17} color={effectiveTheme.primary} />
        <Text style={[styles.cardTitle, { color: effectiveTheme.text, fontSize: scFont(16) }]}>
          {nCopy.sectionTitle}
        </Text>
      </View>

      <View style={styles.notifRow}>
        <View style={styles.flexOne}>
          <Text style={[styles.notifLabel, { color: effectiveTheme.text, fontSize: scFont(14) }]}>
            {nCopy.masterLabel}
          </Text>
          <Text style={[styles.metaSmall, { color: effectiveTheme.textMuted, fontSize: scFont(11.5) }]}>
            {nCopy.masterHint}
          </Text>
        </View>
        <Switch
          value={notificationPrefs.enabled}
          onValueChange={(val) => handleToggleNotif({ enabled: val })}
          trackColor={{ false: switchOffTrack, true: effectiveTheme.primary }}
          ios_backgroundColor={switchOffTrack}
          thumbColor={notificationPrefs.enabled ? effectiveTheme.primaryText : switchOffThumb}
        />
      </View>

      <View
        style={[
          styles.notifSubList,
          {
            borderTopColor: withAlpha(effectiveTheme.border, 0.75),
            opacity: notificationPrefs.enabled ? 1 : 0.45,
          },
        ]}
      >
        <View style={styles.notifRow}>
          <View style={styles.flexOne}>
            <Text style={[styles.notifSubLabel, { color: effectiveTheme.text, fontSize: scFont(13) }]}>
              {nCopy.cultosLabel}
            </Text>
            <Text style={[styles.metaSmall, { color: effectiveTheme.textMuted, fontSize: scFont(11.5) }]}>
              {nCopy.cultosHint}
            </Text>
          </View>
          <Switch
            disabled={!notificationPrefs.enabled}
            value={notificationPrefs.cultos}
            onValueChange={(val) => handleToggleNotif({ cultos: val })}
            trackColor={{ false: switchOffTrack, true: effectiveTheme.secondary }}
            ios_backgroundColor={switchOffTrack}
            thumbColor={notificationPrefs.cultos ? pastorActiveText : switchOffThumb}
          />
        </View>

        <View style={styles.notifRow}>
          <View style={styles.flexOne}>
            <Text style={[styles.notifSubLabel, { color: effectiveTheme.text, fontSize: scFont(13) }]}>
              {nCopy.liveLabel}
            </Text>
            <Text style={[styles.metaSmall, { color: effectiveTheme.textMuted, fontSize: scFont(11.5) }]}>
              {nCopy.liveHint}
            </Text>
          </View>
          <Switch
            disabled={!notificationPrefs.enabled}
            value={notificationPrefs.enVivo}
            onValueChange={(val) => handleToggleNotif({ enVivo: val })}
            trackColor={{ false: switchOffTrack, true: effectiveTheme.secondary }}
            ios_backgroundColor={switchOffTrack}
            thumbColor={notificationPrefs.enVivo ? pastorActiveText : switchOffThumb}
          />
        </View>

        <View style={styles.notifRow}>
          <View style={styles.flexOne}>
            <Text style={[styles.notifSubLabel, { color: effectiveTheme.text, fontSize: scFont(13) }]}>
              {nCopy.broadcastLabel}
            </Text>
            <Text style={[styles.metaSmall, { color: effectiveTheme.textMuted, fontSize: scFont(11.5) }]}>
              {nCopy.broadcastHint}
            </Text>
          </View>
          <Switch
            disabled={!notificationPrefs.enabled}
            value={notificationPrefs.difusion}
            onValueChange={(val) => handleToggleNotif({ difusion: val })}
            trackColor={{ false: switchOffTrack, true: effectiveTheme.secondary }}
            ios_backgroundColor={switchOffTrack}
            thumbColor={notificationPrefs.difusion ? pastorActiveText : switchOffThumb}
          />
        </View>
      </View>

      <View style={styles.btnRow}>
        <ScalePressable
          style={[
            styles.secondaryBtn,
            { flex: 1, backgroundColor: glassControlBg, borderColor: glassControlBorder },
          ]}
          onPress={() => handleTestNotif('culto')}
        >
          <Ionicons name="radio-outline" size={14} color={effectiveTheme.primary} />
          <Text
            numberOfLines={1}
            style={[styles.testBtnText, { color: effectiveTheme.text, fontSize: scFont(12.5) }]}
          >
            {nCopy.testCulto}
          </Text>
        </ScalePressable>
        <ScalePressable
          style={[
            styles.secondaryBtn,
            { flex: 1, backgroundColor: glassControlBg, borderColor: glassControlBorder },
          ]}
          onPress={() => handleTestNotif('difusion')}
        >
          <Ionicons name="megaphone-outline" size={14} color={effectiveTheme.secondary} />
          <Text
            numberOfLines={1}
            style={[styles.testBtnText, { color: effectiveTheme.text, fontSize: scFont(12.5) }]}
          >
            {nCopy.testBroadcast}
          </Text>
        </ScalePressable>
      </View>
    </GlassCard>
  );

  // Pantalla sin sesión iniciada
  if (!currentAccount) {
    return (
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={[styles.safeArea, { backgroundColor: effectiveTheme.bg }]}
      >
        <GlassAmbientOrbs
          primary={effectiveTheme.primary}
          secondary={effectiveTheme.secondary}
          glow={effectiveTheme.accentGlow}
        />

        <KeyboardAvoidingView
          style={styles.flexOne}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={[
              styles.content,
              {
                paddingTop: scSpace(14),
                paddingHorizontal: scSpace(16),
                paddingBottom: bottomClearance,
              },
            ]}
          >
            <FadeSlideIn delay={0}>
              <Text style={[styles.title, { color: effectiveTheme.text, fontSize: scFont(24) }]}>
                {eCopy.accountTitle}
              </Text>
              <Text style={[styles.subtitle, { color: effectiveTheme.textMuted, fontSize: scFont(13) }]}>
                {eCopy.accountSubtitle}
              </Text>
            </FadeSlideIn>

            <FadeSlideIn delay={60}>
              <GlassCard
                radius={22}
                isDark={isDark}
                surfaceColor={effectiveTheme.surface}
                borderColor={withAlpha(effectiveTheme.borderStrong, 0.9)}
                intensity={38}
                contentStyle={{ padding: scSpace(15), gap: scSpace(11) }}
              >
                <View
                  style={[
                    styles.segmentInner,
                    { backgroundColor: glassControlBg, borderColor: glassControlBorder, borderWidth: 1 },
                  ]}
                >
                  <Pressable
                    style={[
                      styles.segmentBtn,
                      authMode === 'login' && { backgroundColor: effectiveTheme.primary },
                    ]}
                    onPress={() => setAuthMode('login')}
                  >
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.segmentText,
                        {
                          color: authMode === 'login' ? effectiveTheme.primaryText : effectiveTheme.textMuted,
                          fontSize: scFont(12.5),
                        },
                      ]}
                    >
                      {eCopy.loginTab}
                    </Text>
                  </Pressable>
                  <Pressable
                    style={[
                      styles.segmentBtn,
                      authMode === 'register' && { backgroundColor: effectiveTheme.primary },
                    ]}
                    onPress={() => setAuthMode('register')}
                  >
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.segmentText,
                        {
                          color: authMode === 'register' ? effectiveTheme.primaryText : effectiveTheme.textMuted,
                          fontSize: scFont(12.5),
                        },
                      ]}
                    >
                      {eCopy.registerTab}
                    </Text>
                  </Pressable>
                </View>

                {authMode === 'login' ? (
                  <>
                    <TextInput
                      value={loginUser}
                      onChangeText={setLoginUser}
                      autoCapitalize="none"
                      autoCorrect={false}
                      placeholder={eCopy.userOrEmailPh}
                      placeholderTextColor={effectiveTheme.textMuted}
                      style={[
                        styles.input,
                        {
                          backgroundColor: glassControlBg,
                          borderColor: glassControlBorder,
                          color: effectiveTheme.text,
                          fontSize: scFont(14),
                        },
                      ]}
                    />

                    <View
                      style={[
                        styles.passwordWrap,
                        { backgroundColor: glassControlBg, borderColor: glassControlBorder },
                      ]}
                    >
                      <TextInput
                        value={loginPassword}
                        onChangeText={setLoginPassword}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        placeholder={eCopy.passwordPh}
                        placeholderTextColor={effectiveTheme.textMuted}
                        style={[
                          styles.passwordInput,
                          { color: effectiveTheme.text, fontSize: scFont(14) },
                        ]}
                      />
                      <Pressable hitSlop={8} onPress={() => setShowPassword((v) => !v)}>
                        <Ionicons
                          name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={19}
                          color={effectiveTheme.textMuted}
                        />
                      </Pressable>
                    </View>

                    <View style={styles.notifRow}>
                      <Text
                        style={[
                          styles.meta,
                          { color: effectiveTheme.textSoft, fontSize: scFont(12.5), flexShrink: 1 },
                        ]}
                      >
                        {eCopy.rememberLabel}
                      </Text>
                      <Switch
                        value={rememberCreds}
                        onValueChange={setRememberCreds}
                        trackColor={{ false: switchOffTrack, true: effectiveTheme.primary }}
                        ios_backgroundColor={switchOffTrack}
                        thumbColor={rememberCreds ? effectiveTheme.primaryText : switchOffThumb}
                      />
                    </View>

                    <ScalePressable
                      disabled={authBusy}
                      style={[styles.primaryBtn, { backgroundColor: effectiveTheme.primary }]}
                      onPress={handleLoginSubmit}
                    >
                      <Ionicons name="log-in-outline" size={17} color={effectiveTheme.primaryText} />
                      <Text
                        style={[
                          styles.primaryBtnText,
                          { color: effectiveTheme.primaryText, fontSize: scFont(14) },
                        ]}
                      >
                        {eCopy.loginBtn}
                      </Text>
                    </ScalePressable>

                    {savedCredentials ? (
                      <Pressable
                        style={styles.centerLink}
                        onPress={() => {
                          didPrefillCreds.current = true;
                          clearSavedCredentials();
                          setLoginUser('');
                          setLoginPassword('');
                        }}
                      >
                        <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
                          {eCopy.forgetCreds}
                        </Text>
                      </Pressable>
                    ) : null}
                  </>
                ) : (
                  <>
                    <View style={styles.photoPickerCenter}>
                      <ScalePressable onPress={handlePickDraftPhoto}>
                        <View>
                          <BrandAvatar
                            name={regName || 'MERS'}
                            uri={draftAvatarUri}
                            size={82}
                            accentColor={defaultAvatarAccent}
                            ringColor={effectiveTheme.borderStrong}
                          />
                          <View
                            style={[
                              styles.cameraBadge,
                              { backgroundColor: effectiveTheme.primary, borderColor: effectiveTheme.surface },
                            ]}
                          >
                            <Ionicons name="camera" size={14} color={effectiveTheme.primaryText} />
                          </View>
                        </View>
                      </ScalePressable>
                      <View style={styles.photoActionsRow}>
                        <Pressable onPress={handlePickDraftPhoto}>
                          <Text style={[styles.photoLink, { color: effectiveTheme.primary, fontSize: scFont(12.5) }]}>
                            {draftAvatarUri ? t.profile.changePhoto : t.profile.addPhoto}
                          </Text>
                        </Pressable>
                        {draftAvatarUri ? (
                          <Pressable onPress={() => setDraftAvatarUri(null)}>
                            <Text style={[styles.photoLink, { color: effectiveTheme.textMuted, fontSize: scFont(12.5) }]}>
                              {t.profile.removePhoto}
                            </Text>
                          </Pressable>
                        ) : null}
                      </View>
                    </View>

                    <TextInput
                      value={regName}
                      onChangeText={setRegName}
                      placeholder={t.profile.namePlaceholder}
                      placeholderTextColor={effectiveTheme.textMuted}
                      style={[
                        styles.input,
                        {
                          backgroundColor: glassControlBg,
                          borderColor: glassControlBorder,
                          color: effectiveTheme.text,
                          fontSize: scFont(14),
                        },
                      ]}
                    />
                    <TextInput
                      value={regUsername}
                      onChangeText={setRegUsername}
                      autoCapitalize="none"
                      autoCorrect={false}
                      placeholder={t.profile.usernamePlaceholder}
                      placeholderTextColor={effectiveTheme.textMuted}
                      style={[
                        styles.input,
                        {
                          backgroundColor: glassControlBg,
                          borderColor: glassControlBorder,
                          color: effectiveTheme.text,
                          fontSize: scFont(14),
                        },
                      ]}
                    />
                    <TextInput
                      value={regEmail}
                      onChangeText={setRegEmail}
                      autoCapitalize="none"
                      autoCorrect={false}
                      keyboardType="email-address"
                      placeholder={eCopy.optionalEmailPh}
                      placeholderTextColor={effectiveTheme.textMuted}
                      style={[
                        styles.input,
                        {
                          backgroundColor: glassControlBg,
                          borderColor: glassControlBorder,
                          color: effectiveTheme.text,
                          fontSize: scFont(14),
                        },
                      ]}
                    />
                    <View
                      style={[
                        styles.passwordWrap,
                        { backgroundColor: glassControlBg, borderColor: glassControlBorder },
                      ]}
                    >
                      <TextInput
                        value={regPassword}
                        onChangeText={setRegPassword}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        placeholder={eCopy.passwordPh}
                        placeholderTextColor={effectiveTheme.textMuted}
                        style={[
                          styles.passwordInput,
                          { color: effectiveTheme.text, fontSize: scFont(14) },
                        ]}
                      />
                      <Pressable hitSlop={8} onPress={() => setShowPassword((v) => !v)}>
                        <Ionicons
                          name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                          size={19}
                          color={effectiveTheme.textMuted}
                        />
                      </Pressable>
                    </View>

                    <View style={styles.notifRow}>
                      <Text
                        style={[
                          styles.meta,
                          { color: effectiveTheme.textSoft, fontSize: scFont(12.5), flexShrink: 1 },
                        ]}
                      >
                        {eCopy.rememberLabel}
                      </Text>
                      <Switch
                        value={rememberCreds}
                        onValueChange={setRememberCreds}
                        trackColor={{ false: switchOffTrack, true: effectiveTheme.primary }}
                        ios_backgroundColor={switchOffTrack}
                        thumbColor={rememberCreds ? effectiveTheme.primaryText : switchOffThumb}
                      />
                    </View>

                    <ScalePressable
                      disabled={authBusy}
                      style={[styles.primaryBtn, { backgroundColor: effectiveTheme.primary }]}
                      onPress={handleRegisterSubmit}
                    >
                      <Ionicons name="person-add-outline" size={16} color={effectiveTheme.primaryText} />
                      <Text
                        style={[
                          styles.primaryBtnText,
                          { color: effectiveTheme.primaryText, fontSize: scFont(14) },
                        ]}
                      >
                        {eCopy.registerBtn}
                      </Text>
                    </ScalePressable>
                  </>
                )}
              </GlassCard>
            </FadeSlideIn>

            <FadeSlideIn delay={100}>{AppearanceControls}</FadeSlideIn>
            <FadeSlideIn delay={135}>{NotificationsCard}</FadeSlideIn>

            {accounts.length > 0 ? (
              <FadeSlideIn delay={170} style={styles.section}>
                <Text style={[styles.sectionTitle, { color: effectiveTheme.text, fontSize: scFont(15) }]}>
                  {t.profile.savedAccounts}
                </Text>
                {accounts.map((acc) => (
                  <ScalePressable
                    key={acc.id}
                    onPress={() => {
                      didPrefillCreds.current = true;
                      setAuthMode('login');
                      setLoginUser(acc.username);
                      setLoginPassword('');
                    }}
                  >
                    <GlassCard
                      radius={16}
                      isDark={isDark}
                      surfaceColor={effectiveTheme.surface}
                      intensity={28}
                      contentStyle={styles.accountRowInner}
                    >
                      <BrandAvatar
                        name={acc.displayName}
                        uri={acc.avatarUri}
                        size={44}
                        accentColor={resolveGrayscaleAccent(acc.accentColor, defaultAvatarAccent)}
                        ringColor={effectiveTheme.borderStrong}
                      />
                      <View style={styles.flexOne}>
                        <Text style={[styles.rowTitle, { color: effectiveTheme.text, fontSize: scFont(13.5) }]}>
                          {acc.displayName}
                        </Text>
                        <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
                          @{acc.username}
                        </Text>
                      </View>
                      <Ionicons name="key-outline" size={17} color={effectiveTheme.textMuted} />
                    </GlassCard>
                  </ScalePressable>
                ))}
              </FadeSlideIn>
            ) : null}
          </ScrollView>
        </KeyboardAvoidingView>

        <CustomThemePicker
          visible={customPickerOpen}
          initialBase={customTheme.base}
          initialSecondary={customTheme.secondary}
          onClose={() => setCustomPickerOpen(false)}
          onApply={handleApplyCustomTheme}
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: effectiveTheme.bg }]}
    >
      <GlassAmbientOrbs
        primary={effectiveTheme.primary}
        secondary={effectiveTheme.secondary}
        glow={effectiveTheme.accentGlow}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: scSpace(14),
            paddingHorizontal: scSpace(16),
            paddingBottom: bottomClearance,
          },
        ]}
      >
        <FadeSlideIn delay={0}>
          <GlassCard
            radius={24}
            isDark={isDark}
            surfaceColor={effectiveTheme.surface}
            borderColor={withAlpha(effectiveTheme.borderStrong, 0.9)}
            intensity={38}
            contentStyle={{ padding: 0 }}
          >
            <LinearGradient
              colors={effectiveTheme.profileGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.coverBanner}
            >
              <FloatingOrb
                color={effectiveTheme.accentGlow}
                size={130}
                duration={5800}
                style={{ top: -35, right: -25 }}
              />
            </LinearGradient>

            <View style={[styles.profileInner, { padding: scSpace(15), gap: scSpace(12) }]}>
              <View style={styles.avatarOverlapRow}>
                <ScalePressable onPress={handleChangeCurrentPhoto}>
                  <View>
                    <BrandAvatar
                      name={currentAccount.displayName}
                      uri={currentAccount.avatarUri}
                      size={80}
                      accentColor={resolveGrayscaleAccent(
                        currentAccount.accentColor,
                        defaultAvatarAccent
                      )}
                      ringColor={effectiveTheme.borderStrong}
                    />
                    <View
                      style={[
                        styles.cameraBadge,
                        { backgroundColor: effectiveTheme.primary, borderColor: effectiveTheme.surface },
                      ]}
                    >
                      <Ionicons name="camera" size={14} color={effectiveTheme.primaryText} />
                    </View>
                  </View>
                </ScalePressable>

                <View style={styles.flexOne}>
                  <Text style={[styles.profileName, { color: effectiveTheme.text, fontSize: scFont(19) }]}>
                    {currentAccount.displayName}
                  </Text>
                  <Text style={[styles.profileHandle, { color: effectiveTheme.textMuted, fontSize: scFont(13) }]}>
                    @{currentAccount.username}
                  </Text>
                  <View
                    style={[
                      styles.linkedPill,
                      { backgroundColor: glassControlBg, borderColor: glassControlBorder },
                    ]}
                  >
                    <Ionicons
                      name={currentAccount.role === 'user' ? 'person' : 'shield-checkmark'}
                      size={11}
                      color={effectiveTheme.primary}
                    />
                    <Text
                      numberOfLines={1}
                      style={[styles.linkedText, { color: effectiveTheme.primary, fontSize: scFont(11) }]}
                    >
                      {roleBadgeLabel}
                    </Text>
                  </View>
                </View>
              </View>

              {currentAccount.bio ? (
                <Text style={[styles.bio, { color: effectiveTheme.textSoft, fontSize: scFont(13) }]}>
                  {currentAccount.bio}
                </Text>
              ) : null}

              <View
                style={[
                  styles.statsRow,
                  { borderColor: withAlpha(effectiveTheme.border, 0.75) },
                ]}
              >
                <View style={styles.statBox}>
                  <Text style={[styles.statNum, { color: effectiveTheme.text, fontSize: scFont(18) }]}>
                    {currentAccount.likedVideoIds.length}
                  </Text>
                  <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
                    {t.profile.videosStat}
                  </Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={[styles.statNum, { color: effectiveTheme.text, fontSize: scFont(18) }]}>
                    {currentAccount.likedVerseIds.length}
                  </Text>
                  <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
                    {t.profile.versesStat}
                  </Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={[styles.statNum, { color: effectiveTheme.text, fontSize: scFont(18) }]}>
                    {myPosts.length}
                  </Text>
                  <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
                    {t.profile.messagesStat}
                  </Text>
                </View>
              </View>

              <View style={styles.btnRow}>
                <ScalePressable
                  style={[styles.primaryBtn, { flex: 1, backgroundColor: effectiveTheme.primary }]}
                  onPress={openEditModal}
                >
                  <Ionicons name="create-outline" size={16} color={effectiveTheme.primaryText} />
                  <Text
                    numberOfLines={1}
                    style={[styles.primaryBtnText, { color: effectiveTheme.primaryText, fontSize: scFont(13) }]}
                  >
                    {t.profile.editProfile}
                  </Text>
                </ScalePressable>
                <ScalePressable
                  style={[
                    styles.secondaryBtn,
                    { flex: 1, backgroundColor: glassControlBg, borderColor: glassControlBorder },
                  ]}
                  onPress={() => {
                    setNoteDrafts({});
                    signOut().catch(() => undefined);
                  }}
                >
                  <Ionicons name="log-out-outline" size={16} color={effectiveTheme.text} />
                  <Text
                    numberOfLines={1}
                    style={[styles.secondaryBtnText, { color: effectiveTheme.text, fontSize: scFont(13) }]}
                  >
                    {t.profile.switchAccount}
                  </Text>
                </ScalePressable>
              </View>
            </View>
          </GlassCard>
        </FadeSlideIn>

        {/* Gestión MERS */}
        <FadeSlideIn delay={45}>
          <GlassCard
            radius={20}
            isDark={isDark}
            surfaceColor={effectiveTheme.surface}
            borderColor={withAlpha(effectiveTheme.borderStrong, 0.85)}
            intensity={32}
            contentStyle={{ padding: scSpace(15), gap: scSpace(10) }}
          >
            <View style={styles.rowStart}>
              <Ionicons name="shield-outline" size={17} color={effectiveTheme.primary} />
              <Text style={[styles.cardTitle, { color: effectiveTheme.text, fontSize: scFont(16) }]}>
                {eCopy.staffTitle}
              </Text>
            </View>
            <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
              {eCopy.staffHint}
            </Text>

            <View style={styles.btnRow}>
              <ScalePressable
                style={[
                  styles.secondaryBtn,
                  {
                    flex: 1,
                    backgroundColor: isModerator ? effectiveTheme.primary : glassControlBg,
                    borderColor: isModerator ? effectiveTheme.primary : glassControlBorder,
                  },
                ]}
                onPress={() => handleOpenStaffPanel('moderator')}
              >
                <Ionicons
                  name="shield-checkmark-outline"
                  size={15}
                  color={isModerator ? effectiveTheme.primaryText : effectiveTheme.primary}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.testBtnText,
                    {
                      color: isModerator ? effectiveTheme.primaryText : effectiveTheme.text,
                      fontSize: scFont(12),
                    },
                  ]}
                >
                  {eCopy.modMode}
                  {reportedCommunityPosts.length > 0 && isModerator
                    ? ` (${reportedCommunityPosts.length})`
                    : ''}
                </Text>
              </ScalePressable>

              <ScalePressable
                style={[
                  styles.secondaryBtn,
                  {
                    flex: 1,
                    backgroundColor: isPastor ? effectiveTheme.secondary : glassControlBg,
                    borderColor: isPastor ? effectiveTheme.secondary : glassControlBorder,
                  },
                ]}
                onPress={() => handleOpenStaffPanel('pastor')}
              >
                <Ionicons
                  name="lock-open-outline"
                  size={15}
                  color={isPastor ? pastorActiveText : effectiveTheme.secondary}
                />
                <Text
                  numberOfLines={1}
                  style={[
                    styles.testBtnText,
                    {
                      color: isPastor ? pastorActiveText : effectiveTheme.text,
                      fontSize: scFont(12),
                    },
                  ]}
                >
                  {eCopy.pastorMode}
                  {privatePastorPosts.length > 0 && isPastor
                    ? ` (${privatePastorPosts.length})`
                    : ''}
                </Text>
              </ScalePressable>
            </View>

            {currentAccount.role !== 'user' ? (
              <Pressable onPress={() => resetRoleToUser()} style={styles.centerLink}>
                <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
                  {eCopy.backToMember}
                </Text>
              </Pressable>
            ) : null}
          </GlassCard>
        </FadeSlideIn>

        <FadeSlideIn delay={75}>{AppearanceControls}</FadeSlideIn>
        <FadeSlideIn delay={105}>{NotificationsCard}</FadeSlideIn>

        <FadeSlideIn delay={135} style={styles.section}>
          <Text style={[styles.sectionTitle, { color: effectiveTheme.text, fontSize: scFont(15) }]}>
            {t.profile.pinnedTitle}
          </Text>

          <GlassCard
            radius={18}
            isDark={isDark}
            surfaceColor={effectiveTheme.surface}
            intensity={30}
            contentStyle={{ padding: scSpace(14), gap: 8 }}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.pinLabel, { color: effectiveTheme.primary, fontSize: scFont(11) }]}>
                {t.profile.favVideoLabel}
              </Text>
              {favoriteVideo ? (
                <Pressable onPress={() => toggleFavoriteVideo(favoriteVideo.id)}>
                  <Text style={[styles.unpinText, { color: effectiveTheme.textMuted }]}>
                    {t.common.remove}
                  </Text>
                </Pressable>
              ) : null}
            </View>
            {favoriteVideo ? (
              <ScalePressable
                style={styles.pinVideoRow}
                onPress={() =>
                  handlePlayVideo(favoriteVideo.url, favoriteVideo.id, favoriteVideo.title)
                }
              >
                <Image
                  source={{ uri: favoriteVideo.thumbnail }}
                  style={[styles.pinThumb, { backgroundColor: effectiveTheme.surfaceAlt }]}
                />
                <View style={styles.flexOne}>
                  <Text
                    numberOfLines={2}
                    style={[styles.rowTitle, { color: effectiveTheme.text, fontSize: scFont(13) }]}
                  >
                    {favoriteVideo.title}
                  </Text>
                  <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
                    Tocar para reproducir
                  </Text>
                </View>
              </ScalePressable>
            ) : (
              <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
                {t.profile.favVideoEmpty}
              </Text>
            )}
          </GlassCard>

          <GlassCard
            radius={18}
            isDark={isDark}
            surfaceColor={effectiveTheme.surface}
            intensity={30}
            contentStyle={{ padding: scSpace(14), gap: 8 }}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.pinLabel, { color: effectiveTheme.primary, fontSize: scFont(11) }]}>
                {t.profile.favVerseLabel}
              </Text>
              {favoriteVerse ? (
                <Pressable onPress={() => toggleFavoriteVerse(favoriteVerse.id)}>
                  <Text style={[styles.unpinText, { color: effectiveTheme.textMuted }]}>
                    {t.common.remove}
                  </Text>
                </Pressable>
              ) : null}
            </View>
            {favoriteVerse ? (
              <Pressable
                onPress={() =>
                  Linking.openURL(getRvr1960ReadUrl(favoriteVerse.reference)).catch(
                    () => undefined
                  )
                }
              >
                <Text style={[styles.verseRef, { color: effectiveTheme.text, fontSize: scFont(16) }]}>
                  {favoriteVerse.reference}
                </Text>
                <Text style={[styles.meta, { color: effectiveTheme.textSoft, fontSize: scFont(12.5) }]}>
                  {favoriteVerse.reflections[language]}
                </Text>
              </Pressable>
            ) : (
              <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
                {t.profile.favVerseEmpty}
              </Text>
            )}
          </GlassCard>
        </FadeSlideIn>

        <GlassCard
          radius={14}
          isDark={isDark}
          surfaceColor={effectiveTheme.surface}
          intensity={28}
          contentStyle={styles.segmentInner}
        >
          {(
            [
              { key: 'videos', label: t.profile.tabVideos },
              { key: 'versiculos', label: t.profile.tabVerses },
              { key: 'mensajes', label: t.profile.tabMessages },
            ] as const
          ).map((item) => {
            const active = tab === item.key;
            return (
              <Pressable
                key={item.key}
                style={[styles.segmentBtn, active && { backgroundColor: effectiveTheme.primary }]}
                onPress={() => setTab(item.key)}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    styles.segmentText,
                    { color: active ? effectiveTheme.primaryText : effectiveTheme.textMuted, fontSize: scFont(12) },
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </GlassCard>

        {tab === 'videos' ? (
          likedVideos.length === 0 ? (
            <GlassCard
              radius={16}
              isDark={isDark}
              surfaceColor={effectiveTheme.surface}
              intensity={28}
              contentStyle={styles.emptyInner}
            >
              <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12.5) }]}>
                {t.profile.emptyVideos}
              </Text>
            </GlassCard>
          ) : (
            likedVideos.map((video) => (
              <GlassCard
                key={video.id}
                radius={16}
                isDark={isDark}
                surfaceColor={effectiveTheme.surface}
                intensity={28}
                contentStyle={styles.savedRowInner}
              >
                <Image
                  source={{ uri: video.thumbnail }}
                  style={[styles.pinThumb, { backgroundColor: effectiveTheme.surfaceAlt }]}
                />
                <Pressable
                  style={styles.flexOne}
                  onPress={() => handlePlayVideo(video.url, video.id, video.title)}
                >
                  <Text
                    numberOfLines={2}
                    style={[styles.rowTitle, { color: effectiveTheme.text, fontSize: scFont(13) }]}
                  >
                    {video.title}
                  </Text>
                  <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
                    {video.publishedAt ? formatDateEs(video.publishedAt, language) : 'MERS'}
                  </Text>
                </Pressable>
                <ReactionBurst
                  active={currentAccount.likedVideoIds.includes(video.id)}
                  onPress={() => toggleVideoLike(video.id)}
                  activeIcon="heart"
                  inactiveIcon="heart-outline"
                  activeColor={isDark ? '#F87171' : '#EF4444'}
                  inactiveColor={effectiveTheme.textMuted}
                  size={20}
                />
              </GlassCard>
            ))
          )
        ) : null}

        {tab === 'versiculos' ? (
          likedVerses.length === 0 ? (
            <GlassCard
              radius={16}
              isDark={isDark}
              surfaceColor={effectiveTheme.surface}
              intensity={28}
              contentStyle={styles.emptyInner}
            >
              <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12.5) }]}>
                {t.profile.emptyVerses}
              </Text>
            </GlassCard>
          ) : (
            likedVerses.map((v) => (
              <Pressable
                key={v.id}
                onPress={() =>
                  Linking.openURL(getRvr1960ReadUrl(v.reference)).catch(() => undefined)
                }
              >
                <GlassCard
                  radius={18}
                  isDark={isDark}
                  surfaceColor={effectiveTheme.surface}
                  intensity={28}
                  contentStyle={{ padding: scSpace(15), gap: 6 }}
                >
                  <Text style={[styles.rowTitle, { color: effectiveTheme.text, fontSize: scFont(13.5) }]}>
                    {v.reference} · {v.version}
                  </Text>
                  <Text style={[styles.meta, { color: effectiveTheme.textSoft, fontSize: scFont(12.5) }]}>
                    {v.reflections[language]}
                  </Text>
                </GlassCard>
              </Pressable>
            ))
          )
        ) : null}

        {tab === 'mensajes' ? (
          myPosts.length === 0 ? (
            <GlassCard
              radius={16}
              isDark={isDark}
              surfaceColor={effectiveTheme.surface}
              intensity={28}
              contentStyle={styles.emptyInner}
            >
              <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12.5) }]}>
                {t.profile.emptyMessages}
              </Text>
            </GlassCard>
          ) : (
            myPosts.map((p) => {
              const pMeta = pastorMeta[p.id];
              return (
                <GlassCard
                  key={p.id}
                  radius={18}
                  isDark={isDark}
                  surfaceColor={effectiveTheme.surface}
                  intensity={28}
                  contentStyle={{ padding: scSpace(15), gap: 8 }}
                >
                  <View style={styles.rowBetween}>
                    <Text
                      style={{
                        color: effectiveTheme.textSoft,
                        fontSize: scFont(11.5),
                        fontWeight: '800',
                      }}
                    >
                      {t.categories[p.category]}
                    </Text>
                    <Text style={[styles.meta, { color: effectiveTheme.textMuted, fontSize: scFont(12) }]}>
                      {formatDateEs(p.createdAt, language)}
                    </Text>
                  </View>
                  <Text style={[styles.bio, { color: effectiveTheme.textSoft, fontSize: scFont(13) }]}>
                    {p.text}
                  </Text>
                  {p.isPrivateForPastors ? (
                    <Text style={[styles.meta, { color: effectiveTheme.primary, fontSize: scFont(12) }]}>
                      {t.profile.privateNote}
                      {pMeta?.attended ? ` · ${eCopy.attended}` : ''}
                    </Text>
                  ) : null}
                  {pMeta?.note ? (
                    <Text style={[styles.meta, { color: effectiveTheme.textSoft, fontSize: scFont(12) }]}>
                      Pastores: {pMeta.note}
                    </Text>
                  ) : null}
                </GlassCard>
              );
            })
          )
        ) : null}
      </ScrollView>

      <CustomThemePicker
        visible={customPickerOpen}
        initialBase={customTheme.base}
        initialSecondary={customTheme.secondary}
        onClose={() => setCustomPickerOpen(false)}
        onApply={handleApplyCustomTheme}
      />

      {/* Modal flotante de vidrio: editar perfil */}
      <Modal
        visible={editOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setEditOpen(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.backdrop, { backgroundColor: modalBackdropColor }]}
        >
          <GlassSheet
            isDark={isDark}
            surfaceColor={effectiveTheme.surface}
            borderColor={withAlpha(effectiveTheme.borderStrong, 0.9)}
            bottomOffset={Math.max(insets.bottom, 16)}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.cardTitle, { color: effectiveTheme.text, fontSize: scFont(16) }]}>
                {t.profile.editTitle}
              </Text>
              <Pressable onPress={() => setEditOpen(false)}>
                <Ionicons name="close" size={22} color={effectiveTheme.textMuted} />
              </Pressable>
            </View>

            <View style={styles.photoPickerCenter}>
              <ScalePressable onPress={handlePickEditPhoto}>
                <View>
                  <BrandAvatar
                    name={editName || currentAccount.displayName}
                    uri={editAvatarUri}
                    size={76}
                    accentColor={editAccent}
                    ringColor={effectiveTheme.borderStrong}
                  />
                  <View
                    style={[
                      styles.cameraBadge,
                      { backgroundColor: effectiveTheme.primary, borderColor: effectiveTheme.surface },
                    ]}
                  >
                    <Ionicons name="camera" size={14} color={effectiveTheme.primaryText} />
                  </View>
                </View>
              </ScalePressable>
              <View style={styles.photoActionsRow}>
                <Pressable onPress={handlePickEditPhoto}>
                  <Text style={[styles.photoLink, { color: effectiveTheme.primary, fontSize: scFont(12.5) }]}>
                    {t.profile.changePhoto}
                  </Text>
                </Pressable>
                {editAvatarUri ? (
                  <Pressable onPress={() => setEditAvatarUri(null)}>
                    <Text style={[styles.photoLink, { color: effectiveTheme.textMuted, fontSize: scFont(12.5) }]}>
                      {t.profile.removePhoto}
                    </Text>
                  </Pressable>
                ) : null}
              </View>
            </View>

            <TextInput
              value={editName}
              onChangeText={setEditName}
              placeholder={t.profile.namePlaceholder}
              placeholderTextColor={effectiveTheme.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: glassControlBg,
                  borderColor: glassControlBorder,
                  color: effectiveTheme.text,
                  fontSize: scFont(14),
                },
              ]}
            />
            <TextInput
              value={editUsername}
              onChangeText={setEditUsername}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder={t.profile.usernamePlaceholder}
              placeholderTextColor={effectiveTheme.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: glassControlBg,
                  borderColor: glassControlBorder,
                  color: effectiveTheme.text,
                  fontSize: scFont(14),
                },
              ]}
            />
            <TextInput
              value={editBio}
              onChangeText={setEditBio}
              maxLength={140}
              placeholder={t.profile.bioPlaceholder}
              placeholderTextColor={effectiveTheme.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: glassControlBg,
                  borderColor: glassControlBorder,
                  color: effectiveTheme.text,
                  fontSize: scFont(14),
                },
              ]}
            />

            <Text style={[styles.meta, { color: effectiveTheme.textMuted }]}>{t.profile.profileColor}</Text>
            <View style={styles.swatchRow}>
              {ACCENT_OPTIONS.map((hex) => {
                const selected = editAccent.toLowerCase() === hex.toLowerCase();
                return (
                  <Pressable
                    key={hex}
                    onPress={() => setEditAccent(hex)}
                    style={[
                      styles.swatch,
                      {
                        backgroundColor: hex,
                        borderWidth: selected ? 2.5 : 1,
                        borderColor: selected ? effectiveTheme.text : withAlpha(effectiveTheme.borderStrong, 0.7),
                      },
                    ]}
                  />
                );
              })}
            </View>

            <ScalePressable
              style={[styles.primaryBtn, { backgroundColor: effectiveTheme.primary }]}
              onPress={saveEdit}
            >
              <Text style={[styles.primaryBtnText, { color: effectiveTheme.primaryText }]}>
                {t.profile.saveChanges}
              </Text>
            </ScalePressable>
          </GlassSheet>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal flotante de vidrio: código de acceso */}
      <Modal
        visible={codeTarget !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setCodeTarget(null)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={[styles.backdrop, { backgroundColor: modalBackdropColor }]}
        >
          <GlassSheet
            isDark={isDark}
            surfaceColor={effectiveTheme.surface}
            borderColor={withAlpha(effectiveTheme.borderStrong, 0.9)}
            bottomOffset={Math.max(insets.bottom, 16)}
          >
            <View style={styles.rowBetween}>
              <Text style={[styles.cardTitle, { color: effectiveTheme.text, fontSize: scFont(16) }]}>
                {codeTarget === 'pastor'
                  ? eCopy.codeModalTitlePastor
                  : eCopy.codeModalTitleMod}
              </Text>
              <Pressable onPress={() => setCodeTarget(null)}>
                <Ionicons name="close" size={22} color={effectiveTheme.textMuted} />
              </Pressable>
            </View>

            <TextInput
              value={codeInput}
              onChangeText={setCodeInput}
              secureTextEntry
              autoCapitalize="characters"
              autoCorrect={false}
              placeholder={eCopy.codePh}
              placeholderTextColor={effectiveTheme.textMuted}
              style={[
                styles.input,
                {
                  backgroundColor: glassControlBg,
                  borderColor: glassControlBorder,
                  color: effectiveTheme.text,
                  fontSize: scFont(14),
                },
              ]}
            />

            <ScalePressable
              style={[styles.primaryBtn, { backgroundColor: effectiveTheme.primary }]}
              onPress={handleUnlockStaff}
            >
              <Text style={[styles.primaryBtnText, { color: effectiveTheme.primaryText }]}>
                {eCopy.unlockBtn}
              </Text>
            </ScalePressable>
          </GlassSheet>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal: Panel Modo Moderador */}
      <Modal
        visible={modModalOpen}
        animationType="slide"
        onRequestClose={() => setModModalOpen(false)}
      >
        <SafeAreaView style={[styles.safeArea, { backgroundColor: effectiveTheme.bg }]}>
          <GlassAmbientOrbs
            primary={effectiveTheme.primary}
            secondary={effectiveTheme.secondary}
            glow={effectiveTheme.accentGlow}
          />
          <View
            style={[
              styles.modalHeader,
              { borderBottomColor: withAlpha(effectiveTheme.border, 0.8) },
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
                { backgroundColor: withAlpha(effectiveTheme.surface, isDark ? 0.62 : 0.84) },
              ]}
            />
            <Text style={[styles.cardTitle, { color: effectiveTheme.text, fontSize: scFont(17) }]}>
              {eCopy.modMode}
            </Text>
            <Pressable onPress={() => setModModalOpen(false)}>
              <Ionicons name="close" size={24} color={effectiveTheme.text} />
            </Pressable>
          </View>

          <View style={{ padding: 16, gap: 12, flex: 1 }}>
            <GlassCard
              radius={14}
              isDark={isDark}
              surfaceColor={effectiveTheme.surface}
              intensity={28}
              contentStyle={styles.segmentInner}
            >
              <Pressable
                style={[
                  styles.segmentBtn,
                  modTab === 'reportados' && { backgroundColor: effectiveTheme.primary },
                ]}
                onPress={() => setModTab('reportados')}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: modTab === 'reportados' ? effectiveTheme.primaryText : effectiveTheme.textMuted },
                  ]}
                >
                  {eCopy.reportedTab} ({reportedCommunityPosts.length})
                </Text>
              </Pressable>
              <Pressable
                style={[
                  styles.segmentBtn,
                  modTab === 'publicos' && { backgroundColor: effectiveTheme.primary },
                ]}
                onPress={() => setModTab('publicos')}
              >
                <Text
                  style={[
                    styles.segmentText,
                    { color: modTab === 'publicos' ? effectiveTheme.primaryText : effectiveTheme.textMuted },
                  ]}
                >
                  {eCopy.allPublicTab} ({publicCommunityPosts.length})
                </Text>
              </Pressable>
            </GlassCard>

            <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 24 }}>
              {(modTab === 'reportados' ? reportedCommunityPosts : publicCommunityPosts).length ===
              0 ? (
                <GlassCard
                  radius={16}
                  isDark={isDark}
                  surfaceColor={effectiveTheme.surface}
                  intensity={28}
                  contentStyle={styles.emptyInner}
                >
                  <Text style={[styles.meta, { color: effectiveTheme.textMuted }]}>
                    {modTab === 'reportados' ? eCopy.noReports : eCopy.noPublic}
                  </Text>
                </GlassCard>
              ) : (
                (modTab === 'reportados' ? reportedCommunityPosts : publicCommunityPosts).map(
                  (post) => (
                    <GlassCard
                      key={post.id}
                      radius={18}
                      isDark={isDark}
                      surfaceColor={effectiveTheme.surface}
                      intensity={28}
                      contentStyle={{ padding: 15, gap: 10 }}
                    >
                      <View style={styles.rowBetween}>
                        <Text style={[styles.rowTitle, { color: effectiveTheme.text }]}>
                          {post.isAnonymous ? 'Anónimo' : `@${post.authorUsername}`}
                        </Text>
                        <Text style={[styles.meta, { color: effectiveTheme.textMuted }]}>
                          {formatDateEs(post.createdAt, language)}
                        </Text>
                      </View>
                      <Text style={[styles.bio, { color: effectiveTheme.textSoft }]}>{post.text}</Text>
                      {post.reportedByUserIds.length > 0 ? (
                        <Text style={{ color: dangerColor, fontSize: 12, fontWeight: '700' }}>
                          Reportes: {post.reportedByUserIds.length}
                        </Text>
                      ) : null}
                      <View style={styles.btnRow}>
                        {post.reportedByUserIds.length > 0 ? (
                          <ScalePressable
                            style={[
                              styles.secondaryBtn,
                              {
                                flex: 1,
                                backgroundColor: glassControlBg,
                                borderColor: glassControlBorder,
                              },
                            ]}
                            onPress={() => dismissPostReports(post.id)}
                          >
                            <Text style={[styles.testBtnText, { color: effectiveTheme.text }]}>
                              {eCopy.dismissReport}
                            </Text>
                          </ScalePressable>
                        ) : null}
                        <ScalePressable
                          style={[
                            styles.secondaryBtn,
                            {
                              flex: 1,
                              backgroundColor: withAlpha(dangerColor, isDark ? 0.14 : 0.1),
                              borderColor: dangerColor,
                            },
                          ]}
                          onPress={() =>
                            Alert.alert(eCopy.deleteMsg, '¿Eliminar esta publicación?', [
                              { text: 'Cancelar', style: 'cancel' },
                              {
                                text: eCopy.deleteMsg,
                                style: 'destructive',
                                onPress: () => deletePostAsModerator(post.id),
                              },
                            ])
                          }
                        >
                          <Text style={[styles.testBtnText, { color: dangerColor }]}>
                            {eCopy.deleteMsg}
                          </Text>
                        </ScalePressable>
                      </View>
                    </GlassCard>
                  )
                )
              )}
            </ScrollView>
          </View>
        </SafeAreaView>
      </Modal>

      {/* Modal: Panel Modo Pastores */}
      <Modal
        visible={pastorModalOpen}
        animationType="slide"
        onRequestClose={() => setPastorModalOpen(false)}
      >
        <SafeAreaView style={[styles.safeArea, { backgroundColor: effectiveTheme.bg }]}>
          <GlassAmbientOrbs
            primary={effectiveTheme.primary}
            secondary={effectiveTheme.secondary}
            glow={effectiveTheme.accentGlow}
          />
          <View
            style={[
              styles.modalHeader,
              { borderBottomColor: withAlpha(effectiveTheme.border, 0.8) },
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
                { backgroundColor: withAlpha(effectiveTheme.surface, isDark ? 0.62 : 0.84) },
              ]}
            />
            <Text style={[styles.cardTitle, { color: effectiveTheme.text, fontSize: scFont(17) }]}>
              {eCopy.pastorMode}
            </Text>
            <Pressable onPress={() => setPastorModalOpen(false)}>
              <Ionicons name="close" size={24} color={effectiveTheme.text} />
            </Pressable>
          </View>

          <KeyboardAvoidingView
            style={styles.flexOne}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 30 }}
            >
              {privatePastorPosts.length === 0 ? (
                <GlassCard
                  radius={16}
                  isDark={isDark}
                  surfaceColor={effectiveTheme.surface}
                  intensity={28}
                  contentStyle={styles.emptyInner}
                >
                  <Text style={[styles.meta, { color: effectiveTheme.textMuted }]}>{eCopy.noPrivate}</Text>
                </GlassCard>
              ) : (
                privatePastorPosts.map((post) => {
                  const meta = pastorMeta[post.id];
                  const attended = Boolean(meta?.attended);
                  const draft = noteDrafts[post.id] ?? meta?.note ?? '';
                  return (
                    <GlassCard
                      key={post.id}
                      radius={18}
                      isDark={isDark}
                      surfaceColor={effectiveTheme.surface}
                      borderColor={
                        attended ? effectiveTheme.borderStrong : withAlpha(effectiveTheme.primary, 0.65)
                      }
                      intensity={30}
                      contentStyle={{ padding: 15, gap: 10 }}
                    >
                      <View style={styles.rowBetween}>
                        <Text style={[styles.rowTitle, { color: effectiveTheme.text }]}>
                          {post.isAnonymous
                            ? 'Anónimo'
                            : `${post.authorName} (@${post.authorUsername})`}
                        </Text>
                        <Text
                          style={{
                            fontSize: 11.5,
                            fontWeight: '800',
                            color: attended ? effectiveTheme.textMuted : effectiveTheme.primary,
                          }}
                        >
                          {attended ? eCopy.attended : eCopy.pending}
                        </Text>
                      </View>

                      <Text style={[styles.meta, { color: effectiveTheme.textMuted }]}>
                        {t.categories[post.category]} · {formatDateEs(post.createdAt, language)}
                      </Text>

                      <Text style={[styles.bio, { color: effectiveTheme.textSoft }]}>{post.text}</Text>

                      <TextInput
                        value={draft}
                        onChangeText={(txt) =>
                          setNoteDrafts((prev) => ({ ...prev, [post.id]: txt }))
                        }
                        multiline
                        placeholder={eCopy.pastorNotePh}
                        placeholderTextColor={effectiveTheme.textMuted}
                        style={[
                          styles.input,
                          {
                            backgroundColor: glassControlBg,
                            borderColor: glassControlBorder,
                            color: effectiveTheme.text,
                            minHeight: 62,
                            textAlignVertical: 'top',
                          },
                        ]}
                      />

                      <View style={styles.btnRow}>
                        <ScalePressable
                          style={[
                            styles.secondaryBtn,
                            {
                              flex: 1,
                              backgroundColor: glassControlBg,
                              borderColor: glassControlBorder,
                            },
                          ]}
                          onPress={() => {
                            savePastorMeta(post.id, attended, draft);
                            Alert.alert(eCopy.pastorMode, 'Nota guardada.');
                          }}
                        >
                          <Text style={[styles.testBtnText, { color: effectiveTheme.text }]}>
                            {eCopy.saveNote}
                          </Text>
                        </ScalePressable>
                        <ScalePressable
                          style={[
                            styles.primaryBtn,
                            {
                              flex: 1,
                              backgroundColor: attended ? glassControlBg : effectiveTheme.primary,
                              borderWidth: attended ? 1 : 0,
                              borderColor: glassControlBorder,
                            },
                          ]}
                          onPress={() => savePastorMeta(post.id, !attended, draft)}
                        >
                          <Text
                            style={[
                              styles.testBtnText,
                              { color: attended ? effectiveTheme.text : effectiveTheme.primaryText },
                            ]}
                          >
                            {attended ? eCopy.reopen : eCopy.markAttended}
                          </Text>
                        </ScalePressable>
                      </View>
                    </GlassCard>
                  );
                })
              )}
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { gap: 14 },
  flexOne: { flex: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  rowStart: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  centerLink: { alignItems: 'center', paddingTop: 2 },
  title: { fontWeight: '800' },
  subtitle: { lineHeight: 19, marginTop: 2 },
  section: { gap: 10 },
  sectionTitle: { fontWeight: '800' },
  cardTitle: { fontWeight: '800' },
  photoPickerCenter: { alignItems: 'center', gap: 8, marginVertical: 4 },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoActionsRow: { flexDirection: 'row', gap: 16 },
  photoLink: { fontWeight: '700' },
  input: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
  },
  passwordWrap: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  passwordInput: { flex: 1, paddingVertical: 11 },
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
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 10,
  },
  secondaryBtnText: { fontWeight: '700' },
  testBtnText: { fontWeight: '700' },
  btnRow: { flexDirection: 'row', gap: 10 },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  langChip: {
    borderRadius: 999,
    borderWidth: 1,
  },
  langChipText: { fontWeight: '700' },
  customThemeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  customThemeBtnText: { fontWeight: '800' },
  themesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  themeTileWrap: {
    width: '48.2%',
  },
  themeTileInner: {
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  swatchTriplet: { flexDirection: 'row', alignItems: 'center', flexShrink: 0 },
  miniSwatch: { width: 12, height: 12, borderRadius: 6, borderWidth: 1, marginRight: -4 },
  themeTileText: { fontWeight: '700', marginLeft: 4, flexShrink: 1 },
  notifRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  notifLabel: { fontWeight: '700' },
  notifSubList: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10, gap: 10 },
  notifSubLabel: { fontWeight: '700' },
  metaSmall: {},
  accountRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
  },
  coverBanner: { height: 74, overflow: 'hidden' },
  profileInner: { marginTop: -34 },
  avatarOverlapRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  profileName: { fontWeight: '800' },
  profileHandle: {},
  linkedPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  linkedText: { fontWeight: '700' },
  bio: { lineHeight: 19 },
  statsRow: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 10,
  },
  statBox: { flex: 1, alignItems: 'center', gap: 2 },
  statNum: { fontWeight: '800' },
  pinLabel: { fontWeight: '800', letterSpacing: 1 },
  unpinText: { fontSize: 12, fontWeight: '700' },
  pinVideoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pinThumb: { width: 88, height: 52, borderRadius: 8 },
  verseRef: { fontWeight: '800', marginBottom: 2 },
  rowTitle: { fontWeight: '700', lineHeight: 18 },
  meta: {},
  segmentInner: {
    flexDirection: 'row',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  segmentBtn: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  segmentText: { fontWeight: '800' },
  emptyInner: {
    padding: 18,
    alignItems: 'center',
  },
  savedRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  swatchRow: { flexDirection: 'row', gap: 12 },
  swatch: { width: 32, height: 32, borderRadius: 16 },
});