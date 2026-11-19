export const stops = Object.freeze({arrivee: 0, vitrine: .3869, sas: .782, atelier: 1});
const streetEnd = .73;
export const entryU = -3.56;
export const shopCenter = -12.2;
export const entryZ = shopCenter + entryU;
export const wallX = 6.72;
export const innerDoorDepth = 3.12;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (x, a, b) => {
  const q = clamp((x - a) / (b - a));
  return q * q * (3 - 2 * q);
};

export function doorAt(p){
  return 1.54 * smooth(p / streetEnd, .74, .865);
}

export const innerDoorAt = p => 1.65 * smooth(p, .674, .777);

export function poseAt(p, portrait) {
  const walk=clamp(p/streetEnd);
  const approach=1-(1-clamp(walk/.47))**1.55;
  const turn=smooth(walk,.19,.47);
  const slide=smooth(walk,.61,.81);
  const crossing=smooth(walk,.785,1);
  const leaveLook=smooth(walk,.61,.725);
  const doorLook=smooth(walk,.706,.81);
  const libraryGlance=smooth(walk,.080,.173)*(1-smooth(walk,.173,.253));
  const stopZ=portrait?-7.58:-8.17, stopX=portrait?4.37:4.42;
  const streetX=mix(mix(5.03,stopX,smooth(walk,.18,.43)),5.23,slide)+2.33*crossing;
  const z=mix(mix(14.5,stopZ,approach),entryZ,slide);
  const displayYaw=Math.atan2((portrait?7.33:7.14)-stopX,stopZ+11.69);
  const towardsDoor=Math.atan2(wallX-.09-Math.min(streetX,6.1),Math.max(0,z-entryZ));
  const yaw=mix(mix(mix(-.19+.70*libraryGlance,displayYaw,turn),.16,leaveLook),towardsDoor,doorLook);
  const pitch=mix(mix(.035+.09*libraryGlance,portrait?.125:.149,turn),.034,leaveLook);
  const reachSas=smooth(p,.73,.774);
  const reachCabinet=smooth(p,.815,.98);
  const frameSas=smooth(p,.694,.765)*(1-reachCabinet);
  return {
    x:streetX+.51*reachSas+(portrait?2.12:2.61)*reachCabinet,
    y:1.82-.16*frameSas-.09*reachCabinet,
    z:z-.16*reachCabinet,
    yaw:yaw-(portrait?.14:.19)*frameSas+(portrait?.039:.058)*reachCabinet,
    pitch:pitch-(portrait?.261:.225)*frameSas-(portrait?.188:.247)*reachCabinet,
    fov:(portrait?61:51)+(portrait?8:16)*frameSas+(portrait?4*reachCabinet:0)
  };
}

export function stopAt(p) {
  if (p<.36*streetEnd) return 'arrivee';
  if (p<.65) return 'vitrine';
  if (p<.86) return 'sas';
  return 'atelier';
}
