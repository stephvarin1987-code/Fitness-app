# DATA-MODEL.md — App Fitness

**Stockage local** : IndexedDB dans le navigateur de chaque appareil (aucun serveur, aucun compte). Les magasins sont : `kv` (profil, réglages, séance en cours), `equipment`, `programs`, `workouts`, `cardio`, `body`. Magasins `food` (aliments perso), `meals` (repas), `water` (eau, 1 ligne par jour), `recovery` (check-in, 1 ligne par jour, id = date) ajoutés (DB v3). Magasin `photos` ajouté (photos de progression réduites à 1280 px, incluses dans l'export JSON). Sauvegarde et transfert par export/import JSON. Chaque personne qui utilise l'app a ses propres données. Les tables ci-dessous décrivent les champs ; `user_id` n'existe pas en local.

État de l'étape 2 : profil, matériel, programmes, séances, cardio et corps sont faits. Suivi de progression fait (onglet Progrès : courbe par exercice, volume par muscle, courbes du corps, photos). Nutrition (objectifs calculés, repas, eau, base de ~65 aliments FR/DE + aliments perso) et récupération (sommeil, fatigue, courbatures, FC repos, alerte de décharge) faits : onglet Nutrition, carte Récupération dans Corps, courbes dans Progrès. Le matériel s'ouvre depuis l'onglet Programme.

## Profil et objectifs

- **profiles** : id, user_id, langue (fr/de), date_naissance, sexe, taille_cm, niveau (débutant/intermédiaire/avancé), jours_dispo (tableau), durée_séance_min.
- **goals** : user_id, type (prise_muscle_sec / perte_gras / forme), poids_cible_kg, date_cible, actif.

## Matériel

- **equipment_catalog** : id, code, nom_fr, nom_de, catégorie (poids_libres, machines, cardio, accessoires), paramétrable (plage de charges oui/non).
- **equipment_profiles** : id, user_id, nom (Maison, Salle, Extérieur), actif.
- **equipment_profile_items** : equipment_profile_id, equipment_id, charge_min, charge_max, pas_charge.

## Exercices et programmes

- **exercises** : id, nom_fr, nom_de, muscle_principal, muscles_secondaires, schéma (poussée, tirage, jambes, gainage, cardio), niveau, instructions_fr/de, créé_par (système ou user_id).
- **exercise_equipment** : exercise_id, equipment_id, alternative_de (exercice de remplacement). Un exercice est proposé seulement si le matériel du profil actif le permet.
- **program_templates** : id, nom, split (PPL, upper/lower, full body), jours_par_semaine, objectif, niveau.
- **programs** : id, user_id, template_id (nullable pour programme libre), equipment_profile_id, date_début, actif.
- **program_days** : id, program_id, ordre, nom.
- **program_exercises** : id, program_day_id, exercise_id, séries, reps_min, reps_max, repos_s, rpe_cible, ordre.

## Séances réalisées

- **workouts** : id, user_id, program_day_id (nullable), date, durée_min, ressenti (1 à 5), notes.
- **workout_sets** : id, workout_id, exercise_id, n°_série, charge_kg, reps, rpe, record (booléen calculé).
- **cardio_sessions** : id, user_id, date, type, durée_min, distance_km, fc_moyenne, fc_max.

## Nutrition

- **nutrition_targets** : user_id, calories, protéines_g, glucides_g, lipides_g, eau_ml, date_effet. Calculés d'après poids, objectif et activité, modifiables à la main.
- **foods** : id, nom_fr, nom_de, kcal_100g, protéines, glucides, lipides, créé_par.
- **meal_logs** : id, user_id, date, repas (petit-déj, déjeuner, dîner, collation), food_id, quantité_g.
- **water_logs** : user_id, date, quantité_ml.

## Corps et récupération

- **body_measurements** : user_id, date, poids_kg, masse_grasse_pct, tour_taille, tour_hanches, tour_poitrine, tour_bras, tour_cuisse.
- **progress_photos** : user_id, date, angle, chemin_stockage (fichier privé).
- **recovery_logs** : user_id, date, sommeil_h, qualité_sommeil (1 à 5), fatigue (1 à 5), douleurs (zone + niveau), fc_repos.

## Règles

- Le matériel du profil actif filtre les exercices proposés et déclenche les remplacements.
- Surcharge progressive : l'app propose la charge ou les répétitions suivantes d'après la dernière séance.
- Fatigue élevée sur plusieurs jours : suggestion de séance allégée ou de décharge.
- Photos et santé : stockage privé, aucune donnée lisible par un autre utilisateur.
