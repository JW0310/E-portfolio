import {clamp, mix, smooth} from '../projets/route.mjs';

// World: x right, y up, z forward is negative. Street level is y = 0.
export const levels = {street:0, hall:-9, platform:-14};
export const destinations = [
  {id:'profil', label:'Profil', href:'../../motion/atlas-interface/profil.html', track:'1'},
  {id:'passions', label:'Passions', href:'../../motion/atlas-interface/passions.html', track:'2'},
  {id:'valeur', label:'Valeur', href:'../../motion/atlas-interface/valeur.html', track:'3'},
  {id:'competences', label:'Compétences', href:'../../motion/atlas-interface/competences.html', track:'4'},
  {id:'parcours', label:'Parcours', href:'../../motion/atlas-interface/parcours.html', track:'5'},
  {id:'projets', label:'Projets', href:'../projets/', track:'6'},
  {id:'contact', label:'Contact', href:'../../../index.html#contact', track:'7'}
];

export const stops = [
  {id:'parvis', at:0, label:'Parvis', hint:'Défiler pour descendre',
    place:'Parvis de La Défense · Entrée Calder-Miró'},
  {id:'hall', at:.36, label:'Hall', hint:'Défiler pour traverser le hall',
    place:'Cœur Transport · Salle d’échange'},
  {id:'tableau', at:.55, label:'Tableau', hint:'Choisir une destination',
    place:'Cœur Transport · Tableau des départs'},
  {id:'quai', at:.70, label:'Quai', hint:'Défiler pour attendre le train',
    place:'Gare Transilien · Quai central'},
  {id:'train', at:.89, label:'Voiture', hint:'Choisir sur la carte de la ligne',
    place:'À bord · Carte de la ligne'}
];

// Camera keyframes in scroll space. y is eye height above the walked floor.
const path = [
  {p:0,    x:0.0,  y:1.72, z:15,   yaw:0,    pitch:.035, fov:63},
  {p:.09,  x:0.6,  y:1.72, z:-3,   yaw:-.05, pitch:.05,  fov:62},
  {p:.17,  x:0.0,  y:1.72, z:-20,  yaw:0,    pitch:.03,  fov:60},
  {p:.22,  x:0.0,  y:1.72, z:-29,  yaw:0,    pitch:-.20, fov:58},
  {p:.30,  x:0.0,  y:-2.85,z:-39.5,yaw:0,    pitch:-.20, fov:62},
  {p:.36,  x:0.0,  y:-2.85,z:-42.5,yaw:0,    pitch:-.20, fov:66},
  {p:.41,  x:0.0,  y:-7.28,z:-52,  yaw:0,    pitch:.00,  fov:64},
  {p:.47,  x:0.0,  y:-7.28,z:-68,  yaw:0,    pitch:.04,  fov:62},
  {p:.55,  x:0.0,  y:-7.28,z:-91,  yaw:0,    pitch:.30,  fov:58},
  {p:.60,  x:0.0,  y:-7.28,z:-102, yaw:0,    pitch:.12,  fov:62},
  {p:.64,  x:0.0,  y:-9.5, z:-109.5,yaw:0,   pitch:-.22, fov:62},
  {p:.68,  x:0.0,  y:-12.28,z:-120,yaw:0,    pitch:.02,  fov:62},
  {p:.78,  x:2.0,  y:-12.28,z:-135,yaw:.22,  pitch:.02,  fov:60},
  {p:.84,  x:3.6,  y:-12.28,z:-154.4,yaw:1.38, pitch:.03,  fov:60},
  {p:.89,  x:6.3,  y:-12.28,z:-154.4,yaw:1.52,pitch:.30, fov:62},
  {p:1,    x:6.3,  y:-12.28,z:-154.4,yaw:1.52,pitch:.30, fov:62}
];
const axes = ['x','y','z','yaw','pitch','fov'];
function slope(a,b,c,axis){
  const before=(b[axis]-a[axis])/(b.p-a.p), after=(c[axis]-b[axis])/(c.p-b.p);
  return before*after>0?2*before*after/(before+after):0;
}
export function poseAt(progress){
  const p=clamp(progress);
  const end=path.findIndex(node=>node.p>=p);
  if(end<=0)return {...path[0]};
  const a=path[end-1], b=path[end], d=b.p-a.p, t=(p-a.p)/d, t2=t*t, t3=t2*t;
  const prev=path[end-2], next=path[end+1];
  return Object.fromEntries(axes.map(axis=>{
    const left=prev?slope(prev,a,b,axis):0, right=next?slope(a,b,next,axis):0;
    return [axis,(2*t3-3*t2+1)*a[axis]+(t3-2*t2+t)*d*left+(-2*t3+3*t2)*b[axis]+(t3-t2)*d*right];
  }));
}

// Train: arrives head-on from the far end, stops at the doors, leaves towards the stairs.
export const trainStop = -148;      // z of the cab front when stopped
export const trainTrackX = 6.7;
export function trainZ(p){
  const arrive=1-Math.pow(1-smooth(p,.64,.80),2.4);
  const leave=Math.pow(smooth(p,.935,1),2.1);
  return mix(-300,trainStop,arrive)+leave*95;
}
export const doorsAt = p => smooth(p,.79,.83)*(1-smooth(p,.905,.93));
export const cameraFollowsTrain = p => smooth(p,.935,1);
// Share of the descent that happens below ground, for lighting.
export const undergroundAt = p => smooth(p,.19,.27);
export const stopIndex = p => Math.max(0,stops.findLastIndex(s=>p>=s.at-.04));
export const timelinePosition = p => {
  const e=stops.findIndex(s=>s.at>=p);
  if(e<1)return e<0?1:0;
  return (e-1+(p-stops[e-1].at)/(stops[e].at-stops[e-1].at))/(stops.length-1);
};
