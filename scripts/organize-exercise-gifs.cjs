const fs = require('node:fs');
const path = require('node:path');

const backend = path.resolve(__dirname, '..');
const metadata = path.join(backend, 'assets', 'exercises', 'exercises.json');
const sourceVideos =
  process.env.EXERCISE_VIDEOS_DIR ||
  path.join(backend, 'vendor', 'exercises-dataset', 'videos');
const destination = path.join(backend, 'exercises');
const categories = {
  cardio: 'cardio',
  'upper legs': 'pierna',
  'lower legs': 'pierna',
  waist: 'abdomen',
  back: 'espalda',
  chest: 'pecho',
  shoulders: 'hombro',
  'upper arms': 'brazo',
  'lower arms': 'antebrazo',
  neck: 'cuello',
};

if (!fs.existsSync(sourceVideos)) {
  console.error(
    `No se encontró la carpeta de videos: ${sourceVideos}\n` +
      'Define EXERCISE_VIDEOS_DIR o coloca los GIF originales en vendor/exercises-dataset/videos.',
  );
  process.exit(1);
}

const catalog = JSON.parse(fs.readFileSync(metadata, 'utf8'));
const filenames = fs
  .readdirSync(sourceVideos)
  .filter((filename) => /\.gif$/i.test(filename));
const available = new Set(filenames);
const index = Object.create(null);

for (const exercise of catalog) {
  const filename = exercise.gif;
  if (!filename) continue;
  if (!available.has(filename)) throw new Error(`Falta el GIF ${filename}`);
  const category = categories[exercise.body_part] ?? 'otros';
  if (index[filename] && index[filename] !== category) {
    throw new Error(`Categorías incompatibles para ${filename}`);
  }
  index[filename] = category;
}

for (const filename of filenames) {
  const category = index[filename] ?? 'otros';
  index[filename] = category;
  const folder = path.join(destination, category);
  fs.mkdirSync(folder, { recursive: true });
  fs.copyFileSync(
    path.join(sourceVideos, filename),
    path.join(folder, filename),
    fs.constants.COPYFILE_FICLONE,
  );
}

const manifest = path.join(destination, 'index.json');
fs.writeFileSync(manifest + '.tmp', JSON.stringify(index, null, 2) + '\n');
fs.renameSync(manifest + '.tmp', manifest);
console.log(
  `${filenames.length} GIF organizados en ${new Set(Object.values(index)).size} categorías`,
);
