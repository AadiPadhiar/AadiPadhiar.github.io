import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';

const projects = JSON.parse(await readFile('projects.json', 'utf8'));
const escape = (value) => value.replace(/[&<>"']/g, (character) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);

async function page(route, title, content, portfolio = false) {
  const folder = new URL(`./dist/${route}`, import.meta.url);
  await mkdir(folder, { recursive: true });
  await writeFile(new URL('index.html', folder), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(title)} | Aadi Padhiar</title>
  <link rel="stylesheet" href="/assets/styles/cafe.css">
  ${portfolio ? '<link rel="stylesheet" href="/assets/styles/portfolio.css">' : ''}
</head>
<body>${content}</body>
</html>`);
}

const cafePage = `
<script>
  // Choose the backdrop before the browser can paint the street.
  if (new URLSearchParams(location.search).get('return') === 'register') {
    document.documentElement.classList.add('loading-register');
  }
</script>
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
        <li><a href="/about/">Talk about the owner</a></li>
      </ul>
      <p id="order-keys">↑ ↓ Choose · E / Enter Confirm · Esc Back</p>
    </div>
    <form method="dialog">
      <button autofocus><kbd>E</kbd> <span>Continue</span></button>
    </form>
  </dialog>
</main>
<script type="module" src="/src/main.js"></script>`;

await page('', 'Portfolio Café', cafePage);
await page('sprite-cafe/', 'Portfolio Café', cafePage);

function detail(content, ticket = 'Meet the owner') {
  return `<main class="detail">
  <div class="masthead"><a class="cafe-return" href="/?return=register"><kbd>Esc</kbd> Back to ordering</a>
  <strong class="brand"><i aria-hidden="true"></i>Portfolio Caf&#233;</strong>
  <span class="ticket">${ticket}</span></div>
  ${content}
  <footer><span aria-hidden="true"></span>Aadi Padhiar &middot; Portfolio Caf&#233;</footer>
</main>
<script type="module" src="/src/portfolio-navigation.js"></script>`;
}

const projectList = `
  <section class="about-projects" aria-labelledby="about-projects-title">
    <h2 id="about-projects-title">Projects</h2>
    <ul class="project-index">
      ${projects.map((project) => `
        <li><a href="/projects/${escape(project.slug)}/">
          <span><strong>${escape(project.name)}</strong><small>${escape(project.category)}</small></span>
          <p>${escape(project.summary)}</p>
          <span aria-hidden="true">↗</span>
        </a></li>`).join('')}
    </ul>
  </section>`;

function projectVisual(project) {
  if (project.screenshots) {
    return `<figure class="case-figure phone-figure"><div class="phone-pair">
      ${project.screenshots.map(({ src, alt, width, height }) => `<img src="${escape(src)}" alt="${escape(alt)}" width="${width}" height="${height}">`).join('')}
    </div><figcaption>${escape(project.caption)}</figcaption></figure>`;
  }
  if (project.slug === 'corkboard') {
    return `<figure class="case-figure">
      <div class="corkboard-crop">
        <img src="/assets/screenshots/corkboard-home.png" width="2548" height="1321"
          alt="Corkboard’s homepage invites visitors to browse local tasks or log in.">
      </div>
      <figcaption>Corkboard’s home page gives visitors a starting point for finding work in their community.</figcaption>
    </figure>`;
  }
  if (project.screenshot) {
    return `<figure class="case-figure game-figure">
      <img src="${escape(project.screenshot)}" alt="${escape(project.screenshotAlt)}" width="${project.screenshotWidth}" height="${project.screenshotHeight}">
      <figcaption>${escape(project.caption)}</figcaption>
    </figure>`;
  }
  return "";
}

function taskDiagram() {
  return `<figure class="case-figure api-figure">
    <div class="api-diagram">
      <div class="api-node"><strong>React client</strong><span>Browse or edit a listing</span></div>
      <div class="api-arrow" aria-hidden="true">↓</div>
      <div class="api-routes">
        <strong>Express task controller</strong>
        <code>GET /tasks</code><code>GET /tasks/:id</code><code>POST /tasks</code>
        <code>PUT /tasks/:id</code><code>DELETE /tasks/:id</code>
      </div>
      <div class="api-arrow" aria-hidden="true">↓</div>
      <div class="api-node"><strong>MongoDB task model</strong><span>Validate and store task records</span></div>
    </div>
    <figcaption>How the client, controller, and data model handle a task in Corkboard.</figcaption>
  </figure>`;
}

for (const project of projects) {
  const links = Object.entries(project.links ?? {}).map(([label, url]) =>
    `<li><a href="${escape(url)}">${escape(label)} <span aria-hidden="true">↗</span></a></li>`).join('');
  await page(`projects/${project.slug}/`, project.name, detail(`
    <article class="case-study" data-project="${escape(project.slug)}">
      <header class="case-hero">
        <div class="case-opening">
          <p class="category">${escape(project.category)}</p>
          <h1>${escape(project.name)}</h1>
          <p class="case-lede">${escape(project.lede)}</p>
          <p class="case-summary">${escape(project.summary)}</p>
          <ul class="source-links" aria-label="Project links">${links}</ul>
          <dl class="case-facts">${project.facts.map(([label, value]) =>
            `<div><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
        </div>
        ${projectVisual(project)}
      </header>
      <div class="case-body">
        <aside class="case-tools" aria-labelledby="tools-heading">
          <h2 id="tools-heading">Tools and technologies</h2>
          <ul class="technology-list">${project.stack.map((item) => `<li>${escape(item)}</li>`).join('')}</ul>
        </aside>
        <div class="case-story">
          ${project.story.map(([heading, paragraphs]) => `
            <section><h2>${escape(heading)}</h2>
              ${paragraphs.map((text) => `<p>${escape(text)}</p>`).join('')}
            </section>`).join('')}
          ${project.slug === 'corkboard' ? taskDiagram() : ''}
        </div>
      </div>
    </article>
  `, 'Order #' + String(projects.indexOf(project) + 1).padStart(2, '0')), true);
}

const email = 'padhiaraadi5@gmail.com';
const contact = [
  'BEGIN:VCARD',
  'VERSION:3.0',
  'N:Padhiar;Aadi;;;',
  'FN:Aadi Padhiar',
  'EMAIL;TYPE=INTERNET:' + email,
  'URL:https://github.com/AadiPadhiar',
  'END:VCARD',
  ''
].join('\r\n');
await writeFile('dist/aadi-padhiar.vcf', contact);

await page('about/', 'About', detail(`
  <header class="portfolio-intro"><div>
    <p class="category">Computer Science · John Abbott College</p>
    <h1>Aadi Padhiar</h1>
    <p class="intro">I’m a Computer Science student pursuing a Diploma of College Studies (DEC). I’m passionate about game development and enjoy building web and Android apps that make everyday tasks easier.</p>
    <p>I built Portfolio Café for a school project. The setting gave me a chance to bring the relaxed feel of a coffee shop into a small game.</p>
    <ul class="source-links"><li><a href="#contact">View business card <span aria-hidden="true">↓</span></a></li></ul>
    </div><div class="town" aria-hidden="true"></div>
  </header>
  <div class="case-details">
    <section>
      <h2>Education</h2>
      <p>Computer Science DEC, John Abbott College · In progress</p>
      <p>Dean’s List, 2024</p>
    </section>
    <section>
      <h2>Technical skills</h2>
      <ul class="technology-list">
        <li>C#</li><li>JavaScript</li><li>TypeScript</li><li>Python</li><li>SQL</li>
        <li>React</li><li>Node.js</li><li>Express</li><li>MongoDB</li><li>Kotlin</li><li>Git</li>
      </ul>
    </section>
    <section>
      <h2>Experience</h2>
      <p>As a summer camp counselor at Cloverdale Multi-Ressources in 2024 and 2026, I supervised groups of more than 20 children, led activities and off-site outings, and helped resolve conflicts between campers.</p>
    </section>
    <section>
      <h2>Interests and languages</h2>
      <p>I enjoy combining programming and design through game development. I built this keyboard-driven café to let visitors explore my work by ordering a project.</p>
      <p>I speak English and French.</p>
    </section>
  </div>
${projectList}
  <section class="business-card" id="contact" tabindex="-1" aria-label="Aadi Padhiar's business card">
    <div class="card-identity">
      <span class="card-sprite" aria-hidden="true"></span>
      <h2>Aadi Padhiar</h2>
      <p>Computer Science student</p>
      <p>John Abbott College</p>
    </div>
    <address>
      <a href="mailto:${email}">${email}</a>
      <a href="https://github.com/AadiPadhiar">github.com/AadiPadhiar <span aria-hidden="true">↗</span></a>
      <a class="save-contact" href="/aadi-padhiar.vcf" download>Save contact <span aria-hidden="true">↓</span></a>
    </address>
  </section>
  <p class="credits">Pixel art by Spaceyyy. Café Theme and Restaurant Theme by CraftPix.</p>
`), true);

await cp('assets', 'dist/assets', { recursive: true });
await cp('src', 'dist/src', { recursive: true });
