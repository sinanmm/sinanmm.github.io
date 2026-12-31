// Finds the couple's photographs at build time, makes small web versions of them,
// and exposes the list to the app as `virtual:media`.
import { createHash } from 'node:crypto';
import { promises as fs, existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const WIDTHS = [480, 1080, 1800]; // framed on the wall, fullscreen on a phone, fullscreen on a desktop
const IS_PHOTO = /\.(jpe?g|png|webp)$/i;
const ID = 'virtual:media';
const RECIPE = 'v1';

export default function media({ photoDirs, music }) {
  let root, cacheDir, isBuild;
  const abs = (p) => path.resolve(root, p);

  async function processPhoto(file) {
    const buf = await fs.readFile(file);
    const hash = createHash('sha1').update(RECIPE).update(buf).digest('hex').slice(0, 12);
    const metaFile = path.join(cacheDir, `${hash}.json`);
    if (existsSync(metaFile)) return JSON.parse(await fs.readFile(metaFile, 'utf8'));

    // rotate() applies the phone's orientation flag. sharp drops EXIF/location data from its output.
    const upright = await sharp(buf, { failOn: 'none' }).rotate().toBuffer({ resolveWithObject: true });
    const { width, height } = upright.info;
    const sizes = [];
    for (const w of WIDTHS) {
      const width_ = Math.min(w, width);
      if (sizes.some((s) => s.w === width_)) continue;
      const name = `${hash}-${width_}.webp`;
      await sharp(upright.data).resize({ width: width_ }).webp({ quality: w > 1080 ? 76 : 80 }).toFile(path.join(cacheDir, name));
      sizes.push({ w: width_, name });
    }
    const blur = await sharp(upright.data).resize({ width: 20 }).webp({ quality: 40 }).toBuffer();
    const meta = { id: hash, width, height, sizes, blur: `data:image/webp;base64,${blur.toString('base64')}` };
    await fs.writeFile(metaFile, JSON.stringify(meta));
    return meta;
  }

  async function collect(warn) {
    await fs.mkdir(cacheDir, { recursive: true });
    const photos = [];
    const seen = new Set();
    for (const dir of photoDirs) {
      if (!existsSync(abs(dir))) continue;
      const names = (await fs.readdir(abs(dir))).filter((n) => IS_PHOTO.test(n) && !n.startsWith('.'));
      names.sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
      for (const name of names) {
        try {
          const meta = await processPhoto(path.join(abs(dir), name));
          if (seen.has(meta.id)) continue; // the same picture in both folders
          seen.add(meta.id);
          photos.push({ ...meta, file: name });
        } catch (err) {
          warn(`Skipping photo ${dir}/${name}: ${err.message}`);
        }
      }
    }
    return photos;
  }

  const toManifest = (photos) =>
    photos.map(({ id, file, width, height, sizes, blur }) => ({
      id, file, width, height, blur,
      sizes: sizes.map((s) => ({ w: s.w, url: `/memories/${s.name}` })),
    }));

  return {
    name: 'little-love-media',
    configResolved(c) {
      root = c.root;
      isBuild = c.command === 'build';
      cacheDir = path.resolve(root, 'node_modules/.cache/little-love-media');
    },
    resolveId: (id) => (id === ID ? `\0${ID}` : null),
    async load(id) {
      if (id !== `\0${ID}`) return null;
      const photos = await collect((m) => this.warn(m));
      if (isBuild) {
        for (const p of photos)
          for (const s of p.sizes)
            this.emitFile({ type: 'asset', fileName: `memories/${s.name}`, source: await fs.readFile(path.join(cacheDir, s.name)) });
        this.info(`${photos.length} photograph(s) framed for the museum`);
      }
      const musicUrl = existsSync(abs(music)) ? '/' + path.relative('public', music).split(path.sep).join('/') : null;
      return `export const photos = ${JSON.stringify(toManifest(photos))};\nexport const musicUrl = ${JSON.stringify(musicUrl)};`;
    },
    async writeBundle({ dir }) {
      const skip = new Set(photoDirs.map(abs));
      await fs.cp(abs('public'), dir, {
        recursive: true,
        filter: (src) => !skip.has(path.resolve(src)) && path.basename(src) !== '.gitkeep',
      });
    },
    configureServer(server) {
      server.middlewares.use('/memories', async (req, res, next) => {
        const file = path.join(cacheDir, path.basename(req.url.split('?')[0]));
        if (!existsSync(file)) return next();
        res.setHeader('Content-Type', 'image/webp');
        res.end(await fs.readFile(file));
      });
      const watched = [...photoDirs.map(abs), abs(path.dirname(music))];
      server.watcher.add(watched);
      server.watcher.on('all', (event, file) => {
        if (event === 'change' || !watched.some((d) => file.startsWith(d))) return;
        const mod = server.moduleGraph.getModuleById(`\0${ID}`);
        if (mod) server.moduleGraph.invalidateModule(mod);
        server.ws.send({ type: 'full-reload' });
      });
    },
  };
}
