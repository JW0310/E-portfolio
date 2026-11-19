import {clamp, mix, smooth} from '../projets/route.mjs';
import {stages as workshop} from '../accueil/route.mjs';

// One scroll value S (0 → 1) drives three scenes in sequence:
//  0.00–0.09  skyline to satellite       (Atlas, story time)
//  0.09–0.27  dive towards the rooftops  (Atlas, free camera)
//  0.22–0.37  the view becomes a tracing sheet that peels away
//  0.37–0.70  the street, which turns into drawn layers and back
//  0.70–1.00  door, workshop, drawing table
export const phase = {flightEnd:.09, diveEnd:.27, inkStart:.22, peelStart:.30, peelEnd:.37, doorAt:.70};
const DOOR_P = .383;

export const streetProgress = S =>
  S<=phase.peelEnd ? 0
  : S<=phase.doorAt ? DOOR_P*(S-phase.peelEnd)/(phase.doorAt-phase.peelEnd)
  : DOOR_P+(1-DOOR_P)*(S-phase.doorAt)/(1-phase.doorAt);
const fromP = p => p<=DOOR_P ? mix(phase.peelEnd,phase.doorAt,p/DOOR_P)
  : mix(phase.doorAt,1,(p-DOOR_P)/(1-DOOR_P));

export const storyAt = (S,intro) => intro*clamp(S/phase.flightEnd);
export const diveAt = S => clamp((S-phase.flightEnd)/(phase.diveEnd-phase.flightEnd));
export const inkAt = S => smooth(S,phase.inkStart,phase.peelStart+.02);
export const peelAt = S => smooth(S,phase.peelStart,phase.peelEnd);

export const stages = workshop.map(step=>({...step,at:fromP(step.at)}));
export const stops = [
  {id:'ville', at:0, label:'Ville', hint:'Défiler pour plonger'},
  {id:'plongee', at:.18, label:'Plongée', hint:'Descendre dans la ville'},
  {id:'rue', at:.37, label:'Rue', hint:'Défiler pour avancer'},
  {id:'calques', at:.54, label:'Calques', hint:'La rue se dessine'},
  {id:'entree', at:phase.doorAt, label:'Entrée', hint:'Défiler pour entrer'},
  ...stages
];
export function stopIndex(S) {
  return Math.max(0,stops.findLastIndex(step=>S>=step.at-.045));
}
export function timelinePosition(S) {
  const end=stops.findIndex(stop=>stop.at>=S);
  if(end<1)return end<0?1:0;
  const from=stops[end-1].at, to=stops[end].at;
  return (end-1+(S-from)/(to-from))/(stops.length-1);
}

// Free camera over the first itinerary stop: from straight above to a low
// approach that looks along the avenue towards the towers.
export function divePose(d, stop) {
  const [x,,z]=stop;
  const e=1-Math.pow(1-d,2.2);
  const h=mix(1690,175,e);
  const back=640*smooth(d,.2,1);
  const aimY=mix(0,36,smooth(d,.4,1));
  const aimZ=z-mix(0,380,smooth(d,.3,1));
  const dz=aimZ-(z+back), dy=aimY-h;
  return {x, y:h, z:z+back, yaw:0, pitch:Math.atan2(dy,-dz), fov:mix(45,58,smooth(d,.1,1)), near:mix(45,14,smooth(d,0,.4))};
}
