// Données statiques : matériel, muscles, exercices, cardio, modèles de programmes.
// Le poids du corps est toujours disponible (eq = []).

export const EQUIP_CATS = {
  free:     { fr: 'Poids libres', de: 'Freihanteln' },
  access:   { fr: 'Accessoires', de: 'Zubehör' },
  machines: { fr: 'Machines', de: 'Maschinen' },
  cardio:   { fr: 'Cardio', de: 'Cardio' },
};

export const EQUIPMENT = [
  { code: 'dumbbells',  cat: 'free',     fr: 'Haltères', de: 'Kurzhanteln' },
  { code: 'barbell',    cat: 'free',     fr: 'Barre et disques', de: 'Langhantel mit Scheiben' },
  { code: 'kettlebell', cat: 'free',     fr: 'Kettlebell', de: 'Kettlebell' },
  { code: 'bench',      cat: 'free',     fr: 'Banc', de: 'Hantelbank' },
  { code: 'rack',       cat: 'free',     fr: 'Rack / cage à squat', de: 'Kniebeugenständer' },
  { code: 'pullup_bar', cat: 'access',   fr: 'Barre de traction', de: 'Klimmzugstange' },
  { code: 'dip_station',cat: 'access',   fr: 'Barres à dips', de: 'Dip-Station' },
  { code: 'bands',      cat: 'access',   fr: 'Élastiques', de: 'Widerstandsbänder' },
  { code: 'cable',      cat: 'machines', fr: 'Poulie', de: 'Kabelzug' },
  { code: 'lat_machine',cat: 'machines', fr: 'Tirage vertical', de: 'Latzug-Maschine' },
  { code: 'leg_press',  cat: 'machines', fr: 'Presse à cuisses', de: 'Beinpresse' },
  { code: 'treadmill',  cat: 'cardio',   fr: 'Tapis de course', de: 'Laufband' },
  { code: 'bike',       cat: 'cardio',   fr: 'Vélo', de: 'Fahrrad / Ergometer' },
  { code: 'rower',      cat: 'cardio',   fr: 'Rameur', de: 'Rudergerät' },
  { code: 'rope',       cat: 'cardio',   fr: 'Corde à sauter', de: 'Springseil' },
];

export const MUSCLES = {
  chest:      { fr: 'Pectoraux', de: 'Brust' },
  back:       { fr: 'Dos', de: 'Rücken' },
  shoulders:  { fr: 'Épaules', de: 'Schultern' },
  biceps:     { fr: 'Biceps', de: 'Bizeps' },
  triceps:    { fr: 'Triceps', de: 'Trizeps' },
  quads:      { fr: 'Quadriceps', de: 'Quadrizeps' },
  hamstrings: { fr: 'Ischio-jambiers', de: 'Beinbeuger' },
  glutes:     { fr: 'Fessiers', de: 'Gesäß' },
  calves:     { fr: 'Mollets', de: 'Waden' },
  core:       { fr: 'Abdominaux', de: 'Rumpf' },
};

