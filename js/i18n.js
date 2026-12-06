// Textes de l'interface en français et en allemand.
export const STR = {
  fr: {
    app: 'Fitness',
    nav_home: "Aujourd'hui", nav_program: 'Programme', nav_equipment: 'Matériel', nav_body: 'Corps', nav_settings: 'Réglages',
    save: 'Enregistrer', saved: 'Enregistré', delete: 'Supprimer', cancel: 'Annuler', add: 'Ajouter', back: 'Retour',
    confirm_delete: 'Supprimer définitivement ?',
    // Accueil
    setup_title: 'Pour démarrer',
    step_profile: 'Compléter ton profil', step_equipment: 'Indiquer ton matériel', step_program: 'Créer ton programme',
    next_workout: 'Prochaine séance', start: 'Démarrer', resume: 'Reprendre la séance', in_progress: 'Séance en cours',
    exercises: 'exercices', week: 'Cette semaine', sessions: 'séances', cardio_min: 'min de cardio', weight: 'Poids', last_weight: 'Dernier poids',
    history: 'Historique', no_history: 'Aucune séance pour le moment.', workout: 'Musculation', cardio: 'Cardio',
    // Profil
    profile: 'Profil', language: 'Langue', height: 'Taille (cm)', birthdate: 'Date de naissance', sex: 'Sexe',
    male: 'Homme', female: 'Femme', level: 'Niveau', beginner: 'Débutant', intermediate: 'Intermédiaire', advanced: 'Avancé',
    days_week: "Jours d'entraînement par semaine", session_min: "Durée d'une séance (min)",
    goal: 'Objectif', goal_recomp: 'Muscle sec + perte de gras', goal_lean: 'Prise de muscle sec', goal_cut: 'Perte de gras', goal_general: 'Forme générale',
    target_weight: 'Poids cible (kg)',
    // Matériel
    equip_title: 'Matériel', equip_places: 'Lieux', equip_intro: "Coche ce que tu as à disposition. Le poids du corps est toujours disponible.",
    place_name: 'Nom du lieu', add_place: 'Ajouter un lieu', preset_home: 'Maison', preset_gym: 'Salle', preset_outdoor: 'Extérieur',
    active_place: 'Lieu actif', use_place: 'Utiliser ce lieu', db_step: 'Plus petit pas de charge des haltères (kg)',
    no_place: "Ajoute d'abord un lieu (maison, salle, extérieur).",
    // Programme
    prog_title: 'Programme', create_program: 'Créer un programme', template: 'Type de programme', days_count: 'Jours par semaine',
    place: 'Lieu', generate: 'Générer', sets: 'Séries', reps: 'Reps', rep_min: 'Reps min', rep_max: 'Reps max', rest_s: 'Repos (s)', seconds: 'sec',
    replace: 'Remplacer', remove: 'Retirer', add_exercise: 'Ajouter un exercice', choose: 'Choisir…',
    start_this: 'Démarrer cette séance', delete_program: 'Supprimer ce programme', new_program: 'Nouveau programme',
    no_program: "Aucun programme pour l'instant.", tpl_fullbody: 'Full body', tpl_ul: 'Haut / Bas', tpl_ppl: 'Push / Pull / Legs',
    cardio_tip: 'Cardio conseillé : 2 à 3 séances par semaine de 30 à 40 min à allure modérée, pour la perte de gras. Note-les dans l\'onglet Aujourd\'hui.',
    prog_place: 'Généré pour', need_place: "Crée d'abord un lieu dans l'onglet Matériel.",
    // Séance
    add_set: 'Ajouter une série', remove_set: 'Retirer la dernière', kg: 'kg', rpe: 'RPE', done: 'Valider',
    finish: 'Terminer la séance', cancel_workout: 'Annuler la séance', rest: 'Repos', rest_skip: 'Passer', rest_over: 'Repos terminé',
    suggestion: 'Suggestion', last_time: 'Dernière fois', record: 'Record !', felt: 'Ressenti (1 à 5)', notes: 'Notes',
    workout_saved: 'Séance enregistrée', no_sets: 'Valide au moins une série.', need_reps: 'Indique les répétitions.', added_kg: '+kg',
    // Cardio
    add_cardio: 'Ajouter du cardio', cardio_type: 'Type', duration_min: 'Durée (min)', distance_km: 'Distance (km)', hr_avg: 'FC moyenne (bpm)',
    cardio_saved: 'Cardio enregistré',
    // Corps
    body_title: 'Corps', date: 'Date', weight_kg: 'Poids (kg)', bodyfat: 'Masse grasse (%)', waist: 'Tour de taille (cm)', hips: 'Hanches (cm)',
    chest: 'Poitrine (cm)', arm: 'Bras (cm)', thigh: 'Cuisse (cm)', body_saved: 'Mesure enregistrée', need_value: 'Renseigne au moins une valeur.',
    trend: 'Évolution du poids', measures: 'Mesures',
    // Réglages
    settings_title: 'Réglages', backup: 'Sauvegarde', storage_note: "Tes données restent sur cet appareil. Exporte-les régulièrement pour les sauvegarder ou les transférer vers un autre appareil.",
    export: 'Exporter mes données', import: 'Importer un fichier', import_ok: 'Données importées', import_err: 'Fichier invalide',
    reset: 'Effacer toutes les données', confirm_reset: 'Effacer toutes les données de cet appareil ? Cette action est définitive.',
    install: 'Installer l\'app', install_ios: 'iPhone : Partager, puis « Sur l\'écran d\'accueil ».', install_android: 'Android : menu ⋮, puis « Installer l\'application ».',
    install_pc: 'PC : icône d\'installation dans la barre d\'adresse.',
    error: 'Une erreur est survenue.',
  },
  de: {
    app: 'Fitness',
    nav_home: 'Heute', nav_program: 'Programm', nav_equipment: 'Ausrüstung', nav_body: 'Körper', nav_settings: 'Einstellungen',
    save: 'Speichern', saved: 'Gespeichert', delete: 'Löschen', cancel: 'Abbrechen', add: 'Hinzufügen', back: 'Zurück',
    confirm_delete: 'Endgültig löschen?',
    setup_title: 'Erste Schritte',
    step_profile: 'Profil ausfüllen', step_equipment: 'Ausrüstung angeben', step_program: 'Programm erstellen',
    next_workout: 'Nächstes Training', start: 'Starten', resume: 'Training fortsetzen', in_progress: 'Training läuft',
    exercises: 'Übungen', week: 'Diese Woche', sessions: 'Trainings', cardio_min: 'Min. Cardio', weight: 'Gewicht', last_weight: 'Letztes Gewicht',
    history: 'Verlauf', no_history: 'Noch keine Trainings.', workout: 'Krafttraining', cardio: 'Cardio',
    profile: 'Profil', language: 'Sprache', height: 'Größe (cm)', birthdate: 'Geburtsdatum', sex: 'Geschlecht',
    male: 'Männlich', female: 'Weiblich', level: 'Niveau', beginner: 'Anfänger', intermediate: 'Fortgeschritten', advanced: 'Experte',
    days_week: 'Trainingstage pro Woche', session_min: 'Dauer pro Training (Min.)',
    goal: 'Ziel', goal_recomp: 'Definierter Muskelaufbau + Fettabbau', goal_lean: 'Definierter Muskelaufbau', goal_cut: 'Fettabbau', goal_general: 'Allgemeine Fitness',
    target_weight: 'Zielgewicht (kg)',
    equip_title: 'Ausrüstung', equip_places: 'Orte', equip_intro: 'Kreuze an, was du zur Verfügung hast. Das Körpergewicht ist immer verfügbar.',
    place_name: 'Name des Ortes', add_place: 'Ort hinzufügen', preset_home: 'Zuhause', preset_gym: 'Fitnessstudio', preset_outdoor: 'Draußen',
    active_place: 'Aktiver Ort', use_place: 'Diesen Ort verwenden', db_step: 'Kleinste Hantel-Gewichtsstufe (kg)',
    no_place: 'Füge zuerst einen Ort hinzu (Zuhause, Studio, draußen).',
    prog_title: 'Programm', create_program: 'Programm erstellen', template: 'Programmtyp', days_count: 'Tage pro Woche',
    place: 'Ort', generate: 'Erstellen', sets: 'Sätze', reps: 'Wdh.', rep_min: 'Wdh. min.', rep_max: 'Wdh. max.', rest_s: 'Pause (s)', seconds: 'Sek.',
    replace: 'Ersetzen', remove: 'Entfernen', add_exercise: 'Übung hinzufügen', choose: 'Auswählen…',
    start_this: 'Dieses Training starten', delete_program: 'Programm löschen', new_program: 'Neues Programm',
    no_program: 'Noch kein Programm.', tpl_fullbody: 'Ganzkörper', tpl_ul: 'Oben / Unten', tpl_ppl: 'Push / Pull / Legs',
    cardio_tip: 'Cardio-Empfehlung: 2–3 Einheiten pro Woche à 30–40 Min. mit moderater Intensität für den Fettabbau. Trage sie im Tab „Heute“ ein.',
    prog_place: 'Erstellt für', need_place: 'Lege zuerst im Tab „Ausrüstung“ einen Ort an.',
    add_set: 'Satz hinzufügen', remove_set: 'Letzten Satz entfernen', kg: 'kg', rpe: 'RPE', done: 'Bestätigen',
    finish: 'Training beenden', cancel_workout: 'Training abbrechen', rest: 'Pause', rest_skip: 'Überspringen', rest_over: 'Pause beendet',
    suggestion: 'Vorschlag', last_time: 'Letztes Mal', record: 'Rekord!', felt: 'Befinden (1–5)', notes: 'Notizen',
    workout_saved: 'Training gespeichert', no_sets: 'Bestätige mindestens einen Satz.', need_reps: 'Gib die Wiederholungen an.', added_kg: '+kg',
    add_cardio: 'Cardio hinzufügen', cardio_type: 'Art', duration_min: 'Dauer (Min.)', distance_km: 'Distanz (km)', hr_avg: 'Ø Herzfrequenz (bpm)',
    cardio_saved: 'Cardio gespeichert',
    body_title: 'Körper', date: 'Datum', weight_kg: 'Gewicht (kg)', bodyfat: 'Körperfett (%)', waist: 'Taillenumfang (cm)', hips: 'Hüfte (cm)',
    chest: 'Brust (cm)', arm: 'Arm (cm)', thigh: 'Oberschenkel (cm)', body_saved: 'Messung gespeichert', need_value: 'Gib mindestens einen Wert an.',
    trend: 'Gewichtsverlauf', measures: 'Messungen',
    settings_title: 'Einstellungen', backup: 'Datensicherung', storage_note: 'Deine Daten bleiben auf diesem Gerät. Exportiere sie regelmäßig zur Sicherung oder für die Übertragung auf ein anderes Gerät.',
    export: 'Daten exportieren', import: 'Datei importieren', import_ok: 'Daten importiert', import_err: 'Ungültige Datei',
    reset: 'Alle Daten löschen', confirm_reset: 'Alle Daten auf diesem Gerät löschen? Das kann nicht rückgängig gemacht werden.',
    install: 'App installieren', install_ios: 'iPhone: Teilen, dann „Zum Home-Bildschirm“.', install_android: 'Android: Menü ⋮, dann „App installieren“.',
    install_pc: 'PC: Installationssymbol in der Adressleiste.',
    error: 'Es ist ein Fehler aufgetreten.',
  },
};

let lang = 'fr';
export const setLang = (l) => { lang = l === 'de' ? 'de' : 'fr'; document.documentElement.lang = lang; };
export const getLang = () => lang;
export const t = (k) => STR[lang][k] ?? STR.fr[k] ?? k;
// Texte d'un objet {fr, de} (ou chaîne telle quelle)
export const tr = (o) => (o && typeof o === 'object' ? (o[lang] ?? o.fr) : (o ?? ''));
export const detectLang = () => ((navigator.language || 'fr').toLowerCase().startsWith('de') ? 'de' : 'fr');
