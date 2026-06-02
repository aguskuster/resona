import type { Lang } from './types';

export type CountFn = (n: number) => string;

export interface Strings {
  appName: string;
  tagline: string;
  continue: string;
  save: string;
  saved: string;
  cancel: string;
  delete: string;
  edit: string;
  copy: string;
  copied: string;
  back: string;
  or: string;
  optional: string;
  today: string;

  signIn: string;
  signUp: string;
  welcomeBack: string;
  welcomeBackSub: string;
  createAccount: string;
  createAccountSub: string;
  name: string;
  namePh: string;
  email: string;
  emailPh: string;
  password: string;
  passwordPh: string;
  confirmPw: string;
  confirmPwPh: string;
  forgotPw: string;
  noAccount: string;
  haveAccount: string;
  continueGoogle: string;
  rememberPw: string;
  recover: string;
  recoverSub: string;
  sendLink: string;
  checkInbox: string;
  checkInboxSub: string;
  pwWeak: string;
  pwOk: string;
  pwGood: string;
  pwStrong: string;
  errEmail: string;
  errName: string;
  errPwShort: string;
  errPwMatch: string;
  errPwReq: string;
  errAuthInvalidCredentials: string;
  errAuthUserExists: string;
  errAuthRateLimit: string;
  errAuthWeakPassword: string;
  errAuthEmailNotConfirmed: string;
  errAuthGeneric: string;

  obWelcome: string;
  obTitle: string;
  obSub: string;
  obWrite: string;
  obWriteSub: string;
  obRecord: string;
  obRecordSub: string;
  obRole: string;
  obRolePh: string;
  obAbout: string;
  obAboutPh: string;
  obRecPrompt: string;
  obRecording: string;
  obTranscribing: string;
  obTranscribed: string;
  obTapToStart: string;
  obTapToStop: string;
  obFinish: string;
  obStep: string;

  myMeetings: string;
  meetingsCount: CountFn;
  newMeeting: string;
  searchPh: string;
  allTags: string;
  filterDate: string;
  sortRecent: string;
  emptyTitle: string;
  emptySub: string;
  emptyCta: string;
  noResults: string;
  clearFilters: string;

  nmTitle: string;
  nmSub: string;
  nmDrop: string;
  nmDropSub: string;
  nmContext: string;
  nmContextPh: string;
  nmContextHint: string;
  nmProcess: string;
  nmReplace: string;
  nmProcessing: string;
  nmProcessingSub: string;
  nmStep1: string;
  nmStep2: string;
  nmStep3: string;
  nmStep4: string;
  nmErrTitle: string;
  nmErrSub: string;
  nmRetry: string;
  nmRecordSoon: string;

  loadedOn: string;
  meetingDate: string;
  duration: string;
  youAre: string;
  clientData: string;
  saveContact: string;
  contactSaved: string;
  fName: string;
  fCompany: string;
  fRole: string;
  fEmail: string;
  fPhone: string;
  notDetected: string;
  summary: string;
  keyPoints: string;
  nextSteps: string;
  tags: string;
  addTag: string;
  transcript: string;
  showTranscript: string;
  hideTranscript: string;
  exportExcel: string;
  exportDoc: string;
  exporting: string;
  exported: string;
  copyFicha: string;
  deleteMeeting: string;
  deleteConfirm: string;
  deleteConfirmSub: string;
  sentPos: string;
  sentNeu: string;
  sentWarn: string;

  logsTitle: string;
  logsShow: string;
  logsHide: string;
  logsEmpty: string;
  logsTotal: string;
  logStepStarted: string;
  logStepMeetingLoaded: string;
  logStepAudioDownloaded: string;
  logStepWhisperDone: string;
  logStepTranscriptPersisted: string;
  logStepClaudeDone: string;
  logStepPersisted: string;
  logStepError: string;

  settings: string;
  personal: string;
  changePw: string;
  currentPw: string;
  newPw: string;
  yourProfile: string;
  yourProfileSub: string;
  rerecord: string;
  avatar: string;
  changeAvatar: string;
  logout: string;
  deleteAccount: string;
  dangerZone: string;
  accountUpdated: string;
  emailVerifyPending: string;
  pwUpdated: string;
  profileUpdated: string;
}

