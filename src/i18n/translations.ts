import type { ThemeId } from '../constants/mersTheme';
import type { CommunityCategory } from '../data/mersData';

export type LanguageCode = 'es' | 'en' | 'pt' | 'fr';

export const LANGUAGE_OPTIONS: { code: LanguageCode; label: string; short: string }[] = [
  { code: 'es', label: 'Español', short: 'ES' },
  { code: 'en', label: 'English', short: 'EN' },
  { code: 'pt', label: 'Português', short: 'PT' },
  { code: 'fr', label: 'Français', short: 'FR' },
];

export type FontSizeLabelKey =
  | 'small'
  | 'normal'
  | 'large'
  | 'xlarge'
  | 'xxlarge'
  | 'hyper';

export interface TranslationPack {
  tabs: {
    home: string;
    videos: string;
    community: string;
    profile: string;
  };
  common: {
    cancel: string;
    save: string;
    close: string;
    ok: string;
    remove: string;
    share: string;
    open: string;
    retry: string;
    accountRequiredTitle: string;
    accountRequiredMsg: string;
    notNow: string;
    goToProfile: string;
    openErrorTitle: string;
    openErrorMsg: string;
    shareErrorMsg: string;
    language: string;
    chooseLanguage: string;
    palette: string;
  };
  themeNames: Record<ThemeId, string>;
  home: {
    tagline: string;
    officialChannel: string;
    liveBadge: string;
    liveTitle: string;
    liveSubtitle: string;
    openYouTube: string;
    offlineTitle: string;
    offlineSubtitle: string;
    nextStreamHint: string;
    verseEyebrow: string;
    verseFallbackText: string;
    liked: string;
    like: string;
    favorite: string;
    pin: string;
    read: string;
    broadcastTitle: string;
    goToCommunity: string;
    latestVideos: (count: number) => string;
    seeAll: string;
    addressLabel: string;
    directions: string;
    openRouteIn: string;
    schedulesTitle: string;
    inPersonLabel: string;
    streamLabel: string;
    socialsTitle: string;
  };
  schedules: {
    sunday: string;
    sundayNote: string;
    tuesday: string;
    tuesdayNote: string;
    thursday: string;
    thursdayNote: string;
  };
  broadcastTags: Record<'Anuncio' | 'Culto' | 'Transmisión', string>;
  videos: {
    title: string;
    liveFeed: string;
    offlineFallback: string;
    openChannel: string;
    saved: string;
    like: string;
    favorite: string;
    pin: string;
    liveNowBanner: string;
  };
  categories: Record<CommunityCategory, string>;
  categoriesShort: Record<CommunityCategory, string>;
  community: {
    title: string;
    subtitle: string;
    write: string;
    all: string;
    emptyTitle: string;
    emptySub: string;
    anonymous: string;
    onlyPastors: string;
    amen: string;
    commentPlaceholder: string;
    modalTitle: string;
    messagePlaceholder: string;
    postAnonymous: string;
    postPrivate: string;
    postPrivateHint: string;
    publish: string;
    deleteTitle: string;
    deleteMsg: string;
    deleteBtn: string;
    reportTitle: string;
    reportMsg: string;
    reportBtn: string;
    reportThanksTitle: string;
    reportThanksMsg: string;
    couldNotPublish: string;
    commentTitle: string;
    signInToComment: string;
  };
  profile: {
    setupTitle: string;
    setupSubtitle: string;
    cardLinkTitle: string;
    cardLinkHint: string;
    addPhoto: string;
    changePhoto: string;
    removePhoto: string;
    permissionTitle: string;
    permissionMsg: string;
    photoErrorMsg: string;
    emailPlaceholder: string;
    namePlaceholder: string;
    usernamePlaceholder: string;
    continueGoogle: string;
    savedAccounts: string;
    videosStat: string;
    versesStat: string;
    messagesStat: string;
    editProfile: string;
    switchAccount: string;
    appearanceTitle: string;
    fontSizeTitle: string;
    fontSizePreview: string;
    fontSizeLabels: Record<FontSizeLabelKey, string>;
    pinnedTitle: string;
    favVideoLabel: string;
    favVideoEmpty: string;
    favVerseLabel: string;
    favVerseEmpty: string;
    tapToOpenYouTube: string;
    tabVideos: string;
    tabVerses: string;
    tabMessages: string;
    emptyVideos: string;
    emptyVerses: string;
    emptyMessages: string;
    privateNote: string;
    editTitle: string;
    bioPlaceholder: string;
    profileColor: string;
    saveChanges: string;
    checkDataTitle: string;
    couldNotSave: string;
  };
  errors: {
    invalidEmail: string;
    emptyName: string;
    shortUsername: string;
    usernameTakenLocal: (u: string) => string;
    usernameTaken: (u: string) => string;
    shortMessage: string;
    emptyComment: string;
    signInFirst: string;
    signInToSave: string;
    signInToReact: string;
    signInToPost: string;
    signInToSupport: string;
    signInToComment: string;
    signInToReport: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationPack> = {
  es: {
    tabs: { home: 'Inicio', videos: 'Videos', community: 'Comunidad', profile: 'Perfil' },
    common: {
      cancel: 'Cancelar',
      save: 'Guardar',
      close: 'Cerrar',
      ok: 'Aceptar',
      remove: 'Quitar',
      share: 'Compartir',
      open: 'Abrir',
      retry: 'Reintentar',
      accountRequiredTitle: 'Cuenta requerida',
      accountRequiredMsg: 'Vincula tu cuenta en Perfil para guardar likes y favoritos.',
      notNow: 'Ahora no',
      goToProfile: 'Ir a Perfil',
      openErrorTitle: 'No se pudo abrir',
      openErrorMsg: 'Intenta nuevamente.',
      shareErrorMsg: 'No se pudo compartir.',
      language: 'Idioma',
      chooseLanguage: 'Elegir idioma',
      palette: 'Tema',
    },
    themeNames: { oscuro: 'Oscuro', claro: 'Claro' },
    home: {
      tagline: 'Un lugar de refugio',
      officialChannel: 'CANAL OFICIAL',
      liveBadge: 'EN VIVO',
      liveTitle: 'Transmisión en directo',
      liveSubtitle: 'Culto en vivo desde MERS Chile',
      openYouTube: 'Ver en YouTube',
      offlineTitle: 'Transmisión no conectada',
      offlineSubtitle: 'Sin señal en vivo en este momento',
      nextStreamHint: 'Mar y Jue 20:00 h · Dom 10:30 h',
      verseEyebrow: 'VERSÍCULO DEL DÍA',
      verseFallbackText:
        'Conecta tu API autorizada de RVR 1960 en mersData.ts para mostrar el texto aquí. Mientras tanto, puedes abrir el pasaje directamente.',
      liked: 'Te gusta',
      like: 'Me gusta',
      favorite: 'Favorito',
      pin: 'Fijar',
      read: 'Leer',
      broadcastTitle: 'Canal de difusión',
      goToCommunity: 'Ir a comunidad',
      latestVideos: (n) => `Últimos ${n} videos`,
      seeAll: 'Ver todos',
      addressLabel: 'DIRECCIÓN',
      directions: 'Cómo llegar',
      openRouteIn: 'Abrir ruta en',
      schedulesTitle: 'Horarios',
      inPersonLabel: 'Culto',
      streamLabel: 'Transmisión',
      socialsTitle: 'Redes y streaming',
    },
    schedules: {
      sunday: 'Domingo',
      sundayNote: 'Culto dominical',
      tuesday: 'Martes',
      tuesdayNote: 'Culto entre semana',
      thursday: 'Jueves',
      thursdayNote: 'Culto entre semana',
    },
    broadcastTags: { Anuncio: 'Anuncio', Culto: 'Culto', Transmisión: 'Transmisión' },
    videos: {
      title: 'Últimos 7 videos',
      liveFeed: 'Actualizado desde YouTube',
      offlineFallback: 'Modo respaldo offline',
      openChannel: 'Abrir canal MERS Chile en YouTube',
      saved: 'Guardado',
      like: 'Like',
      favorite: 'Favorito',
      pin: 'Fijar',
      liveNowBanner: 'Hay una transmisión en vivo ahora en Inicio',
    },
    categories: {
      peticion: 'Petición de oración',
      agradecimiento: 'Mensaje de agradecimiento',
      sanidad: 'Oración por sanidad',
    },
    categoriesShort: {
      peticion: 'Petición',
      agradecimiento: 'Gracias',
      sanidad: 'Sanidad',
    },
    community: {
      title: 'Comunidad',
      subtitle: 'Oración, gratitud y mensajes para MERS',
      write: 'Escribir',
      all: 'Todo',
      emptyTitle: 'Sin mensajes en esta categoría',
      emptySub: 'Sé el primero en compartir una petición o agradecimiento.',
      anonymous: 'Anónimo',
      onlyPastors: 'Solo pastores',
      amen: 'Amén',
      commentPlaceholder: 'Escribe un comentario de apoyo...',
      modalTitle: 'Enviar mensaje',
      messagePlaceholder: 'Escribe tu petición, agradecimiento u oración por sanidad...',
      postAnonymous: 'Publicar como anónimo',
      postPrivate: 'Solo visible para pastores',
      postPrivateHint: 'Recomendado para temas personales o de salud',
      publish: 'Publicar',
      deleteTitle: 'Eliminar mensaje',
      deleteMsg: '¿Quieres borrar tu publicación?',
      deleteBtn: 'Eliminar',
      reportTitle: 'Reportar mensaje',
      reportMsg: '¿Quieres marcar este mensaje para revisión de moderadores?',
      reportBtn: 'Reportar',
      reportThanksTitle: 'Gracias',
      reportThanksMsg: 'El reporte quedó registrado localmente.',
      couldNotPublish: 'No se pudo publicar',
      commentTitle: 'Comentario',
      signInToComment: 'Vincula tu cuenta en Perfil para enviar mensajes o comentar.',
    },
    profile: {
      setupTitle: 'Tu perfil MERS',
      setupSubtitle: 'Vincula tu cuenta de Google, agrega tu foto y guarda tus favoritos.',
      cardLinkTitle: 'Vincular cuenta (prueba en Expo Go)',
      cardLinkHint:
        'En Expo Go se guarda localmente en este teléfono. Al pasar a Development Build con Supabase, este botón abrirá Google OAuth real.',
      addPhoto: 'Añadir foto',
      changePhoto: 'Cambiar foto',
      removePhoto: 'Quitar foto',
      permissionTitle: 'Permiso necesario',
      permissionMsg: 'Autoriza el acceso a tus fotos para elegir una imagen de perfil.',
      photoErrorMsg: 'No se pudo cargar la foto seleccionada.',
      emailPlaceholder: 'Correo de Google (ej: nombre@gmail.com)',
      namePlaceholder: 'Nombre visible',
      usernamePlaceholder: 'Usuario único (sin espacios, ej: juan_mers)',
      continueGoogle: 'Continuar con Google',
      savedAccounts: 'Cuentas guardadas en este teléfono',
      videosStat: 'Videos',
      versesStat: 'Versículos',
      messagesStat: 'Mensajes',
      editProfile: 'Editar perfil',
      switchAccount: 'Cambiar cuenta',
      appearanceTitle: 'Idioma y apariencia',
      fontSizeTitle: 'Tamaño de letra',
      fontSizePreview: 'Así se verá el texto en la aplicación.',
      fontSizeLabels: {
        small: 'Pequeña',
        normal: 'Normal',
        large: 'Grande',
        xlarge: 'Muy grande',
        xxlarge: 'Extra grande',
        hyper: 'Hipergrande',
      },
      pinnedTitle: 'Fijados en tu perfil',
      favVideoLabel: 'VIDEO FAVORITO',
      favVideoEmpty: 'Pulsa la estrella en cualquier video para fijarlo aquí.',
      favVerseLabel: 'VERSÍCULO FAVORITO (RVR 1960)',
      favVerseEmpty: 'Pulsa Fijar en el versículo del día en Inicio para guardarlo aquí.',
      tapToOpenYouTube: 'Toca para abrir en YouTube',
      tabVideos: 'Videos',
      tabVerses: 'Versículos',
      tabMessages: 'Mensajes',
      emptyVideos: 'Aún no tienes videos guardados con like en la app.',
      emptyVerses: 'Aún no has dado like a versículos.',
      emptyMessages: 'Todavía no has enviado mensajes en Comunidad.',
      privateNote: 'Privado · solo visible para pastores',
      editTitle: 'Editar perfil',
      bioPlaceholder: 'Biografía corta (máx. 140 caracteres)',
      profileColor: 'Tono del aro / avatar',
      saveChanges: 'Guardar cambios',
      checkDataTitle: 'Revisa los datos',
      couldNotSave: 'No se pudo guardar',
    },
    errors: {
      invalidEmail: 'Ingresa un correo de Google válido.',
      emptyName: 'Escribe tu nombre visible.',
      shortUsername: 'El @usuario debe tener al menos 3 caracteres.',
      usernameTakenLocal: (u) => `El usuario @${u} ya está en uso en este dispositivo.`,
      usernameTaken: (u) => `El usuario @${u} ya existe.`,
      shortMessage: 'Escribe al menos 5 caracteres.',
      emptyComment: 'Escribe un comentario.',
      signInFirst: 'Inicia sesión primero.',
      signInToSave: 'Inicia sesión en Perfil para guardar cambios.',
      signInToReact: 'Inicia sesión en Perfil para reaccionar.',
      signInToPost: 'Vincula tu cuenta en Perfil para publicar.',
      signInToSupport: 'Inicia sesión en Perfil para apoyar.',
      signInToComment: 'Inicia sesión en Perfil para comentar.',
      signInToReport: 'Inicia sesión para reportar contenido.',
    },
  },
  en: {
    tabs: { home: 'Home', videos: 'Videos', community: 'Community', profile: 'Profile' },
    common: {
      cancel: 'Cancel',
      save: 'Save',
      close: 'Close',
      ok: 'OK',
      remove: 'Remove',
      share: 'Share',
      open: 'Open',
      retry: 'Retry',
      accountRequiredTitle: 'Account required',
      accountRequiredMsg: 'Link your account in Profile to save likes and favorites.',
      notNow: 'Not now',
      goToProfile: 'Go to Profile',
      openErrorTitle: 'Could not open',
      openErrorMsg: 'Please try again.',
      shareErrorMsg: 'Could not share.',
      language: 'Language',
      chooseLanguage: 'Choose language',
      palette: 'Theme',
    },
    themeNames: { oscuro: 'Dark', claro: 'Light' },
    home: {
      tagline: 'A place of refuge',
      officialChannel: 'OFFICIAL CHANNEL',
      liveBadge: 'LIVE NOW',
      liveTitle: 'Live broadcast',
      liveSubtitle: 'Streaming live from MERS Chile',
      openYouTube: 'Watch on YouTube',
      offlineTitle: 'Stream not connected',
      offlineSubtitle: 'No live broadcast at the moment',
      nextStreamHint: 'Tue & Thu 8:00 PM · Sun 10:30 AM',
      verseEyebrow: 'VERSE OF THE DAY',
      verseFallbackText:
        'Connect your licensed RVR 1960 API in mersData.ts to display the full text here. You can open the passage directly in the meantime.',
      liked: 'Liked',
      like: 'Like',
      favorite: 'Favorite',
      pin: 'Pin',
      read: 'Read',
      broadcastTitle: 'Broadcast channel',
      goToCommunity: 'Go to community',
      latestVideos: (n) => `Latest ${n} videos`,
      seeAll: 'See all',
      addressLabel: 'ADDRESS',
      directions: 'Directions',
      openRouteIn: 'Open route in',
      schedulesTitle: 'Schedules',
      inPersonLabel: 'Service',
      streamLabel: 'Stream',
      socialsTitle: 'Socials & streaming',
    },
    schedules: {
      sunday: 'Sunday',
      sundayNote: 'Sunday service',
      tuesday: 'Tuesday',
      tuesdayNote: 'Midweek service',
      thursday: 'Thursday',
      thursdayNote: 'Midweek service',
    },
    broadcastTags: { Anuncio: 'Notice', Culto: 'Service', Transmisión: 'Livestream' },
    videos: {
      title: 'Latest 7 videos',
      liveFeed: 'Updated from YouTube',
      offlineFallback: 'Offline backup mode',
      openChannel: 'Open MERS Chile on YouTube',
      saved: 'Saved',
      like: 'Like',
      favorite: 'Favorite',
      pin: 'Pin',
      liveNowBanner: 'We are live right now on Home',
    },
    categories: {
      peticion: 'Prayer request',
      agradecimiento: 'Thank you message',
      sanidad: 'Healing prayer',
    },
    categoriesShort: {
      peticion: 'Prayer',
      agradecimiento: 'Gratitude',
      sanidad: 'Healing',
    },
    community: {
      title: 'Community',
      subtitle: 'Prayer, gratitude and messages for MERS',
      write: 'Write',
      all: 'All',
      emptyTitle: 'No messages in this category',
      emptySub: 'Be the first to share a prayer request or thank you note.',
      anonymous: 'Anonymous',
      onlyPastors: 'Pastors only',
      amen: 'Amen',
      commentPlaceholder: 'Write an encouraging comment...',
      modalTitle: 'Send message',
      messagePlaceholder: 'Write your prayer request, gratitude or healing prayer...',
      postAnonymous: 'Post anonymously',
      postPrivate: 'Visible only to pastors',
      postPrivateHint: 'Recommended for personal or health topics',
      publish: 'Publish',
      deleteTitle: 'Delete message',
      deleteMsg: 'Do you want to delete your post?',
      deleteBtn: 'Delete',
      reportTitle: 'Report message',
      reportMsg: 'Flag this message for moderator review?',
      reportBtn: 'Report',
      reportThanksTitle: 'Thank you',
      reportThanksMsg: 'Your report has been saved locally.',
      couldNotPublish: 'Could not publish',
      commentTitle: 'Comment',
      signInToComment: 'Link your account in Profile to post or comment.',
    },
    profile: {
      setupTitle: 'Your MERS profile',
      setupSubtitle: 'Link your Google account, add a photo and save your favorites.',
      cardLinkTitle: 'Link account (Expo Go test)',
      cardLinkHint:
        'Stored locally on this phone inside Expo Go. Moving to a Development Build with Supabase enables real Google OAuth.',
      addPhoto: 'Add photo',
      changePhoto: 'Change photo',
      removePhoto: 'Remove photo',
      permissionTitle: 'Permission needed',
      permissionMsg: 'Allow photo library access to pick a profile picture.',
      photoErrorMsg: 'Could not load the selected image.',
      emailPlaceholder: 'Google email (e.g. name@gmail.com)',
      namePlaceholder: 'Display name',
      usernamePlaceholder: 'Unique handle (no spaces, e.g. john_mers)',
      continueGoogle: 'Continue with Google',
      savedAccounts: 'Saved accounts on this phone',
      videosStat: 'Videos',
      versesStat: 'Verses',
      messagesStat: 'Messages',
      editProfile: 'Edit profile',
      switchAccount: 'Switch account',
      appearanceTitle: 'Language & appearance',
      fontSizeTitle: 'Font size',
      fontSizePreview: 'This is how text will look in the app.',
      fontSizeLabels: {
        small: 'Small',
        normal: 'Normal',
        large: 'Large',
        xlarge: 'Very large',
        xxlarge: 'Extra large',
        hyper: 'Hyper',
      },
      pinnedTitle: 'Pinned on your profile',
      favVideoLabel: 'FAVORITE VIDEO',
      favVideoEmpty: 'Tap the star on any video to pin it here.',
      favVerseLabel: 'FAVORITE VERSE (RVR 1960)',
      favVerseEmpty: 'Tap Pin on the verse of the day on Home to save it here.',
      tapToOpenYouTube: 'Tap to open on YouTube',
      tabVideos: 'Videos',
      tabVerses: 'Verses',
      tabMessages: 'Messages',
      emptyVideos: 'You have not liked any videos yet.',
      emptyVerses: 'You have not liked any verses yet.',
      emptyMessages: 'You have not posted in Community yet.',
      privateNote: 'Private · visible only to pastors',
      editTitle: 'Edit profile',
      bioPlaceholder: 'Short bio (max. 140 characters)',
      profileColor: 'Avatar grayscale tone',
      saveChanges: 'Save changes',
      checkDataTitle: 'Check your details',
      couldNotSave: 'Could not save',
    },
    errors: {
      invalidEmail: 'Enter a valid Google email.',
      emptyName: 'Enter your display name.',
      shortUsername: 'Your @username needs at least 3 characters.',
      usernameTakenLocal: (u) => `@${u} is already used on this device.`,
      usernameTaken: (u) => `@${u} is already taken.`,
      shortMessage: 'Write at least 5 characters.',
      emptyComment: 'Write a comment.',
      signInFirst: 'Sign in first.',
      signInToSave: 'Sign in under Profile to save changes.',
      signInToReact: 'Sign in under Profile to react.',
      signInToPost: 'Link your account in Profile to publish.',
      signInToSupport: 'Sign in under Profile to support.',
      signInToComment: 'Sign in under Profile to comment.',
      signInToReport: 'Sign in to report content.',
    },
  },
  pt: {
    tabs: { home: 'Início', videos: 'Vídeos', community: 'Comunidade', profile: 'Perfil' },
    common: {
      cancel: 'Cancelar',
      save: 'Salvar',
      close: 'Fechar',
      ok: 'Aceitar',
      remove: 'Remover',
      share: 'Compartilhar',
      open: 'Abrir',
      retry: 'Tentar novamente',
      accountRequiredTitle: 'Conta necessária',
      accountRequiredMsg: 'Vincule sua conta em Perfil para salvar curtidas e favoritos.',
      notNow: 'Agora não',
      goToProfile: 'Ir ao Perfil',
      openErrorTitle: 'Não foi possível abrir',
      openErrorMsg: 'Tente novamente.',
      shareErrorMsg: 'Não foi possível compartilhar.',
      language: 'Idioma',
      chooseLanguage: 'Escolher idioma',
      palette: 'Tema',
    },
    themeNames: { oscuro: 'Escuro', claro: 'Claro' },
    home: {
      tagline: 'Um lugar de refúgio',
      officialChannel: 'CANAL OFICIAL',
      liveBadge: 'AO VIVO',
      liveTitle: 'Transmissão ao vivo',
      liveSubtitle: 'Ao vivo de MERS Chile',
      openYouTube: 'Ver no YouTube',
      offlineTitle: 'Transmissão desconectada',
      offlineSubtitle: 'Sem sinal ao vivo no momento',
      nextStreamHint: 'Ter e Qui 20:00 h · Dom 10:30 h',
      verseEyebrow: 'VERSÍCULO DO DIA',
      verseFallbackText:
        'Conecte sua API autorizada da RVR 1960 em mersData.ts para exibir o texto aqui. Enquanto isso, você pode abrir a passagem diretamente.',
      liked: 'Curtiu',
      like: 'Curtir',
      favorite: 'Favorito',
      pin: 'Fixar',
      read: 'Ler',
      broadcastTitle: 'Canal de transmissão',
      goToCommunity: 'Ir à comunidade',
      latestVideos: (n) => `Últimos ${n} vídeos`,
      seeAll: 'Ver todos',
      addressLabel: 'ENDEREÇO',
      directions: 'Como chegar',
      openRouteIn: 'Abrir rota no',
      schedulesTitle: 'Horários',
      inPersonLabel: 'Culto',
      streamLabel: 'Live',
      socialsTitle: 'Redes e streaming',
    },
    schedules: {
      sunday: 'Domingo',
      sundayNote: 'Culto dominical',
      tuesday: 'Terça-feira',
      tuesdayNote: 'Culto da semana',
      thursday: 'Quinta-feira',
      thursdayNote: 'Culto da semana',
    },
    broadcastTags: { Anuncio: 'Aviso', Culto: 'Culto', Transmisión: 'Transmissão' },
    videos: {
      title: 'Últimos 7 vídeos',
      liveFeed: 'Atualizado do YouTube',
      offlineFallback: 'Modo offline de apoio',
      openChannel: 'Abrir canal MERS Chile no YouTube',
      saved: 'Salvo',
      like: 'Curtir',
      favorite: 'Favorito',
      pin: 'Fixar',
      liveNowBanner: 'Há uma transmissão ao vivo agora em Início',
    },
    categories: {
      peticion: 'Pedido de oração',
      agradecimiento: 'Mensagem de agradecimento',
      sanidad: 'Oração por cura',
    },
    categoriesShort: {
      peticion: 'Oração',
      agradecimiento: 'Gratidão',
      sanidad: 'Cura',
    },
    community: {
      title: 'Comunidade',
      subtitle: 'Oração, gratidão e mensagens para MERS',
      write: 'Escrever',
      all: 'Tudo',
      emptyTitle: 'Sem mensagens nesta categoria',
      emptySub: 'Seja o primeiro a compartilhar um pedido ou agradecimento.',
      anonymous: 'Anônimo',
      onlyPastors: 'Só pastores',
      amen: 'Amém',
      commentPlaceholder: 'Escreva um comentário de apoio...',
      modalTitle: 'Enviar mensagem',
      messagePlaceholder: 'Escreva seu pedido, gratidão ou oração por cura...',
      postAnonymous: 'Publicar como anônimo',
      postPrivate: 'Visível apenas para pastores',
      postPrivateHint: 'Recomendado para assuntos pessoais ou saúde',
      publish: 'Publicar',
      deleteTitle: 'Excluir mensagem',
      deleteMsg: 'Quer apagar sua publicação?',
      deleteBtn: 'Excluir',
      reportTitle: 'Denunciar mensagem',
      reportMsg: 'Marcar esta mensagem para revisão?',
      reportBtn: 'Denunciar',
      reportThanksTitle: 'Obrigado',
      reportThanksMsg: 'O registro foi salvo localmente.',
      couldNotPublish: 'Não foi possível publicar',
      commentTitle: 'Comentário',
      signInToComment: 'Vincule sua conta em Perfil para enviar mensagens ou comentar.',
    },
    profile: {
      setupTitle: 'Seu perfil MERS',
      setupSubtitle: 'Vincule sua conta Google, adicione uma foto e salve favoritos.',
      cardLinkTitle: 'Vincular conta (teste no Expo Go)',
      cardLinkHint:
        'Salvo localmente neste telefone no Expo Go. Com Supabase + Development Build você ativa Google OAuth real.',
      addPhoto: 'Adicionar foto',
      changePhoto: 'Trocar foto',
      removePhoto: 'Remover foto',
      permissionTitle: 'Permissão necessária',
      permissionMsg: 'Permita acesso às fotos para escolher uma imagem de perfil.',
      photoErrorMsg: 'Não foi possível carregar a imagem.',
      emailPlaceholder: 'E-mail do Google (ex: nome@gmail.com)',
      namePlaceholder: 'Nome visível',
      usernamePlaceholder: 'Usuário único (ex: joao_mers)',
      continueGoogle: 'Continuar com Google',
      savedAccounts: 'Contas salvas neste telefone',
      videosStat: 'Vídeos',
      versesStat: 'Versículos',
      messagesStat: 'Mensagens',
      editProfile: 'Editar perfil',
      switchAccount: 'Trocar conta',
      appearanceTitle: 'Idioma e aparência',
      fontSizeTitle: 'Tamanho da fonte',
      fontSizePreview: 'Assim ficará o texto no aplicativo.',
      fontSizeLabels: {
        small: 'Pequena',
        normal: 'Normal',
        large: 'Grande',
        xlarge: 'Muito grande',
        xxlarge: 'Extra grande',
        hyper: 'Hipergrande',
      },
      pinnedTitle: 'Fixados no seu perfil',
      favVideoLabel: 'VÍDEO FAVORITO',
      favVideoEmpty: 'Toque na estrela em qualquer vídeo para fixá-lo aqui.',
      favVerseLabel: 'VERSÍCULO FAVORITO (RVR 1960)',
      favVerseEmpty: 'Toque em Fixar no versículo do dia para salvá-lo aqui.',
      tapToOpenYouTube: 'Toque para abrir no YouTube',
      tabVideos: 'Vídeos',
      tabVerses: 'Versículos',
      tabMessages: 'Mensagens',
      emptyVideos: 'Você ainda não curtiu vídeos no app.',
      emptyVerses: 'Você ainda não curtiu versículos.',
      emptyMessages: 'Você ainda não enviou mensagens.',
      privateNote: 'Privado · apenas pastores',
      editTitle: 'Editar perfil',
      bioPlaceholder: 'Biografia curta (máx. 140 caracteres)',
      profileColor: 'Tom do avatar',
      saveChanges: 'Salvar alterações',
      checkDataTitle: 'Verifique os dados',
      couldNotSave: 'Não foi possível salvar',
    },
    errors: {
      invalidEmail: 'Digite um e-mail do Google válido.',
      emptyName: 'Digite seu nome visível.',
      shortUsername: 'O @usuário precisa de pelo menos 3 caracteres.',
      usernameTakenLocal: (u) => `O usuário @${u} já está em uso neste dispositivo.`,
      usernameTaken: (u) => `O usuário @${u} já existe.`,
      shortMessage: 'Escreva pelo menos 5 caracteres.',
      emptyComment: 'Escreva um comentário.',
      signInFirst: 'Entre primeiro.',
      signInToSave: 'Entre em Perfil para salvar alterações.',
      signInToReact: 'Entre em Perfil para reagir.',
      signInToPost: 'Vincule sua conta em Perfil para publicar.',
      signInToSupport: 'Entre em Perfil para apoiar.',
      signInToComment: 'Entre em Perfil para comentar.',
      signInToReport: 'Entre para denunciar conteúdo.',
    },
  },
  fr: {
    tabs: { home: 'Accueil', videos: 'Vidéos', community: 'Communauté', profile: 'Profil' },
    common: {
      cancel: 'Annuler',
      save: 'Enregistrer',
      close: 'Fermer',
      ok: 'OK',
      remove: 'Retirer',
      share: 'Partager',
      open: 'Ouvrir',
      retry: 'Réessayer',
      accountRequiredTitle: 'Compte requis',
      accountRequiredMsg: 'Liez votre compte dans Profil pour garder vos favoris.',
      notNow: 'Plus tard',
      goToProfile: 'Aller au Profil',
      openErrorTitle: 'Impossible d’ouvrir',
      openErrorMsg: 'Veuillez réessayer.',
      shareErrorMsg: 'Impossible de partager.',
      language: 'Langue',
      chooseLanguage: 'Choisir la langue',
      palette: 'Thème',
    },
    themeNames: { oscuro: 'Sombre', claro: 'Clair' },
    home: {
      tagline: 'Un lieu de refuge',
      officialChannel: 'CHAÎNE OFFICIELLE',
      liveBadge: 'EN DIRECT',
      liveTitle: 'Diffusion en direct',
      liveSubtitle: 'En direct depuis MERS Chile',
      openYouTube: 'Voir sur YouTube',
      offlineTitle: 'Diffusion non connectée',
      offlineSubtitle: 'Aucun direct en cours actuellement',
      nextStreamHint: 'Mar & Jeu 20h00 · Dim 10h30',
      verseEyebrow: 'VERSET DU JOUR',
      verseFallbackText:
        'Connectez votre API autorisée RVR 1960 dans mersData.ts pour afficher le texte ici. En attendant, ouvrez le passage directement.',
      liked: 'Aimé',
      like: 'J’aime',
      favorite: 'Favori',
      pin: 'Épingler',
      read: 'Lire',
      broadcastTitle: 'Canal de diffusion',
      goToCommunity: 'Communauté',
      latestVideos: (n) => `${n} dernières vidéos`,
      seeAll: 'Tout voir',
      addressLabel: 'ADRESSE',
      directions: 'Itinéraire',
      openRouteIn: 'Ouvrir dans',
      schedulesTitle: 'Horaires',
      inPersonLabel: 'Culte',
      streamLabel: 'Direct',
      socialsTitle: 'Réseaux et streaming',
    },
    schedules: {
      sunday: 'Dimanche',
      sundayNote: 'Culte dominical',
      tuesday: 'Mardi',
      tuesdayNote: 'Culte en semaine',
      thursday: 'Jeudi',
      thursdayNote: 'Culte en semaine',
    },
    broadcastTags: { Anuncio: 'Annonce', Culto: 'Culte', Transmisión: 'Direct' },
    videos: {
      title: '7 dernières vidéos',
      liveFeed: 'Mis à jour via YouTube',
      offlineFallback: 'Mode hors ligne',
      openChannel: 'Ouvrir MERS Chile sur YouTube',
      saved: 'Enregistré',
      like: 'J’aime',
      favorite: 'Favori',
      pin: 'Épingler',
      liveNowBanner: 'Un direct est en cours sur Accueil',
    },
    categories: {
      peticion: 'Sujet de prière',
      agradecimiento: 'Message de gratitude',
      sanidad: 'Prière de guérison',
    },
    categoriesShort: {
      peticion: 'Prière',
      agradecimiento: 'Merci',
      sanidad: 'Guérison',
    },
    community: {
      title: 'Communauté',
      subtitle: 'Prière, gratitude et messages pour MERS',
      write: 'Écrire',
      all: 'Tout',
      emptyTitle: 'Aucun message ici',
      emptySub: 'Soyez le premier à partager un message.',
      anonymous: 'Anonyme',
      onlyPastors: 'Pasteurs uniquement',
      amen: 'Amen',
      commentPlaceholder: 'Écrire un mot d’encouragement...',
      modalTitle: 'Envoyer un message',
      messagePlaceholder: 'Écrivez votre prière, gratitude ou demande de guérison...',
      postAnonymous: 'Publier en anonyme',
      postPrivate: 'Visible uniquement des pasteurs',
      postPrivateHint: 'Recommandé pour les sujets personnels ou de santé',
      publish: 'Publier',
      deleteTitle: 'Supprimer le message',
      deleteMsg: 'Voulez-vous supprimer cette publication ?',
      deleteBtn: 'Supprimer',
      reportTitle: 'Signaler',
      reportMsg: 'Signaler ce message aux modérateurs ?',
      reportBtn: 'Signaler',
      reportThanksTitle: 'Merci',
      reportThanksMsg: 'Signalement enregistré localement.',
      couldNotPublish: 'Publication impossible',
      commentTitle: 'Commentaire',
      signInToComment: 'Liez votre compte dans Profil pour publier ou commenter.',
    },
    profile: {
      setupTitle: 'Votre profil MERS',
      setupSubtitle: 'Liez Google, ajoutez votre photo et gardez vos favoris.',
      cardLinkTitle: 'Lier un compte (test Expo Go)',
      cardLinkHint:
        'Enregistré localement dans Expo Go. Supabase + Development Build activera le vrai Google OAuth.',
      addPhoto: 'Ajouter photo',
      changePhoto: 'Changer photo',
      removePhoto: 'Retirer photo',
      permissionTitle: 'Autorisation requise',
      permissionMsg: 'Autorisez l’accès à vos photos pour choisir une image.',
      photoErrorMsg: 'Impossible de charger la photo.',
      emailPlaceholder: 'E-mail Google (ex: nom@gmail.com)',
      namePlaceholder: 'Nom affiché',
      usernamePlaceholder: 'Identifiant unique (ex: jean_mers)',
      continueGoogle: 'Continuer avec Google',
      savedAccounts: 'Comptes enregistrés sur ce téléphone',
      videosStat: 'Vidéos',
      versesStat: 'Versets',
      messagesStat: 'Messages',
      editProfile: 'Modifier le profil',
      switchAccount: 'Changer de compte',
      appearanceTitle: 'Langue et apparence',
      fontSizeTitle: 'Taille du texte',
      fontSizePreview: 'Voici à quoi ressemblera le texte dans l’application.',
      fontSizeLabels: {
        small: 'Petite',
        normal: 'Normale',
        large: 'Grande',
        xlarge: 'Très grande',
        xxlarge: 'Extra grande',
        hyper: 'Hypergrande',
      },
      pinnedTitle: 'Épinglés sur votre profil',
      favVideoLabel: 'VIDÉO FAVORITE',
      favVideoEmpty: 'Appuyez sur l’étoile d’une vidéo pour l’épingler ici.',
      favVerseLabel: 'VERSET FAVORI (RVR 1960)',
      favVerseEmpty: 'Épinglez le verset du jour sur Accueil.',
      tapToOpenYouTube: 'Toucher pour ouvrir sur YouTube',
      tabVideos: 'Vidéos',
      tabVerses: 'Versets',
      tabMessages: 'Messages',
      emptyVideos: 'Aucune vidéo aimée pour le moment.',
      emptyVerses: 'Aucun verset aimé pour le moment.',
      emptyMessages: 'Aucun message publié pour le moment.',
      privateNote: 'Privé · pasteurs uniquement',
      editTitle: 'Modifier le profil',
      bioPlaceholder: 'Courte bio (max. 140 caractères)',
      profileColor: 'Nuance de l’avatar',
      saveChanges: 'Enregistrer',
      checkDataTitle: 'Vérifiez les infos',
      couldNotSave: 'Échec de l’enregistrement',
    },
    errors: {
      invalidEmail: 'Entrez une adresse Google valide.',
      emptyName: 'Entrez votre nom.',
      shortUsername: 'Le @identifiant doit contenir au moins 3 caractères.',
      usernameTakenLocal: (u) => `@${u} est déjà utilisé sur cet appareil.`,
      usernameTaken: (u) => `@${u} existe déjà.`,
      shortMessage: 'Écrivez au moins 5 caractères.',
      emptyComment: 'Écrivez un commentaire.',
      signInFirst: 'Connectez-vous d’abord.',
      signInToSave: 'Connectez-vous dans Profil pour enregistrer.',
      signInToReact: 'Connectez-vous dans Profil pour réagir.',
      signInToPost: 'Liez votre compte dans Profil pour publier.',
      signInToSupport: 'Connectez-vous dans Profil pour soutenir.',
      signInToComment: 'Connectez-vous dans Profil pour commenter.',
      signInToReport: 'Connectez-vous pour signaler.',
    },
  },
};