// [id, nom FR, nom DE, muscle, type (c = polyarticulaire, i = isolation), matériel requis, durée (secondes)]
const LIST = [
  // Pectoraux
  ['bench_press', 'Développé couché barre', 'Langhantel-Bankdrücken', 'chest', 'c', ['barbell', 'bench']],
  ['db_bench', 'Développé couché haltères', 'Kurzhantel-Bankdrücken', 'chest', 'c', ['dumbbells', 'bench']],
  ['incline_db_press', 'Développé incliné haltères', 'Schrägbankdrücken Kurzhanteln', 'chest', 'c', ['dumbbells', 'bench']],
  ['floor_press', 'Développé au sol haltères', 'Bodenpressen Kurzhanteln', 'chest', 'c', ['dumbbells']],
  ['pushup', 'Pompes', 'Liegestütze', 'chest', 'c', []],
  ['pushup_feet', 'Pompes pieds surélevés', 'Liegestütze Füße erhöht', 'chest', 'c', ['bench']],
  ['band_chest_press', 'Développé avec élastique', 'Brustpresse mit Band', 'chest', 'i', ['bands']],
  ['dips', 'Dips', 'Dips', 'chest', 'c', ['dip_station']],
  ['cable_fly', 'Écarté à la poulie', 'Fliegende am Kabelzug', 'chest', 'i', ['cable']],
  ['db_fly', 'Écarté haltères', 'Fliegende Kurzhanteln', 'chest', 'i', ['dumbbells', 'bench']],
  // Épaules
  ['ohp', 'Développé militaire barre', 'Langhantel-Schulterdrücken', 'shoulders', 'c', ['barbell']],
  ['db_press', 'Développé épaules haltères', 'Kurzhantel-Schulterdrücken', 'shoulders', 'c', ['dumbbells']],
  ['band_press', 'Développé épaules élastique', 'Schulterdrücken mit Band', 'shoulders', 'c', ['bands']],
  ['pike_pushup', 'Pompes en piqué', 'Pike-Liegestütze', 'shoulders', 'c', []],
  ['lateral_raise', 'Élévations latérales haltères', 'Seitheben Kurzhanteln', 'shoulders', 'i', ['dumbbells']],
  ['cable_lateral', 'Élévations latérales poulie', 'Seitheben am Kabel', 'shoulders', 'i', ['cable']],
  ['band_lateral', 'Élévations latérales élastique', 'Seitheben mit Band', 'shoulders', 'i', ['bands']],
  ['face_pull', 'Face pull poulie', 'Face Pull am Kabel', 'shoulders', 'i', ['cable']],
  ['band_face_pull', 'Face pull élastique', 'Face Pull mit Band', 'shoulders', 'i', ['bands']],
  // Triceps
  ['triceps_pushdown', 'Extension triceps poulie', 'Trizepsdrücken am Kabel', 'triceps', 'i', ['cable']],
  ['db_overhead_ext', 'Extension triceps haltère', 'Trizepsstrecken Kurzhantel', 'triceps', 'i', ['dumbbells']],
  ['band_pushdown', 'Extension triceps élastique', 'Trizepsdrücken mit Band', 'triceps', 'i', ['bands']],
  ['bench_dips', 'Dips sur banc', 'Bank-Dips', 'triceps', 'i', ['bench']],
  ['close_pushup', 'Pompes serrées', 'Enge Liegestütze', 'triceps', 'i', []],
  // Dos
  ['pullup', 'Tractions', 'Klimmzüge', 'back', 'c', ['pullup_bar']],
  ['chinup', 'Tractions en supination', 'Klimmzüge im Untergriff', 'back', 'c', ['pullup_bar']],
  ['lat_pulldown', 'Tirage vertical', 'Latzug', 'back', 'c', ['lat_machine']],
  ['band_pulldown', 'Tirage vertical élastique', 'Latzug mit Band', 'back', 'c', ['bands', 'pullup_bar']],
  ['barbell_row', 'Rowing barre', 'Langhantelrudern', 'back', 'c', ['barbell']],
  ['db_row', 'Rowing haltère un bras', 'Einarmiges Kurzhantelrudern', 'back', 'c', ['dumbbells']],
  ['cable_row', 'Tirage horizontal poulie', 'Rudern am Kabel', 'back', 'c', ['cable']],
  ['band_row', 'Tirage horizontal élastique', 'Rudern mit Band', 'back', 'c', ['bands']],
  ['superman', 'Superman', 'Superman', 'back', 'i', []],
  // Biceps
  ['barbell_curl', 'Curl barre', 'Langhantelcurls', 'biceps', 'i', ['barbell']],
  ['db_curl', 'Curl haltères', 'Kurzhantelcurls', 'biceps', 'i', ['dumbbells']],
  ['hammer_curl', 'Curl marteau', 'Hammercurls', 'biceps', 'i', ['dumbbells']],
  ['cable_curl', 'Curl poulie', 'Kabelcurls', 'biceps', 'i', ['cable']],
  ['band_curl', 'Curl élastique', 'Curls mit Band', 'biceps', 'i', ['bands']],
  // Quadriceps
  ['back_squat', 'Squat barre', 'Kniebeuge mit Langhantel', 'quads', 'c', ['barbell', 'rack']],
  ['leg_press_ex', 'Presse à cuisses', 'Beinpresse', 'quads', 'c', ['leg_press']],
  ['goblet_db', 'Goblet squat haltère', 'Goblet-Kniebeuge Kurzhantel', 'quads', 'c', ['dumbbells']],
  ['goblet_kb', 'Goblet squat kettlebell', 'Goblet-Kniebeuge Kettlebell', 'quads', 'c', ['kettlebell']],
  ['band_squat', 'Squat avec élastique', 'Kniebeuge mit Band', 'quads', 'c', ['bands']],
  ['bw_squat', 'Squat poids du corps', 'Kniebeuge Körpergewicht', 'quads', 'c', []],
  ['bulgarian_db', 'Squat bulgare haltères', 'Bulgarian Split Squat Kurzhanteln', 'quads', 'c', ['dumbbells', 'bench']],
  ['bulgarian_bw', 'Squat bulgare poids du corps', 'Bulgarian Split Squat Körpergewicht', 'quads', 'c', ['bench']],
  ['db_lunge', 'Fentes haltères', 'Ausfallschritte Kurzhanteln', 'quads', 'c', ['dumbbells']],
  ['bw_lunge', 'Fentes poids du corps', 'Ausfallschritte Körpergewicht', 'quads', 'c', []],
  // Ischio-jambiers
  ['rdl_barbell', 'Soulevé de terre roumain barre', 'Rumänisches Kreuzheben Langhantel', 'hamstrings', 'c', ['barbell']],
  ['rdl_db', 'Soulevé de terre roumain haltères', 'Rumänisches Kreuzheben Kurzhanteln', 'hamstrings', 'c', ['dumbbells']],
  ['rdl_kb', 'Soulevé de terre roumain kettlebell', 'Rumänisches Kreuzheben Kettlebell', 'hamstrings', 'c', ['kettlebell']],
  ['single_leg_rdl', 'Soulevé de terre unipodal', 'Einbeiniges Kreuzheben', 'hamstrings', 'c', []],
  // Fessiers
  ['hip_thrust_barbell', 'Hip thrust barre', 'Hip Thrust Langhantel', 'glutes', 'c', ['barbell', 'bench']],
  ['hip_thrust_db', 'Hip thrust haltère', 'Hip Thrust Kurzhantel', 'glutes', 'c', ['dumbbells', 'bench']],
  ['kb_swing', 'Swing kettlebell', 'Kettlebell-Swing', 'glutes', 'c', ['kettlebell']],
  ['glute_bridge', 'Pont fessier', 'Glute Bridge', 'glutes', 'i', []],
  // Mollets
  ['calf_raise_db', 'Mollets debout haltères', 'Wadenheben Kurzhanteln', 'calves', 'i', ['dumbbells']],
  ['calf_raise_bw', 'Mollets debout poids du corps', 'Wadenheben Körpergewicht', 'calves', 'i', []],
  // Abdominaux (time = durée en secondes)
  ['hanging_leg_raise', 'Relevé de jambes suspendu', 'Hängendes Beinheben', 'core', 'i', ['pullup_bar']],
  ['cable_crunch', 'Crunch à la poulie', 'Crunch am Kabel', 'core', 'i', ['cable']],
  ['leg_raise', 'Relevé de jambes au sol', 'Beinheben am Boden', 'core', 'i', []],
  ['dead_bug', 'Dead bug', 'Dead Bug', 'core', 'i', []],
  ['russian_twist', 'Rotations russes', 'Russian Twist', 'core', 'i', []],
  ['plank', 'Gainage', 'Unterarmstütz', 'core', 'i', [], true],
];

