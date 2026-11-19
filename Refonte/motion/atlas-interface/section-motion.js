/* Eight hand-drawn plates. The host owns the scroll position and reduced-motion preference. */
(() => {
  'use strict';

  const svgNS = 'http://www.w3.org/2000/svg';
  const night = '#081529';
  const ice = '#a4edf5';
  const cyan = '#55cbdc';
  const paper = '#edeee1';
  const outline = '#122d44';
  const staticProgress = .62;
  let instance = 0;

  const clamp = value => Math.max(0, Math.min(1, value));
  const phase = (time, start, end) => {
    const portion = clamp((time - start) / (end - start));
    return portion * portion * (3 - 2 * portion);
  };
  const mix = (a, b, portion) => a + (b - a) * portion;
  const set = (node, attribute, value) => node.setAttribute(attribute, value);
  const show = (node, opacity) => set(node, 'opacity', opacity);
  const move = (node, x, y, angle = 0, centerX = 0, centerY = 0, scale = 1) =>
    set(node, 'transform', `translate(${x} ${y}) translate(${centerX} ${centerY}) rotate(${angle}) scale(${scale}) translate(${-centerX} ${-centerY})`);
  const trace = (node, portion) => {
    set(node, 'stroke-dashoffset', 1 - portion);
    show(node, portion > 0 ? 1 : 0);
  };
  const group = (name, content) => `<g data-art="${name}">${content}</g>`;
  const path = (d, fill = 'none', stroke = 'none', width = 1, attrs = '') =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${attrs}/>`;
  const circle = (x, y, r, fill, stroke = 'none', width = 1, attrs = '') =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${attrs}/>`;
  const rect = (x, y, width, height, fill, attrs = '') =>
    `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${fill}" ${attrs}/>`;
  const drawPath = (name, d, color, width) =>
    path(d, 'none', color, width, `data-art="${name}" pathLength="1" stroke-dasharray="1 1"`);
  const cross = (x, y, size, fill, width = 1) =>
    path(`M${x - size} ${y}h${size * 2}M${x} ${y - size}v${size * 2}`, 'none', fill, width);
  const repeated = (count, render) => Array.from({ length: count }, (_, index) => render(index)).join('');

  function printField(ink, ref) {
    // Screenprint stock, crop marks and sparse ink imperfections.
    const tears = 'M31 66 69 62 76 49 176 53 193 43 511 57 520 66 561 62 575 97 561 242 570 273 557 381 529 389 518 400 343 393 319 406 79 391 70 382 39 384 26 335 36 236 26 224Z';
    const flecks = repeated(69, index => {
      const x = 46 + (index * 103) % 507;
      const y = 66 + (index * 67) % 322;
      return circle(x, y, (index % 5 + 2) / 5, index % 4 ? ice : ink, 'none', 1, 'opacity=".27"');
    });
    return `
      ${path(tears, '#0e2239', '#25445b', 1)}
      ${path(tears, ref('grid'), 'none', 1, 'opacity=".53"')}
      ${path('M28 326 95 304 87 315 139 308 99 329 57 345 29 348ZM442 64l111 5 15 22-49 6 12-8-86-1Z', ink, 'none', 1, 'opacity=".13"')}
      ${rect(44, 72, 135, 43, ref('dots'), 'opacity=".32"')}
      ${rect(467, 330, 73, 42, ref('dots'), 'opacity=".39"')}
      ${path('M32 101V65h38m464 0h36v35M32 355v35h37m464 0h37v-36', 'none', ice, 1.25, 'opacity=".37"')}
      ${path('M43 109V84h38m437 286h30v-28', 'none', ink, 2, 'opacity=".75"')}
      ${path('M55 112v12m5-12v7m5-7v12m5-12v7m5-7v12m5-12v7m5-7v12M511 353v13m5-13v7m5-7v13m5-13v7m5-7v13', 'none', ice, 1, 'opacity=".37"')}
      ${flecks}
      ${cross(538, 114, 6, ink)}${cross(75, 346, 7, ink)}${cross(539, 317, 3, ice)}
    `;
  }

  // 01 · Street-grid marks resolve into the printed bars and the trend line.
  function accueil(ref, ink) {
    const barShape = (x, y, width, height, color) => `
      ${path(`M${x} ${y}h${width}v${height}h-${width}Z`, color, night, 2)}
      ${path(`M${x} ${y}l9 -8h${width}l-9 8Z`, paper, night, 2)}
      ${path(`M${x + width} ${y}l9 -8v${height}l-9 8Z`, '#276177', night, 2)}
      ${rect(x + 4, y + height * .58, width - 8, height * .31, ref('dots'), 'opacity=".65"')}`;
    const bars = [[166, 235, 39, 62, '#548697'], [229, 211, 39, 86, '#80c7d2'], [292, 188, 39, 109, cyan], [355, 141, 39, 156, ink]];
    const fragments = [[143, 283], [177, 185], [233, 255], [255, 119], [299, 168], [337, 267], [379, 213], [444, 251], [459, 119], [481, 165], [105, 204], [510, 301]];
    const print = 'M121 144 166 124 240 122 250 110 435 105 492 134 479 298 447 322 390 332 222 337 201 348 132 324 111 270Z';
    return {
      markup: `
        ${path('M66 279 269 157 535 263M71 316 307 179 542 288M89 349 348 201 548 310M152 343l246-124m-205 127 255-109M77 174l276 157M99 149l302 162m-255-186 304 166M197 105l301 171', 'none', cyan, 1, 'opacity=".24"')}
        ${path('M124 336l38-16 97 9 41-16 108 3 61-24 24 18-64 34-191 27-88-13Z', '#050e20', 'none', 1, 'opacity=".85"')}
        ${group('board', `
          ${path(print, '#2c7182', night, 2, 'transform="translate(10 11)"')}
          ${path(print, '#183f55', ice, 2)}
          ${path(print, ref('dots'), 'none', 1, 'opacity=".34"')}
          ${path('M133 164h302l-12 147H154l-22-29Z', '#0b2137', '#527884', 1.5)}
          ${path('M153 200h268m-265 34h262m-259 34h257m-252 31h247M208 163v136m61-136v136m62-136v136m61-136v136', 'none', '#285168', 1)}
          ${path('M139 146l29-12h66m17-1 67-3m14-1 49-2', 'none', ice, 2, 'opacity=".6"')}
          ${path('M452 141l19-3-3 19m-11 113-2 26-21 10', 'none', ink, 2)}
          ${bars.map((bar, index) => group('bar' + index, barShape(...bar))).join('')}
          ${drawPath('line', 'M154 261 194 233 217 245 271 199 298 206 348 157 367 169 418 118 450 125', '#efffc0', 4)}
          ${group('flare', `${cross(450, 125, 11, '#efffc0', 2)}${circle(450, 125, 4, ink)}`)}
        `)}
        ${fragments.map(([x, y], index) => group('fragment' + index, index % 3 ?
          path(`M${x} ${y}l8 -4 8 5-8 4Z`, index % 4 ? cyan : ink) :
          cross(x, y, 5, ice, 1.5))).join('')}
        ${path('M75 269l34-16m-27 28 43-20m356-100 19-11m-7 21 21-11', 'none', ink, 2, 'opacity=".65"')}
      `,
      animate(time, art) {
        const board = phase(time, .02, .33);
        const slide = phase(time, .68, 1);
        move(art.board, -22 * (1 - board) + 10 * slide, 30 * (1 - board) - 9 * slide, -7 * (1 - board), 300, 220, mix(.87, 1, board));
        show(art.board, mix(.66, 1, board));
        bars.forEach((_, index) => {
          const grow = phase(time, .09 + index * .063, .31 + index * .077);
          set(art['bar' + index], 'transform', `translate(0 297) scale(1 ${mix(.08, 1, grow)}) translate(0 -297)`);
        });
        fragments.forEach((_, index) => {
          const settle = phase(time, .02 + index * .006, .4 + index * .011);
          const x = (index % 4 - 1.5) * 45;
          const y = (index % 3 - 1) * 58;
          move(art['fragment' + index], x * (1 - settle), y * (1 - settle));
          show(art['fragment' + index], 1 - .88 * settle);
        });
        trace(art.line, phase(time, .25, .62));
        show(art.flare, phase(time, .48, .62));
      }
    };
  }

  function filmPlate(stillPath) {
    const still = new URL(stillPath, document.currentScript.src).href;
    return () => ({
      markup: group('print', `
        <image href="${still}" x="40" y="42" width="520" height="366" preserveAspectRatio="xMidYMid slice"/>
        ${path('M40 42H560V408H40Z', 'none', '#829ebd', 1.5)}
      `),
      animate(time, art) {
        const reveal = phase(time, .04, .54);
        move(art.print, 0, 15 * (1 - reveal), -3 * (1 - reveal), 300, 225, mix(.94, 1, reveal));
      }
    });
  }

  // 06 · A single route climbs three terraces and passes the final milestone.
  function parcours(ref, ink) {
    const hills = [
      {shape: 'M87 297 171 250 264 260 300 303 211 352 117 341Z', tone: '#306b70', riser: '#123b53', y: 16},
      {shape: 'M157 243 247 195 364 207 397 250 310 292 199 283Z', tone: '#43868a', riser: '#1a5063', y: 20},
      {shape: 'M242 186 325 139 434 148 499 180 416 229 297 222Z', tone: '#65ac9b', riser: '#295e70', y: 21}
    ];
    const route = 'M86 330 154 298 202 303 239 283 229 250 291 219 340 225 364 210 350 179 410 154 447 159 487 135 511 109';
    const stops = [[154, 298], [291, 219], [410, 154]];
    let routeLength;
    return {
      markup: `
        ${path('M58 314q55-87 155-131t154-62q90-57 179-19m-466 240q79-94 198-127t125-72q78-46 152-21M85 363q98-53 161-58t118-84q51-74 179-72m-400 226q150-36 202-81t173-114m-282 183q99-38 154-95t143-65m-231 156q64-40 119-71t107-52', 'none', '#52838a', 1, 'opacity=".59"')}
        ${path('M98 344 170 327 248 343 361 287 439 281 478 254 516 263 466 305 283 362 192 375 113 361Z', '#060e1f')}
        ${hills.map(({shape, tone, riser, y}) => `
          ${path(shape, riser, night, 3, `transform="translate(0 ${y})"`)}
          ${path(shape, riser, night, 2, `transform="translate(0 ${y / 2})"`)}
          ${path(shape, tone, '#142d40', 3)}
          ${path(shape, ref('dots'), 'none', 1, 'opacity=".53"')}
        `).join('')}
        ${path('M123 318l55-19 54 11m-59 17 32-5m8-65 43-23 74 13m-66 14 35 3m-29-79 64-32 61 5m-79 40 70 7 71-39', 'none', ice, 2, 'opacity=".51"')}
        ${path(route, 'none', '#1c3743', 11, 'stroke-linejoin="round"')}
        ${drawPath('route', route, ink, 5)}
        ${stops.map(([x, y], index) => group('stop' + index, `
          ${circle(x, y, 9, night, ice, 2)}
          ${path(`M${x} ${y}v-31l18 3-2 13-16 2Z`, ink, night, 2)}
          ${circle(x + 1, y - 29, 3, paper)}
        `)).join('')}
        ${group('walker', `${circle(0, 0, 8, paper, night, 2)}${circle(0, 0, 14, 'none', ice, 1.5)}`)}
        ${path('M482 111l29-2 2 29M109 277l-23 22m318 22 33-16m56-62 28-15m-365-80 28-13', 'none', ink, 2, 'opacity=".68"')}
      `,
      animate(time, art) {
        const travel = phase(time, .04, .84);
        routeLength ??= art.route.getTotalLength();
        const point = art.route.getPointAtLength(routeLength * travel);
        trace(art.route, travel);
        move(art.walker, point.x, point.y, 0, 0, 0, mix(.6, 1, phase(time, 0, .16)));
        show(art.walker, mix(.4, 1, phase(time, .01, .13)));
        stops.forEach(([x, y], index) => {
          const stamp = phase(travel, [.14, .42, .7][index], [.22, .5, .78][index]);
          move(art['stop' + index], 0, mix(-17, 0, stamp), 0, x, y, mix(.56, 1, stamp));
          show(art['stop' + index], mix(.25, 1, stamp));
        });
      }
    };
  }

  // 07 · Three project posters fan out: NBA, SNCF, insertion professionnelle.
  function projets(ref, ink) {
    const posters = [
      {
        x: 106, y: 137, rotation: -13, color: '#c97856', delay: .05,
        graphic: `
          ${circle(76, 74, 43, ink, night, 3)}
          ${path('M43 49c42 10 63 40 63 56M50 106c1-39 29-55 57-64M37 73c35 17 67 18 81 3M72 33c17 17 24 38 22 80', 'none', '#633447', 3)}
          ${path('M35 127h83m-83 12h57m-57 8h66', 'none', night, 2)}
        `
      },
      {
        x: 224, y: 110, rotation: 2, color: '#5abcca', delay: .13,
        graphic: `
          ${path('M36 117 58 50q19-12 42 0l22 67-20 11H52Z', '#17334b', night, 3)}
          ${path('M62 55q17-8 33 0l9 26H53Z', paper, night, 2)}
          ${path('M51 99h54m-54 8h12m31 0h12', 'none', cyan, 3)}
          ${path('M61 127l-15 23m53-23 14 23m-60-10h51m-56 7h61', 'none', night, 2)}
          ${path('M28 64 41 40m70 3 12 23m-88 23 4-12m83 7 6 9', 'none', paper, 2)}
        `
      },
      {
        x: 345, y: 144, rotation: 13, color: '#a9b7d5', delay: .2,
        graphic: `
          ${path('M36 110h83M39 88h80m-80-25h80', 'none', '#4d6181', 1)}
          ${rect(45, 87, 15, 22, '#25445d')}${rect(70, 70, 15, 39, '#407a88')}${rect(95, 52, 15, 57, '#174655')}
          ${path('M42 83l25-18 15 4 24-29 12-6', 'none', paper, 3)}
          ${path('M38 128h82m-82 11h56m-56 8h64', 'none', night, 2)}
        `
      }
    ];
    const sheet = 'M8 12 25 6 136 2 152 21 148 170 132 187 19 192 2 173 3 36Z';
    return {
      markup: `
        ${path('M91 170l60-64 184-25 147 41 30 78-12 113-65 44-127 16-183-29-54-62Z', '#194359', '#305972', 2)}
        ${path('M91 170l60-64 184-25 147 41 30 78-12 113-65 44-127 16-183-29-54-62Z', ref('hatch'), 'none', 1, 'opacity=".49"')}
        ${path('M82 323l72-33 64 20 76-10 53 12 122-29 51 18-63 44-129 29-194-22Z', '#071022')}
        ${path('M93 294l37-12m-50 24 44-9m355-152 32 13m-23-26 29 10m-370-29 41-16m234 247 55-21', 'none', ink, 3, 'opacity=".78"')}
        ${posters.map(({x, y, rotation, color, graphic}, index) => group('poster' + index, `
          <g transform="translate(${x} ${y}) rotate(${rotation} 77 97)">
            ${path(sheet, '#0a182a', night, 3, 'transform="translate(9 9)"')}
            ${path(sheet, color, night, 3)}
            ${path(sheet, ref('dots'), 'none', 1, 'opacity=".46"')}
            ${path('M18 34V21h25m79-3h14v17m-3 126-1 12-18 2m-92-3-4-2v-17', 'none', paper, 2)}
            ${path('M29 163h54m7 0h24', 'none', night, 5)}
            ${graphic}
          </g>
        `)).join('')}
        ${group('stamps', `
          ${cross(99, 139, 9, ice, 2)}${cross(489, 128, 7, paper, 2)}${cross(501, 317, 11, ink, 2)}
          ${path('M196 339l36 7 31-1m77-2 35-5 37-12', 'none', cyan, 2)}
        `)}
      `,
      animate(time, art) {
        const inspect = phase(time, .65, 1);
        posters.forEach(({x, y, delay}, index) => {
          const spread = phase(time, delay, delay + .39);
          const side = index - 1;
          move(art['poster' + index], -side * 100 * (1 - spread) + side * 19 * inspect,
            23 * (1 - spread) + (index % 2 ? -19 : 7) * inspect,
            -side * 31 * (1 - spread) + side * 6 * inspect, x + 77, y + 97, mix(.79, 1, spread) + .06 * inspect * (1 - Math.abs(side)));
          show(art['poster' + index], mix(.62, 1, spread));
        });
        show(art.stamps, phase(time, .42, .62));
      }
    };
  }

  // 08 · Two outgoing traces meet in a paper plane; successive echoes follow its launch.
  function contact(ref, ink) {
    const origin = [173, 256];
    const rings = [42, 70, 101, 133];
    const silhouette = 'M112 236 487 125 383 325 289 260 230 305 242 256Z';
    return {
      markup: `
        ${path('M82 238 155 145 284 117 378 113 497 111 523 145 519 248 442 331 292 365 154 350 89 310Z', '#12354f', '#2a526b', 2)}
        ${path('M82 238 155 145 284 117 378 113 497 111 523 145 519 248 442 331 292 365 154 350 89 310Z', ref('dots'), 'none', 1, 'opacity=".54"')}
        ${path('M83 286 158 253 216 246 256 226 300 204m-217 100 79-25 65-15 35-20m-185 76 55-14', 'none', '#4b9eae', 2)}
        ${rings.map((r, index) => `<circle data-art="echo${index}" cx="${origin[0]}" cy="${origin[1]}" r="${r}" fill="none" stroke="${index % 2 ? ice : cyan}" stroke-width="${index === 1 ? 2.5 : 1.4}" stroke-dasharray="${index % 2 ? '10 9' : '2 6'}"/>`).join('')}
        ${drawPath('outgoing', 'M83 278h51l67-36 36 4 68-24 33-19', ice, 3)}
        ${drawPath('reply', 'M87 319h74l66-37 51-10 84-37', ink, 3)}
        ${group('plane', `
          ${path(silhouette, '#030d20', night, 5, 'transform="translate(14 13)"')}
          ${path(silhouette, cyan, night, 4, 'transform="translate(-5 -5)"')}
          ${path(silhouette, paper, night, 4)}
          ${path('M242 256 487 125 289 260 230 305Z', '#d07366', night, 3)}
          ${path('M289 260 487 125 383 325Z', '#79b7c8', night, 3)}
          ${path('M288 261 472 137 386 322Z', ref('dots'), 'none', 1, 'opacity=".57"')}
          ${path('M243 256 451 141 112 236Zm48 5 159-106-80 135', 'none', '#2e6574', 2)}
          ${path('M150 228l192-57m32-9 58-16m-58 146 14 10 14-26', 'none', paper, 2.5)}
          ${path('M154 228l111-30m-10 18 30-11m84 62 18 14', 'none', '#9d835f', 2)}
        `)}
        ${group('sparks', `
          ${path('M404 106l20-13 33-4m38 14 12-14m-31 248 36-21m-6-130 30-15m-18 7 28-3', 'none', ink, 2.5)}
          ${cross(503, 115, 10, ice, 2)}${cross(434, 348, 7, paper, 2)}
          ${circle(82, 278, 5, night, ice, 2)}${circle(86, 319, 5, night, ink, 2)}
        `)}
      `,
      animate(time, art) {
        const release = phase(time, .17, .62);
        const lift = phase(time, .68, 1);
        move(art.plane, mix(-48, 0, release) + 36 * lift, mix(36, 0, release) - 35 * lift,
          mix(13, 0, release) - 9 * lift, 299, 227, mix(.78, 1, release) - .06 * lift);
        show(art.plane, mix(.7, 1, release));
        rings.forEach((radius, index) => {
          const echo = phase(time, .02 + index * .085, .3 + index * .105);
          set(art['echo' + index], 'r', radius * mix(.4, 1, echo) + (10 + index * 3) * lift);
          show(art['echo' + index], echo * mix(.61 - index * .066, .23, lift));
        });
        trace(art.outgoing, phase(time, .06, .48));
        trace(art.reply, phase(time, .24, .62));
        show(art.sparks, phase(time, .43, .62));
      }
    };
  }

  const scenes = {
    accueil: { plate: accueil, ink: '#c8e87d' },
    profil: { plate: filmPlate('../profil-trait-union/outputs/atlas-trait-d-union-teaser.jpg'), ink: '#a8c8ff' },
    passions: { plate: filmPlate('../passions-changer-angle/outputs/atlas-changer-d-angle-teaser.jpg'), ink: '#f38a86' },
    valeur: { plate: filmPlate('../valeur-dimension/outputs/atlas-dimension-signal-teaser.jpg'), ink: '#ffc579' },
    competences: { plate: filmPlate('../competences-de-l-idee-au-test/outputs/atlas-de-l-idee-au-test-teaser.jpg'), ink: '#b6a2fb' },
    parcours: { plate: parcours, ink: '#c5ed9d' },
    projets: { plate: projets, ink: '#ffa978' },
    contact: { plate: contact, ink: '#f0d98e' }
  };

  function mount(container, id) {
    if (!Object.hasOwn(scenes, id)) throw new RangeError(`Unknown Atlas section: ${id}`);
    const { plate, ink } = scenes[id];
    const prefix = `atlas-plate-${++instance}`;
    const ref = name => `url(#${prefix}-${name})`;
    const { markup, animate } = plate(ref, ink, prefix);
    const svg = document.createElementNS(svgNS, 'svg');
    set(svg, 'class', 'atlas-section-art');
    set(svg, 'viewBox', '0 0 600 450');
    set(svg, 'aria-hidden', 'true');
    set(svg, 'focusable', 'false');
    set(svg, 'stroke-linejoin', 'round');
    set(svg, 'stroke-linecap', 'round');
    svg.innerHTML = `
      <defs>
        <pattern id="${prefix}-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          ${path('M0 24V0h24', 'none', '#386680', 1, 'opacity=".53"')}
        </pattern>
        <pattern id="${prefix}-dots" width="6" height="6" patternUnits="userSpaceOnUse">
          ${circle(2, 2, 1, '#081527', 'none', 1, 'opacity=".57"')}
          ${circle(5, 5, .5, paper, 'none', 1, 'opacity=".44"')}
        </pattern>
        <pattern id="${prefix}-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          ${path('M0 0v8', 'none', ice, 1, 'opacity=".22"')}
        </pattern>
      </defs>
      ${printField(ink, ref)}
      ${markup}
    `;
    const art = Object.fromEntries([...svg.querySelectorAll('[data-art]')].map(node => [node.dataset.art, node]));
    container.append(svg);

    function draw(progress) {
      animate(Number.isFinite(progress) ? clamp(progress) : staticProgress, art);
    }

    draw(staticProgress);
    return { draw };
  }

  window.AtlasSectionMotion = { mount };
})();
