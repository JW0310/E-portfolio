import {T, canvasMap, randomSource} from './geometry.mjs';

const asset = (name) => new URL('assets/' + name, import.meta.url).href;
const fonts = new URL('../../assets/fonts/manrope.woff2', import.meta.url).href;

export async function loadMaterials(renderer, low) {
  const loader = new T.TextureLoader();
  const textures = new Set(), materials = new Set();
  const add = (texture) => { textures.add(texture); return texture; };
  async function texture(url, color = true, tile = true) {
    const tex = add(await loader.loadAsync(url));
    if (color) tex.colorSpace = T.SRGBColorSpace;
    if (tile) tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = Math.min(low ? 4 : 12, renderer.capabilities.getMaxAnisotropy());
    return tex;
  }
  const physical = (props, noCast = false) => {
    const mat = new T.MeshPhysicalMaterial({vertexColors: true, ...props});
    mat.userData.noCast = noCast;
    materials.add(mat);
    return mat;
  };
  const surface = (props, noCast = false) => {
    const mat = new T.MeshStandardMaterial({vertexColors: true, ...props});
    mat.userData.noCast = noCast;
    materials.add(mat);
    return mat;
  };
  const basic = (props, noCast = true) => {
    const mat = new T.MeshBasicMaterial({vertexColors: true, ...props});
    mat.userData.noCast = noCast;
    materials.add(mat);
    return mat;
  };
  function panel(w, h, draw) {
    return add(canvasMap(w, h, draw, renderer));
  }
  async function maps(key, strength, normals = !low) {
    const [map, normalMap] = await Promise.all([
      texture(asset(key + '-color.webp')),
      normals ? texture(asset(key + '-normal.webp'), false) : null
    ]);
    return {map, normalMap, normalScale: new T.Vector2(strength, strength)};
  }
  try {
    const [asphalt, stone, slabs, slate, bark] = await Promise.all([
      maps('asphalt', .65), maps('stone', .68), maps('slabs', .38),
      maps('slate', .7, false), maps('bark', .5, false),
      new FontFace('DisplayManrope', 'url("' + fonts + '")', {weight: '200 800'}).load()
        .then(font => document.fonts.add(font)).catch(() => {})
    ]);
    const windowGlass = surface({color: 0x3a454e, roughness: .24, metalness: .58, envMapIntensity: 1.2});
    const warmGlass = surface({color: 0x504641, roughness: .36, metalness: .32, emissive: 0xffaf5e, emissiveIntensity: 0});
    const curtains = panel(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#938983';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 9; i++) {
        const x = i * w / 9, dx = w / 9;
        const g = ctx.createLinearGradient(x, 0, x + dx, 0);
        g.addColorStop(0, '#4c4541'); g.addColorStop(.56, '#bdb4a7'); g.addColorStop(1, '#59504a');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, dx + 1, h);
      }
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#100e0d75'); g.addColorStop(.24, '#100e0d05'); g.addColorStop(1, '#160c0850');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
    const shadowMap = panel(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w/2, h/2, 0, w/2, h/2, w/2);
      g.addColorStop(0, '#fff'); g.addColorStop(.28, '#fff9'); g.addColorStop(.66, '#fff4'); g.addColorStop(1, '#fff0');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    });
    const paintMap = panel(128, 128, (ctx, w, h) => {
      const rng = randomSource(765);
      ctx.fillStyle = '#e3dfd2'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1250; i++) {
        const size = rng() * 3 + .2;
        ctx.fillStyle = rng() < .74 ? '#4f4c457a' : '#a19c8c9e';
        ctx.fillRect(rng()*w, rng()*h, size, size);
      }
    });
    paintMap.wrapS = paintMap.wrapT = T.RepeatWrapping;
    const plate = panel(256, 58, (ctx, w, h) => {
      ctx.fillStyle = '#d9d9cc'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#324b82'; ctx.fillRect(0, 0, 25, h); ctx.fillRect(w-24, 0, 24, h);
      ctx.fillStyle = '#0e1417'; ctx.font = 'bold 32px DisplayManrope, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('AT–071–JS', w / 2, 42);
      ctx.fillStyle = '#f2dfb4'; ctx.font = '12px sans-serif'; ctx.fillText('F', 12, 47); ctx.fillText('75', w-12, 47);
    });
    return {
      surface, physical, basic, panel, add,
      stone: surface({...stone, color: 0xece3d1, roughness: .88}),
      trim: surface({...stone, color: 0xf0e9db, roughness: .83}),
      bed: surface({...stone, color: 0xa8a298, roughness: .94}),
      foundation: surface({...slabs, color: 0x9d978b, roughness: .87}),
      asphalt: surface({...asphalt, color: 0x8d94a0, roughness: .87}, true),
      paving: surface({...slabs, color: 0xc6c1b8, roughness: .91}, true),
      curb: surface({...slabs, color: 0xaea999, roughness: .77}),
      slate: surface({...slate, color: 0xb1bbc4, roughness: .72}),
      zinc: surface({color: 0x747b81, roughness: .53, metalness: .40}),
      pot: surface({color: 0x9c624a, roughness: .92}),
      iron: surface({color: 0x252c2c, roughness: .52, metalness: .42}),
      bronze: surface({color: 0xb49867, roughness: .42, metalness: .59}),
      paint: surface({map: paintMap, color: 0xffffff, roughness: .86}, true),
      wood: surface({color: 0xffffff, roughness: .74}),
      fabric: surface({color: 0xf1ede0, roughness: .98, side: T.DoubleSide}),
      frame: surface({color: 0xfffaf0, roughness: .68}),
      black: surface({color: 0x1d2222, roughness: .83}),
      windowGlass, warmGlass,
      curtain: surface({map: curtains, color: 0xe2d2c8, roughness: .85}),
      litCurtain: surface({map: curtains, color: 0x92817a, roughness: .85,
        emissiveMap: curtains, emissive: 0xffb165, emissiveIntensity: 0}),
      interior: surface({...stone, color: 0x8d6c4f, roughness: .88}),
      bark: surface({...bark, color: 0xafa99e, roughness: .9}),
      leaf: surface({color: 0xffffff, roughness: .94, side: T.DoubleSide}),
      dust: surface({color: 0x413a32, roughness: 1}),
      lamp: surface({color: 0xd4b58a, roughness: .31, emissive: 0xffb465, emissiveIntensity: .05}, true),
      shade: basic({map: shadowMap, color: 0x151313, transparent: true, opacity: .42, depthWrite: false}),
      lightPool: basic({map: shadowMap, color: 0xffc794, transparent: true, opacity: 0,
        depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -1}),
      plate: surface({map: plate, color: 0xffffff, roughness: .54}),
      dispose() {
        for (const mat of materials) mat.dispose();
        for (const tex of textures) tex.dispose();
      }
    };
  } catch (error) {
    for (const mat of materials) mat.dispose();
    for (const tex of textures) tex.dispose();
    throw error;
  }
}