export const EX = Object.fromEntries(
  LIST.map(([id, fr, de, m, type, eq, time]) => [id, { id, name: { fr, de }, m, type, eq, time: !!time }])
);

// Types de cardio (journal de séance)
export const CARDIO = [
  { id: 'walk',         name: { fr: 'Marche', de: 'Gehen' } },
  { id: 'incline_walk', name: { fr: 'Marche inclinée', de: 'Gehen mit Steigung' } },
  { id: 'run',          name: { fr: 'Course', de: 'Laufen' } },
  { id: 'bike',         name: { fr: 'Vélo', de: 'Radfahren' } },
  { id: 'rower',        name: { fr: 'Rameur', de: 'Rudern' } },
  { id: 'rope',         name: { fr: 'Corde à sauter', de: 'Seilspringen' } },
  { id: 'hiit',         name: { fr: 'HIIT poids du corps', de: 'HIIT Körpergewicht' } },
];

// Créneaux : listes d'exercices par ordre de préférence.
// Le générateur prend le premier exercice faisable avec le matériel du lieu.
export const SLOTS = {
  PUSH_H:    ['bench_press', 'db_bench', 'floor_press', 'pushup_feet', 'pushup'],
  PUSH_H2:   ['incline_db_press', 'dips', 'pushup_feet', 'floor_press', 'pushup', 'band_chest_press'],
  PUSH_V:    ['ohp', 'db_press', 'band_press', 'pike_pushup'],
  LAT_RAISE: ['lateral_raise', 'cable_lateral', 'band_lateral'],
  TRI:       ['triceps_pushdown', 'db_overhead_ext', 'band_pushdown', 'bench_dips', 'close_pushup'],
  PULL_V:    ['pullup', 'lat_pulldown', 'chinup', 'band_pulldown', 'db_row', 'band_row', 'superman'],
  PULL_H:    ['barbell_row', 'cable_row', 'db_row', 'band_row', 'superman'],
  REAR:      ['face_pull', 'band_face_pull'],
  BICEPS:    ['barbell_curl', 'db_curl', 'hammer_curl', 'cable_curl', 'band_curl'],
  SQUAT:     ['back_squat', 'leg_press_ex', 'goblet_db', 'goblet_kb', 'band_squat', 'bw_squat'],
  HINGE:     ['rdl_barbell', 'rdl_db', 'rdl_kb', 'single_leg_rdl'],
  LUNGE:     ['bulgarian_db', 'db_lunge', 'bulgarian_bw', 'bw_lunge'],
  GLUTE:     ['hip_thrust_barbell', 'hip_thrust_db', 'kb_swing', 'glute_bridge'],
  CALF:      ['calf_raise_db', 'calf_raise_bw'],
  CORE:      ['hanging_leg_raise', 'cable_crunch', 'leg_raise', 'dead_bug', 'plank'],
  CORE2:     ['plank', 'dead_bug', 'russian_twist', 'leg_raise'],
};

