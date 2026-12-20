# NOESIS · Atelier de psychologie

**Français · Gratuit · Hors ligne · Licence MIT**

NOESIS aide les étudiants en psychologie à passer d’une question de recherche à un protocole, à explorer des données et à relire un article de manière critique. Tout fonctionne dans le navigateur, sans compte ni installation de dépendances.

[**Télécharger NOESIS au format ZIP**](https://github.com/BobSheap/noesis-psy/archive/refs/heads/main.zip) · [Signaler un problème](https://github.com/BobSheap/noesis-psy/issues) · [Contribuer](CONTRIBUTING.md)

Décompresse l’archive, puis ouvre **index.html** dans un navigateur moderne. Garde les fichiers ensemble. Sur mobile, utilise un navigateur qui autorise les scripts locaux ou sers le dossier depuis un serveur web statique.

![NOESIS — exploration de la sagesse et des changements de jugement à partir de scores simulés](preview.png)

## Un premier TD en cinq minutes

1. **Statistiques** — Observe les 12 paires fictives. Remplace la dernière ligne par `5;100`. Pourquoi Pearson et Spearman ne changent-ils pas de la même façon ? Clique sur Exemple pour réinitialiser.
2. **Expérience** — Essaie les douze essais du défi des couleurs. Utilise toujours le même mode de réponse. Compare les médianes et le nombre de bonnes réponses.
3. **Protocole** — Charge l’exemple sur le rappel de mots. Repère les choix qui restent à justifier et exporte ton protocole en Markdown.
4. **Lectures** — Saisis une référence, son DOI éventuel, la méthode, les résultats et les limites. Retrouve une fiche par mot-clé et exporte la synthèse en texte brut.

## Analyser ses scores

Colle deux colonnes depuis un tableur ou importe un fichier UTF-8 de 500 ko au maximum. Une ligne par observation, sans en-tête, séparateur point-virgule ou tabulation, décimales avec point ou virgule.

```text
1,5;75
2,1;50
3,2;50
4,5;0
```

- De 2 à 5 000 paires. Valeurs absolues de 10⁻¹⁰ à 10¹² ou zéro, sans notation scientifique. Les lignes vides sont ignorées. Une paire incomplète bloque le calcul.
- Les exemples sont inventés. Le fichier CSV exporté conserve les nombres. Le résumé exporté contient des valeurs arrondies et les noms des axes.
- L’écart-type utilise n − 1. Spearman est la corrélation de Pearson des rangs moyens. Une série constante donne N/D. La droite orange est l’ajustement des moindres carrés de Y sur X. Les points superposés sont agrandis.
- Pas de test de significativité, d’imputation ni d’inférence causale. Contrôle les valeurs extrêmes et la précision des données avant interprétation.

## Démonstration de Stroop

Six essais congruents et six incongruents, dans un ordre aléatoire. La différence correspond à la médiane des temps corrects incongruents moins la médiane des temps corrects congruents. Sans bonne réponse dans l’une des conditions, cette différence reste indisponible. Changer d’onglet interrompt la tâche. Le chronométrage dépend du navigateur et du périphérique.

Cette démonstration originale est inspirée du [paradigme de Stroop](https://doi.org/10.1037/h0054651). Elle n’est pas étalonnée et ne permet aucune conclusion clinique.

## Confidentialité et sauvegardes

Le code ne transmet aucune donnée à un serveur. Suivre un lien DOI ouvre un site tiers. Le protocole et les fiches enregistrées utilisent le stockage local du navigateur, qui peut être indisponible ou effacé, notamment en navigation privée. Les scores et essais sont temporaires.

Utilise **Mes fichiers → Sauvegarder** avant de déplacer le dossier, de changer de navigateur ou de mettre à jour NOESIS. Restaure le JSON depuis le même menu. La restauration remplace les fiches et le protocole. Les sauvegardes sont en clair. N’utilise que des exemples anonymes et ne dépose jamais de données de participants sur GitHub.

## Développement

HTML, CSS et JavaScript sans dépendance d’exécution. Avec Node.js 20 ou plus récent, lance `node --test stats.test.js`. Les fonctions statistiques sont dans `stats.js`, les interactions dans `app.js`. Voir la [licence MIT](LICENSE).

Projet étudiant indépendant. Première version développée avec l’aide de Codex.
