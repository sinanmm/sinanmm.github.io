# Nilu & Nanu's Little Love World ❤️

The "I love you" flower blooms first, exactly as it always has. Then a small hand-drawn museum opens, made for Nilu, with love from Nanu.

## Add your photos

1. Put JPG, JPEG, PNG or WebP files in `public/photos/`.
2. Commit and push. The build finds them by itself, makes small fast copies and hangs them in the museum.

Photos already in `public/images/` are used too. Photos hang in file name order, so `01.jpg`, `02.jpg` and so on lets you choose the order. The website gets resized copies without location data; the original files stay in this repository.

## Change the words

Everything written in the museum is in `src/config.js`: captions, questions, bubbles, the letter, the games, the last room, and how the two characters look. To give one photo its own caption, add it to `photoCaptions`:

```js
export const photoCaptions = { 'IMG_1408.JPG': 'Your caption' };
```

## Use your own song

The music is original and is made by the browser, so there is no file to download. To play a song of your own instead, save it as `public/music/romantic.mp3`.

## Run it

```bash
npm install
```

```bash
npm run dev
```

`npm run build` makes the finished site in `dist/`. Vercel does this by itself on every push.

## Privacy

This website is public. Anyone with the link can open it and see the photos, and anyone can see the original photos while this repository is public. Search engines are asked not to list the site, but that is a request and not a lock. For real privacy, make the repository private and turn on Deployment Protection in Vercel.

## Where things are

| Path | What it is |
| --- | --- |
| `public/flower/index.html` | The original flower animation, unchanged |
| `src/config.js` | All the words and settings |
| `src/world/`, `src/art/` | The museum, the couple and the cats |
| `src/ui/`, `src/games/`, `src/audio/` | Menus, last room, mini-games and music |
| `build/media.js` | Finds and resizes the photos |
