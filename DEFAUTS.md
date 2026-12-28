# Ce qui n'allait pas, et ce que j'ai fait

| # | Le problème | La correction |
|---|---|---|
| 1 | Pas de vrai noir : le fond violet et le soleil orange éclairaient toute la pièce au vidéoprojecteur | Fond noir, le mur ne montre que des traits de lumière |
| 2 | Le gros soleil à points mangeait le perso | 5 décors au choix, toujours sombres derrière sa tête |
| 3 | Aucun halo : lampes, yeux et lasers avaient l'air collés | Vrai halo calculé sur toute l'image |
| 4 | Projecteurs = triangles plats aux bords nets | Faisceaux avec volume, poussière et chorégraphies |
| 5 | Lasers des yeux = gros aplats blancs qui cachaient le visage | Cœur fin et brûlant, lueur douce autour |
| 6 | La fumée montrait des bords de carrés | Fumée refaite, sans bord, et brume dans la salle |
| 7 | Foule = quelques silhouettes plates | Foule en 3D, éclairée par la scène, qui saute en rythme |
| 8 | Lumière plate sur le perso, veste qui faisait plastique | Contre-jours forts, visage moins éclairé, veste plus mate |
| 9 | Le décor ne suivait que le temps, pas les graves ni les aigus | 64 bandes de son pilotent le mur, la cabine et les lumières |
| 10 | Mur de briques cartoon quand il casse l'écran | Mur noir : il sort vraiment de l'image projetée |
| 11 | Boutons posés sur le visuel en permanence | Ils disparaissent quand la souris ne bouge plus |
| 12 | Ne marchait pas sans internet | Tout est dans le dossier `lib/` |
| 13 | N'entendait que le micro ou un fichier | Version ordi : elle écoute le son du Mac |

## Ajouté après avoir regardé les autres logiciels

| Ce que font les outils de pro | Ce que l'app fait maintenant |
|---|---|
| Une fenêtre pour le public, une autre pour les commandes (Synesthesia) | Régie à part (touche P, Cmd+R sur Mac) : le public ne voit plus un seul bouton |
| Pads et boutons d'un contrôleur (Resolume, Synesthesia) | MIDI (touche M) : tu cliques une commande, tu touches un pad, c'est relié |
| Taper le tempo et le recaler (Resolume) | T pour taper, R pour recaler, A pour revenir en automatique ; suit aussi l'horloge MIDI |
| Le logo de l'artiste dans les visuels (Synesthesia) | Glisse une image : elle passe sur le mur et sur la cabine |

## Pas fait, ou pas vérifié

- Le perso est toujours le même modèle, avec une meilleure matière et une meilleure lumière. Pas de nouveau modèle Blender avec squelette.
- L'écoute du son du Mac est testée avec un son envoyé dans l'app, pas encore avec Spotify ou un logiciel de DJ.
- Le MIDI est testé avec un contrôleur simulé, pas avec un vrai.
- Pas testé sur un vidéoprojecteur.
