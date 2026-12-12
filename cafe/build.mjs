import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const projects = JSON.parse(await readFile('projects.json', 'utf8'));
const escape = (value) => value.replace(/[&<>"']/g, (character) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

async function page(route, title, content) {
  const folder = new URL(`./dist/${route}`, import.meta.url);
  await mkdir(folder, { recursive: true });
  await writeFile(new URL('index.html', folder), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)} | Aadi Padhiar</title>
  <link rel="stylesheet" href="/assets/styles/cafe.css">
</head>
<body>${content}</body>
</html>`);
}

const cafePage = `
<main class="street-preview">
  <figure>
    <img src="/assets/backgrounds/main-street.png" width="352" height="208"
      alt="A leafy pixel-art street with a blue-awning café between a flower shop and a bakery.">
    <canvas width="352" height="208" aria-hidden="true"></canvas>
    <figcaption class="visually-hidden">Cozy Town artwork by Spaceyyy. Café Theme and Restaurant Theme by CraftPix.</figcaption>
  </figure>
  <audio class="street-music" src="/assets/audio/music/cafe-theme.mp3" preload="none" loop hidden></audio>
  <audio class="cafe-music" src="/assets/audio/music/restaurant-theme.mp3" preload="none" loop hidden></audio>
  <div class="street-controls" hidden>
    <p class="street-move">Move with WASD or the arrow keys</p>
    <button type="button" class="street-action" hidden><kbd>E</kbd> <span>Talk to the barista</span></button>
  </div>
  <div class="street-fade" aria-hidden="true"></div>
  <dialog class="street-dialogue" aria-labelledby="street-speaker" aria-describedby="street-line">
    <div class="street-dialogue-copy">
      <p id="street-speaker">Barista</p>
      <p id="street-line">Hey, welcome to Aadi’s Portfolio Café! I was just about to put the kettle on.</p>
    </div>
    <div class="order-menu" hidden>
      <ul>${projects.map((project) => `
        <li><a href="/projects/${escape(project.slug)}/">${escape(project.name)}</a></li>`).join('')}
      </ul>
      <p id="order-keys">↑ ↓ Choose · Enter Confirm · Esc Back</p>
    </div>
    <form method="dialog">
      <button autofocus><kbd>E</kbd> <span>Continue</span></button>
    </form>
  </dialog>
</main>
<script type="module" src="/src/main.js"></script>`;

await page('', 'Portfolio Café', cafePage);
await page('sprite-cafe/', 'Portfolio Café', cafePage);

function detail(content) {
  return `<main class="detail"><a class="back" href="/?return=register">Back to the café</a>${content}</main>`;
}

for (const project of projects) {
  const links = Object.entries(project.links ?? {}).map(([label, url]) =>
    `<li><a href="${escape(url)}">${escape(label)}</a></li>`).join('');
  await page(`projects/${project.slug}/`, project.name, detail(`
    <p class="category">${escape(project.category)}</p>
    <h1>${escape(project.name)}</h1>
    <p class="intro">${escape(project.summary)}</p>
    ${project.demo ? `<video controls playsinline preload="metadata" src="${escape(project.demo)}" aria-label="${escape(project.name)} demo"></video>` : project.screenshot ? `<img src="${escape(project.screenshot)}" alt="${escape(project.screenshotAlt ?? project.name)}">` : ''}
    <p>${escape(project.description)}</p>
    ${links ? `<h2>Source code</h2><ul>${links}</ul>` : ''}
  `));
}

await page('about/', 'About', detail(`
  <h1>Behind the counter</h1>
  <p class="intro">I’m Aadi Padhiar, a software development student building Android and web apps and exploring game development.</p>
  <p><a href="https://github.com/AadiPadhiar">Find me on GitHub</a></p>
  <p>Pixel art by Spaceyyy. Café Theme and Restaurant Theme by CraftPix.</p>
`));

await cp('assets', 'dist/assets', { recursive: true });
await cp('src', 'dist/src', { recursive: true });
