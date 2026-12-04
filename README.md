# Portfolio — Arthur Reymond

Portfolio personnel d'un étudiant de 3e année de BUT Informatique (IUT2 Grenoble, parcours Réalisation d'applications), en recherche de stage du 22 mars au 25 juin 2027.

**En ligne :** https://areywaterlou.github.io/portfolio-Reymond-Arthur/

## Contenu
Présentation, compétences (cliquables, elles filtrent les projets), parcours, projets filtrables par domaine avec fiches détaillées, contact (e-mail, téléphone, CV, GitHub, LinkedIn). Il n'y a pas de formulaire : le contact se fait par e-mail ou téléphone.

## Technologies
HTML5, CSS3, JavaScript sans framework, hébergement GitHub Pages.

## Structure
```
index.html        page unique
css/styles.css    styles
js/main.js        modales, filtres, navigation (aucun script inline)
assets/           images, icônes, CV
```

## Sécurité et bonnes pratiques
- Politique de sécurité du contenu (CSP) en balise `<meta>` : scripts uniquement depuis le site lui-même, pas de script ni de style inline, pas de formulaire, pas d'objets embarqués.
- Liens externes en `rel="noopener noreferrer"`.
- Aucun cookie, aucun traceur, aucune donnée collectée.
- Modales accessibles : focus piégé, fermeture à Échap, retour du focus à la carte d'origine.

## Licence
MIT.