export const RESONA_I18N: Record<Lang, Strings> = {
  es: {
    appName: 'Resona',
    tagline: 'Tus reuniones, en limpio. Automáticamente.',
    continue: 'Continuar',
    save: 'Guardar',
    saved: 'Guardado',
    cancel: 'Cancelar',
    delete: 'Eliminar',
    edit: 'Editar',
    copy: 'Copiar',
    copied: 'Copiado al portapapeles',
    back: 'Volver',
    or: 'o',
    optional: 'opcional',
    today: 'hoy',

    signIn: 'Iniciar sesión',
    signUp: 'Crear cuenta',
    welcomeBack: 'Hola de nuevo',
    welcomeBackSub: 'Entrá para ver tus reuniones.',
    createAccount: 'Creá tu cuenta',
    createAccountSub: 'Empezá a ordenar tus reuniones en minutos.',
    name: 'Nombre',
    namePh: 'Tu nombre',
    email: 'Email',
    emailPh: 'vos@empresa.com',
    password: 'Contraseña',
    passwordPh: 'Mínimo 8 caracteres',
    confirmPw: 'Repetir contraseña',
    confirmPwPh: 'Repetí tu contraseña',
    forgotPw: '¿Olvidaste tu contraseña?',
    noAccount: '¿No tenés cuenta?',
    haveAccount: '¿Ya tenés cuenta?',
    continueGoogle: 'Continuar con Google',
    rememberPw: 'Me acordé, volver a entrar',
    recover: 'Recuperar contraseña',
    recoverSub: 'Ingresá tu email y te mandamos un link para reestablecerla.',
    sendLink: 'Enviar link',
    checkInbox: 'Revisá tu correo',
    checkInboxSub:
      'Si existe una cuenta con ese email, te llega un link para crear una nueva contraseña.',
    pwWeak: 'Débil',
    pwOk: 'Aceptable',
    pwGood: 'Buena',
    pwStrong: 'Fuerte',
    errEmail: 'Ingresá un email válido',
    errName: '¿Cómo te llamás?',
    errPwShort: 'Usá al menos 8 caracteres',
    errPwMatch: 'Las contraseñas no coinciden',
    errPwReq: 'Ingresá tu contraseña',
    errAuthInvalidCredentials: 'Email o contraseña incorrectos',
    errAuthUserExists: 'Ya hay una cuenta con ese email',
    errAuthRateLimit: 'Demasiados intentos. Esperá un minuto.',
    errAuthWeakPassword: 'La contraseña es muy débil',
    errAuthEmailNotConfirmed: 'Confirmá tu email antes de entrar',
    errAuthGeneric: 'Algo salió mal. Intentá de nuevo.',

    obWelcome: 'Bienvenido a Resona',
    obTitle: '¿Quién sos?',
    obSub:
      'Contanos quién sos y a qué te dedicás. Lo usamos para entender mejor el contexto de cada reunión que subas.',
    obWrite: 'Escribir',
    obWriteSub: 'Lo escribís vos mismo',
    obRecord: 'Grabar',
    obRecordSub: 'Lo contás y transcribimos',
    obRole: '¿A qué te dedicás?',
    obRolePh:
      'Vendedor de software, consultora de RR.HH., agente inmobiliario…',
    obAbout: 'Sobre vos',
    obAboutPh:
      'Soy Juan, vendo software de logística para pymes. Trabajo con operaciones y dueños de flotas.',
    obRecPrompt:
      'Tocá el micrófono y contanos, en una o dos frases, quién sos y a qué te dedicás.',
    obRecording: 'Grabando…',
    obTranscribing: 'Transcribiendo tu audio…',
    obTranscribed: 'Listo — revisá y editá el texto si hace falta.',
    obTapToStart: 'Tocá para grabar',
    obTapToStop: 'Tocá para terminar',
    obFinish: 'Listo, empezar a usar la app',
    obStep: 'Paso',

    myMeetings: 'Mis reuniones',
    meetingsCount: (n) => (n === 1 ? '1 reunión' : `${n} reuniones`),
    newMeeting: 'Nueva reunión',
    searchPh: 'Buscar por título, cliente o tag…',
    allTags: 'Todos los tags',
    filterDate: 'Fecha',
    sortRecent: 'Más recientes',
    emptyTitle: 'Subí tu primera reunión',
    emptySub:
      'Subí el audio de una reunión y Resona te devuelve una ficha ordenada con resumen, puntos clave y datos de contacto.',
    emptyCta: 'Subir audio',
    noResults: 'No encontramos reuniones con esos filtros.',
    clearFilters: 'Limpiar filtros',

    nmTitle: 'Nueva reunión',
    nmSub: 'Subí el audio de tu reunión. Aceptamos MP3, M4A y WAV.',
    nmDrop: 'Arrastrá tu audio acá',
    nmDropSub: 'o hacé clic para elegir un archivo',
    nmContext: 'Contexto',
    nmContextPh: 'Reunión con cliente nuevo del rubro logística…',
    nmContextHint:
      'Opcional. Una línea ayuda a que la ficha salga más precisa.',
    nmProcess: 'Procesar reunión',
    nmReplace: 'Cambiar archivo',
    nmProcessing: 'Procesando tu reunión',
    nmProcessingSub: 'Esto suele tardar menos de un minuto.',
    nmStep1: 'Transcribiendo el audio',
    nmStep2: 'Detectando datos del cliente',
    nmStep3: 'Armando puntos clave',
    nmStep4: 'Generando tags',
    nmErrTitle: 'No pudimos procesar el audio',
    nmErrSub:
      'Puede ser el formato o una conexión inestable. No te preocupes, tu archivo sigue acá.',
    nmRetry: 'Reintentar',
    nmRecordSoon: 'Grabar en vivo — próximamente',

    loadedOn: 'Cargada',
    meetingDate: 'Fecha de reunión',
    duration: 'Duración',
    youAre: 'Vos',
    clientData: 'Datos del cliente',
    saveContact: 'Guardar contacto',
    contactSaved: 'Contacto guardado',
    fName: 'Nombre',
    fCompany: 'Empresa',
    fRole: 'Cargo',
    fEmail: 'Email',
    fPhone: 'Teléfono',
    notDetected: 'No detectado',
    summary: 'Resumen',
    keyPoints: 'Puntos clave',
    nextSteps: 'Próximos pasos',
    tags: 'Tags',
    addTag: 'Agregar tag',
    transcript: 'Transcripción completa',
    showTranscript: 'Ver transcripción',
    hideTranscript: 'Ocultar transcripción',
    exportExcel: 'Exportar a Excel',
    exportDoc: 'Exportar a documento',
    exporting: 'Generando archivo…',
    exported: 'Archivo descargado',
    copyFicha: 'Copiar ficha',
    deleteMeeting: 'Eliminar reunión',
    deleteConfirm: '¿Eliminar esta reunión?',
    deleteConfirmSub:
      'Esta acción no se puede deshacer. Se borra la ficha y la transcripción.',
    sentPos: 'Positiva',
    sentNeu: 'Neutral',
    sentWarn: 'Necesita seguimiento',

    logsTitle: 'Logs de procesamiento',
    logsShow: 'Ver logs',
    logsHide: 'Ocultar logs',
    logsEmpty: 'Sin logs todavía.',
    logsTotal: 'Total',
    logStepStarted: 'Pipeline iniciado',
    logStepMeetingLoaded: 'Reunión cargada',
    logStepAudioDownloaded: 'Audio descargado',
    logStepWhisperDone: 'Transcripción completa',
    logStepTranscriptPersisted: 'Transcripción guardada',
    logStepClaudeDone: 'Extracción completa',
    logStepPersisted: 'Resultado persistido',
    logStepError: 'Error',

    settings: 'Cuenta y ajustes',
    personal: 'Datos personales',
    changePw: 'Cambiar contraseña',
    currentPw: 'Contraseña actual',
    newPw: 'Nueva contraseña',
    yourProfile: 'Tu perfil',
    yourProfileSub:
      'Así te presentamos en cada reunión. Editá el texto o regrabá tu audio.',
    rerecord: 'Regrabar audio',
    avatar: 'Foto de perfil',
    changeAvatar: 'Cambiar foto',
    logout: 'Cerrar sesión',
    deleteAccount: 'Eliminar cuenta',
    dangerZone: 'Zona de riesgo',
    accountUpdated: 'Datos actualizados',
    emailVerifyPending: 'Te mandamos un link al nuevo email para confirmar el cambio.',
    pwUpdated: 'Contraseña actualizada',
    profileUpdated: 'Perfil actualizado',
  },

  en: {
    appName: 'Resona',
    tagline: 'Your meetings, cleaned up. Automatically.',
    continue: 'Continue',
    save: 'Save',
    saved: 'Saved',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    copy: 'Copy',
    copied: 'Copied to clipboard',
    back: 'Back',
    or: 'or',
    optional: 'optional',
    today: 'today',

    signIn: 'Sign in',
    signUp: 'Sign up',
    welcomeBack: 'Welcome back',
    welcomeBackSub: 'Sign in to see your meetings.',
    createAccount: 'Create your account',
    createAccountSub: 'Start organizing your meetings in minutes.',
    name: 'Name',
    namePh: 'Your name',
    email: 'Email',
    emailPh: 'you@company.com',
    password: 'Password',
    passwordPh: 'At least 8 characters',
    confirmPw: 'Confirm password',
    confirmPwPh: 'Repeat your password',
    forgotPw: 'Forgot your password?',
    noAccount: "Don't have an account?",
    haveAccount: 'Already have an account?',
    continueGoogle: 'Continue with Google',
    rememberPw: 'I remember — back to sign in',
    recover: 'Reset password',
    recoverSub: "Enter your email and we'll send you a reset link.",
    sendLink: 'Send link',
    checkInbox: 'Check your inbox',
    checkInboxSub:
      "If an account exists for that email, you'll get a link to set a new password.",
    pwWeak: 'Weak',
    pwOk: 'Okay',
    pwGood: 'Good',
    pwStrong: 'Strong',
    errEmail: 'Enter a valid email',
    errName: "What's your name?",
    errPwShort: 'Use at least 8 characters',
    errPwMatch: "Passwords don't match",
    errPwReq: 'Enter your password',
    errAuthInvalidCredentials: 'Wrong email or password',
    errAuthUserExists: 'An account with that email already exists',
    errAuthRateLimit: 'Too many attempts. Wait a minute.',
    errAuthWeakPassword: 'Password is too weak',
    errAuthEmailNotConfirmed: 'Confirm your email before signing in',
    errAuthGeneric: 'Something went wrong. Try again.',

    obWelcome: 'Welcome to Resona',
    obTitle: 'Who are you?',
    obSub:
      'Tell us who you are and what you do. We use it to better understand the context of every meeting you upload.',
    obWrite: 'Write',
    obWriteSub: 'Type it yourself',
    obRecord: 'Record',
    obRecordSub: 'Say it, we transcribe',
    obRole: 'What do you do?',
    obRolePh: 'Software sales rep, HR consultant, real-estate agent…',
    obAbout: 'About you',
    obAboutPh:
      "I'm Juan, I sell logistics software to SMBs. I work with operations and fleet owners.",
    obRecPrompt:
      'Tap the mic and tell us, in a sentence or two, who you are and what you do.',
    obRecording: 'Recording…',
    obTranscribing: 'Transcribing your audio…',
    obTranscribed: 'Done — review and edit the text if needed.',
    obTapToStart: 'Tap to record',
    obTapToStop: 'Tap to finish',
    obFinish: 'Done, start using the app',
    obStep: 'Step',

    myMeetings: 'My meetings',
    meetingsCount: (n) => (n === 1 ? '1 meeting' : `${n} meetings`),
    newMeeting: 'New meeting',
    searchPh: 'Search by title, client or tag…',
    allTags: 'All tags',
    filterDate: 'Date',
    sortRecent: 'Most recent',
    emptyTitle: 'Upload your first meeting',
    emptySub:
      'Drop in a meeting recording and Resona gives you a tidy card with a summary, key points and contact details.',
    emptyCta: 'Upload audio',
    noResults: 'No meetings match those filters.',
    clearFilters: 'Clear filters',

    nmTitle: 'New meeting',
    nmSub: 'Upload your meeting audio. We accept MP3, M4A and WAV.',
    nmDrop: 'Drag your audio here',
    nmDropSub: 'or click to choose a file',
    nmContext: 'Context',
    nmContextPh: 'Meeting with a new client in logistics…',
    nmContextHint: 'Optional. One line helps the card come out more accurate.',
    nmProcess: 'Process meeting',
    nmReplace: 'Replace file',
    nmProcessing: 'Processing your meeting',
    nmProcessingSub: 'This usually takes less than a minute.',
    nmStep1: 'Transcribing the audio',
    nmStep2: 'Detecting client details',
    nmStep3: 'Building key points',
    nmStep4: 'Generating tags',
    nmErrTitle: "We couldn't process the audio",
    nmErrSub:
      "It might be the format or a flaky connection. Don't worry — your file is still here.",
    nmRetry: 'Try again',
    nmRecordSoon: 'Record live — coming soon',

    loadedOn: 'Uploaded',
    meetingDate: 'Meeting date',
    duration: 'Duration',
    youAre: 'You',
    clientData: 'Client details',
    saveContact: 'Save contact',
    contactSaved: 'Contact saved',
    fName: 'Name',
    fCompany: 'Company',
    fRole: 'Role',
    fEmail: 'Email',
    fPhone: 'Phone',
    notDetected: 'Not detected',
    summary: 'Summary',
    keyPoints: 'Key points',
    nextSteps: 'Next steps',
    tags: 'Tags',
    addTag: 'Add tag',
    transcript: 'Full transcript',
    showTranscript: 'Show transcript',
    hideTranscript: 'Hide transcript',
    exportExcel: 'Export to Excel',
    exportDoc: 'Export to document',
    exporting: 'Generating file…',
    exported: 'File downloaded',
    copyFicha: 'Copy card',
    deleteMeeting: 'Delete meeting',
    deleteConfirm: 'Delete this meeting?',
    deleteConfirmSub:
      "This can't be undone. The card and transcript will be removed.",
    sentPos: 'Positive',
    sentNeu: 'Neutral',
    sentWarn: 'Needs follow-up',

    logsTitle: 'Processing logs',
    logsShow: 'Show logs',
    logsHide: 'Hide logs',
    logsEmpty: 'No logs yet.',
    logsTotal: 'Total',
    logStepStarted: 'Pipeline started',
    logStepMeetingLoaded: 'Meeting loaded',
    logStepAudioDownloaded: 'Audio downloaded',
    logStepWhisperDone: 'Transcription complete',
    logStepTranscriptPersisted: 'Transcript saved',
    logStepClaudeDone: 'Extraction complete',
    logStepPersisted: 'Result persisted',
    logStepError: 'Error',

    settings: 'Account & settings',
    personal: 'Personal details',
    changePw: 'Change password',
    currentPw: 'Current password',
    newPw: 'New password',
    yourProfile: 'Your profile',
    yourProfileSub:
      'This is how we introduce you in each meeting. Edit the text or re-record your audio.',
    rerecord: 'Re-record audio',
    avatar: 'Profile photo',
    changeAvatar: 'Change photo',
    logout: 'Log out',
    deleteAccount: 'Delete account',
    dangerZone: 'Danger zone',
    accountUpdated: 'Details updated',
    emailVerifyPending: 'We sent a link to your new email to confirm the change.',
    pwUpdated: 'Password updated',
    profileUpdated: 'Profile updated',
  },
};

export const TAG_HUES = [265, 175, 28, 210, 330, 140, 48, 300];

export interface TagColor {
  bg: string;
  fg: string;
  line: string;
}

export function tagColor(label: string): TagColor {
  let h = 0;
  for (let i = 0; i < label.length; i++) h = (h * 31 + label.charCodeAt(i)) >>> 0;
  const hue = TAG_HUES[h % TAG_HUES.length];
  return {
    bg: `oklch(0.95 0.04 ${hue})`,
    fg: `oklch(0.42 0.12 ${hue})`,
    line: `oklch(0.88 0.06 ${hue})`,
  };
}
