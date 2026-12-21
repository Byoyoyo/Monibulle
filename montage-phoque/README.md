# Monibulle · Le phoque en scaphandre · V4

Branche de montage de la leçon. Le seul fichier mis à jour sur le site est `videos/phoque.mp4`.

Le plan large entre 9 et 17 secondes montre des battements alternés à partir des hanches, la flexion des palmes, l’impulsion verticale, l’arrêt du palmage et la descente sur l’expiration. Le gros plan et le ralenti de la V3 sont conservés à partir de la reprise du plan d’origine. La hauteur du buste et la fréquence des battements illustrent le mouvement. Ce ne sont pas des objectifs de performance.

## Refaire le montage

Dans une copie de travail jetable de cette branche, à la racine du dépôt, disposer de Node.js, de FFmpeg avec libx264 et de ffprobe. Utiliser le MP4 **V3** comme entrée. Pour ne pas écraser le fichier V4, réaliser le rendu dans un sous-dossier temporaire.

```bash
mkdir -p essai-phoque/videos
git show 6c4ee875909cecce226d1b7aa49e7b4b0490939e:videos/phoque.mp4 > essai-phoque/videos/phoque.mp4
cd essai-phoque
node ../montage-phoque/rendu.js
ffprobe -v error -show_entries stream=codec_name,width,height,nb_frames,duration sortie.mp4
```

Le rendu assemble 1 290 images à 30 images/s en 1 080 × 1 080 et copie le son AAC sans réencodage. La sortie reste locale. La légende, les repères de temps et la fiche élève sont inchangés. Le fichier `impulsion.jpg` montre le haut de la remontée du buste à 13,95 secondes.
