# CODE AVEC JASON — WEB • IA • 3D • DATA

Site officiel de l'identité **CODE AVEC JASON**. Le logo central est la référence
visuelle principale du site et est intégré dans les zones emblème, signature
et pied de page.

## Structure
- `index.html` — page unique (hero monumental, interaction signature, expertises, contact)
- `css/style.css` — identité visuelle (noir profond, bleu `#00A2FF`, violet `#B300FF`)
- `js/main.js` — particules, lignes de code animées, navigation par accolades, terminal interactif
- `assets/favicon.png` — favicon
- `assets/logo-code-avec-jason.jpg` — **visuel officiel du logo** (portrait + accolades + signature). **À placer ici** pour que le site affiche correctement le logo, les OG tags et le pied de page.

## Assets manquants à ajouter
1. `assets/logo-code-avec-jason.jpg` — image fournie (bannière / logo officiel)
2. (optionnel) `assets/apple-touch-icon.png` — icône 180×180 pour iOS

Sans le logo, les balises `<img>` et les meta Open Graph restent cassées.

## Lancer
Ouvrir `index.html` dans un navigateur, ou servir le dossier.

Avec **PowerShell 7** (Windows) :
```powershell
Start-Process .\index.html
# ou un serveur local :
python -m http.server 8000
```

Sous Linux / macOS :
```bash
python3 -m http.server 8000
```

## Déploiement
GitHub Pages via le workflow `.github/workflows/deploy-pages.yml` (push sur `main`).
