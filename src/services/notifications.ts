import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import type { LanguageCode } from '../i18n/translations';

export interface NotificationPrefs {
  enabled: boolean;
  cultos: boolean;
  enVivo: boolean;
  difusion: boolean;
}

export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  enabled: false,
  cultos: true,
  enVivo: true,
  difusion: true,
};

const MERS_SCHEDULE_TAG = 'mers-schedule';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const NOTIFICATION_COPY: Record<
  LanguageCode,
  {
    sectionTitle: string;
    masterLabel: string;
    masterHint: string;
    cultosLabel: string;
    cultosHint: string;
    liveLabel: string;
    liveHint: string;
    broadcastLabel: string;
    broadcastHint: string;
    testCulto: string;
    testBroadcast: string;
    testSentTitle: string;
    testSentBody: string;
    permissionDenied: string;
    sunTitle: string;
    sunBody: string;
    midweekTitle: string;
    midweekBody: string;
    streamSoonTitle: string;
    streamSoonBody: string;
    liveNowTitle: string;
    liveNowBody: string;
    testBroadcastTitle: string;
    testBroadcastBody: string;
  }
> = {
  es: {
    sectionTitle: 'Notificaciones',
    masterLabel: 'Activar notificaciones',
    masterHint: 'Recordatorios de cultos, en vivo y difusión',
    cultosLabel: 'Cultos presenciales',
    cultosHint: 'Dom 10:15 h · Mar y Jue 19:15 h',
    liveLabel: 'Transmisión en vivo',
    liveHint: 'Mar y Jue 19:45 h (15 min antes)',
    broadcastLabel: 'Mensajes de difusión',
    broadcastHint: 'Avisos oficiales del canal MERS',
    testCulto: 'Probar culto',
    testBroadcast: 'Probar difusión',
    testSentTitle: 'Notificación programada',
    testSentBody: 'Llegará en 2 segundos.',
    permissionDenied: 'Debes autorizar las notificaciones en los ajustes de tu teléfono.',
    sunTitle: 'MERS · Culto dominical',
    sunBody: 'El culto comienza en 15 minutos (10:30 h).',
    midweekTitle: 'MERS · Culto entre semana',
    midweekBody: 'El culto presencial comienza en 15 minutos (19:30 h).',
    streamSoonTitle: 'MERS · Transmisión en vivo',
    streamSoonBody: 'Comenzamos a transmitir en 15 minutos (20:00 h) por YouTube @merschile.',
    liveNowTitle: 'MERS está EN VIVO',
    liveNowBody: 'La transmisión del culto acaba de comenzar en YouTube.',
    testBroadcastTitle: 'MERS · Canal de difusión',
    testBroadcastBody: 'Así llegarán los anuncios y mensajes oficiales de la iglesia.',
  },
  en: {
    sectionTitle: 'Notifications',
    masterLabel: 'Enable notifications',
    masterHint: 'Service reminders, livestreams and notices',
    cultosLabel: 'In-person services',
    cultosHint: 'Sun 10:15 AM · Tue & Thu 7:15 PM',
    liveLabel: 'Livestream alert',
    liveHint: 'Tue & Thu 7:45 PM (15 min before)',
    broadcastLabel: 'Broadcast messages',
    broadcastHint: 'Official MERS announcements',
    testCulto: 'Test service',
    testBroadcast: 'Test notice',
    testSentTitle: 'Notification scheduled',
    testSentBody: 'It will arrive in 2 seconds.',
    permissionDenied: 'Please allow notifications in your phone settings.',
    sunTitle: 'MERS · Sunday service',
    sunBody: 'Service begins in 15 minutes (10:30 AM).',
    midweekTitle: 'MERS · Midweek service',
    midweekBody: 'In-person service begins in 15 minutes (7:30 PM).',
    streamSoonTitle: 'MERS · Livestream soon',
    streamSoonBody: 'Going live in 15 minutes (8:00 PM) on YouTube @merschile.',
    liveNowTitle: 'MERS is LIVE NOW',
    liveNowBody: 'The livestream just started on YouTube.',
    testBroadcastTitle: 'MERS · Broadcast channel',
    testBroadcastBody: 'This is how official church announcements will appear.',
  },
  pt: {
    sectionTitle: 'Notificações',
    masterLabel: 'Ativar notificações',
    masterHint: 'Lembretes de cultos, live e avisos',
    cultosLabel: 'Cultos presenciais',
    cultosHint: 'Dom 10:15 h · Ter e Qui 19:15 h',
    liveLabel: 'Transmissão ao vivo',
    liveHint: 'Ter e Qui 19:45 h (15 min antes)',
    broadcastLabel: 'Mensagens de transmissão',
    broadcastHint: 'Avisos oficiais do canal MERS',
    testCulto: 'Testar culto',
    testBroadcast: 'Testar aviso',
    testSentTitle: 'Notificação agendada',
    testSentBody: 'Chegará em 2 segundos.',
    permissionDenied: 'Autorize as notificações nas configurações do telefone.',
    sunTitle: 'MERS · Culto dominical',
    sunBody: 'O culto começa em 15 minutos (10:30 h).',
    midweekTitle: 'MERS · Culto da semana',
    midweekBody: 'O culto presencial começa em 15 minutos (19:30 h).',
    streamSoonTitle: 'MERS · Transmissão ao vivo',
    streamSoonBody: 'A live começa em 15 minutos (20:00 h) no YouTube @merschile.',
    liveNowTitle: 'MERS está AO VIVO',
    liveNowBody: 'A transmissão acabou de começar no YouTube.',
    testBroadcastTitle: 'MERS · Canal de transmissão',
    testBroadcastBody: 'É assim que os avisos oficiais da igreja chegarão.',
  },
  fr: {
    sectionTitle: 'Notifications',
    masterLabel: 'Activer les notifications',
    masterHint: 'Rappels de cultes, directs et annonces',
    cultosLabel: 'Cultes en présentiel',
    cultosHint: 'Dim 10h15 · Mar & Jeu 19h15',
    liveLabel: 'Diffusion en direct',
    liveHint: 'Mar & Jeu 19h45 (15 min avant)',
    broadcastLabel: 'Messages de diffusion',
    broadcastHint: 'Annonces officielles MERS',
    testCulto: 'Tester culte',
    testBroadcast: 'Tester annonce',
    testSentTitle: 'Notification planifiée',
    testSentBody: 'Elle arrivera dans 2 secondes.',
    permissionDenied: 'Autorisez les notifications dans les réglages du téléphone.',
    sunTitle: 'MERS · Culte dominical',
    sunBody: 'Le culte commence dans 15 minutes (10h30).',
    midweekTitle: 'MERS · Culte en semaine',
    midweekBody: 'Le culte commence dans 15 minutes (19h30).',
    streamSoonTitle: 'MERS · Direct imminent',
    streamSoonBody: 'Le direct commence dans 15 minutes (20h00) sur YouTube @merschile.',
    liveNowTitle: 'MERS est EN DIRECT',
    liveNowBody: 'La diffusion vient de commencer sur YouTube.',
    testBroadcastTitle: 'MERS · Canal de diffusion',
    testBroadcastBody: 'Voici comment apparaîtront les annonces officielles.',
  },
};