// Modèles de programmes (split reconnus). `allowed` = nombre de jours possibles par semaine.
export const TEMPLATES = {
  fullbody: {
    name: { fr: 'Full body', de: 'Ganzkörper' },
    allowed: [2, 3, 4],
    days: [
      { name: { fr: 'Full body A', de: 'Ganzkörper A' }, slots: ['SQUAT', 'PUSH_H', 'PULL_H', 'LAT_RAISE', 'CORE'] },
      { name: { fr: 'Full body B', de: 'Ganzkörper B' }, slots: ['HINGE', 'PUSH_V', 'PULL_V', 'BICEPS', 'CORE2'] },
      { name: { fr: 'Full body C', de: 'Ganzkörper C' }, slots: ['LUNGE', 'PUSH_H2', 'PULL_H', 'GLUTE', 'TRI', 'CALF'] },
    ],
  },
  upper_lower: {
    name: { fr: 'Haut / Bas', de: 'Oben / Unten' },
    allowed: [4],
    days: [
      { name: { fr: 'Haut 1', de: 'Oben 1' }, slots: ['PUSH_H', 'PULL_V', 'PUSH_V', 'PULL_H', 'BICEPS', 'TRI'] },
      { name: { fr: 'Bas 1', de: 'Unten 1' }, slots: ['SQUAT', 'HINGE', 'LUNGE', 'CALF', 'CORE'] },
      { name: { fr: 'Haut 2', de: 'Oben 2' }, slots: ['PUSH_H2', 'PULL_V', 'LAT_RAISE', 'REAR', 'TRI', 'BICEPS'] },
      { name: { fr: 'Bas 2', de: 'Unten 2' }, slots: ['HINGE', 'SQUAT', 'GLUTE', 'CALF', 'CORE2'] },
    ],
  },
  ppl: {
    name: { fr: 'Push / Pull / Legs', de: 'Push / Pull / Legs' },
    allowed: [3, 6],
    days: [
      { name: { fr: 'Push', de: 'Push' }, slots: ['PUSH_H', 'PUSH_V', 'PUSH_H2', 'LAT_RAISE', 'TRI'] },
      { name: { fr: 'Pull', de: 'Pull' }, slots: ['PULL_V', 'PULL_H', 'REAR', 'BICEPS', 'CORE2'] },
      { name: { fr: 'Legs', de: 'Legs' }, slots: ['SQUAT', 'HINGE', 'LUNGE', 'CALF', 'CORE'] },
    ],
  },
};
