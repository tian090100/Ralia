export function isFutureStart(day:string,minute:number,now=Date.now()) {
 const start=Date.parse(day+'T00:00:00+07:00')+minute*60000;
 return Number.isFinite(start)&&start>now;
}
export function nextStart(day:string,court:{open:number;close:number;minimum:number;step:number;active:number},now=Date.now()) {
 if(!court.active)return null;
 for(let minute=court.open;minute+court.minimum<=court.close;minute+=court.step){if(isFutureStart(day,minute,now))return minute;}
 return null;
}
