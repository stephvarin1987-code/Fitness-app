# DESIGN.md — App Fitness (PWA FR/DE)

Source unique de vérité visuelle. Style : « soft UI » sombre, énergique sportif, d'après la référence validée par Stéphane (cartes en relief, dégradés orange → rouge → magenta, anneaux de progression). Thème sombre uniquement.

## Tokens couleur

| Token | Valeur | Usage |
|---|---|---|
| --bg | #26262A | Fond de page |
| --surface | #19191B | Cartes (relief : --sh-out) |
| --surface-2 | #131315 | Champs et pistes (en creux : --sh-in) |
| --raise | #2E2E33 | Boutons secondaires, pastilles |
| --text / --text-muted | #F4F4F5 / #9D9DA6 | Textes |
| --accent | #E8332A | Rouge, soulignements, états actifs |
| --orange / --magenta | #F59A1B / #A12F78 | Extrémités du dégradé |
| --grad | 135° orange → rouge → magenta | Boutons, anneaux, courbes, chiffres clés, navigation |
| --success / --warning | #22C55E / #F59E0B | Série validée, record / dépassement, alerte décharge |

## Typographie

- Titres, chiffres, boutons : Poppins (500 / 600 / 700 / 800). Texte : Inter variable.
- Polices auto-hébergées dans `fonts/` (licence OFL) : aucune requête vers Google Fonts (RGPD).
- Échelle : 12 / 14 / 16 / 20 / 30 / 40 px. Chiffres tabulaires.

## Espacements et formes

- Grille de 4 px. Rayons : 14 (champs, boutons), 24 (cartes), 999 (pastilles, barres).
- Gouttière mobile 16 px. Zone tactile minimale 48 px.
- Navigation : pilule flottante en dégradé, 6 onglets (Aujourd'hui, Programme, Nutrition, Corps, Progrès, Réglages) ; onglet actif = tuile claire. Verticale sur PC. Le matériel s'ouvre depuis Programme.

## Composants

- Boutons : principal (dégradé), secondaire (relief, texte orange), fantôme.
- Anneau de progression (`ring()`) : calories, macros, eau, séries validées de la séance. Dépassement > 110 % en orange d'alerte.
- Carte en relief, champ en creux, pastille cochable (dégradé si active).
- Saisie de série : charge, reps, RPE, validation vert.
- Courbes : trait en dégradé, axe proportionnel au temps.

## Effets

| Élément | Effet | Durée |
|---|---|---|
| Série validée | Pulse de la coche | 200 ms |
| Anneau / barre | Remplissage animé | 500 ms |
| Changement d'onglet | Fondu | 150 ms |

`prefers-reduced-motion` : animations désactivées.

## Accessibilité

- Contraste AA sur fond sombre. Libellés FR/DE sans largeur fixe.
- Unités métriques (kg, cm).
