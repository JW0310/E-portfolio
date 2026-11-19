import {clamp, mix, smooth} from '../projets/route.mjs';

export const storefront = Object.freeze({x:6.72, z:-12.2, entrance:-.86});
export const doorZ = storefront.z + storefront.entrance;
export const doorFace = storefront.x - .10;
export const drawingTable = Object.freeze({x:1.15, z:-3.36, y:1.21, yaw:-.56, width:2.49, depth:1.25, tilt:.48});

export const stages = [
  {id:'sources', at:.61, label:'Sources', title:'Partir de la matière brute',
    hint:'Observer les sources',
    detail:'Une note manuscrite et un export contiennent la même observation, D-001. Sa date, sa catégorie et sa valeur y sont écrites différemment.'},
  {id:'preparer', at:.74, label:'Préparer', title:'Rendre les données comparables',
    hint:'Les formats s’alignent',
    detail:'Les dates prennent le même format et les catégories sont harmonisées. Les deux lignes D-001 deviennent une seule observation. La valeur manquante de D-003 reste signalée.'},
  {id:'relier', at:.87, label:'Relier', title:'Relier avant de calculer',
    hint:'Suivre la ligne D-001',
    detail:'Chaque observation est reliée à un jour du calendrier et à une catégorie. D-001 correspond au 17 juin 2026 et à la catégorie A. Les mêmes liens servent à filtrer les mesures.'},
  {id:'restituer', at:1, label:'Restituer', title:'Donner à voir les résultats',
    hint:'Lire le graphique',
    detail:'Le graphique additionne les valeurs renseignées par catégorie. La catégorie A réunit D-001 et D-005. La somme affichée s’appuie sur les six valeurs renseignées.'}
];

export const stops = [
  {id:'rue', at:0, label:'Rue', hint:'Défiler pour avancer'},
  {id:'entree', at:.383, label:'Entrée', hint:'Défiler pour entrer'},
  ...stages
];

// World coordinates at eye height. The camera follows the bend, then the
// centre of the doorway before turning towards the face of the drawing table.
const path = [
  {p:0,    x:2.90, y:1.70, z:8.4,       yaw:.041,pitch:.032, fov:54},
  {p:.095, x:3.32, y:1.72, z:3.92,      yaw:.07, pitch:.016, fov:54},
  {p:.20,  x:4.30, y:1.75, z:-1.36,     yaw:.18, pitch:.043, fov:55},
  {p:.30,  x:4.76, y:1.76, z:-7.84,     yaw:.45, pitch:.135, fov:59},
  {p:.365, x:4.93, y:1.76, z:-11.06,    yaw:.72, pitch:.155, fov:61},
  {p:.383, x:4.93, y:1.77, z:doorZ+1.62,yaw:1.03,pitch:.46, fov:69},
  {p:.43,  x:5.57, y:1.77, z:doorZ+.18, yaw:1.33,pitch:.031, fov:58},
  {p:.48,  x:6.16, y:1.80, z:doorZ,     yaw:1.54,pitch:.012, fov:59},
  {p:.53,  x:6.96, y:1.86, z:doorZ,     yaw:1.47,pitch:-.015,fov:61},
  {p:.61,  x:7.77, y:1.93, z:doorZ+.12, yaw:2.01,pitch:-.15, fov:62},
  {p:.74,  x:8.08, y:1.98, z:doorZ+.19, yaw:2.19,pitch:-.245,fov:59},
  {p:.87,  x:8.24, y:2.02, z:doorZ+.24, yaw:2.30,pitch:-.285,fov:58},
  {p:1,    x:8.32, y:2.03, z:doorZ+.30, yaw:2.32,pitch:-.325,fov:56}
];
const axes = ['x','y','z','yaw','pitch','fov'];

function slope(a,b,c,axis){
  const before=(b[axis]-a[axis])/(b.p-a.p);
  const after=(c[axis]-b[axis])/(c.p-b.p);
  return before*after>0?2*before*after/(before+after):0;
}

function interpolate(p){
  const end=path.findIndex(node=>node.p>=p);
  if(end<=0)return path[0];
  const a=path[end-1],b=path[end],d=b.p-a.p,t=(p-a.p)/d;
  const t2=t*t,t3=t2*t;
  const prev=path[end-2],next=path[end+1];
  return Object.fromEntries(axes.map(axis=>{
    const left=prev?slope(prev,a,b,axis):0;
    const right=next?slope(a,b,next,axis):0;
    return [axis,(2*t3-3*t2+1)*a[axis]+(t3-2*t2+t)*d*left+
      (-2*t3+3*t2)*b[axis]+(t3-t2)*d*right];
  }));
}

export function poseAt(progress, portrait) {
  const p=clamp(progress), base=interpolate(p);
  if(!portrait)return base;
  const entry=smooth(p,.40,.49);
  const room=smooth(p,.55,.75);
  return {...base,
    x:base.x-.09*(1-entry)-.29*room,
    y:base.y-.08*room,
    z:base.z-.21*room,
    yaw:base.yaw+.043*(1-entry)+.008*room,
    pitch:base.pitch+.018*(1-room)+.035*room,
    fov:base.fov+mix(11,19,room)
  };
}

export function stopIndex(progress) {
  if(progress<.34)return 0;
  if(progress<.567)return 1;
  const chapter=stages.findLastIndex(step=>progress>=step.at-.051);
  return Math.max(0,chapter)+2;
}

export function timelinePosition(progress) {
  const end=stops.findIndex(stop=>stop.at>=progress);
  if(end<1)return 0;
  const from=stops[end-1].at,to=stops[end].at;
  return (end-1+(progress-from)/(to-from))/(stops.length-1);
}

export const doorAt = progress => progress<=.427||progress>=.646?0:
  -1.56*smooth(progress,.427,.498)*(1-smooth(progress,.575,.646));
export const insideAt = progress => smooth(progress,.518,.642);
