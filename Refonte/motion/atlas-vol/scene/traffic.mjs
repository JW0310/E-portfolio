import {trafficDensityAt} from './lighting.mjs';

const period=120;
const ticksPerSecond=10;
const periodTicks=period*ticksPerSecond;
const step=1/ticksPerSecond;
const minimumGap=7;
const smooth=value=>{
  const p=Math.max(0,Math.min(1,value));
  return p*p*(3-2*p);
};
const peak=(time,start,full,release,end)=>
  smooth((time-start)/(full-start))*(1-smooth((time-release)/(end-release)));

function rushAt(time,towardParis){
  const morning=peak(time,68,77,92,102);
  const evening=Math.max(peak(time,103,114,127,138),peak(time+period,103,114,127,138));
  return Math.max(morning*(towardParis?1:.89),evening*(towardParis?.89:1));
}

// Deterministic playback of a compressed weekday. A downstream slowdown makes
// drivers brake and queue on the bridge without spawning or vanishing mid-lane.
export function bridgeTraffic(length,towardParis,lane){
  const departures=new Map();
  let arrivals=.19+lane*.43;
  for(let tick=0;tick<periodTicks;tick++){
    const time=tick*step;
    arrivals+=step*(.035+.14*trafficDensityAt(time)+.62*rushAt(time,towardParis));
    if(arrivals>=1){
      departures.set(tick,departures.size);
      arrivals-=1;
    }
  }

  const count=departures.size;
  const frames=new Float32Array(periodTicks*count).fill(-1);
  const running=[],waiting=[];
  const speedLimit=towardParis?14.1:13.4;
  const bottleneck=length*(towardParis?.82:.77);

  // Pre-roll the same day twice so cars already on the bridge persist at t=0.
  for(let tick=-2*periodTicks;tick<periodTicks;tick++){
    const phase=(tick+2*periodTicks)%periodTicks;
    const time=phase*step;
    const rush=rushAt(time,towardParis);
    const departure=departures.get(phase);
    if(departure!==undefined)waiting.push(departure);
    const wave=smooth((Math.sin(time*Math.PI*2/8+lane*1.65+(towardParis?0:2))+.08)/.92);
    for(let index=0;index<running.length;index++){
      const car=running[index];
      const front=running[index-1];
      const gap=front?front.distance-car.distance:Infinity;
      const zone=smooth((car.distance-bottleneck+54)/36)*(1-smooth((car.distance-bottleneck)/17));
      const slowdown=smooth((rush-.29)/.58)*zone;
      const capacity=speedLimit+(.12+6.2*wave-speedLimit)*slowdown;
      const following=Math.max(0,(gap-minimumGap)*.82);
      const target=Math.min(capacity,following);
      car.speed+=Math.max(-4.6*step,Math.min(2.1*step,target-car.speed));
      car.distance+=Math.max(0,Math.min(car.speed*step,gap-minimumGap));
    }
    while(running.length&&running[0].distance>=length)running.shift();
    if(waiting.length&&(running.at(-1)?.distance??Infinity)>minimumGap+1){
      running.push({slot:waiting.shift(),distance:0,speed:Math.min(speedLimit,running.at(-1)?.speed??speedLimit)});
    }
    if(tick>=0){
      for(const car of running)frames[tick*count+car.slot]=car.distance;
    }
  }

  return {count,sample(seconds,slot,result){
    const position=(seconds%period)*ticksPerSecond;
    const tick=Math.floor(position);
    const from=frames[tick*count+slot];
    const to=frames[((tick+1)%periodTicks)*count+slot];
    result.distance=from>=0&&to>=0?from+(to-from)*(position-tick):from;
    result.speed=from>=0&&to>=from?(to-from)/step:speedLimit;
  }};
}