export async function ensureNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  try {
    await Notifications.setNotificationChannelAsync('cultos', {
      name: 'Cultos y transmisiones MERS',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#E5B654',
    });
    await Notifications.setNotificationChannelAsync('difusion', {
      name: 'Mensajes de difusión MERS',
      importance: Notifications.AndroidImportance.DEFAULT,
      lightColor: '#3B82F6',
    });
  } catch {
    // Silencioso en entornos que no admiten canales
  }
}

export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    await ensureNotificationChannels();
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const req = await Notifications.requestPermissionsAsync();
    return req.granted;
  } catch {
    return false;
  }
}

export async function syncMersReminders(
  prefs: NotificationPrefs,
  lang: LanguageCode
): Promise<void> {
  try {
    const existing = await Notifications.getAllScheduledNotificationsAsync();
    for (const item of existing) {
      if (item.content?.data?.source === MERS_SCHEDULE_TAG) {
        await Notifications.cancelScheduledNotificationAsync(item.identifier);
      }
    }

    if (!prefs.enabled) return;
    await ensureNotificationChannels();

    const copy = NOTIFICATION_COPY[lang];
    const items: {
      weekday: number; // 1=Dom, 3=Mar, 5=Jue
      hour: number;
      minute: number;
      title: string;
      body: string;
      channelId: 'cultos' | 'difusion';
    }[] = [];

    if (prefs.cultos) {
      items.push(
        { weekday: 1, hour: 10, minute: 15, title: copy.sunTitle, body: copy.sunBody, channelId: 'cultos' },
        { weekday: 3, hour: 19, minute: 15, title: copy.midweekTitle, body: copy.midweekBody, channelId: 'cultos' },
        { weekday: 5, hour: 19, minute: 15, title: copy.midweekTitle, body: copy.midweekBody, channelId: 'cultos' }
      );
    }

    if (prefs.enVivo) {
      items.push(
        { weekday: 3, hour: 19, minute: 45, title: copy.streamSoonTitle, body: copy.streamSoonBody, channelId: 'cultos' },
        { weekday: 5, hour: 19, minute: 45, title: copy.streamSoonTitle, body: copy.streamSoonBody, channelId: 'cultos' }
      );
    }

    for (const entry of items) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: entry.title,
          body: entry.body,
          sound: true,
          color: '#E5B654',
          data: { source: MERS_SCHEDULE_TAG, channel: entry.channelId },
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: entry.weekday,
          hour: entry.hour,
          minute: entry.minute,
          ...(Platform.OS === 'android' ? { channelId: entry.channelId } : {}),
        },
      });
    }
  } catch {
    // Evita interrupciones si el entorno restringe notificaciones programadas
  }
}

export async function notifyInstantAlert(
  title: string,
  body: string,
  channelId: 'cultos' | 'difusion' = 'cultos'
): Promise<void> {
  try {
    await ensureNotificationChannels();
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        sound: true,
        color: '#E5B654',
        data: { source: 'mers-instant', channel: channelId },
      },
      trigger:
        Platform.OS === 'android'
          ? { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 1, channelId }
          : null,
    });
  } catch {
    // Sin interrumpir la app
  }
}

export async function sendTestNotification(
  kind: 'culto' | 'difusion',
  lang: LanguageCode
): Promise<boolean> {
  const granted = await requestNotificationPermissions();
  if (!granted) return false;
  const copy = NOTIFICATION_COPY[lang];
  const isCulto = kind === 'culto';

  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: isCulto ? copy.streamSoonTitle : copy.testBroadcastTitle,
        body: isCulto ? copy.streamSoonBody : copy.testBroadcastBody,
        sound: true,
        color: '#E5B654',
        data: { source: 'mers-test' },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: 2,
        ...(Platform.OS === 'android' ? { channelId: isCulto ? 'cultos' : 'difusion' } : {}),
      },
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Obtiene el token de notificaciones push remotas al compilar la app independiente.
 */
export async function registerForRemotePushTokenAsync(): Promise<string | null> {
  try {
    const granted = await requestNotificationPermissions();
    if (!granted) return null;
    const token = await Notifications.getExpoPushTokenAsync();
    return token.data;
  } catch {
    return null;
  }
}