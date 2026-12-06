# DESIGN.md — App Fitness (PWA FR/DE)

Source unique de vérité visuelle. Style : énergique sportif. Accent : rouge. Thème clair et sombre selon l'appareil.

## Tokens couleur

| Token | Clair | Sombre | Usage |
|---|---|---|---|
| --bg | #F6F6F7 | #0E0E10 | Fond de page |
| --surface | #FFFFFF | #18181B | Cartes |
| --surface-2 | #ECECEE | #232327 | Champs, zones secondaires |
| --text | #111114 | #F4F4F5 | Texte principal |
| --text-muted | #6B6B73 | #A1A1AA | Texte secondaire |
| --accent | #E5231B | #FF3B30 | Actions principales, progression |
| --accent-ink | #FFFFFF | #FFFFFF | Texte sur accent |
| --success | #16A34A | #22C55E | Record battu, objectif atteint |
| --warning | #D97706 | #F59E0B | Fatigue élevée |
| --border | #DEDEE2 | #2E2E33 | Séparateurs |

Bascule via `@media (prefers-color-scheme: dark)`.

## Typographie

- Titres et chiffres clés : Barlow Condensed (600 / 700, majuscules possibles).
- Texte : Inter (variable, 400 à 700).
- Polices auto-hébergées dans `fonts/` (licence OFL) : aucune requête vers Google Fonts (RGPD).
- Échelle : 12 / 14 / 16 / 20 / 28 / 40 px.
- Chiffres tabulaires (`font-variant-numeric: tabular-nums`) pour charges, répétitions, calories.

## Espacements et formes

- Grille de 4 px : 4 / 8 / 12 / 16 / 24 / 32.
- Rayons : 8 (champs), 16 (cartes), 999 (pastilles).
- Gouttière mobile : 16 px. Zone tactile minimale : 48 px.
- Navigation basse mobile (5 onglets), latérale sur PC.

## Composants

- Bouton principal (accent, plein), secondaire (contour), fantôme.
- Carte d'exercice : nom, dernière charge, record.
- Saisie de série : charge, répétitions, RPE, boutons +/−, validation en un tap.
- Minuteur de repos flottant.
- Sélecteur de matériel : pastilles cochables par catégorie.
- Jauge macros (protéines, glucides, lipides) et anneau calories.
- Graphique de tendance (poids, charges, mensurations).
- Curseur fatigue / sommeil (1 à 5).
- Pastille « Record » (success).

## Effets

| Élément | Effet | Durée |
|---|---|---|
| Série validée | Coche + léger pulse accent | 200 ms |
| Record battu | Pastille qui apparaît + confettis légers | 600 ms |
| Anneau calories | Remplissage animé | 500 ms |
| Changement d'onglet | Fondu | 150 ms |

Respecter `prefers-reduced-motion` : désactiver confettis et pulses.

## Accessibilité

- Contraste AA minimum partout, y compris l'accent sur fond.
- Libellés FR/DE sans largeur fixe (l'allemand est plus long).
- Unités métriques (kg, cm).
