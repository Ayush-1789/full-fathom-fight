const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./host-l0hiyU8f.js","./wire-B-M6-0zV.js","./client-DFVlarpU.js"])))=>i.map(i=>d[i]);
(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var Te=1e-6,F=e=>e.divePhase===`under`||e.divePhase===`surfacing`;function I(e,t,n){e.divePhase===`under`&&(e.divePhase=`surfacing`,e.phaseTime=t.foamWarningTime*.6,n.push({boat:e.id,x:e.x,z:e.z,type:`foamWarning`,reason:`shockwave`}))}var et=(e,t)=>e.divePhase===`under`&&e.underTime<t.bubbleTime;function i(e,t,n,r,i,a,o){let s={boat:e.id,x:e.x,z:e.z},c=t.dive&&!e.diveHeld;switch(e.diveHeld=t.dive,t.dive||(e.diveArmed=!0),e.divePhase){case`surface`:{if(e.diveCooldown=Math.max(0,e.diveCooldown-a),e.diveCooldown<Te&&(e.diveCooldown=0),!t.dive||!e.diveArmed)return;let r=e.diveCooldown>0?`cooldown`:i<n.minDepth?`shallow`:e.airborne?`airborne`:null;if(r){c&&r!==`airborne`&&o.push({...s,type:`diveDenied`,reason:r});return}e.divePhase=`sinking`,e.phaseTime=0,e.underTime=0,e.underDistance=0,e.diveArmed=!1,o.push({...s,type:`diveStart`});return}case`sinking`:e.phaseTime+=a,e.submerge=Math.min(1,e.phaseTime/n.sinkTime),e.phaseTime>=n.sinkTime-Te&&(e.divePhase=`under`,e.phaseTime=0,e.submerge=1,o.push({...s,type:`diveUnder`}));return;case`under`:{e.phaseTime+=a,e.underTime+=a;let c=i<n.minDepth?`shallow`:e.underTime>=r-n.foamWarningTime-Te?`timeUp`:t.dive?null:`released`;c&&(e.divePhase=`surfacing`,e.phaseTime=0,o.push({...s,type:`foamWarning`,reason:c}));return}case`surfacing`:{e.phaseTime+=a,e.underTime+=a;let t=n.foamWarningTime>0?e.phaseTime/n.foamWarningTime:1;if(e.submerge=1-Math.max(0,(t-.6)/.4)*.7,t<.999999&&i>=n.forceUpDepth)return;e.divePhase=`surface`,e.phaseTime=0,e.submerge=0,e.diveCooldown=n.cooldown,o.push({...s,type:`surfaced`,time:e.underTime,distance:e.underDistance})}}}var a=(e,t,n)=>e<t?t:e>n?n:e,o=(e,t,n)=>e+(t-e)*n,s=(e,t,n)=>{let r=a((n-e)/(t-e),0,1);return r*r*(3-2*r)},c=(e,t,n)=>e<t?Math.min(e+n,t):Math.max(e-n,t);function l(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}var u=e=>e-Math.PI*2*Math.round(e/(Math.PI*2));function d(e,t,n,r,i,s,l,u){let d={boat:e.id,x:e.x,z:e.z},f=F(e),p=a(t.steer,-1,1),m=a(t.throttle,-1,1),h=a((r.damage.from-e.health/n.health)/r.damage.from,0,1),g=Math.sin(e.heading),_=Math.cos(e.heading),v=e.vx*g+e.vz*_;if(e.drifting){let n=e.driftCharge;e.driftCharge+=l,n<r.driftSmallCharge&&e.driftCharge>=r.driftSmallCharge&&u.push({...d,type:`driftLevel`,level:1}),n<r.driftLargeCharge&&e.driftCharge>=r.driftLargeCharge&&u.push({...d,type:`driftLevel`,level:2});let i=e.divePhase!==`surface`||v<r.driftMinSpeed*.6;if(i||!t.drift){if(!i){let t=e.driftCharge>=r.driftLargeCharge?2:+(e.driftCharge>=r.driftSmallCharge);t&&(e.boostTime=r.boostTime,e.boostPower=t===2?r.boostLarge:r.boostSmall,u.push({...d,type:`boost`,level:t}))}e.drifting=!1,e.driftCharge=0}}else t.drift&&Math.abs(p)>.25&&v>r.driftMinSpeed&&!e.airborne&&e.divePhase===`surface`&&(e.drifting=!0,e.driftDir=Math.sign(p),e.driftCharge=0,u.push({...d,type:`driftStart`}));f&&(e.boostTime=0),e.boostTime=Math.max(0,e.boostTime-l);let y=e.boostTime>0,b=Math.max(a(Math.abs(v)/7,0,1),m===0?0:.3),x=p*n.turnRate*b*(v<-.5?-1:1);e.drifting&&(x=e.driftDir*o(.45,1.3,(p*e.driftDir+1)/2)*n.turnRate*r.driftTurn),x*=1-r.damage.turn*h,e.airborne&&(x*=r.airControl),e.yawRate+=(-x-e.yawRate)*(1-Math.exp(-r.yawResponse*l)),e.heading+=e.yawRate*l,g=Math.sin(e.heading),_=Math.cos(e.heading),v=e.vx*g+e.vz*_;let S=e.vx*_-e.vz*g;if(!e.airborne){let t=n.topSpeed*(1-r.damage.speed*h)*(f?i.speedFactor:1)*(y?1+e.boostPower:1);if(m>0){let e=Math.sqrt(Math.max(0,(t*m)**2-S*S));if(v<e){let i=v>0?1-v/t*.55:1.4;v=Math.min(e,v+n.accel*i*(y?r.boostAccel:1)*l)}else v=e+(v-e)*Math.exp(-r.overspeedDrag*l)}else m<0?v=c(v,r.reverseSpeed*m,(v>0?r.brake:n.accel*.6)*l):v*=Math.exp(-r.coastDrag*l);if(!f){let e=s.slopeX*g+s.slopeZ*_,t=e*Math.sign(v||1)<0;v-=e*r.waveRide*(t?1:r.waveClimb)*l}let a=S;S*=Math.exp(-(e.drifting?r.driftGrip:r.grip)*l);let o=(a*a-S*S)*r.gripTransfer;Math.abs(v)>3&&(v=Math.sign(v)*Math.sqrt(v*v+o))}e.vx=v*g+S*_,e.vz=v*_-S*g}function f(e,t,n,r,i){let a={boat:e.id,x:e.x,z:e.z};if(e.airborne){e.airTime+=r,e.vy-=n.gravity*r,e.y+=e.vy*r,e.y<=t&&(i.push({...a,type:`land`,impact:Math.max(0,-e.vy)}),e.airborne=!1,e.waterTime=0,e.y=t,e.vy=0);return}e.waterTime+=r;let o=Math.hypot(e.vx,e.vz),s=e.y+e.vy*r-.5*n.gravity*r*r;e.waterTime>=n.launchRest&&e.vy>=n.launchMinRise&&o>=n.launchMinSpeed&&s>t&&e.divePhase===`surface`?(p(e,Math.min(e.vy*n.launchPop,n.launchMax),i),e.y=Math.min(s,e.y+e.vy*r)):(e.vy=(t-e.y)/r,e.y=t)}function p(e,t,n){e.airborne=!0,e.airTime=0,e.vy=t,n.push({boat:e.id,x:e.x,z:e.z,type:`launch`,rise:t})}function m(e,t,n,r){let i=n-e.x,a=r-e.z,o=Math.cos(e.rot),c=Math.sin(e.rot),l=(i*o-a*c)/e.rx,u=(i*c+a*o)/e.rz,d=Math.atan2(l,u),f=1+e.wobble*(Math.sin(3*d+e.x)+.6*Math.sin(5*d+e.z)),p=Math.hypot(l,u)/f,m=e.top<0?-e.top:0;if(p<=1)return e.top<0?m:-e.top*s(0,.55,1-p);let h=(p-1)*Math.min(e.rx,e.rz);return m+(t-m)*s(0,e.shelf,h)}function h(e,t,n){let r=e.deepDepth;for(let i of e.islands)r=Math.min(r,m(i,e.deepDepth,t,n));return r}function g(e,t,n,r){let i=t-e.x,a=n-e.z;if(e.kind===`circle`){let t=Math.hypot(i,a);return t>=e.r+r?null:t>1e-4?{nx:i/t,nz:a/t,depth:e.r+r-t}:{nx:1,nz:0,depth:e.r+r}}let o=Math.cos(e.rot),s=Math.sin(e.rot),c=i*o-a*s,l=i*s+a*o,u=Math.max(-e.hx,Math.min(e.hx,c)),d=Math.max(-e.hz,Math.min(e.hz,l)),f=c-u,p=l-d,m=Math.hypot(f,p),h;if(m>=r)return null;if(m>1e-4)f/=m,p/=m,h=r-m;else{let t=e.hx-Math.abs(c),n=e.hz-Math.abs(l);f=t<n?Math.sign(c)||1:0,p=t<n?0:Math.sign(l)||1,h=Math.min(t,n)+r}return{nx:f*o+p*s,nz:-f*s+p*o,depth:h}}var _=(e,t,n,r)=>g(e,t,n,r)!==null;function v(e,t,n,r,i){return y(e,t,n,r,i)!==void 0}function y(e,t,n,r,i){return e.obstacles.find(e=>!(i===`shots`?e.shotsPass:i===`divers`&&e.diveUnder)&&g(e,t,n,Math.max(r,.01))!==null)}function b(e,t,n,r){let i=Math.sin(e.heading),a=Math.cos(e.heading),o=Math.max(-r.hullOffset,Math.min(r.hullOffset,(t-e.x)*i+(n-e.z)*a));return Math.hypot(e.x+i*o-t,e.z+a*o-n)}function x(e,t,n,r,i){let a=h(e,t,n)+i;if(a>=r)return null;let o=h(e,t+.5,n)-h(e,t-.5,n),s=h(e,t,n+.5)-h(e,t,n-.5),c=Math.hypot(o,s);if(c<1e-5){let r=e.islands.find(e=>Math.hypot(t-e.x,n-e.z)<Math.max(e.rx,e.rz)*1.2);if(!r)return null;let i=Math.cos(r.rot),a=Math.sin(r.rot),o=r.rx<r.rz,s=Math.sign(o?(t-r.x)*i-(n-r.z)*a:(t-r.x)*a+(n-r.z)*i)||1;return o?{nx:i*s,nz:-a*s,depth:1}:{nx:a*s,nz:i*s,depth:1}}return{nx:o/c,nz:s/c,depth:Math.min(2,(r-a)/c*2*.5)}}function S(e,t,n,r,i,a=0){let o=16*r,s=0,c=(t,r)=>{let i=Math.min(t.depth,r);e.x+=t.nx*i,e.z+=t.nz*i;let a=-(e.vx*t.nx+e.vz*t.nz);a>0&&(e.vx+=t.nx*a*(1+n.bounce),e.vz+=t.nz*a*(1+n.bounce),s=Math.max(s,a))},l=t.obstacles.filter(t=>!(t.diveUnder&&F(e))),u=l.filter(t=>{let n=g(t,e.x,e.z,.01);return n&&c(n,o),n!==null});for(let r of[1,-1]){let i=Math.sin(e.heading)*n.hullOffset*r,s=Math.cos(e.heading)*n.hullOffset*r;for(let t of l){if(u.includes(t))continue;let r=g(t,e.x+i,e.z+s,n.hullRadius);r&&c(r,o)}let d=x(t,e.x+i,e.z+s,n.draft,a);d&&c(d,o*2)}s>3&&(e.drifting=!1,e.driftCharge=0,i.push({boat:e.id,x:e.x,z:e.z,type:`bump`,impact:s}));let d=Math.hypot(e.x,e.z);if(d>t.radius){let n=(d-t.radius)*t.boundaryPush*r;e.vx-=e.x/d*n,e.vz-=e.z/d*n}}var C=e=>{let t=e.config.map.guns;return t?{...t,owner:-1,left:0,by:-1,hold:0,rest:0,reload:0,next:0}:null};function w(e,t){for(let n=1;n<e.length;n++){let r=e[n-1],i=e[n],a=Math.hypot(i.x-r.x,i.z-r.z);if(t>a){t-=a;continue}let o=a>0?t/a:0;return{x:r.x+(i.x-r.x)*o,z:r.z+(i.z-r.z)*o,heading:Math.atan2(i.x-r.x,i.z-r.z)}}return null}function T(e,t){let{hull:n}=e.config.match.supply,r=w(e.route,t.at+n.hz*.6),i=w(e.route,Math.max(0,t.at-n.hz*.6));return!r||!i?!1:(t.x=(r.x+i.x)/2,t.z=(r.z+i.z)/2,t.heading=Math.atan2(r.x-i.x,r.z-i.z),Object.assign(t.block,{x:t.x,z:t.z,rot:t.heading}),!0)}function E(e,t,n){let{rare:r,stay:i}=e.config.match.supply,a=t.dropped%2?1:-1,o=e.config.match.supply.hull.hz+4,s=t.x-Math.sin(t.heading)*o+Math.cos(t.heading)*4*a,c=t.z-Math.cos(t.heading)*o-Math.sin(t.heading)*4*a,l=r[(e.seed+e.round+t.dropped)%r.length];t.dropped++,e.crates.push({id:e.nextId++,x:s,z:c,item:l,returnsIn:0,taken:0,left:i}),n.push({boat:-1,x:s,z:c,type:`supplyDrop`,item:l})}var D=(e,t,n,r=.01)=>!!e.supply&&e.supply.down<0&&_(e.supply.block,t,n,r),O=(e,t)=>e.config.breaks[t.kind],k=e=>e.place.obstacles.filter(e=>e.breaks).map(t=>({id:t.id,kind:t.breaks,o:t,health:e.config.breaks[t.breaks].health,state:e.config.breaks[t.breaks].hidden?`broken`:`whole`,spent:!1,left:1/0,by:-1,atX:t.x,atZ:t.z}));function A(e,t,n){return e.pieces.find(r=>{let{legs:i}=O(e,r),{o:a}=r;if(!i||r.state===`broken`||a.kind!==`box`)return!1;let o=Math.cos(a.rot),s=Math.sin(a.rot),c=t-a.x,l=n-a.z,u=c*o-l*s,d=c*s+l*o;if(Math.abs(u)>a.hx||Math.abs(Math.abs(d)-a.hz+i.inset)>i.radius)return!1;let f=(u+a.hx-1.2)/i.every;return Math.abs(f-Math.round(f))*i.every<i.radius})}function j(e,t,n,r,i,a){let o=e.pieces.filter(e=>e.kind===t&&!e.spent).sort((e,t)=>Math.hypot(e.o.x-n,e.o.z-r)-Math.hypot(t.o.x-n,t.o.z-r))[0];o&&(Object.assign(o,{state:`fuse`,spent:!0,by:i,left:O(e,o).fuse,health:O(e,o).health}),a.push({boat:-1,x:o.o.x,z:o.o.z,type:`fuse`,piece:o.id,kind:t}))}function ee(e,t,n,r){let{o:i}=t,{reach:a}=O(e,t).calve,o=i.face??Math.atan2(n-i.x,r-i.z),s=(i.kind===`circle`?i.r:i.hz)+a;return{x:i.x+Math.sin(o)*s,z:i.z+Math.cos(o)*s}}function M(e,t,n){let{calve:r,fall:i}=O(e,t);for(let a of e.boats)!a.sunk&&(r?b(a,t.atX,t.atZ,e.config.handling)<r.radius:_(t.o,a.x,a.z,2.2))&&N(e,a,i,t.by>=0&&e.foe(t.by,a)?t.by:-1,r?`icefall`:`wreck`,n)}function te(e,t,n,r,i,a,o){for(let s of e.pieces){if(s.state!==`whole`||!_(s.o,t,n,Math.max(r,.01))||(s.health-=i,s.health>0))continue;let{fuse:c,sheds:l,hidden:u}=O(e,s);if(s.by=a,l)s.health=O(e,s).health,j(e,l,t,n,a,o);else if(u)ne(e,s,o);else if(!c)ne(e,s,o);else{if(s.state=`fuse`,s.left=c,O(e,s).calve){let r=ee(e,s,t,n);s.atX=r.x,s.atZ=r.z}o.push({boat:-1,x:s.atX,z:s.atZ,type:`fuse`,piece:s.id,kind:s.kind})}}{let s=e.supply,{health:c,crates:l}=e.config.match.supply;if(!(!s||s.down>=0||!_(s.block,t,n,Math.max(r,.01)))){for(s.health-=i;s.dropped<l&&s.health<=c*(1-(s.dropped+1)/l)+1e-6;)E(e,s,o);s.health>0||(s.down=0,e.refreshObstacles(),o.push({boat:a,x:s.x,z:s.z,type:`supplySunk`}))}}}function ne(e,t,n){let{blast:r,fire:i,returnAfter:a,fall:o,hidden:s,calve:c}=O(e,t),l=t.atX,u=t.atZ;if(t.state=`broken`,t.left=a??1/0,e.refreshObstacles(),n.push({boat:t.by,x:l,z:u,type:`break`,piece:t.id,kind:t.kind}),o&&!s&&M(e,t,n),c&&(ie(e,l,u,c.radius,n),e.swells.push({x:l,z:u,front:0,kind:t.kind,met:[]})),i&&e.fires.push({id:e.nextId++,x:l,z:u,radius:i.radius,left:i.time,by:t.by}),r){for(let i of e.boats){let a=Math.hypot(i.x-l,i.z-u);i.sunk||F(i)||a>r.radius||(le(i,l,u,r.shove,r.lift,e.config.boats[i.type].mass,n),N(e,i,r.damage*(1-.5*(a/r.radius)),t.by>=0&&e.foe(t.by,i)?t.by:-1,`blast`,n))}te(e,l,u,r.radius,r.damage,t.by,n)}}function re(e,t,n){if(F(t)||t.airborne)return;let r=Math.hypot(t.vx,t.vz);for(let i of e.pieces){let{ram:a,slow:o=1,cost:s}=O(e,i);if(!(i.state!==`whole`||!a||r<a)&&_(i.o,t.x+Math.sin(t.heading)*3,t.z+Math.cos(t.heading)*3,1)&&(i.by=t.id,t.vx*=o,t.vz*=o,ne(e,i,n),s&&N(e,t,s/e.config.boats[t.type].mass,-1,`ice`,n),t.sunk))return}}function ie(e,t,n,r,i){for(let a of e.pieces)a.state===`whole`&&O(e,a).ram&&_(a.o,t,n,r)&&(a.by=-1,ne(e,a,i))}var ae=Math.PI/180,oe=4,se=e=>!e.sunk&&!F(e);function ce(e,t,n){let{items:r}=e.config.combat.crates;return r[Math.floor(l(e.seed^t*7919+n*104729+17)()*r.length)]}function N(e,t,n,r,i,a){if(t.sunk||e.over||r>=0&&r!==t.id&&!e.foe(r,t))return;let o={boat:t.id,x:t.x,z:t.z};if(t.safeFor>0||t.shield>0){a.push({...o,type:`protected`,y:t.y});return}let s=Math.min(t.health,Math.round(n));if(t.health-=s,r>=0&&r!==t.id&&(t.lastHitBy=r,t.lastHitAge=0),a.push({...o,type:`hit`,by:r,amount:s,cause:i,y:t.y}),t.health>0)return;let c=t.lastHitBy>=0&&t.lastHitAge<=e.config.combat.creditTime?t.lastHitBy:-1,l=e.boats.find(e=>e.id===c);t.deaths++,t.sunk=!0,t.respawnIn=e.config.combat.respawn.delay,t.item=null,t.shield=0,t.drifting=!1,t.boostTime=0,a.push({...o,type:`sink`,by:c,cause:i}),t.streak>=3&&a.push({...o,type:`streakEnd`,by:c,count:t.streak}),t.streak=0,l&&(l.sinks++,l.streak++,e.mode===`teams`&&e.teamScore[l.team]++,l.streak>1&&a.push({boat:l.id,x:l.x,z:l.z,type:`streak`,count:l.streak}))}function le(e,t,n,r,i,a,o){if(e.sunk||e.safeFor>0)return;let s=e.x-t,c=e.z-n,l=Math.hypot(s,c),u=l>.1?s/l:Math.cos(e.heading),d=l>.1?c/l:-Math.sin(e.heading);e.vx+=u*r/a,e.vz+=d*r/a,!e.airborne&&e.divePhase===`surface`&&p(e,i/a,o)}function ue(e,t,n,r){let i=0,a=n.x,o=n.z;for(let s=0;s<3;s++)i=Math.hypot(a-e,o-t)/r,a=n.x+n.vx*i,o=n.z+n.vz*i;return{x:a,z:o,time:i}}function de(e,t){let n=e.config.combat.cannon;return pe(e,t,n.range+n.muzzleForward,n.assistAngle,e=>ue(t.x,t.z,e,n.speed))}function fe(e,t){let n=e.config.combat.cannon,r=null;for(let i of e.pieces){let a=e.config.breaks[i.kind].aimed,{o}=i;if(!a||i.state!==`whole`)continue;let s=o.kind===`circle`?o.r:o.hx,c=o.x-t.x,l=o.z-t.z,d=Math.hypot(c,l),f=d-s-n.muzzleForward,p=u(Math.atan2(c,l)-t.heading);if(f<0||f>a||Math.abs(p)>n.assistAngle*ae||r&&Math.abs(p)>=Math.abs(r.turn))continue;let m=!0;for(let r=n.muzzleForward;m&&r<d-s-2;r+=3){let n=t.x+c/d*r,i=t.z+l/d*r,a=y(e.config.map,n,i,0,`shots`);m=e.groundAt(n,i)<2&&(!a||a===o||!!e.config.breaks[a.breaks??``]?.ram)}m&&(r={piece:i,turn:p,distance:f})}return r}function pe(e,t,n,r,i){let a=null;for(let o of e.boats){if(o.id===t.id||o.team===t.team||!se(o)||Math.hypot(o.x-t.x,o.z-t.z)>n)continue;let e=i(o),s=u(Math.atan2(e.x-t.x,e.z-t.z)-t.heading);Math.abs(s)<=r*ae&&(!a||Math.abs(s)<Math.abs(a.turn))&&(a={boat:o,turn:s})}return a}function me(e,t){let n=e.config.combat.mortar,r=pe(e,t,n.range,n.aimAngle,e=>e);return r?(e=>({x:e.x+e.vx*n.delay*.8,z:e.z+e.vz*n.delay*.8}))(r.boat):{x:t.x+Math.sin(t.heading)*n.blind,z:t.z+Math.cos(t.heading)*n.blind}}function he(e,t,n,r,i){t.reload=Math.max(0,t.reload-r),t.safeFor=Math.max(0,t.safeFor-r),t.shield=Math.max(0,t.shield-r),t.rapid=Math.max(0,t.rapid-r),t.ramGrace=Math.max(0,t.ramGrace-r),t.lastHitAge+=r;let o=n.item&&!t.itemHeld;if(t.itemHeld=n.item,F(t)||e.over||(n.fire&&t.reload<=1e-6&&function(e,t,n){let r=e.config.combat.cannon;t.reload=t.rapid>0?e.config.combat.rapid.reload:r.reload,t.safeFor=0;let i=de(e,t),o=i?null:fe(e,t),s=i??o,c=t.heading+(s?a(s.turn,-r.assistTurn*ae,r.assistTurn*ae):0),l=Math.sin(c),u=Math.cos(c),d=t.x+Math.sin(t.heading)*r.muzzleForward,f=t.z+Math.cos(t.heading)*r.muzzleForward,p=t.y+r.muzzleUp,m=i?a(Math.hypot(i.boat.x-d,i.boat.z-f),2,r.range):o?Math.max(2,o.distance):r.range,h=o?5:e.seaHeightAt(d+l*m,f+u*m)+(i?.8:0),g=m/r.speed;e.shots.push({id:e.nextId++,by:t.id,x:d,y:p,z:f,vx:l*r.speed,vy:(h-p)/g+.5*r.gravity*g,vz:u*r.speed,left:o?m+12:r.range,damage:t.rapid>0?e.config.combat.rapid.damage:r.damage}),n.push({boat:t.id,x:d,z:f,type:`fire`,y:p,heading:c}),function(e,t,n){let r=e.guns,i=e.config.match.guns;if(!r||r.owner!==t.id||r.reload>0)return;let a=pe(e,t,i.sight,i.aimAngle,e=>e)?.boat,o=a?a.x+a.vx*i.delay*.85:t.x+Math.sin(t.heading)*i.blind,s=a?a.z+a.vz*i.delay*.85:t.z+Math.cos(t.heading)*i.blind,c=r.barrels[r.next%r.barrels.length];Math.hypot(o-c.x,s-c.z)>i.range||(r.reload=i.reload,e.strikes.push({id:e.nextId++,by:t.id,x:o,z:s,left:i.delay,delay:i.delay,radius:i.radius,damage:i.damage,cause:`gun`,fromX:c.x,fromZ:c.z}),n.push({boat:t.id,x:c.x,z:c.z,type:`gunFire`,barrel:r.next%r.barrels.length,toX:o,toZ:s}),r.next++)}(e,t,n)}(e,t,i),o&&t.item&&function(e,t,n){let r=Math.sin(t.heading),i=Math.cos(t.heading);if(t.item!==`shield`&&(t.safeFor=0),t.item===`torpedo`||t.item===`salvo`){let{count:r,spread:i}=t.item===`salvo`?e.config.combat.salvo:{count:1,spread:0};for(let a=0;a<r;a++){let o=t.heading+(a-(r-1)/2)*i*ae,s=t.x+Math.sin(o)*4.5,c=t.z+Math.cos(o)*4.5;e.torpedoes.push({id:e.nextId++,by:t.id,x:s,z:c,heading:o,left:e.config.combat.torpedo.range}),n.push({boat:t.id,x:s,z:c,type:`torpedoFire`,heading:o})}}else if(t.item===`rapid`)t.rapid=e.config.combat.rapid.time,t.reload=0,n.push({boat:t.id,x:t.x,z:t.z,type:`rapid`});else if(t.item===`barrage`){let r=e.config.combat.barrage,i=me(e,t),a=l(e.seed^e.tick);for(let n=0;n<r.count;n++){let o=a()*6.283,s=n?r.scatter*Math.sqrt(a()):0,c=r.delay+n*r.every;e.strikes.push({id:e.nextId++,by:t.id,x:i.x+Math.sin(o)*s,z:i.z+Math.cos(o)*s,left:c,delay:c,radius:r.radius,damage:r.damage,cause:`rocket`,fromX:t.x,fromZ:t.z})}n.push({boat:t.id,x:t.x,z:t.z,type:`barrage`,toX:i.x,toZ:i.z})}else if(t.item===`shield`)t.shield=e.config.combat.shield.time,n.push({boat:t.id,x:t.x,z:t.z,type:`shieldUp`});else if(t.item===`harpoon`){let a=e.config.combat.harpoon,o=t.x+r*4,s=t.z+i*4,c=pe(e,t,a.range+4,a.aimAngle,e=>ue(t.x,t.z,e,a.speed)),l=t.heading+(c?.turn??0);e.harpoons.push({id:e.nextId++,by:t.id,x:o,y:t.y+1.2,z:s,heading:l,left:a.range}),n.push({boat:t.id,x:o,z:s,type:`harpoonFire`,heading:l})}else if(t.item===`mortar`){let r=me(e,t),{delay:i,radius:a,damage:o}=e.config.combat.mortar;e.strikes.push({id:e.nextId++,by:t.id,...r,left:i,delay:i,radius:a,damage:o,cause:`mortar`,fromX:t.x,fromZ:t.z}),n.push({boat:t.id,x:t.x,z:t.z,type:`mortarFire`,toX:r.x,toZ:r.z})}else if(t.item===`shockwave`){let r=e.config.combat.shockwave;n.push({boat:t.id,x:t.x,z:t.z,type:`shockwave`});for(let i of e.boats)i.id===t.id||i.team===t.team||i.sunk||Math.hypot(i.x-t.x,i.z-t.z)>r.radius||(I(i,e.config.dive,n),le(i,t.x,t.z,r.shove,r.lift,e.config.boats[i.type].mass,n),N(e,i,r.damage,t.id,`shockwave`,n))}else{let a=e.config.combat.mines;for(let o=0;o<a.count;o++){let s=(o-(a.count-1)/2)*a.spacing,c=t.x-r*a.behind+i*s,l=t.z-i*a.behind-r*s;e.depthAt(c,l)<.5||v(e.config.map,c,l,.5,`boats`)||(e.mines.push({id:e.nextId++,by:t.id,x:c,z:l,age:0}),n.push({boat:t.id,x:c,z:l,type:`mineDrop`}))}}t.item=null}(e,t,i),t.item))return;let{reach:s}=e.config.combat.crates;for(let n of e.crates)if(!(n.returnsIn>0||t.y-e.seaHeightAt(n.x,n.z)>2.5||b(t,n.x,n.z,e.config.handling)>s)){t.item=n.item,n.returnsIn=e.config.combat.crates.returnTime/(e.timed&&e.matchTime>=e.config.match.rush.at?e.config.match.rush.crateFactor:1),n.taken++,i.push({boat:t.id,x:n.x,z:n.z,type:`pickup`,item:n.item});return}}function ge(e,t,n){let r=e.config.combat.surfacing,i=e.config.handling;for(let a of e.boats)a.id===t.id||a.team===t.team||!se(a)||a.y-t.y>3||Math.min(...[-1,0,1].map(e=>b(a,t.x+Math.sin(t.heading)*i.hullOffset*e,t.z+Math.cos(t.heading)*i.hullOffset*e,i)))>i.hullRadius+r.reach||(t.ramGrace=a.ramGrace=Math.max(a.ramGrace,e.config.combat.ram.grace),le(a,t.x,t.z,r.shove,r.lift,e.config.boats[a.type].mass,n),N(e,a,r.damage,t.id,`surfacing`,n))}function _e(e,t,n){let r={nx:0,nz:0,d:1/0},i=(t,i,o)=>{let s=Math.sin(i.heading),c=Math.cos(i.heading);for(let l of[-1,0,1]){let u=t.x+Math.sin(t.heading)*n*l,d=t.z+Math.cos(t.heading)*n*l,f=a((u-i.x)*s+(d-i.z)*c,-n,n),p=i.x+s*f-u,m=i.z+c*f-d,h=Math.hypot(p,m);h<r.d&&(r=h>.001?{nx:p/h*o,nz:m/h*o,d:h}:{nx:Math.sin(e.heading),nz:Math.cos(e.heading),d:h})}};return i(e,t,1),i(t,e,-1),r}function ve(e,t,n){let r=e.config.combat.mines;e.mines=e.mines.filter(e=>e!==t),n.push({boat:t.by,x:t.x,z:t.z,type:`explode`,kind:`mine`}),te(e,t.x,t.z,r.blast,r.damage,t.by,n);for(let i of e.boats)i.sunk||!e.foe(t.by,i)||i.y-e.seaHeightAt(t.x,t.z)>r.jumpHeight+2||b(i,t.x,t.z,e.config.handling)-e.config.handling.hullRadius>r.blast||(le(i,t.x,t.z,r.shove,r.lift,e.config.boats[i.type].mass,n),N(e,i,r.damage,t.by,`mine`,n))}function ye(e){return e.config.map.crates.map((t,n)=>({id:n,...t,item:ce(e,n,0),returnsIn:0,taken:0}))}var be={light:{health:80,topSpeed:28,accel:20,turnRate:1.7,mass:.8,ramDamage:.8,maxDiveTime:6.5},balanced:{health:100,topSpeed:24.5,accel:18,turnRate:1.4,mass:1,ramDamage:1,maxDiveTime:6},heavy:{health:130,topSpeed:21,accel:15,turnRate:1.15,mass:1.4,ramDamage:1.3,maxDiveTime:5.5}},xe={sinkTime:.4,cooldown:12,speedFactor:.8,bubbleTime:1,foamWarningTime:.5,minDepth:4,forceUpDepth:2,breachSpeed:5.5},Se={reverseSpeed:9,brake:24,coastDrag:.55,overspeedDrag:.9,grip:4.5,gripTransfer:.92,yawResponse:9,airControl:.35,driftMinSpeed:8,driftGrip:2.1,driftTurn:1.35,driftSmallCharge:1,driftLargeCharge:2,boostSmall:.2,boostLarge:.4,boostTime:1.5,boostAccel:3,waveRide:38,waveClimb:.45,gravity:17,launchMinSpeed:14,launchMinRise:2.4,launchPop:1.18,launchRest:.9,launchMax:12.5,hullReach:3,bounce:.35,hullRadius:1.4,hullOffset:2.1,draft:.7,damage:{from:.5,turn:.22,speed:.1}},Ce={amplitude:1,crestSharpness:1.8,shoalDepth:8,shoalMin:.12,waves:[{angle:200,length:62,height:1.05,speed:9.8},{angle:236,length:38,height:.46,speed:7.7},{angle:168,length:24,height:.24,speed:6.1},{angle:262,length:15,height:.11,speed:4.8},{angle:145,length:10,height:.055,speed:4},{angle:215,length:7,height:.03,speed:3.3}]},we={cannon:{damage:15,reload:.65,range:45,speed:85,gravity:14,muzzleForward:3.7,muzzleUp:1.5,hitRadius:.25,assistAngle:10,assistTurn:7},ram:{minSpeed:12,fullSpeed:34,minDamage:10,maxDamage:35,returned:.25,bounce:.45,grace:.7},surfacing:{damage:10,reach:1.8,shove:11,lift:5},torpedo:{damage:45,speed:38,range:130,hitRadius:.9,minDepth:1,jumpHeight:1.4,shove:9,lift:5},mines:{damage:35,count:3,behind:6,spacing:5,armTime:.8,life:45,trigger:1.4,blast:4.5,shotRadius:1.1,jumpHeight:1.4,shove:8,lift:6},harpoon:{damage:10,range:30,speed:80,hitRadius:.8,aimAngle:16,pull:46,topPull:17,hold:2.5,release:7},shield:{time:4},shockwave:{damage:15,radius:14,shove:20,lift:7},mortar:{damage:40,radius:8,delay:1.5,range:75,blind:45,aimAngle:25,shove:10,lift:7},salvo:{count:3,spread:9},barrage:{count:7,scatter:9,every:.18,delay:1.2,damage:22,radius:5},rapid:{time:6,reload:.17,damage:7},crates:{returnTime:8,reach:2.4,items:[`torpedo`,`mines`,`harpoon`,`shield`,`shockwave`,`mortar`]},respawn:{delay:3,protection:2},creditTime:8},P={length:180,tide:{from:90,to:105,drop:2.3},event:{warnAt:55,from:60,to:80,kinds:[`whirlpool`,`wave`]},whirlpool:{radius:42,core:6,pull:19,swirl:13,dip:6.5,ramp:3,damage:9,every:.5,boostGrip:.15},wave:{height:5.6,length:8,band:62,shove:17,lift:7,damage:12,face:.62},rush:{at:150,crateFactor:2},zones:{captureTime:4,helper:.5,pointEvery:2},storm:{waves:1.35,sight:62,beamTurn:.55,beamWidth:.17,beamReach:135},supply:{times:[18,100],speed:10,health:120,crates:3,stay:40,sinkTime:6,rare:[`salvo`,`barrage`,`rapid`],hull:{hx:2.4,hz:13.5}},guns:{captureTime:3,time:25,rest:8,reload:1.5,delay:1.15,sight:95,aimAngle:25,blind:50,range:140,damage:26,radius:6}},e={count:7,maxBoats:8,skill:.55,thinkTime:.16,memory:5,aimWobble:9,fireAngle:7,styles:{chaser:{ram:1,crate:.35,dive:.45,ambush:.15,keep:0},ambusher:{ram:.5,crate:.7,dive:.8,ambush:.9,keep:14},collector:{ram:.3,crate:1,dive:.55,ambush:.3,keep:20}}},t=[{name:`You`,color:`#ff6a1f`,style:`chaser`,boat:`balanced`},{name:`Viper`,color:`#2fb36b`,style:`ambusher`,boat:`balanced`,line:`strikes from below`,habits:{ambush:1,dive:.9,keep:10}},{name:`Kraken`,color:`#8a4fd0`,style:`ambusher`,boat:`heavy`,line:`drags boats in close`,habits:{ram:.8,keep:0,ambush:.5,likes:[`harpoon`,`shockwave`]}},{name:`Hammer`,color:`#d8a21a`,style:`chaser`,boat:`heavy`,line:`rams first, shoots later`,habits:{crate:.1,dive:.25,ambush:.05}},{name:`Reaper`,color:`#c2222e`,style:`chaser`,boat:`balanced`,line:`hunts whoever is in the lead`,habits:{leader:1,ram:.55,keep:10}},{name:`Ghost`,color:`#cfd8df`,style:`ambusher`,boat:`light`,line:`finishes off damaged boats`,habits:{weak:1,dive:1,keep:16}},{name:`Tempest`,color:`#1f86d6`,style:`chaser`,boat:`light`,line:`makes fast passes and never sits still`,habits:{ram:.2,keep:18,drift:1}},{name:`Anvil`,color:`#1fb7b0`,style:`collector`,boat:`heavy`,line:`fills the water with mines and mortar shells`,habits:{likes:[`mines`,`mortar`]}}],Ee={floe:{health:28,ram:11,slow:.8,cost:6,returnAfter:40},berg:{health:30,aimed:90,fuse:1.4,fall:45,calve:{reach:7,radius:9,wave:{radius:32,speed:30,shove:15,lift:7}}},wall:{health:30,aimed:90,fuse:1.4,fall:45,calve:{reach:6,radius:9,wave:{radius:32,speed:30,shove:15,lift:7}},returnAfter:40},barge:{health:28,returnAfter:35,blast:{radius:14,damage:38,shove:15,lift:8},fire:{radius:8,time:9}},rig:{health:45,aimed:90,fuse:2.5,blast:{radius:27,damage:50,shove:20,lift:9},fire:{radius:19,time:16}},pier:{health:60,fuse:1.1,legs:{every:5.6,inset:.8,radius:.65},fall:45},cargo:{health:45,sheds:`container`},container:{health:30,hidden:!0,fuse:1,life:28,fall:30}},n={id:`harbour`,name:`Harbour`,radius:160,boundaryPush:12,deepDepth:16,lamp:{x:-69,z:40,height:23},spawn:{x:0,z:-118,heading:0},whirlpool:{x:4,z:4},spawns:[{x:0,z:-118},{x:100,z:-96},{x:138,z:14},{x:108,z:98},{x:48,z:98},{x:-24,z:136},{x:-104,z:88},{x:-134,z:-34},{x:-84,z:-112}],crates:[{x:0,z:0},{x:-24,z:14},{x:34,z:16},{x:-8,z:56},{x:36,z:74},{x:-62,z:84},{x:-112,z:26},{x:-62,z:-12},{x:-44,z:-88},{x:28,z:-92},{x:92,z:-40},{x:128,z:48}],zones:[{id:`lighthouse`,name:`Lighthouse`,x:-86,z:-2,radius:17},{id:`pier`,name:`Pier`,x:-16,z:57,radius:15},{id:`fort`,name:`Fort`,x:122,z:44,radius:17}],guns:{name:`Fort guns`,x:40,z:46,radius:9,barrels:[{x:74,z:37},{x:74,z:63.5}]},route:[[200,-113],[148,-84],[116,-84],[92,-96],[68,-112],[40,-112],[20,-96],[0,-76],[-4,-48],[0,-20],[-20,0],[-48,-4],[-76,-8],[-104,-4],[-124,16],[-128,44],[-136,72],[-148,84],[-200,113]],islands:[{id:`lighthouse`,x:-72,z:40,rx:30,rz:22,rot:.3,wobble:.09,shelf:30,top:7},{id:`fort`,x:80,z:52,rx:27,rz:30,rot:-.2,wobble:.07,shelf:28,top:6},{id:`islet`,x:62,z:-70,rx:12,rz:16,rot:.6,wobble:.12,shelf:26,top:4},{id:`skerry`,x:-92,z:-66,rx:15,rz:11,rot:.2,wobble:.12,shelf:24,top:4.5},{id:`north`,x:14,z:124,rx:27,rz:11,rot:.1,wobble:.1,shelf:24,top:5.5},{id:`sandbar`,x:-50,z:-40,rx:22,rz:9,rot:-.5,wobble:.1,shelf:20,top:-1.3},{id:`spit`,x:70,z:-14,rx:8,rz:17,rot:.35,wobble:.1,shelf:16,top:-1.4}],obstacles:[{id:`pierA`,kind:`box`,x:-34.5,z:36,hx:10.5,hz:3,rot:0,diveUnder:!0,shotsPass:!0,breaks:`pier`},{id:`pierB`,kind:`box`,x:-13.5,z:36,hx:10.5,hz:3,rot:0,diveUnder:!0,shotsPass:!0,breaks:`pier`},{id:`ship`,kind:`box`,x:-10,z:82,hx:5.2,hz:31,rot:1.25,diveUnder:!0,breaks:`cargo`},{id:`wreck`,kind:`box`,x:26,z:-14,hx:4,hz:12,rot:-.5,diveUnder:!0},{id:`rockA`,kind:`circle`,x:122,z:-22,r:6.5,diveUnder:!1},{id:`rockB`,kind:`circle`,x:-128,z:-8,r:6.5,diveUnder:!1},{id:`rockC`,kind:`circle`,x:16,z:-62,r:4.5,diveUnder:!1},{id:`rockD`,kind:`circle`,x:-56,z:104,r:6,diveUnder:!1},{id:`box1`,kind:`box`,x:.6,z:94.4,hx:1.25,hz:3.05,rot:1.25,diveUnder:!0,breaks:`container`},{id:`box2`,kind:`box`,x:5.9,z:78.4,hx:1.25,hz:3.05,rot:1.25,diveUnder:!0,breaks:`container`},{id:`box3`,kind:`box`,x:-5.7,z:92.3,hx:1.25,hz:3.05,rot:1.25,diveUnder:!0,breaks:`container`},{id:`box4`,kind:`box`,x:-.4,z:76.3,hx:1.25,hz:3.05,rot:1.25,diveUnder:!0,breaks:`container`},{id:`box5`,kind:`box`,x:-19.3,z:87.8,hx:1.25,hz:3.05,rot:1.25,diveUnder:!0,breaks:`container`},{id:`box6`,kind:`box`,x:-14,z:71.8,hx:1.25,hz:3.05,rot:1.25,diveUnder:!0,breaks:`container`}]},r={id:`ice`,name:`Ice bay`,radius:190,boundaryPush:12,deepDepth:16,lamp:{x:130,z:64,height:17},spawn:{x:6,z:-150,heading:0},whirlpool:{x:26,z:20},spawns:[{x:6,z:-150},{x:92,z:-138},{x:166,z:-42},{x:164,z:20},{x:92,z:134},{x:44,z:120},{x:-150,z:20},{x:-160,z:-60},{x:-78,z:-150}],crates:[{x:26,z:20},{x:-12,z:-14},{x:62,z:-14},{x:22,z:72},{x:98,z:112},{x:-80,z:104},{x:2,z:112},{x:-112,z:-4},{x:-86,z:-94},{x:-6,z:-108},{x:104,z:-62},{x:146,z:-8}],zones:[{id:`glacier`,name:`Glacier`,x:0,z:100,radius:18},{id:`wreck`,name:`Icebreaker`,x:104,z:-54,radius:16},{id:`alley`,name:`Icebergs`,x:-96,z:-48,radius:18}],route:[[60,-220],[50,-176],[34,-140],[10,-104],[-2,-70],[-6,-36],[6,-4],[30,26],[52,58],[66,92],[84,124],[108,152],[136,184]],islands:[{id:`glacierA`,x:-138,z:88,rx:64,rz:26,rot:-.95,wobble:.07,shelf:14,top:5},{id:`glacierB`,x:-36,z:166,rx:70,rz:26,rot:-.12,wobble:.07,shelf:14,top:5},{id:`glacierC`,x:-42,z:108,rx:16,rz:36,rot:.12,wobble:.08,shelf:13,top:4.5},{id:`station`,x:122,z:66,rx:30,rz:21,rot:-.35,wobble:.08,shelf:20,top:4.5},{id:`crag`,x:138,z:-104,rx:17,rz:12,rot:.5,wobble:.13,shelf:18,top:8},{id:`shoal`,x:-58,z:12,rx:20,rz:8,rot:-.5,wobble:.1,shelf:16,top:-1.3}],obstacles:[{id:`ship`,kind:`box`,x:84,z:-86,hx:5.2,hz:31,rot:-.75,diveUnder:!0},{id:`bergA`,kind:`circle`,x:-126,z:-34,r:11,diveUnder:!1,breaks:`berg`},{id:`bergB`,kind:`circle`,x:-68,z:-28,r:9,diveUnder:!1,breaks:`berg`},{id:`bergC`,kind:`circle`,x:-100,z:-82,r:10,diveUnder:!1,breaks:`berg`},{id:`bergD`,kind:`circle`,x:-128,z:-108,r:9,diveUnder:!1,breaks:`berg`},{id:`bergE`,kind:`circle`,x:-52,z:-104,r:11,diveUnder:!1,breaks:`berg`},{id:`bergF`,kind:`circle`,x:-44,z:-62,r:7.5,diveUnder:!1,breaks:`berg`},{id:`bergG`,kind:`circle`,x:112,z:-14,r:10,diveUnder:!1,breaks:`berg`},{id:`bergH`,kind:`circle`,x:62,z:118,r:9,diveUnder:!1,breaks:`berg`},{id:`f1`,kind:`circle`,x:62,z:-108,r:7,diveUnder:!0,breaks:`floe`},{id:`f2`,kind:`circle`,x:76,z:-118,r:6,diveUnder:!0,breaks:`floe`},{id:`f3`,kind:`circle`,x:90,z:-114,r:7,diveUnder:!0,breaks:`floe`},{id:`f4`,kind:`circle`,x:104,z:-104,r:6.5,diveUnder:!0,breaks:`floe`},{id:`f5`,kind:`circle`,x:74,z:-62,r:6.5,diveUnder:!0,breaks:`floe`},{id:`f6`,kind:`circle`,x:62,z:-72,r:6,diveUnder:!0,breaks:`floe`},{id:`f7`,kind:`circle`,x:112,z:-90,r:6,diveUnder:!0,breaks:`floe`},{id:`f8`,kind:`circle`,x:-90,z:68,r:7.5,diveUnder:!0,breaks:`floe`},{id:`f9`,kind:`circle`,x:-76,z:66,r:7,diveUnder:!0,breaks:`floe`},{id:`f10`,kind:`circle`,x:-63,z:69,r:6.5,diveUnder:!0,breaks:`floe`},{id:`f11`,kind:`circle`,x:-82,z:54,r:6,diveUnder:!0,breaks:`floe`},{id:`f12`,kind:`circle`,x:84,z:30,r:6.5,diveUnder:!0,breaks:`floe`},{id:`f13`,kind:`circle`,x:96,z:22,r:6,diveUnder:!0,breaks:`floe`},{id:`f14`,kind:`circle`,x:78,z:44,r:5.5,diveUnder:!0,breaks:`floe`},{id:`wall1`,kind:`circle`,x:-20,z:149.1,r:7.5,diveUnder:!1,breaks:`wall`,face:2.97},{id:`wall2`,kind:`circle`,x:1.4,z:152,r:7.5,diveUnder:!1,breaks:`wall`,face:2.97},{id:`wall3`,kind:`circle`,x:-29,z:108.9,r:7.5,diveUnder:!1,breaks:`wall`,face:1.65},{id:`wall4`,kind:`circle`,x:-33.9,z:87.4,r:7.5,diveUnder:!1,breaks:`wall`,face:1.93},{id:`wall5`,kind:`circle`,x:-53.2,z:77.2,r:7.5,diveUnder:!1,breaks:`wall`,face:-2.73},{id:`wall6`,kind:`circle`,x:-116,z:80.1,r:7.5,diveUnder:!1,breaks:`wall`,face:2.33},{id:`wall7`,kind:`circle`,x:-131.1,z:65.5,r:7.5,diveUnder:!1,breaks:`wall`,face:2.38}]},L={id:`oil`,name:`Oil field`,radius:175,boundaryPush:12,deepDepth:16,lamp:{x:-34.4,z:26.8,height:26},spawn:{x:-46.4,z:-143.3,heading:.31},whirlpool:{x:-66,z:-91.6},spawns:[{x:-46.4,z:-143.3},{x:48.4,z:-145},{x:125.6,z:-91.4},{x:148.8,z:-19.7},{x:119.1,z:101.3},{x:36.8,z:150.8},{x:-64.6,z:144.7},{x:-139.8,z:69.5},{x:-156.3,z:10.2},{x:-119.1,z:-101.3}],crates:[{x:0,z:0},{x:29.7,z:54.4},{x:-31.6,z:-57.9},{x:-66,z:-91.6},{x:8.5,z:-109.5},{x:71,z:-66.1},{x:129,z:2.5},{x:83.2,z:73.1},{x:-1.5,z:105.7},{x:-70.2,z:63.4},{x:-93.5,z:12.4},{x:-100.6,z:-59}],zones:[{id:`canal`,name:`Canal`,x:0,z:0,radius:14.5},{id:`west`,name:`West rigs`,x:-93.2,z:46.3,radius:18},{id:`east`,name:`East rigs`,x:92.4,z:-43.6,radius:18}],route:[[-63,-199],[-49,-161],[-44,-122],[-41,-87],[-32,-58],[-14,-26],[0,0],[14,26],[30,54],[34,86],[32,121],[42,160],[60,201]],islands:[{id:`tanksW`,x:-34.4,z:26.8,rx:25,rz:45,rot:.5,wobble:.05,shelf:9,top:3.8},{id:`tanksE`,x:34.4,z:-26.8,rx:25,rz:45,rot:.5,wobble:.05,shelf:9,top:3.8},{id:`jetty`,x:-144.6,z:-39.5,rx:19,rz:12,rot:1.2,wobble:.09,shelf:18,top:3.4},{id:`north`,x:149.6,z:27.7,rx:19,rz:12,rot:1.2,wobble:.09,shelf:18,top:3.2},{id:`bank`,x:-39.2,z:103.5,rx:17,rz:7,rot:-.1,wobble:.1,shelf:15,top:-1.4},{id:`bank2`,x:49.1,z:-102,rx:17,rz:7,rot:-.1,wobble:.1,shelf:15,top:-1.4}],obstacles:[{id:`rigA`,kind:`box`,x:-129,z:22.6,hx:9.5,hz:9.5,rot:.7,diveUnder:!0,breaks:`rig`},{id:`rigB`,kind:`box`,x:-84.4,z:91.7,hx:9.5,hz:9.5,rot:.2,diveUnder:!0,breaks:`rig`},{id:`rigC`,kind:`box`,x:89.8,z:-90.1,hx:9.5,hz:9.5,rot:1,diveUnder:!0,breaks:`rig`},{id:`rigD`,kind:`box`,x:121.6,z:-27.7,hx:9.5,hz:9.5,rot:.4,diveUnder:!0,breaks:`rig`},{id:`ship`,kind:`box`,x:69.2,z:55.7,hx:5.2,hz:31,rot:2.25,diveUnder:!0},{id:`b1`,kind:`circle`,x:5.2,z:31.4,r:2.8,diveUnder:!0,breaks:`barge`},{id:`b2`,kind:`circle`,x:-6.1,z:-33.1,r:2.8,diveUnder:!0,breaks:`barge`},{id:`b3`,kind:`circle`,x:-108.2,z:2.1,r:2.8,diveUnder:!0,breaks:`barge`},{id:`b4`,kind:`circle`,x:-117.9,z:80.4,r:2.8,diveUnder:!0,breaks:`barge`},{id:`b5`,kind:`circle`,x:105.3,z:-7.4,r:2.8,diveUnder:!0,breaks:`barge`},{id:`b6`,kind:`circle`,x:119.8,z:-76.9,r:2.8,diveUnder:!0,breaks:`barge`},{id:`b7`,kind:`circle`,x:6.3,z:74.1,r:2.8,diveUnder:!0,breaks:`barge`},{id:`b8`,kind:`circle`,x:84.1,z:24.7,r:2.8,diveUnder:!0,breaks:`barge`},{id:`b9`,kind:`circle`,x:-64.4,z:-46.9,r:2.8,diveUnder:!0,breaks:`barge`},{id:`b10`,kind:`circle`,x:-1.7,z:-94.8,r:2.8,diveUnder:!0,breaks:`barge`},{id:`b11`,kind:`circle`,x:-14.8,z:135.7,r:2.8,diveUnder:!0,breaks:`barge`},{id:`b12`,kind:`circle`,x:-126.7,z:-15.1,r:2.8,diveUnder:!0,breaks:`barge`}]},R=t,tt=[{name:`Blue`,color:`#2f8fe0`},{name:`Red`,color:`#d5392f`}],nt={harbour:n,ice:r,oil:L};function rt(e=`harbour`){return JSON.parse(JSON.stringify({boats:be,dive:xe,handling:Se,sea:Ce,combat:we,match:P,breaks:Ee,fire:{damage:5,every:.5},map:nt[e]}))}var it={"crew.start":[0,2.001,`All hands, battle stations!`],"crew.torpedo":[2.081,1.654,`Torpedo in the water!`],"crew.torpedo2":[3.814,2.718,`Torpedo coming in! Turn, turn!`],"crew.mines":[6.612,1.415,`Mines in the water!`],"crew.incoming":[8.107,2.457,`Incoming fire! Keep moving!`],"crew.low":[10.644,1.99,`We are taking on water!`],"crew.low2":[12.714,3.1,`We cannot take much more! Get us out of here!`],"crew.hooked":[15.895,2.187,`We are hooked! Hit the boost!`],"crew.whirlpool":[18.161,2.976,`Whirlpool ahead! Stay away from the middle!`],"crew.wave":[21.218,2.696,`Giant wave coming! Point the bow at it!`],"crew.tide":[23.993,3.266,`The tide is going out. Watch for shallow water.`],"crew.rush":[27.339,1.801,`Thirty seconds left!`],"crew.supply":[29.22,2.192,`Supply ship entering the bay.`],"crew.supplySunk":[31.492,2.995,`Supply ship is going down. Grab the cargo!`],"crew.gunsOurs":[34.567,1.467,`We have the fort guns!`],"crew.gunsTheirs":[36.115,3.267,`The enemy has the fort guns. Keep moving!`],"crew.rig":[39.461,3.372,`That rig is about to explode! Get away from it!`],"crew.pier":[42.913,1.706,`The pier is coming down!`],"crew.zone":[44.699,1.648,`This area is ours.`],"crew.zoneLost":[46.427,2.04,`The enemy took our area!`],"crew.hit":[48.548,1.22,`Target destroyed.`],"crew.hit2":[49.848,2.969,`Good shooting. That one is going down.`],"crew.streak":[52.897,1.935,`Three down. Keep going!`],"crew.streak2":[54.913,1.541,`Nobody can stop us!`],"crew.win":[56.533,2.287,`We won, captain! Well done!`],"crew.lose":[58.901,1.878,`We lost this one, captain.`],"Viper.taunt":[60.859,1.587,`You never saw me coming.`],"Viper.sunk":[62.526,1.005,`Lucky shot!`],"Kraken.taunt":[63.611,1.685,`Down you go, captain.`],"Kraken.sunk":[65.376,1.436,`The deep is waiting for you.`],"Hammer.taunt":[66.891,.994,`Out of my way!`],"Hammer.sunk":[67.966,2.58,`My engines! My beautiful engines!`],"Reaper.taunt":[70.626,1.709,`Another one for the deep.`],"Reaper.sunk":[72.415,1.711,`I will be back for you.`],"Ghost.taunt":[74.206,.955,`That was easy.`],"Ghost.sunk":[75.241,.918,`How did you find me?`],"Tempest.taunt":[76.239,1.129,`You are too slow!`],"Tempest.sunk":[77.447,1.479,`I'm hit! I'm hit!`],"Anvil.taunt":[79.006,1.741,`Mind where you sail.`],"Anvil.sunk":[80.827,1.27,`Abandon ship!`]},at=new Map;function ot(e){at.clear();for(let t of e)at.set(t.id,t.name);e.length&&!at.has(0)&&at.set(0,`Nomad`)}var st=e=>e>0&&e<R.length&&!at.has(e),ct=e=>at.get(e)??R[e]?.name??`The sea`,lt=e=>R[e]?.color??`#a3b0bb`;function ut(e,t){let n=e.boats.find(e=>e.id===t);return e.mode!==`solo`&&n?tt[n.team]?.color??`#a3b0bb`:lt(t)}var dt=class{world;me;say;freeAt=0;weight=0;now=0;saidAt=new Map;waiting=[];warnedLow=!1;constructor(e,t,n){this.world=e,this.me=t,this.say=n}reset(){this.freeAt=this.weight=0,this.saidAt.clear(),this.waiting.length=0,this.warnedLow=!1}call(e,t,n=12,r=e){if(this.now<this.freeAt+(t>3?0:1.5)&&t<=this.weight||this.now-(this.saidAt.get(r)??-99)<n)return!1;let[,i,a]=it[e];this.saidAt.set(r,this.now),this.freeAt=this.now+i,this.weight=t;let o=e.split(`.`)[0];return this.say(e,{who:o===`crew`?`Crew`:o,text:a,seconds:i}),!0}later(e,t,n,r=0){this.waiting.push({at:this.now+e,line:t,weight:n,rest:r})}captain(e,t){if(!st(e))return null;let n=`${R[e]?.name}.${t}`;return n in it?n:null}onEvent(e,t){let n=t.boats.find(e=>e.id===this.me);if(!n)return;let r=Math.hypot(e.x-n.x,e.z-n.z),i=this.world.boats.some(t=>t.id===e.boat&&t.team!==n.team),a=(e,t)=>Math.random()<.5?e:t;switch(e.type){case`seaWarning`:this.call(e.kind===`wave`?`crew.wave`:`crew.whirlpool`,5);break;case`tideFalling`:this.call(`crew.tide`,4);break;case`rush`:this.call(`crew.rush`,5);break;case`supplyComes`:this.call(`crew.supply`,4);break;case`supplySunk`:this.call(`crew.supplySunk`,4);break;case`gunsTaken`:e.boat===this.me?this.call(`crew.gunsOurs`,4,5):i&&this.call(`crew.gunsTheirs`,3,5);break;case`fuse`:e.kind===`rig`&&r<60&&this.call(`crew.rig`,5,4),e.kind===`pier`&&r<45&&this.call(`crew.pier`,5,4);break;case`mineDrop`:i&&r<30&&this.call(`crew.mines`,2,30);break;case`harpoonHit`:e.boat===this.me&&this.call(`crew.hooked`,4,6);break;case`zoneTaken`:e.team===n.team&&this.call(`crew.zone`,2,20);break;case`zoneLost`:e.team===n.team&&this.call(`crew.zoneLost`,2,20);break;case`streak`:e.boat===this.me&&e.count===3&&this.later(.5,`crew.streak`,4),e.boat===this.me&&e.count===5&&this.later(.5,`crew.streak2`,4);break;case`sink`:if(e.boat===this.me){this.waiting.length=0;let t=e.by>=0&&e.by!==this.me?this.captain(e.by,`taunt`):null;t&&this.later(.9,t,5)}else if(e.by===this.me){let t=this.captain(e.boat,`sunk`);t&&Math.random()<.5?this.later(.4,t,3):Math.random()<.6&&this.later(.4,a(`crew.hit`,`crew.hit2`),2,8)}}}update(e,t,n){this.now+=t;for(let e=this.waiting.length-1;e>=0;e--){let t=this.waiting[e];this.now>=t.at&&(this.waiting.splice(e,1),this.call(t.line,t.weight,t.rest))}let r=e.boats.find(e=>e.id===this.me);!r||r.sunk?this.warnedLow=!1:(n!==null&&n<60&&this.call(Math.random()<.7?`crew.torpedo`:`crew.torpedo2`,4,9,`torpedo`),!F(r)&&e.strikes.some(e=>this.world.foe(e.by,r)&&e.left<e.delay-.15&&Math.hypot(e.x-r.x,e.z-r.z)<e.radius+2)&&this.call(`crew.incoming`,3,14),r.health/this.world.config.boats[r.type].health<.3&&!this.warnedLow&&(this.warnedLow=this.call(Math.random()<.5?`crew.low`:`crew.low2`,4,15,`low`)))}},ft=.23076884375,pt=[[0,0,12,0,0,12,0,3],[0,0,12,0,0,12,7,3],[-4,-4,8,-4,-4,8,-4,0],[-2,-2,10,-2,-2,10,5,2]],mt=[[0,7,15],[0,7,12],[-4,3,12],[-2,5,10]],ht=(e,t)=>32.703*2**(t-1+e/12),gt=class{ctx;heart;start;level=0;bass;pad;tone;voices;step=0;beatIn=0;constructor(e,t,n,r){this.ctx=e,this.heart=n,this.start=r;let i=t=>{let n=e.createGain();return n.gain.value=0,n.connect(t),n};this.bass=i(t),this.pad=i(t),this.tone=e.createBiquadFilter(),this.tone.type=`lowpass`,this.tone.frequency.value=400,this.tone.connect(this.pad),this.voices=mt[0].flatMap(t=>[-5,5].map(n=>{let r=e.createOscillator();return r.type=`sawtooth`,r.frequency.value=ht(t,3),r.detune.value=n,r.connect(this.tone),r.start(),r})),this.step=Math.ceil((e.currentTime-r)/ft)}pluck(e,t,n){let{ctx:r}=this,i=r.createOscillator(),a=r.createBiquadFilter(),o=r.createGain();i.type=`sawtooth`,i.frequency.value=ht(e,2),a.type=`lowpass`,a.Q.value=5,a.frequency.setValueAtTime(260+900*this.level*n,t),a.frequency.exponentialRampToValueAtTime(110,t+ft*.9),o.gain.setValueAtTime(0,t),o.gain.linearRampToValueAtTime(n,t+.008),o.gain.exponentialRampToValueAtTime(.001,t+ft*.95),i.connect(a).connect(o).connect(this.bass),i.start(t),i.stop(t+ft)}thump(e,t){let{ctx:n}=this,r=n.createOscillator(),i=n.createGain();r.frequency.setValueAtTime(74,e),r.frequency.exponentialRampToValueAtTime(38,e+.14),i.gain.setValueAtTime(0,e),i.gain.linearRampToValueAtTime(t,e+.01),i.gain.exponentialRampToValueAtTime(.001,e+.2),r.connect(i).connect(this.heart),r.start(e),r.stop(e+.22)}update(e,t,n){let r=this.ctx.currentTime;this.level+=(e-this.level)*(1-Math.exp(-(e>this.level?1.6:.35)*n));let i=this.level<.04?0:this.level;this.bass.gain.setTargetAtTime(i*.42,r,.1),this.pad.gain.setTargetAtTime(i*i*.06,r,.3),this.tone.frequency.setTargetAtTime(280+900*i,r,.3),this.start+this.step*ft<r&&(this.step=Math.ceil((r-this.start)/ft));for(let e=this.start+this.step*ft;e<r+.15;this.step++,e+=ft){let t=Math.floor(this.step/8)%8>>1,n=this.step%8;n===0&&this.voices.forEach((n,r)=>n.frequency.setTargetAtTime(ht(mt[t][r>>1],3),e,.08)),i>0&&this.pluck(pt[t][n],e,n===0?1:n%2?.55:.75)}this.beatIn-=n,t>0&&this.beatIn<=0&&(this.thump(r+.01,.55+t*.45),this.thump(r+.2,.35+t*.35),this.beatIn=.86-t*.3)}},_t={music:`music-enemy-ship-approaching`,drums:`music-war-drums`,water:`water-loop`,bubbles:`bubbles-loop`,bubble:`bubble-1`,splash1:`splash-1`,splash2:`splash-2`,splash3:`splash-3`,splashBig:`splash-big`,cannon1:`cannon-1`,cannon2:`cannon-2`,boom:`cannon-boom`,explosion1:`explosion-1`,explosion2:`explosion-2`,hullHit1:`hull-hit-1`,hullHit2:`hull-hit-2`,wreckage:`wreckage`,crate:`crate`,mineDrop:`mine-drop`},vt=class{settings={music:.6,effects:.8,voices:.9,muted:!1};ctx=null;clips=new Map;master;musicGain;effectsGain;voiceGain;voices=null;speaking=null;voicesAhead=null;early=null;talkUntil=0;score=null;calmGain;worldGain;place=null;alarmIn=0;muffle;engine;waterGain;drumGain;heat=0;bubbleGain;roarGain;rainGain;misfire=0;noise;rev=0;constructor(){try{Object.assign(this.settings,JSON.parse(localStorage.getItem(`full-fathom-fight-sound`)??`{}`))}catch{}}preload(){return this.voicesAhead??=fetch(`./audio/voices.ogg`).then(async e=>new OfflineAudioContext(1,1,44100).decodeAudioData(await e.arrayBuffer())),this.voicesAhead.then(e=>{this.voices=e},()=>{this.voicesAhead=null}),this.voicesAhead}async loadVoices(){try{await this.preload()}catch(e){console.warn(`No radio voices`,e);return}this.early&&performance.now()-this.early.at<2500&&this.speak(this.early.line),this.early=null}async start(){if(this.ctx)return;let e=this.ctx=new AudioContext,t=(t,n)=>{let r=e.createGain();return r.gain.value=n,r.connect(t),r},n=e.createDynamicsCompressor();n.connect(e.destination),this.master=t(n,1),this.muffle=e.createBiquadFilter(),this.muffle.type=`lowpass`,this.muffle.frequency.value=2e4,this.muffle.connect(this.master),this.musicGain=t(this.muffle,0),this.effectsGain=t(this.master,1),this.worldGain=t(this.muffle,1),this.voiceGain=t(this.master,1),this.applySettings(),this.noise=e.createBuffer(1,e.sampleRate,e.sampleRate);let r=this.noise.getChannelData(0);for(let e=0;e<r.length;e++)r[e]=Math.random()*2-1;let i=e.createBufferSource(),a=e.createBiquadFilter();i.buffer=this.noise,i.loop=!0,a.type=`lowpass`,a.frequency.value=210,this.roarGain=t(this.effectsGain,0),i.connect(a).connect(this.roarGain),i.start();let o=e.createBufferSource(),s=e.createBiquadFilter();o.buffer=this.noise,o.loop=!0,o.playbackRate.value=.83,s.type=`bandpass`,s.frequency.value=2600,s.Q.value=.35,this.rainGain=t(this.worldGain,0),o.connect(s).connect(this.rainGain),o.start();let c=e.createBiquadFilter();c.type=`lowpass`,c.frequency.value=300;let l=t(this.effectsGain,0);c.connect(l);let u=(n,r)=>{let i=e.createOscillator();return i.type=n,i.connect(t(c,r)),i.start(),i};this.engine={low:u(`sawtooth`,.5),high:u(`square`,.22),filter:c,gain:l},this.loadVoices(),await Promise.all(Object.keys(_t).map(async t=>{try{let n=await fetch(`./audio/${_t[t]}.ogg`);this.clips.set(t,await e.decodeAudioData(await n.arrayBuffer()))}catch(e){console.warn(`No sound for ${t}`,e)}})),this.calmGain=t(this.musicGain,.75),this.loop(`music`,this.calmGain),this.drumGain=t(this.musicGain,0),this.loop(`drums`,this.drumGain),this.score=new gt(e,this.musicGain,this.effectsGain,e.currentTime),this.waterGain=t(this.effectsGain,0),this.loop(`water`,this.waterGain),this.bubbleGain=t(this.effectsGain,0),this.loop(`bubbles`,this.bubbleGain)}applySettings(){try{localStorage.setItem(`full-fathom-fight-sound`,JSON.stringify(this.settings))}catch{}if(!this.ctx)return;let e=this.ctx.currentTime;this.master.gain.setTargetAtTime(+!this.settings.muted,e,.03),this.musicGain.gain.setTargetAtTime(this.settings.music,e,.05),this.voiceGain.gain.setTargetAtTime(this.settings.voices*1.15,e,.05),this.effectsGain.gain.setTargetAtTime(this.settings.effects,e,.05),this.worldGain.gain.setTargetAtTime(this.settings.effects,e,.05)}speak(e){if(this.settings.voices===0)return;if(!this.ctx||!this.voices){this.early={line:e,at:performance.now()};return}let[t,n]=it[e];try{this.speaking?.stop()}catch{}let r=this.speaking=this.ctx.createBufferSource();r.buffer=this.voices,r.connect(this.voiceGain),r.start(0,t,n),this.talkUntil=this.ctx.currentTime+n}setPaused(e){this.ctx&&(e?this.ctx.suspend():this.ctx.resume())}loop(e,t){let n=this.clips.get(e);if(!n)return;let r=this.ctx.createBufferSource();r.buffer=n,r.loop=!0,r.connect(t),r.start()}out(e){if(!this.place){e.connect(this.effectsGain);return}let t=this.ctx.createStereoPanner(),n=this.ctx.createGain();t.pan.value=this.place.pan,n.gain.value=this.place.near,e.connect(n).connect(t).connect(this.worldGain)}play(e,t,n=1){let r=this.clips.get(e);if(!this.ctx||!r)return;let i=this.ctx.createBufferSource(),a=this.ctx.createGain();i.buffer=r,i.playbackRate.value=n*(.94+Math.random()*.12),a.gain.value=t,i.connect(a),this.out(a),i.start()}tone(e,t,n,r,i=`triangle`,a=0){if(!this.ctx)return;let o=this.ctx.currentTime+a,s=this.ctx.createOscillator(),c=this.ctx.createGain();s.type=i,s.frequency.setValueAtTime(e,o),s.frequency.exponentialRampToValueAtTime(t,o+n),c.gain.setValueAtTime(0,o),c.gain.linearRampToValueAtTime(r,o+.012),c.gain.exponentialRampToValueAtTime(1e-4,o+n),s.connect(c),this.out(c),s.start(o),s.stop(o+n+.02)}whoosh(e,t,n,r){if(!this.ctx)return;let i=this.ctx.currentTime,a=this.ctx.createBufferSource(),o=this.ctx.createBiquadFilter(),s=this.ctx.createGain();a.buffer=this.noise,a.loop=!0,o.type=`bandpass`,o.Q.value=.9,o.frequency.setValueAtTime(e,i),o.frequency.exponentialRampToValueAtTime(t,i+n),s.gain.setValueAtTime(0,i),s.gain.linearRampToValueAtTime(r,i+.05),s.gain.exponentialRampToValueAtTime(1e-4,i+n),a.connect(o).connect(s),this.out(s),a.start(i),a.stop(i+n+.05)}onEvent(e,t,n){if(!this.ctx||!this.worldGain)return;let r=e.type!==`crateBack`&&e.type!==`fuse`&&e.type!==`break`&&e.type!==`mend`&&e.type!==`crash`&&e.type!==`gunFire`&&e.type!==`supplyDrop`&&e.type!==`supplySunk`&&(e.boat===t.id||e.boat===-1),i=e.x-t.x,o=e.z-t.z,s=Math.hypot(i,o),c=r?1:a(1-s/150,0,1)**2;this.place=r?null:{near:c,pan:a((o*Math.sin(n)-i*Math.cos(n))/Math.max(s,12)*.8,-.8,.8)},c>.03&&this.sounds(e,r,t),this.place=null}sounds(e,t,n){let r=(...e)=>e[Math.floor(Math.random()*e.length)],i=r(`splash1`,`splash2`,`splash3`);switch(e.type){case`land`:this.play(i,a(e.impact/7,.35,1.3)),t&&this.tone(110,45,.18,a(e.impact/22,.08,.4),`sine`);break;case`bump`:this.tone(150,48,.22,.5,`square`),this.play(i,.6);break;case`driftLevel`:if(!t)break;this.whoosh(e.level===1?240:420,e.level===1?900:1700,.28,.35),this.tone(e.level===1?82:110,e.level===1?88:122,.25,.3,`sawtooth`);break;case`boost`:this.whoosh(180,2200,.9,.5*e.level),this.tone(48,95,.7,.3*e.level,`sawtooth`),this.tone(70,30,.35,.5,`sine`);break;case`diveStart`:this.play(`splashBig`,.8,.75),t&&this.tone(120,38,.6,.45,`sine`);break;case`diveUnder`:t&&(this.play(`bubble`,.6,.6),this.sonar(.12));break;case`foamWarning`:this.play(`bubble`,t?.6:1.4,.8),t&&this.tone(45,90,.5,.35,`sine`);break;case`surfaced`:this.play(`splashBig`,1.2,.85),this.play(`splash3`,.8,.7),this.tone(85,32,.45,.5,`sine`);break;case`diveDenied`:t&&this.tone(190,130,.14,.2,`square`);break;case`fire`:this.play(r(`cannon1`,`cannon2`),t?.5:.75),this.tone(130,38,.16,t?.55:.3,`sine`);break;case`shotSplash`:this.play(i,.5,1.25);break;case`shotBlocked`:this.play(r(`explosion1`,`explosion2`),.4,1.3);break;case`hit`:this.play(r(`hullHit1`,`hullHit2`),.9,t?.8:1),e.cause===`cannon`&&this.play(`explosion2`,.5,1.15),t&&this.tone(95,34,.3,.6,`sine`),e.by===n.id&&!t&&(this.place=null,this.tone(1500,1150,.06,.2,`square`));break;case`protected`:this.tone(900,1300,.12,.12,`triangle`);break;case`ram`:this.play(`hullHit1`,a(e.impact/14,.3,1.3),.7);break;case`explode`:this.play(`boom`,1,.9),this.play(`explosion1`,.9,.85),this.play(`splashBig`,.8,.8);break;case`sink`:this.play(`boom`,1.2,.72),this.play(`explosion1`,1,.65),this.play(`wreckage`,.8,.8),e.by===n.id&&!t&&(this.place=null,this.tone(220,440,.35,.22,`sawtooth`),this.tone(330,660,.45,.16,`triangle`,.1));break;case`respawn`:t&&(this.sonar(.14),this.whoosh(200,900,.5,.3));break;case`pickup`:this.play(`crate`,t?.8:.4),t&&(this.tone(420,430,.1,.16),this.tone(630,640,.18,.16,`triangle`,.09));break;case`torpedoFire`:this.whoosh(900,160,.6,.8),this.play(i,.8,.8),this.tone(210,90,.4,.3,`sawtooth`);break;case`fuse`:if(e.kind===`berg`||e.kind===`wall`){this.play(`explosion2`,1.1,1.7),this.whoosh(6500,500,.4,1),this.tone(900,120,.12,.5,`square`),[.18,.34,.6].forEach(e=>this.tone(700,90,.08,.3,`square`,e)),this.tone(70,38,1.3,.8,`sawtooth`,.2);break}if(e.kind===`pier`){this.play(`wreckage`,1.2,.6),this.tone(64,41,1.1,.8,`sawtooth`),this.tone(143,97,.9,.3,`sawtooth`,.15);break}if(e.kind===`container`){this.play(`hullHit2`,.9,.7),this.tone(260,90,.8,.35,`sawtooth`);break}for(let e=0;e<5;e++)this.tone(420,900,.24,.5,`square`,e*.5),this.tone(900,420,.24,.5,`square`,.25+e*.5);break;case`break`:if(e.kind===`floe`){this.play(`explosion2`,.7,1.5),this.play(i,.9,.8),this.whoosh(5200,900,.32,.7),this.tone(190,60,.2,.5,`square`);break}if(e.kind===`berg`||e.kind===`wall`){this.play(`boom`,1.5,.55),this.play(`splashBig`,1.6,.5),this.play(`explosion2`,.9,.8),this.whoosh(3e3,160,1.1,1),this.tone(62,22,1.5,1,`sine`);break}if(e.kind===`container`){this.play(`hullHit1`,.7,.6),this.play(`bubble`,.8,.5);break}if(e.kind===`pier`){this.play(`wreckage`,1.4,.55),this.play(`boom`,1,.6),[0,.25,.5].forEach(e=>this.tone(80,26,.6,.9,`sine`,e)),this.play(`splashBig`,1.4,.6);break}this.play(`boom`,1.5,e.kind===`rig`?.5:.8),this.play(`explosion1`,1.3,e.kind===`rig`?.5:.8),this.play(`wreckage`,1,e.kind===`rig`?.5:.9),this.tone(70,22,e.kind===`rig`?1.8:.7,1,`sine`);break;case`crash`:this.play(`splashBig`,1.4,.65),this.play(`hullHit1`,.8,.6),this.tone(75,28,.5,.8,`sine`);break;case`gunFire`:this.play(`boom`,1.1,.95),this.tone(88,28,.5,.9,`sine`),this.tone(1300,380,1.1,.06,`sine`,.1);break;case`gunsTaken`:t?(this.tone(196,196,.16,.2,`sawtooth`),this.tone(294,294,.4,.2,`sawtooth`,.14)):this.horn(110,1);break;case`gunsLost`:t&&this.tone(294,147,.4,.18,`sawtooth`);break;case`supplyComes`:this.horn(116,2);break;case`supplyDrop`:this.play(`wreckage`,.7,1.1),this.play(`splashBig`,.8,1);break;case`supplySunk`:this.play(`boom`,1.4,.7),this.play(`explosion1`,1.1,.7),this.play(`wreckage`,1,.6);break;case`rapid`:t&&(this.tone(180,520,.5,.2,`sawtooth`),this.play(`crate`,.7,1.4));break;case`barrage`:for(let e=0;e<7;e++)this.tone(700-e*30,120,.4,.28,`sawtooth`,e*.18);this.whoosh(500,2600,1.3,.9);break;case`harpoonFire`:this.whoosh(1400,300,.3,.7),this.play(`mineDrop`,.4,1.7);break;case`harpoonHit`:this.play(`hullHit2`,.9,1.4),this.tone(300,170,.3,.2,`sawtooth`);break;case`harpoonSnap`:this.tone(700,140,.16,.3,`square`);break;case`shieldUp`:this.tone(220,880,.35,.2,`triangle`),this.tone(330,1320,.45,.12,`sine`,.05);break;case`shockwave`:this.tone(90,26,.7,.9,`sine`),this.whoosh(2400,120,.7,1),this.play(`boom`,.7,.6);break;case`mortarFire`:this.play(`cannon2`,.9,.6),this.tone(100,40,.25,.5,`sine`),this.tone(1500,420,1.35,.05,`sine`,.15);break;case`thrown`:this.play(`splashBig`,1.3,.7);break;case`seaWarning`:this.horn(e.kind===`wave`?98:82,2);break;case`seaStart`:this.whoosh(90,400,2.4,.8);break;case`tideFalling`:this.horn(131,1);break;case`streak`:if(!t)break;[0,1,2].forEach(t=>{let n=220*2**((Math.min(e.count,8)*2+[0,4,7][t])/12);this.tone(n,n,t===2?.5:.14,.22,`sawtooth`,t*.11),this.tone(n/2,n/2,.3,.2,`triangle`,t*.11)});break;case`streakEnd`:e.by===n.id&&(this.tone(392,196,.5,.22,`sawtooth`),this.tone(98,49,.6,.5,`sine`));break;case`zoneTaken`:(e.team===n.team?[330,494]:[294,208]).forEach((e,t)=>{this.tone(e,e,.34,.2,`triangle`,t*.16),this.tone(e*2,e*2,.2,.06,`square`,t*.16)});break;case`rush`:this.horn(147,1),this.tone(440,440,.2,.16,`square`,1.2);break;case`mineDrop`:this.play(`mineDrop`,.45,.8),this.play(i,.35,1.2)}}sonar(e){[1,.35,.13].forEach((t,n)=>this.tone(1180,1165,1.1,e*t,`sine`,n*.34))}thunder(e){if(!this.ctx||!this.worldGain)return;let t=this.ctx.currentTime+.15+e*1.9,n=2.2+e*1.6,r=this.ctx.createBufferSource(),i=this.ctx.createBiquadFilter(),a=this.ctx.createGain();r.buffer=this.noise,r.loop=!0,r.playbackRate.value=.5,i.type=`lowpass`,i.frequency.setValueAtTime(2600-e*2200,t),i.frequency.exponentialRampToValueAtTime(70,t+n*.7),a.gain.setValueAtTime(0,t),a.gain.linearRampToValueAtTime(1.5-e*.8,t+.03+e*.3);for(let r=1;r<7;r++)a.gain.linearRampToValueAtTime((1.1-e*.5)*(1-r/7)*(.35+Math.random()*.8),t+n*r/7);a.gain.linearRampToValueAtTime(0,t+n),r.connect(i).connect(a).connect(this.worldGain),r.start(t),r.stop(t+n+.05)}horn(e,t){for(let n=0;n<t;n++)this.tone(e,e*.985,1.05,.34,`sawtooth`,n*1.25),this.tone(e*1.5,e*1.48,1.05,.16,`sawtooth`,n*1.25),this.tone(e*.5,e*.5,1.05,.3,`triangle`,n*1.25)}matchOver(e){(e===`won`?[262,330,392,523]:e===`draw`?[294,392,294,392]:[392,330,294,262]).forEach((e,t)=>{this.tone(e,e,t===3?1.1:.32,.2,`sawtooth`,t*.2),this.tone(e/2,e/2,t===3?1.1:.32,.24,`triangle`,t*.2)})}stepDone(){this.tone(440,440,.16,.16,`triangle`),this.tone(660,660,.3,.16,`triangle`,.11)}diveReady(){this.sonar(.16)}update(e,t,n,r,i=0,o=100,s=!1,c=0){if(!this.ctx||!this.bubbleGain)return;this.alarmIn-=n,r!==null&&this.alarmIn<=0&&(this.tone(980,960,.07,.24,`square`),this.alarmIn=a(r/130,.09,.5));let l=this.ctx.currentTime;this.roarGain.gain.setTargetAtTime(Math.max(i*1.1,s?.16+.07*Math.sin(l*.7):0),l,.15),this.rainGain.gain.setTargetAtTime(s?.1+.03*Math.sin(l*.43):0,l,.4);let u=Math.hypot(e.vx,e.vz)/24.5,d=F(e),f=d?0:e.boostTime>0?1:e.drifting?.8:a((u-.55)*1.4,0,.6);this.heat+=(f-this.heat)*(1-Math.exp(-(f>this.heat?2.2:.5)*n)),this.score?.update(c,e.sunk||c===0?0:a(1-e.health/o/.35,0,1),n);let p=this.score?.level??0,m=l<this.talkUntil?.5:1;this.drumGain.gain.setTargetAtTime(Math.max(this.heat,d?p*.6:p)*.9*m,l,.1),this.calmGain.gain.setTargetAtTime(.75*(1-p*.4)*m,l,.12);let h=e.sunk?0:e.airborne?1.5:.2+u*.7+Math.abs(t)*.2+(e.boostTime>0?.35:0)+(e.drifting?.12:0);this.rev+=(h-this.rev)*(1-Math.exp(-5*n));let g=e.sunk?0:a(1-e.health/o*2,0,1);g>0&&!d&&Math.random()<g*n*3.2&&(this.misfire=.09+Math.random()*.1,this.tone(75,34,.09,.3*g+.12,`square`)),this.misfire-=n;let _=(30+this.rev*50)*(this.misfire>0?.6:1+g*.05*Math.sin(l*31));this.engine.low.frequency.setTargetAtTime(_,l,.03),this.engine.high.frequency.setTargetAtTime(_*1.01,l,.03),this.engine.filter.frequency.setTargetAtTime(d?130:220+this.rev*620,l,.05),this.engine.gain.gain.setTargetAtTime((e.sunk?0:.05+this.rev*.09)*(d?.7:1),l,.05),this.waterGain.gain.setTargetAtTime(d||e.airborne?0:a(u,.12,1)*1.6,l,.08),this.bubbleGain.gain.setTargetAtTime(d?2.4:0,l,.1),this.muffle.frequency.setTargetAtTime(d?480:2e4,l,d?.06:.12)}},yt=[{id:`ahead`,name:`Go forward`},{id:`back`,name:`Brake and reverse`},{id:`left`,name:`Steer left`},{id:`right`,name:`Steer right`},{id:`fire`,name:`Fire cannon`},{id:`item`,name:`Use crate weapon`},{id:`drift`,name:`Drift`},{id:`dive`,name:`Dive`},{id:`newFight`,name:`New match (hold)`},{id:`mute`,name:`Mute`},{id:`pause`,name:`Pause`}],bt={ahead:[`KeyW`,`ArrowUp`],back:[`KeyS`,`ArrowDown`],left:[`KeyA`,`ArrowLeft`],right:[`KeyD`,`ArrowRight`],fire:[`KeyJ`,`Mouse0`],item:[`KeyL`,`Mouse2`],drift:[`Space`,`ShiftLeft`],dive:[`KeyK`,`KeyX`],newFight:[`KeyR`,``],mute:[`KeyM`,``],pause:[`KeyP`,``]},xt=`full-fathom-fight-keys`,St={Space:`Space`,ArrowUp:`↑`,ArrowDown:`↓`,ArrowLeft:`←`,ArrowRight:`→`,ShiftLeft:`Left Shift`,ShiftRight:`Right Shift`,Mouse0:`Left mouse`,Mouse1:`Middle mouse`,Mouse2:`Right mouse`,Mouse3:`Mouse 4`,Mouse4:`Mouse 5`,CapsLock:`Caps Lock`,Semicolon:`;`,Quote:`'`,Comma:`,`,Period:`.`,Slash:`/`,Backslash:`\\`,BracketLeft:`[`,BracketRight:`]`,Minus:`-`,Equal:`=`,Backquote:"`"},Ct=e=>Object.fromEntries(yt.map(({id:t})=>[t,[...e[t]]])),wt=class e{store;keys=Ct(bt);onChange=()=>{};printed=null;constructor(e){this.store=e;try{let t=JSON.parse(e?.getItem(xt)??`{}`);for(let{id:e}of yt){let n=t[e];Array.isArray(n)&&n.length===2&&n.every(e=>typeof e==`string`)&&(this.keys[e]=[n[0],n[1]])}}catch{}}async readLayout(){let e=navigator.keyboard;try{this.printed=await e?.getLayoutMap?.()??null,this.printed&&this.onChange()}catch{}}static allowed(e){return e!==``&&!/^(Escape|Control|Alt|Meta|OS|F\d|ContextMenu|Unidentified|BrowserBack|Tab$)/.test(e)}set(t,n,r){if(!e.allowed(r))return null;let i=this.keys[t][n],a=null;for(let{id:e}of yt)for(let o of[0,1])this.keys[e][o]!==r||e===t&&o===n||(this.keys[e][o]=i,e!==t&&(a=e));return this.keys[t][n]=r,this.save(),a}reset(){this.keys=Ct(bt),this.save()}save(){try{this.store?.setItem(xt,JSON.stringify(this.keys))}catch{}this.onChange()}actionOf(e){return e?yt.find(({id:t})=>this.keys[t].includes(e))?.id??null:null}name(e){if(!e)return``;let t=this.printed?.get(e);return t?.trim()&&/^(Key|Digit|Semi|Quo|Com|Per|Sla|Back|Brac|Min|Equ|Intl)/.test(e)?t.toUpperCase():St[e]??e.replace(/^(Key|Digit)/,``).replace(/^Numpad/,`Num `)}names(e){return this.keys[e].filter(Boolean).map(e=>this.name(e))}},Tt={steer:0,throttle:0,drift:!1,dive:!1,fire:!1,item:!1},Et=class{bindings;enabled=!1;onUse=()=>{};held=new Set;tapped=new Set;constructor(e){this.bindings=e,addEventListener(`keydown`,t=>{t.ctrlKey||t.metaKey||t.altKey||t.target instanceof HTMLInputElement&&t.target.type!==`range`&&t.target.type!==`checkbox`||!e.actionOf(t.code)||(this.enabled&&(t.preventDefault(),this.onUse()),t.repeat||this.tapped.add(t.code),this.held.add(t.code))}),addEventListener(`keyup`,e=>this.held.delete(e.code)),addEventListener(`mousedown`,t=>{if(!this.enabled||!(t.target instanceof HTMLCanvasElement))return;let n=`Mouse${t.button}`;e.actionOf(n)&&t.button>0&&t.preventDefault(),this.tapped.add(n),this.held.add(n)}),addEventListener(`mouseup`,e=>this.held.delete(`Mouse${e.button}`)),addEventListener(`contextmenu`,e=>{e.target instanceof HTMLCanvasElement&&e.preventDefault()}),addEventListener(`blur`,()=>this.release())}release(){this.held.clear(),this.tapped.clear()}read(){if(!this.enabled)return{...Tt};let e=e=>this.bindings.keys[e].some(e=>e!==``&&(this.held.has(e)||this.tapped.has(e))),t={steer:Number(e(`right`))-Number(e(`left`)),throttle:Number(e(`ahead`))-Number(e(`back`)),drift:e(`drift`),dive:e(`dive`),fire:e(`fire`),item:e(`item`)};return this.tapped.clear(),t}},en=class{boatId;keyboard;touch;throttle=0;constructor(e,t,n){this.boatId=e,this.keyboard=t,this.touch=n}set enabled(e){this.keyboard.enabled=this.touch.enabled=e,this.keyboard.release(),this.touch.release()}wantsFire(){return this.keyboard.read().fire||this.touch.read().fire}read(){let e=this.keyboard.read(),t=this.touch.read();return this.throttle=a(e.throttle+t.throttle,-1,1),{steer:a(e.steer+t.steer,-1,1),throttle:this.throttle,drift:e.drift||t.drift,dive:e.dive||t.dive,fire:e.fire||t.fire,item:e.item||t.item}}},tn={fire:`touch-fire`,item:`item`,drift:`touch-drift`,dive:`dive`},nn=`full-fathom-fight-touch`,rn=56,an=()=>({size:1,mirror:!1,places:{}}),on=class{enabled=!1;on=matchMedia(`(pointer: coarse)`).matches;onSwitch=()=>{};editing=!1;layout=an();held=new Set;tapped=new Set;stick={id:-1,x0:0,y0:0,x:0,y:0};zone=document.getElementById(`stick-zone`);base=document.getElementById(`stick`);knob=document.getElementById(`stick-knob`);constructor(){try{let e=JSON.parse(localStorage.getItem(nn)??`{}`);this.layout={...an(),...e,places:{...e.places}}}catch{}this.apply(),addEventListener(`pointerdown`,e=>{e.pointerType===`touch`&&this.use(!0)},!0);for(let e of[`game`,`touch`,`hud`])document.getElementById(e).addEventListener(`touchstart`,e=>{e.target.closest(`button`)||e.preventDefault()},{passive:!1});this.watchStick();for(let[e,t]of Object.entries(tn))this.watchButton(e,document.getElementById(t));addEventListener(`blur`,()=>this.release())}use(e){this.on!==e&&(this.on=e,this.release(),this.apply(),this.onSwitch())}watchStick(){this.zone.addEventListener(`pointerdown`,e=>{!this.enabled||this.stick.id>=0||(this.zone.setPointerCapture(e.pointerId),this.stick={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:0,y:0},this.base.style.left=`${e.clientX}px`,this.base.style.top=`${e.clientY}px`,this.base.classList.add(`held`))}),this.zone.addEventListener(`pointermove`,e=>{if(e.pointerId!==this.stick.id)return;let t=rn*this.layout.size,n=e.clientX-this.stick.x0,r=e.clientY-this.stick.y0,i=Math.max(1,Math.hypot(n,r)/t);this.stick.x=n/i/t,this.stick.y=r/i/t,this.knob.style.transform=`translate(${n/i}px, ${r/i}px)`});for(let e of[`pointerup`,`pointercancel`,`lostpointercapture`])this.zone.addEventListener(e,e=>{e.pointerId===this.stick.id&&this.letGo()})}letGo(){this.stick={id:-1,x0:0,y0:0,x:0,y:0},this.base.classList.remove(`held`),this.base.style.left=this.base.style.top=this.knob.style.transform=``}watchButton(e,t){let n=null;t.addEventListener(`pointerdown`,r=>{if(this.on&&(this.enabled||this.editing)){if(t.setPointerCapture(r.pointerId),t.classList.add(`held`),this.editing){let e=t.getBoundingClientRect();n={dx:e.left+e.width/2-r.clientX,dy:e.top+e.height/2-r.clientY}}else this.held.add(e),this.tapped.add(e)}}),t.addEventListener(`pointermove`,r=>{if(!n)return;let i=t.getBoundingClientRect();this.layout.places[e]={x:a((r.clientX+n.dx)/innerWidth,i.width/2/innerWidth,1-i.width/2/innerWidth),y:a((r.clientY+n.dy)/innerHeight,i.height/2/innerHeight,1-i.height/2/innerHeight)},this.apply()});for(let r of[`pointerup`,`pointercancel`,`lostpointercapture`])t.addEventListener(r,()=>{n&&this.save(),n=null,t.classList.remove(`held`),this.held.delete(e)})}apply(){let{classList:e,style:t}=document.body;e.toggle(`touch`,this.on),e.toggle(`mirror`,this.layout.mirror),t.setProperty(`--ts`,String(this.layout.size));for(let[e,t]of Object.entries(tn)){let n=this.on?this.layout.places[e]:void 0,r=document.getElementById(t).style;r.left=n?`${n.x*100}%`:``,r.top=n?`${n.y*100}%`:``,r.right=r.bottom=n?`auto`:``,r.translate=n?`-50% -50%`:``}}save(){this.apply();try{localStorage.setItem(nn,JSON.stringify(this.layout))}catch{}}reset(){this.layout=an(),this.save()}release(){this.held.clear(),this.tapped.clear(),this.letGo()}read(){if(!this.enabled||!this.on)return{...Tt};let e=e=>this.held.has(e)||this.tapped.has(e),t={...function(e,t){let n=Math.min(1,Math.hypot(e,t));if(n<.18)return{steer:0,throttle:0};let r=a((Math.abs(e)-.14)/.72,0,1),i=t>.55&&t>Math.abs(e)*.9;return{steer:Math.sign(e)*r**1.25,throttle:i?-1:a(n*1.5,0,1)}}(this.stick.x,this.stick.y),drift:e(`drift`),dive:e(`dive`),fire:e(`fire`),item:e(`item`)};return this.tapped.clear(),t}};function sn(e,t,n){let r=l(t^n*40503+271);return{kind:e.event.kinds[Math.floor(r()*e.event.kinds.length)],angle:r()*Math.PI*2,offset:(r()-.5)*60}}var cn={level:0,whirl:0,whirlX:0,whirlZ:0,giant:0,dirX:0,dirZ:1,front:0,offset:0,marked:0},ln=(e,t,n,r)=>s(e.wave.band,e.wave.band*.7,Math.abs(n*t.dirZ-r*t.dirX-t.offset));function un(e,t){let n=l(t);return e.waves.map(()=>n()*Math.PI*2)}function dn(e,t,n,r,i,a,o=0){let c=0;for(let n=0;n<e.waves.length;n++){let o=e.waves[n],s=o.angle*Math.PI/180,l=Math.PI*2/o.length*(r*Math.sin(s)+i*Math.cos(s)-o.speed*a)+t[n];c+=o.height*(2*((Math.sin(l)+1)/2)**e.crestSharpness-1)}let l=e.shoalMin+(1-e.shoalMin)*s(0,e.shoalDepth,n);return(c*e.amplitude+o)*l}var fn=1/30,pn=class{config;seed;boats=[];phases;shots=[];torpedoes=[];mines=[];crates;harpoons=[];tethers=[];strikes=[];nextId=1;tick=0;timed=!1;over=!1;mode=`solo`;zones=[];place;weather=`day`;pieces=[];fires=[];swells=[];guns=null;supply=null;route=[];calmAmplitude;teamScore=[0,0];round=0;plan;startTick=0;seaAt=-1;seaNow=cn;constructor(e,t){this.config=e,this.seed=t,this.place=e.map,this.calmAmplitude=e.sea.amplitude,this.pieces=k(this),this.refreshObstacles(),this.guns=C(this),this.phases=un(e.sea,t),this.plan=sn(e.match,t,0),this.crates=ye(this)}follow(e){this.phases.splice(0,this.phases.length,...un(this.config.sea,e.seed)),this.seed=e.seed,this.mode=e.mode,this.round=e.round,this.startTick=e.startTick,this.timed=e.timed,this.over=e.over,this.seaAt=-1,this.plan=sn(this.config.match,e.seed,e.round)}get clock(){let{seed:e,mode:t,round:n,startTick:r,timed:i,over:a}=this;return{seed:e,mode:t,round:n,startTick:r,timed:i,over:a}}get time(){return this.tick*fn}get matchTime(){return(this.tick-this.startTick)*fn}get timeLeft(){return Math.max(0,this.config.match.length-this.matchTime)}startMatch(e=`solo`){this.clear(),this.mode=e,this.zones=(e=>e.mode===`zones`?e.config.map.zones.map(e=>({...e,hold:0,owner:-1,contested:!1})):[])(this),this.timed=!0,this.round++,this.plan=sn(this.config.match,this.seed,this.round)}setPlace(e,t){this.place=e,this.weather=t,this.config.map={...e},this.config.sea.amplitude=this.calmAmplitude*(t===`storm`?this.config.match.storm.waves:1)}refreshObstacles(){this.config.map.obstacles=this.place.obstacles.filter(e=>!e.breaks||this.config.breaks[e.breaks].calve||this.pieces.some(t=>t.o===e&&(t.state===`whole`||t.state===`fuse`&&!this.config.breaks[t.kind].hidden))),this.supply&&this.supply.down<0&&this.config.map.obstacles.push(this.supply.block)}beamAngle(e=this.time){return u(e*this.config.match.storm.beamTurn)}lit(e,t=this.time){if(this.weather!==`storm`)return!1;let{lamp:n}=this.config.map,{beamWidth:r,beamReach:i}=this.config.match.storm,a=e.x-n.x,o=e.z-n.z,s=Math.abs(u(Math.atan2(a,o)-this.beamAngle(t)));return Math.hypot(a,o)<i&&Math.min(s,Math.PI-s)<r}dark(e,t,n=this.time){return this.weather===`storm`&&Math.hypot(t.x-e.x,t.z-e.z)>this.config.match.storm.sight&&t.reload<=0&&!this.lit(t,n)}foe(e,t){return t.id!==e&&this.boats.find(t=>t.id===e)?.team!==t.team}standings(){return[...this.boats].sort((e,t)=>t.sinks-e.sinks||e.deaths-t.deaths||e.id-t.id)}leader(){if(this.mode===`solo`){let[e,t]=this.standings();return!e||t&&e.sinks===t.sinks&&e.deaths===t.deaths?-1:e.team}let e=e=>this.boats.reduce((t,n)=>t+(n.team===e?n.deaths:0),0),t=Math.floor(this.teamScore[0])-Math.floor(this.teamScore[1])||e(1)-e(0);return t>0?0:t<0?1:-1}sea(e=this.time){if(!this.timed)return cn;if(e!==this.seaAt){let{match:t,map:n}=this.config;this.seaAt=e,this.seaNow=function(e,t,n,r,i){let{warnAt:o,from:c,to:l}=e.event,u={...cn,level:-e.tide.drop*s(e.tide.from,e.tide.to,i),whirlX:n.x,whirlZ:n.z,dirX:Math.sin(t.angle),dirZ:Math.cos(t.angle),offset:t.offset};if(t.kind===`whirlpool`)u.whirl=a(Math.min(i-c,l-i)/e.whirlpool.ramp,0,1);else{let e=r+45;u.front=-e+(i-c)/(l-c)*e*2,u.giant=a(Math.min(i-c,l-i)/1.5,0,1)}return u.marked=+(i>=o&&i<l),u}(t,this.plan,n.whirlpool,n.radius,e-this.startTick*fn)}return this.seaNow}depthAt(e,t,n=this.time){return h(this.config.map,e,t)+this.sea(n).level}groundAt(e,t){return-h(this.config.map,e,t)}seaHeightAt(e,t,n=this.time){let r=this.sea(n),i=r.whirl>0||r.giant>0?function(e,t,n,r){let i=0;if(t.whirl>0){let a=Math.hypot(n-t.whirlX,r-t.whirlZ)/(e.whirlpool.radius*.36);i-=e.whirlpool.dip*t.whirl*Math.exp(-a*a)}if(t.giant>0){let a=(n*t.dirX+r*t.dirZ-t.front)/e.wave.length;Math.abs(a)<4&&(i+=e.wave.height*t.giant*Math.exp(-a*a)*ln(e,t,n,r))}return i}(this.config.match,r,e,t):0;return r.level+dn(this.config.sea,this.phases,h(this.config.map,e,t)+r.level,e,t,n,i)}addBoat(e,t,n=this.config.map.spawn,r=this.boats.find(t=>t.id===e)?.team??e){let{x:i,z:a,heading:o}=n,s={id:e,team:r,type:t,x:i,y:0,z:a,vx:0,vy:0,vz:0,heading:o,yawRate:0,airborne:!1,airTime:0,waterTime:0,drifting:!1,driftDir:0,driftCharge:0,boostTime:0,boostPower:0,divePhase:`surface`,phaseTime:0,underTime:0,underDistance:0,submerge:0,diveCooldown:0,diveArmed:!0,diveHeld:!1,health:this.config.boats[t].health,sunk:!1,respawnIn:0,safeFor:0,reload:0,item:null,itemHeld:!1,shield:0,rapid:0,waved:!1,seaGrace:0,burnGrace:0,lastHitBy:-1,lastHitAge:0,ramGrace:0,sinks:0,deaths:0,streak:0};s.y=this.rideHeight(s);let c=this.boats.findIndex(t=>t.id===e);return c>=0?this.boats[c]=s:this.boats.push(s),s}removeBoat(e){let t=this.boats.findIndex(t=>t.id===e);t>=0&&this.boats.splice(t,1)}clear(){this.timed=this.over=!1,this.mode=`solo`,this.zones=[],this.teamScore=[0,0],this.pieces=k(this),this.fires=[],this.swells=[],this.supply=null,this.guns=C(this),this.route=this.config.map.route?function(e){let t=[],n=t=>e[Math.max(0,Math.min(e.length-1,t))];for(let r=0;r<e.length-1;r++){let[e,i,a,o]=[n(r-1),n(r),n(r+1),n(r+2)],s=Math.max(2,Math.round(Math.hypot(a[0]-i[0],a[1]-i[1])/2));for(let n=0;n<s;n++){let r=n/s,c=t=>.5*(2*i[t]+(a[t]-e[t])*r+(2*e[t]-5*i[t]+4*a[t]-o[t])*r*r+(3*i[t]-e[t]-3*a[t]+o[t])*r**3);t.push({x:c(0),z:c(1)})}}let r=n(e.length-1);return t.push({x:r[0],z:r[1]}),t}(this.config.map.route):[],this.pieces.length&&this.refreshObstacles(),this.startTick=this.tick,this.seaAt=-1,this.harpoons=[],this.tethers=[],this.strikes=[],this.boats.length=0,this.shots=[],this.torpedoes=[],this.mines=[],this.crates=ye(this)}respawn(e,t){let{x:n,z:r,heading:i}=function(e,t){let{spawn:n,spawns:r}=e.config.map,i=e.boats.filter(n=>e.foe(t,n)&&!n.sunk),a=n,o=-1;for(let t of r){let n=Math.min(1e6,...i.map(e=>Math.hypot(e.x-t.x,e.z-t.z)),...e.mines.map(e=>Math.hypot(e.x-t.x,e.z-t.z)*3));n>o&&(o=n,a={...t,heading:Math.atan2(-t.x,-t.z)})}return a}(this,e.id),a=this.addBoat(e.id,e.type,{x:n,z:r,heading:i});Object.assign(a,{sinks:e.sinks,deaths:e.deaths,safeFor:this.config.combat.respawn.protection,diveArmed:!1,diveHeld:!0,itemHeld:!0}),t.push({boat:a.id,x:n,z:r,type:`respawn`})}step(e){let t=[],{boats:n,dive:r,handling:s}=this.config;this.tick++,this.timed&&this.stepClock(t);for(let a of[...this.boats]){if(a.sunk){a.respawnIn-=fn,a.respawnIn<=1e-6&&this.respawn(a,t);continue}let o=this.over?Tt:e.get(a.id)??Tt,c=n[a.type],l=F(a);i(a,o,r,c.maxDiveTime,this.depthAt(a.x,a.z),fn,t),d(a,o,c,s,r,this.sampleSea(a.x,a.z),fn,t),this.timed&&this.stepSea(a,t),a.x+=a.vx*fn,a.z+=a.vz*fn,F(a)&&(a.underDistance+=Math.hypot(a.vx,a.vz)*fn),re(this,a,t),a.sunk||(S(a,this.config.map,s,fn,t,this.sea().level),l&&!F(a)&&(p(a,r.breachSpeed,t),ge(this,a,t)),f(a,this.rideHeight(a),s,fn,t),he(this,a,o,fn,t))}return function(e,t,n){let{harpoon:r,mortar:i}=e.config.combat,a=e.config.handling;e.harpoons=e.harpoons.filter(i=>{for(let o=0;o<oe;o++){let o=r.speed*t/oe;i.x+=Math.sin(i.heading)*o,i.z+=Math.cos(i.heading)*o,i.left-=o;let s=e.boats.find(t=>e.foe(i.by,t)&&se(t)&&Math.abs(t.y+.8-i.y)<2.6&&b(t,i.x,i.z,a)<a.hullRadius+r.hitRadius);if(s){let t=s.safeFor>0||s.shield>0;return N(e,s,r.damage,i.by,`harpoon`,n),!s.sunk&&!t&&(e.tethers=e.tethers.filter(e=>e.to!==s.id),e.tethers.push({by:i.by,to:s.id,left:r.hold}),n.push({boat:s.id,x:s.x,z:s.z,type:`harpoonHit`,by:i.by})),!1}if(i.left<=0||e.groundAt(i.x,i.z)>i.y||v(e.config.map,i.x,i.z,0,`shots`))return n.push({boat:i.by,x:i.x,z:i.z,type:`shotSplash`}),!1}return!0}),e.tethers=e.tethers.filter(i=>{let a=e.boats.find(e=>e.id===i.by),o=e.boats.find(e=>e.id===i.to);if(i.left-=t,!a||!o||a.sunk||o.sunk)return!1;let s=a.x-o.x,c=a.z-o.z,l=Math.hypot(s,c);if(o.boostTime>0||F(o)||F(a))return n.push({boat:o.id,x:o.x,z:o.z,type:`harpoonSnap`,by:a.id}),!1;if(i.left<=0||l<r.release||l>r.range*1.7)return!1;let u=e.config.boats[o.type].mass;return(o.vx*s+o.vz*c)/l<r.topPull&&(o.vx+=s/l*(r.pull/u)*t,o.vz+=c/l*(r.pull/u)*t),!0});for(let r of[...e.strikes])if(r.left-=t,!(r.left>1e-6)){e.strikes=e.strikes.filter(e=>e!==r),n.push({boat:r.by,x:r.x,z:r.z,type:`explode`,kind:`mortar`,...r.cause===`rocket`&&{small:!0}}),te(e,r.x,r.z,r.radius*.7,r.damage,r.by,n);for(let t of e.boats){if(!e.foe(r.by,t)||!se(t)||Math.hypot(t.x-r.x,t.z-r.z)>r.radius)continue;let a=r.damage/i.damage;le(t,r.x,r.z,i.shove*a,i.lift*a,e.config.boats[t.type].mass,n),N(e,t,r.damage,r.by,r.cause,n)}}}(this,fn,t),function(e,t){let n=e.config.combat.ram,r=e.config.handling;for(let i=0;i<e.boats.length;i++)for(let s=i+1;s<e.boats.length;s++){let c=e.boats[i],l=e.boats[s];if(!se(c)||!se(l)||Math.abs(c.y-l.y)>2||Math.hypot(c.x-l.x,c.z-l.z)>10)continue;let{nx:u,nz:d,d:f}=_e(c,l,r.hullOffset),p=r.hullRadius*2-f;if(p<=0)continue;let m=e.config.boats[c.type],h=e.config.boats[l.type],g=h.mass/(m.mass+h.mass),_=Math.min(p,.6);c.x-=u*_*g,c.z-=d*_*g,l.x+=u*_*(1-g),l.z+=d*_*(1-g);let v=c.vx*u+c.vz*d,y=-(l.vx*u+l.vz*d),b=v+y;if(b<=0)continue;let x=(1+n.bounce)*b/(1/m.mass+1/h.mass);if(c.vx-=u*x/m.mass,c.vz-=d*x/m.mass,l.vx+=u*x/h.mass,l.vz+=d*x/h.mass,b<3)continue;let S=Math.sin(c.heading)*u+Math.cos(c.heading)*d>.5&&v>b*.35,C=Math.sin(l.heading)*u+Math.cos(l.heading)*d<-.5&&y>b*.35,w=S||!C&&v>=y,T=w?c:l,E=w?l:c;if(t.push({boat:T.id,x:(c.x+l.x)/2,z:(c.z+l.z)/2,type:`ram`,other:E.id,impact:b}),b<n.minSpeed||c.ramGrace>0||l.ramGrace>0||(c.ramGrace=l.ramGrace=n.grace,c.safeFor>0||l.safeFor>0||c.team===l.team))continue;let D=o(n.minDamage,n.maxDamage,a((b-n.minSpeed)/(n.fullSpeed-n.minSpeed),0,1)),O=t=>D*e.config.boats[t.type].ramDamage,k=S&&C?O(E):O(T)*n.returned;N(e,E,O(T),T.id,`ram`,t),N(e,T,k,E.id,`ram`,t)}}(this,t),function(e,t,n){let{cannon:r,torpedo:i,mines:a}=e.config.combat,{map:o,handling:s}=e.config,c=t/oe,l=t=>{let n=y(o,t.x,t.z,0,`shots`);return!!n&&!(t.y>2.6&&n.breaks&&e.config.breaks[n.breaks].ram)};e.shots=e.shots.filter(t=>{for(let i=0;i<oe;i++){t.vy-=r.gravity*c,t.x+=t.vx*c,t.y+=t.vy*c,t.z+=t.vz*c,t.left-=r.speed*c;for(let i of e.boats)if(!(!se(i)||!e.foe(t.by,i)||t.y<i.y-.9||t.y>i.y+2.4)&&!(b(i,t.x,t.z,s)>s.hullRadius+r.hitRadius))return N(e,i,t.damage,t.by,`cannon`,n),!1;let i=e.seaHeightAt(t.x,t.z),o=t.y<i+2.2&&e.mines.find(e=>Math.hypot(e.x-t.x,e.z-t.z)<a.shotRadius);if(o)return ve(e,o,n),!1;if(e.groundAt(t.x,t.z)>t.y||l(t)||t.y<4&&A(e,t.x,t.z))return n.push({boat:t.by,x:t.x,z:t.z,type:`shotBlocked`,y:t.y}),te(e,t.x,t.z,0,t.damage,t.by,n),!1;if(t.left<=0||t.y<i-1)return n.push({boat:t.by,x:t.x,z:t.z,type:`shotSplash`}),!1}return!0}),e.torpedoes=e.torpedoes.filter(t=>{for(let r=0;r<oe;r++){t.x+=Math.sin(t.heading)*i.speed*c,t.z+=Math.cos(t.heading)*i.speed*c,t.left-=i.speed*c;let r=e.boats.find(n=>!n.sunk&&e.foe(t.by,n)&&n.y-e.seaHeightAt(t.x,t.z)<i.jumpHeight&&b(n,t.x,t.z,s)<s.hullRadius+i.hitRadius);if(r)return n.push({boat:t.by,x:t.x,z:t.z,type:`explode`,kind:`torpedo`}),le(r,t.x,t.z,i.shove,i.lift,e.config.boats[r.type].mass,n),N(e,r,i.damage,t.by,`torpedo`,n),!1;if(t.left<=0||e.depthAt(t.x,t.z)<i.minDepth||v(o,t.x,t.z,0,`divers`)||A(e,t.x,t.z)||D(e,t.x,t.z))return n.push({boat:t.by,x:t.x,z:t.z,type:`explode`,kind:`torpedo`}),te(e,t.x,t.z,3,i.damage,t.by,n),!1}return!0});for(let r of[...e.mines])e.mines.includes(r)&&(r.age+=t,r.age>a.life?e.mines=e.mines.filter(e=>e!==r):r.age<a.armTime||e.boats.some(t=>!t.sunk&&e.foe(r.by,t)&&t.safeFor<=0&&t.y-e.seaHeightAt(r.x,r.z)<a.jumpHeight&&b(t,r.x,r.z,s)<s.hullRadius+a.trigger)&&ve(e,r,n))}(this,fn,t),function(e,t,n){{let r=e,i=t,a=n;r.swells=r.swells.filter(e=>{let t=r.config.breaks[e.kind].calve.wave;e.front+=t.speed*i;for(let n of r.boats){let i=Math.hypot(n.x-e.x,n.z-e.z);if(n.sunk||e.met.includes(n.id)||i>Math.min(e.front,t.radius)||(e.met.push(n.id),F(n)||n.airborne||n.safeFor>0))continue;let o=1-.55*(i/t.radius);le(n,e.x,e.z,t.shove*o,t.lift*o,r.config.boats[n.type].mass,a),a.push({boat:n.id,x:n.x,z:n.z,type:`thrown`})}return e.front<t.radius})}for(let r of e.pieces){let{hidden:i,life:a}=O(e,r);(r.state!==`whole`||i)&&(r.left-=t,r.left>1e-6||(r.state===`fuse`&&i?(r.state=`whole`,r.left=a,e.refreshObstacles(),n.push({boat:-1,x:r.o.x,z:r.o.z,type:`crash`,piece:r.id}),M(e,r,n)):r.state===`broken`?(O(e,r).calve||!e.boats.some(e=>!e.sunk&&_(r.o,e.x,e.z,7)))&&(r.state=`whole`,r.health=O(e,r).health,e.refreshObstacles(),n.push({boat:-1,x:r.o.x,z:r.o.z,type:`mend`,piece:r.id})):(i&&(r.by=-1),ne(e,r,n))))}let{damage:r,every:i}=e.config.fire;e.fires=e.fires.filter(e=>(e.left-=t)>0);for(let a of e.boats){if(a.burnGrace=Math.max(0,a.burnGrace-t),a.sunk||a.burnGrace>0||a.airborne||F(a))continue;let o=e.fires.find(e=>Math.hypot(a.x-e.x,a.z-e.z)<e.radius);o&&(a.burnGrace=i,N(e,a,r,o.by>=0&&e.foe(o.by,a)?o.by:-1,`fire`,n))}}(this,fn,t),this.over||(function(e,t,n){let r=e.guns,i=e.config.match.guns;if(!r||!e.timed)return;if(r.reload=Math.max(0,r.reload-t),r.rest=Math.max(0,r.rest-t),r.owner>=0){r.left-=t;let a=e.boats.find(e=>e.id===r.owner);if(r.left>1e-6&&a&&!a.sunk)return;n.push({boat:r.owner,x:r.x,z:r.z,type:`gunsLost`}),Object.assign(r,{owner:-1,by:-1,hold:0,rest:i.rest});return}let a=e.boats.filter(e=>!e.sunk&&!F(e)&&Math.hypot(e.x-r.x,e.z-r.z)<r.radius),o=a.find(e=>e.id===r.by)??a[0];r.rest>0||!o||a.some(e=>e.team!==o.team)?(r.hold=Math.max(0,r.hold-t/i.captureTime),r.hold===0&&(r.by=-1)):(o.id!==r.by&&(r.hold=0),r.by=o.id,r.hold+=t/i.captureTime,r.hold<1-1e-6||(Object.assign(r,{owner:o.id,left:i.time,hold:0,reload:0}),n.push({boat:o.id,x:r.x,z:r.z,type:`gunsTaken`})))}(this,fn,t),function(e,t,n){let r=e.config.match.supply,i=e.matchTime;e.timed&&!e.supply&&e.config.map.route&&r.times.some(e=>i>=e-1e-6&&i-t<e-1e-6)&&(e.supply={x:0,z:0,heading:0,at:0,health:r.health,dropped:0,down:-1,block:{id:`supply`,kind:`box`,x:0,z:0,hx:r.hull.hx,hz:r.hull.hz,rot:0,diveUnder:!0}},(e.seed+e.round+ +(i>60))%2&&e.route.reverse(),T(e,e.supply),e.refreshObstacles(),n.push({boat:-1,x:e.supply.x,z:e.supply.z,type:`supplyComes`}));let a=e.supply;a&&(a.down>=0?(a.down+=t,a.down>r.sinkTime&&(e.supply=null)):(a.at+=r.speed*t,T(e,a)?ie(e,a.x+Math.sin(a.heading)*r.hull.hz,a.z+Math.cos(a.heading)*r.hull.hz,5,n):(e.supply=null,e.refreshObstacles())))}(this,fn,t)),function(e,t,n){e.crates=e.crates.filter(e=>e.left===void 0||e.returnsIn<=0&&(e.left-=t)>0);for(let r of e.crates)r.returnsIn<=0||(r.returnsIn-=t,r.returnsIn>1e-6||(r.returnsIn=0,r.item=ce(e,r.id,r.taken),n.push({boat:-1,x:r.x,z:r.z,type:`crateBack`,crate:r.id})))}(this,fn,t),this.over||function(e,t,n){let{captureTime:r,helper:i,pointEvery:a}=e.config.match.zones;for(let o of e.zones){let s=[0,0];for(let t of e.boats)se(t)&&Math.hypot(t.x-o.x,t.z-o.z)<o.radius&&(s[t.team]=(s[t.team]??0)+1);let[c,l]=s;o.contested=c>0&&l>0;let u={boat:-1,x:o.x,z:o.z};if(!o.contested){let e=c?1:l?-1:o.owner===0?1:o.owner===1?-1:0,a=c||l?1+(Math.max(c,l)-1)*i:.5,s=t/r*a;o.hold+=Math.max(-s,Math.min(s,e-o.hold)),o.owner>=0&&(o.owner===0?o.hold<=0:o.hold>=0)&&(n.push({...u,type:`zoneLost`,zone:o.id,team:o.owner}),o.owner=-1);let d=o.hold>=1-1e-6?0:o.hold<=-1+1e-6?1:-1;d>=0&&o.owner!==d&&(o.owner=d,n.push({...u,type:`zoneTaken`,zone:o.id,team:d}))}o.owner>=0&&(e.teamScore[o.owner]+=t/a)}}(this,fn,t),t}stepClock(e){let{event:t,tide:n,rush:r,length:i}=this.config.match,a=this.matchTime,{kind:o,angle:s}=this.plan,{whirlpool:c}=this.config.map,l=e=>a>=e-1e-6&&a-.03333333333333333<e-1e-6,u={boat:-1,x:c.x,z:c.z};if(l(t.warnAt)&&e.push({...u,type:`seaWarning`,kind:o,angle:s}),l(t.from)){for(let e of this.boats)e.waved=!1;e.push({...u,type:`seaStart`,kind:o})}l(t.to)&&e.push({...u,type:`seaEnd`,kind:o}),l(n.from)&&e.push({...u,type:`tideFalling`}),l(r.at)&&e.push({...u,type:`rush`}),!this.over&&l(i)&&(this.over=!0,e.push({...u,type:`matchEnd`}))}stepSea(e,t){let n=this.sea(),{whirlpool:r,wave:i}=this.config.match;if(e.seaGrace=Math.max(0,e.seaGrace-fn),n.whirl>0){let i=n.whirlX-e.x,a=n.whirlZ-e.z,o=Math.max(.5,Math.hypot(i,a));if(o<r.radius&&!e.airborne){let s=(1-o/r.radius)**.7*n.whirl*(e.boostTime>0?r.boostGrip:1),c=o>2?r.pull*s:0;e.vx+=(i/o*c+a/o*r.swirl*s)*fn,e.vz+=(a/o*c-i/o*r.swirl*s)*fn,o<r.core&&n.whirl>.5&&e.seaGrace<=0&&(e.seaGrace=r.every,N(this,e,r.damage,-1,`whirlpool`,t))}}if(n.giant>.5&&!e.waved&&!F(e)){let r=e.x*n.dirX+e.z*n.dirZ-n.front;if(r<-i.length||r>i.length*.9||ln(this.config.match,n,e.x,e.z)<.4||this.depthAt(e.x,e.z)<2||(e.waved=!0,Math.abs(Math.sin(e.heading)*n.dirX+Math.cos(e.heading)*n.dirZ)>=i.face||e.airborne))return;le(e,e.x-n.dirX,e.z-n.dirZ,i.shove,i.lift,this.config.boats[e.type].mass,t),t.push({boat:e.id,x:e.x,z:e.z,type:`thrown`}),N(this,e,i.damage,-1,`wave`,t)}}rideHeight(e){let t=Math.sin(e.heading)*this.config.handling.hullReach,n=Math.cos(e.heading)*this.config.handling.hullReach;return(this.seaHeightAt(e.x+t,e.z+n)+this.seaHeightAt(e.x-t,e.z-n)+this.seaHeightAt(e.x,e.z))/3}sampleSea(e,t){return{height:this.seaHeightAt(e,t),slopeX:(this.seaHeightAt(e+1,t)-this.seaHeightAt(e-1,t))/2,slopeZ:(this.seaHeightAt(e,t+1)-this.seaHeightAt(e,t-1))/2}}},mn=`attached`,hn=1e3,gn=1001,_n=1002,vn=1003,yn=1004,bn=1005,xn=1006,Sn=1007,Cn=1008,wn=1009,Tn=1010,En=1011,er=1012,tr=1013,nr=1014,rr=1015,ir=1016,ar=1017,or=1018,sr=1020,cr=35902,lr=35899,ur=1021,dr=1022,fr=1023,pr=1026,mr=1027,hr=1028,gr=1029,_r=1030,vr=1031,yr=1033,br=33776,xr=33777,Sr=33778,Cr=33779,wr=35840,Tr=35841,Er=35842,ei=35843,ti=36196,ni=37492,ri=37496,ii=37488,ai=37489,oi=37490,si=37491,ci=37808,li=37809,ui=37810,di=37811,fi=37812,pi=37813,mi=37814,hi=37815,gi=37816,_i=37817,vi=37818,yi=37819,bi=37820,xi=37821,Si=36492,Ci=36494,wi=36495,Ti=36283,Ei=36284,ea=36285,ta=36286,na=2300,ra=2301,ia=2302,aa=2303,oa=2400,sa=2401,ca=2402,la=2500,ua=3200,da=`srgb`,fa=`srgb-linear`,pa=`linear`,ma=`srgb`,ha=7680,ga=35044,_a=35048,va=2e3;function ya(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var ba={};function xa(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Sa(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function z(...e){e=Sa(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function B(...e){e=Sa(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function Ca(...e){let t=e.join(` `);t in ba||(ba[t]=!0,z(...e))}var wa={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},Ta=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},Ea=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),eo=1234567,to=Math.PI/180,no=180/Math.PI;function ro(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(Ea[e&255]+Ea[e>>8&255]+Ea[e>>16&255]+Ea[e>>24&255]+`-`+Ea[t&255]+Ea[t>>8&255]+`-`+Ea[t>>16&15|64]+Ea[t>>24&255]+`-`+Ea[n&63|128]+Ea[n>>8&255]+`-`+Ea[n>>16&255]+Ea[n>>24&255]+Ea[r&255]+Ea[r>>8&255]+Ea[r>>16&255]+Ea[r>>24&255]).toLowerCase()}function V(e,t,n){return Math.max(t,Math.min(n,e))}function io(e,t){return(e%t+t)%t}function ao(e,t,n){return(1-n)*e+n*t}function oo(e){return 2**Math.floor(Math.log2(e))}function so(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function co(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=so(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function lo(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=so(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var uo={DEG2RAD:to,RAD2DEG:no,generateUUID:ro,clamp:V,euclideanModulo:io,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:ao,damp:function(e,t,n,r){return ao(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(io(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(eo=e);let t=eo+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*to},radToDeg:function(e){return e*no},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:oo,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:z(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:lo,denormalize:co},H=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=V(this.x,e.x,t.x),this.y=V(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=V(this.x,e,t),this.y=V(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(V(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(V(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},fo=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:z(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(V(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(mo.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(mo.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=V(this.x,e.x,t.x),this.y=V(this.y,e.y,t.y),this.z=V(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=V(this.x,e,t),this.y=V(this.y,e,t),this.z=V(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(V(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return po.copy(this).projectOnVector(e),this.sub(po)}reflect(e){return this.sub(po.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(V(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},po=new U,mo=new fo,W=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return Ca(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(ho.makeScale(e,t)),this}rotate(e){return Ca(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(ho.makeRotation(-e)),this}translate(e,t){return Ca(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(ho.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},ho=new W,go=new W().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),_o=new W().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),vo=function(){let e={enabled:!0,workingColorSpace:fa,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=yo(e.r),e.g=yo(e.g),e.b=yo(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=bo(e.r),e.g=bo(e.g),e.b=bo(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?pa:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[fa]:{primaries:t,whitePoint:r,transfer:pa,toXYZ:go,fromXYZ:_o,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:da},outputColorSpaceConfig:{drawingBufferColorSpace:da}},[da]:{primaries:t,whitePoint:r,transfer:ma,toXYZ:go,fromXYZ:_o,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:da}}}),e}();function yo(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function bo(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var xo,So=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{xo===void 0&&(xo=ya(`canvas`)),xo.width=e.width,xo.height=e.height;let t=xo.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=xo}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=ya(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=yo(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(yo(t[e]/255)*255):t[e]=yo(t[e]);return{data:t,width:e.width,height:e.height}}return z(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Co=0,wo=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Co++}),this.uuid=ro(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(To(r[t].image)):e.push(To(r[t]))}else e=To(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function To(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?So.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(z(`Texture: Unable to serialize Texture.`),{})}var Eo=0,es=new U,ts=class e extends Ta{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=gn,i=gn,a=xn,o=Cn,s=fr,c=wn,l=e.DEFAULT_ANISOTROPY,u=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Eo++}),this.uuid=ro(),this.name=``,this.source=new wo(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=l,this.format=s,this.internalFormat=null,this.type=c,this.offset=new H(0,0),this.repeat=new H(1,1),this.center=new H(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new W,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(es).x}get height(){return this.source.getSize(es).y}get depth(){return this.source.getSize(es).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){z(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?z(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case hn:e.x-=Math.floor(e.x);break;case gn:e.x=e.x<0?0:1;break;case _n:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case hn:e.y-=Math.floor(e.y);break;case gn:e.y=e.y<0?0:1;break;case _n:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};ts.DEFAULT_IMAGE=null,ts.DEFAULT_MAPPING=300,ts.DEFAULT_ANISOTROPY=1;var G=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=V(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=V(this.x,e.x,t.x),this.y=V(this.y,e.y,t.y),this.z=V(this.z,e.z,t.z),this.w=V(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=V(this.x,e,t),this.y=V(this.y,e,t),this.z=V(this.z,e,t),this.w=V(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(V(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ns=class extends Ta{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new G(0,0,e,t),this.scissorTest=!1,this.viewport=new G(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new ts({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:xn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new wo(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},rs=class extends ns{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},is=class extends ts{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=vn,this.minFilter=vn,this.wrapR=gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},as=class extends ts{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=vn,this.minFilter=vn,this.wrapR=gn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},K=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/os.setFromMatrixColumn(e,0).length(),i=1/os.setFromMatrixColumn(e,1).length(),a=1/os.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(cs,e,ls)}lookAt(e,t,n){let r=this.elements;return fs.subVectors(e,t),fs.lengthSq()===0&&(fs.z=1),fs.normalize(),us.crossVectors(n,fs),us.lengthSq()===0&&(Math.abs(n.z)===1?fs.x+=1e-4:fs.z+=1e-4,fs.normalize(),us.crossVectors(n,fs)),us.normalize(),ds.crossVectors(fs,us),r[0]=us.x,r[4]=ds.x,r[8]=fs.x,r[1]=us.y,r[5]=ds.y,r[9]=fs.y,r[2]=us.z,r[6]=ds.z,r[10]=fs.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],ee=r[14],M=r[3],te=r[7],ne=r[11],re=r[15];return i[0]=a*x+o*T+s*k+c*M,i[4]=a*S+o*E+s*A+c*te,i[8]=a*C+o*D+s*j+c*ne,i[12]=a*w+o*O+s*ee+c*re,i[1]=l*x+u*T+d*k+f*M,i[5]=l*S+u*E+d*A+f*te,i[9]=l*C+u*D+d*j+f*ne,i[13]=l*w+u*O+d*ee+f*re,i[2]=p*x+m*T+h*k+g*M,i[6]=p*S+m*E+h*A+g*te,i[10]=p*C+m*D+h*j+g*ne,i[14]=p*w+m*O+h*ee+g*re,i[3]=_*x+v*T+y*k+b*M,i[7]=_*S+v*E+y*A+b*te,i[11]=_*C+v*D+y*j+b*ne,i[15]=_*w+v*O+y*ee+b*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=os.set(r[0],r[1],r[2]).length(),o=os.set(r[4],r[5],r[6]).length(),s=os.set(r[8],r[9],r[10]).length();i<0&&(a=-a),ss.copy(this);let c=1/a,l=1/o,u=1/s;return ss.elements[0]*=c,ss.elements[1]*=c,ss.elements[2]*=c,ss.elements[4]*=l,ss.elements[5]*=l,ss.elements[6]*=l,ss.elements[8]*=u,ss.elements[9]*=u,ss.elements[10]*=u,t.setFromRotationMatrix(ss),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=va,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=va,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},os=new U,ss=new K,cs=new U(0,0,0),ls=new U(1,1,1),us=new U,ds=new U,fs=new U,ps=new K,ms=new fo,hs=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(V(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-V(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(V(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-V(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(V(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-V(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:z(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ps.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ps,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ms.setFromEuler(this),this.setFromQuaternion(ms,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};hs.DEFAULT_ORDER=`XYZ`;var gs=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},_s=0,vs=new U,ys=new fo,bs=new K,xs=new U,Ss=new U,Cs=new U,ws=new fo,Ts=new U(1,0,0),Es=new U(0,1,0),ec=new U(0,0,1),tc={type:`added`},nc={type:`removed`},rc={type:`childadded`,child:null},ic={type:`childremoved`,child:null},ac=!0,oc=!0,sc=class e extends Ta{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:_s++}),this.uuid=ro(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new U,n=new hs,r=new fo,i=new U(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new K},normalMatrix:{value:new W}}),this.matrix=new K,this.matrixWorld=new K,this.matrixAutoUpdate=ac,this.matrixWorldAutoUpdate=oc,this.matrixWorldNeedsUpdate=!1,this.layers=new gs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ys.setFromAxisAngle(e,t),this.quaternion.multiply(ys),this}rotateOnWorldAxis(e,t){return ys.setFromAxisAngle(e,t),this.quaternion.premultiply(ys),this}rotateX(e){return this.rotateOnAxis(Ts,e)}rotateY(e){return this.rotateOnAxis(Es,e)}rotateZ(e){return this.rotateOnAxis(ec,e)}translateOnAxis(e,t){return vs.copy(e).applyQuaternion(this.quaternion),this.position.add(vs.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ts,e)}translateY(e){return this.translateOnAxis(Es,e)}translateZ(e){return this.translateOnAxis(ec,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(bs.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?xs.copy(e):xs.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),Ss.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?bs.lookAt(Ss,xs,this.up):bs.lookAt(xs,Ss,this.up),this.quaternion.setFromRotationMatrix(bs),r&&(bs.extractRotation(r.matrixWorld),ys.setFromRotationMatrix(bs),this.quaternion.premultiply(ys.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?B(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(tc),rc.child=e,this.dispatchEvent(rc),rc.child=null):B(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(nc),ic.child=e,this.dispatchEvent(ic),ic.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),bs.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),bs.multiply(e.parent.matrixWorld)),e.applyMatrix4(bs),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(tc),rc.child=e,this.dispatchEvent(rc),rc.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ss,e,Cs),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Ss,ws,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Ca(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ac}static set DEFAULT_MATRIX_AUTO_UPDATE(e){Ca(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),ac=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Ca(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),oc}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){Ca(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),oc=e}};sc.DEFAULT_UP=new U(0,1,0);var cc=class extends sc{constructor(){super(),this.isGroup=!0,this.type=`Group`}},lc={type:`move`},uc=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new cc,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new cc,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new cc,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(lc)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new cc;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},dc={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},fc={h:0,s:0,l:0},pc={h:0,s:0,l:0};function mc(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var q=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=da){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,vo.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=vo.workingColorSpace){return this.r=e,this.g=t,this.b=n,vo.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=vo.workingColorSpace){if(e=io(e,1),t=V(t,0,1),n=V(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=mc(i,r,e+1/3),this.g=mc(i,r,e),this.b=mc(i,r,e-1/3)}return vo.colorSpaceToWorking(this,r),this}setStyle(e,t=da){function n(t){t!==void 0&&parseFloat(t)<1&&z(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:z(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);z(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=da){let n=dc[e.toLowerCase()];return n===void 0?z(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=yo(e.r),this.g=yo(e.g),this.b=yo(e.b),this}copyLinearToSRGB(e){return this.r=bo(e.r),this.g=bo(e.g),this.b=bo(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=da){return vo.workingToColorSpace(hc.copy(this),e),Math.round(V(hc.r*255,0,255))*65536+Math.round(V(hc.g*255,0,255))*256+Math.round(V(hc.b*255,0,255))}getHexString(e=da){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=vo.workingColorSpace){vo.workingToColorSpace(hc.copy(this),t);let n=hc.r,r=hc.g,i=hc.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=vo.workingColorSpace){return vo.workingToColorSpace(hc.copy(this),t),e.r=hc.r,e.g=hc.g,e.b=hc.b,e}getStyle(e=da){vo.workingToColorSpace(hc.copy(this),e);let t=hc.r,n=hc.g,r=hc.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(fc),this.setHSL(fc.h+e,fc.s+t,fc.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(fc),e.getHSL(pc),fc.s===0&&(fc.h=pc.h),pc.s===0&&(pc.h=fc.h);let n=ao(fc.h,pc.h,t),r=ao(fc.s,pc.s,t),i=ao(fc.l,pc.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},hc=new q;q.NAMES=dc;var gc=class e{constructor(e,t=25e-5){this.isFogExp2=!0,this.name=``,this.color=new q(e),this.density=t}clone(){return new e(this.color,this.density)}toJSON(){return{type:`FogExp2`,name:this.name,color:this.color.getHex(),density:this.density}}},_c=class extends sc{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new hs,this.environmentIntensity=1,this.environmentRotation=new hs,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},vc=new U,yc=new U,bc=new U,xc=new U,Sc=new U,Cc=new U,wc=new U,Tc=new U,Ec=new U,el=new U,tl=new G,nl=new G,rl=new G,il=class e{constructor(e=new U,t=new U,n=new U){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),vc.subVectors(e,t),r.cross(vc);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){vc.subVectors(r,t),yc.subVectors(n,t),bc.subVectors(e,t);let a=vc.dot(vc),o=vc.dot(yc),s=vc.dot(bc),c=yc.dot(yc),l=yc.dot(bc),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,xc)!==null&&xc.x>=0&&xc.y>=0&&xc.x+xc.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,xc)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,xc.x),s.addScaledVector(a,xc.y),s.addScaledVector(o,xc.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return tl.setScalar(0),nl.setScalar(0),rl.setScalar(0),tl.fromBufferAttribute(e,t),nl.fromBufferAttribute(e,n),rl.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(tl,i.x),a.addScaledVector(nl,i.y),a.addScaledVector(rl,i.z),a}static isFrontFacing(e,t,n,r){return vc.subVectors(n,t),yc.subVectors(e,t),vc.cross(yc).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return vc.subVectors(this.c,this.b),yc.subVectors(this.a,this.b),vc.cross(yc).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Sc.subVectors(r,n),Cc.subVectors(i,n),Tc.subVectors(e,n);let s=Sc.dot(Tc),c=Cc.dot(Tc);if(s<=0&&c<=0)return t.copy(n);Ec.subVectors(e,r);let l=Sc.dot(Ec),u=Cc.dot(Ec);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Sc,a);el.subVectors(e,i);let f=Sc.dot(el),p=Cc.dot(el);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Cc,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return wc.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(wc,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Sc,a).addScaledVector(Cc,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},al=class{constructor(e=new U(1/0,1/0,1/0),t=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(sl.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(sl.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=sl.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,sl):sl.fromBufferAttribute(r,t),sl.applyMatrix4(e.matrixWorld),this.expandByPoint(sl);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),cl.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),cl.copy(e.boundingBox)),cl.applyMatrix4(e.matrixWorld),this.union(cl)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,sl),sl.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(hl),gl.subVectors(this.max,hl),ll.subVectors(e.a,hl),ul.subVectors(e.b,hl),dl.subVectors(e.c,hl),!bl(yl,ll,ul,dl,gl)))return!1;fl.subVectors(ul,ll),pl.subVectors(dl,ul),ml.subVectors(ll,dl);let t=[0,-fl.z,fl.y,0,-pl.z,pl.y,0,-ml.z,ml.y,fl.z,0,-fl.x,pl.z,0,-pl.x,ml.z,0,-ml.x,-fl.y,fl.x,0,-pl.y,pl.x,0,-ml.y,ml.x,0];return bl(t,ll,ul,dl,gl)?(_l.crossVectors(fl,pl),t=[_l.x,_l.y,_l.z],bl(t,ll,ul,dl,gl)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,sl).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(sl).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(ol[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ol[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ol[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ol[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ol[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ol[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ol[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ol[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ol)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ol=[new U,new U,new U,new U,new U,new U,new U,new U],sl=new U,cl=new al,ll=new U,ul=new U,dl=new U,fl=new U,pl=new U,ml=new U,hl=new U,gl=new U,_l=new U,vl=new U,yl=[1,0,0,0,1,0,0,0,1];function bl(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){vl.fromArray(e,a);let o=i.x*Math.abs(vl.x)+i.y*Math.abs(vl.y)+i.z*Math.abs(vl.z),s=t.dot(vl),c=n.dot(vl),l=r.dot(vl);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var xl=new U,Sl=new H,Cl=0,wl=class extends Ta{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Cl++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=ga,this.updateRanges=[],this.gpuType=rr,this.version=0,this._normalizationScale=e===void 0?void 0:so(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Sl.fromBufferAttribute(this,t),Sl.applyMatrix3(e),this.setXY(t,Sl.x,Sl.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)xl.fromBufferAttribute(this,t),xl.applyMatrix3(e),this.setXYZ(t,xl.x,xl.y,xl.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)xl.fromBufferAttribute(this,t),xl.applyMatrix4(e),this.setXYZ(t,xl.x,xl.y,xl.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)xl.fromBufferAttribute(this,t),xl.applyNormalMatrix(e),this.setXYZ(t,xl.x,xl.y,xl.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)xl.fromBufferAttribute(this,t),xl.transformDirection(e),this.setXYZ(t,xl.x,xl.y,xl.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?co(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?lo(e,this.array):Math.round(e*t)}},Tl=class extends wl{constructor(e,t,n){super(new Uint16Array(e),t,n)}},El=class extends wl{constructor(e,t,n){super(new Uint32Array(e),t,n)}},eu=class extends wl{constructor(e,t,n){super(new Float32Array(e),t,n)}},tu=new al,nu=new U,ru=new U,iu=class{constructor(e=new U,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?tu.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;nu.subVectors(e,this.center);let t=nu.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(nu,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ru.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(nu.copy(e.center).add(ru)),this.expandByPoint(nu.copy(e.center).sub(ru)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},au=0,ou=new K,su=new sc,cu=new U,lu=new al,uu=new al,du=new U,fu=new U,pu=new U,mu=class e extends Ta{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:au++}),this.uuid=ro(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?El:Tl)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new W().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return ou.makeRotationFromQuaternion(e),this.applyMatrix4(ou),this}rotateX(e){return ou.makeRotationX(e),this.applyMatrix4(ou),this}rotateY(e){return ou.makeRotationY(e),this.applyMatrix4(ou),this}rotateZ(e){return ou.makeRotationZ(e),this.applyMatrix4(ou),this}translate(e,t,n){return ou.makeTranslation(e,t,n),this.applyMatrix4(ou),this}scale(e,t,n){return ou.makeScale(e,t,n),this.applyMatrix4(ou),this}lookAt(e){return su.lookAt(e),su.updateMatrix(),this.applyMatrix4(su.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(cu).negate(),this.translate(cu.x,cu.y,cu.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new eu(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&z(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new al);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)B(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];lu.setFromBufferAttribute(n),this.morphTargetsRelative?(fu.addVectors(this.boundingBox.min,lu.min),pu.addVectors(this.boundingBox.max,lu.max),this.boundingBox.expandByPoint(fu),this.boundingBox.expandByPoint(pu)):(this.boundingBox.expandByPoint(lu.min),this.boundingBox.expandByPoint(lu.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&B(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new iu);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)B(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new U,1/0);else if(e){let n=this.boundingSphere.center;if(lu.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];uu.setFromBufferAttribute(n),this.morphTargetsRelative?(fu.addVectors(lu.min,uu.min),pu.addVectors(lu.max,uu.max),lu.expandByPoint(fu),lu.expandByPoint(pu)):(lu.expandByPoint(uu.min),lu.expandByPoint(uu.max))}lu.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)du.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(du));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)du.fromBufferAttribute(a,t),o&&(cu.fromBufferAttribute(e,t),du.add(cu)),r=Math.max(r,n.distanceToSquared(du))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&B(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){B(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new wl(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new U,s[e]=new U;let l=new U,u=new U,d=new U,f=new H,p=new H,m=new H,h=new U,g=new U;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new U,b=new U,x=new U,S=new U;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new wl(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new U,i=new U,a=new U,o=new U,s=new U,c=new U,l=new U,u=new U;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)du.fromBufferAttribute(e,t),du.normalize(),e.setXYZ(t,du.x,du.y,du.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new wl(a,r,i)}if(this.index===null)return z(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},hu=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=ga,this.updateRanges=[],this.version=0,this.uuid=ro()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=gu(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=gu(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function gu(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=ro()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var _u=new U,vu=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:so(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)_u.fromBufferAttribute(this,t),_u.applyMatrix4(e),this.setXYZ(t,_u.x,_u.y,_u.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)_u.fromBufferAttribute(this,t),_u.applyNormalMatrix(e),this.setXYZ(t,_u.x,_u.y,_u.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)_u.fromBufferAttribute(this,t),_u.transformDirection(e),this.setXYZ(t,_u.x,_u.y,_u.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){xa(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new wl(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){xa(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?co(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?lo(e,this.data.array):Math.round(e*t)}},yu=new U,bu=new U,xu=new W,Su=class{constructor(e=new U(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=yu.subVectors(n,t).cross(bu.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(yu),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||xu.getNormalMatrix(e),r=this.coplanarPoint(yu).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Cu=0,wu=class extends Ta{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Cu++}),this.uuid=ro(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new q(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ha,this.stencilZFail=ha,this.stencilZPass=ha,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){z(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?z(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new q().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Su().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new H().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new H().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Tu=class extends wu{constructor(e){super(),this.isSpriteMaterial=!0,this.type=`SpriteMaterial`,this.color=new q(0xffffff),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Eu,ed=new U,td=new U,nd=new U,rd=new H,id=new H,ad=new K,od=new U,sd=new U,cd=new U,ld=new H,ud=new H,dd=new H,fd=class extends sc{constructor(e=new Tu){if(super(),this.isSprite=!0,this.type=`Sprite`,Eu===void 0){Eu=new mu;let e=new hu(new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),5);Eu.setIndex([0,1,2,0,2,3]),Eu.setAttribute(`position`,new vu(e,3,0,!1)),Eu.setAttribute(`uv`,new vu(e,2,3,!1))}this.geometry=Eu,this.material=e,this.center=new H(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&B(`Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.`),td.setFromMatrixScale(this.matrixWorld),ad.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),nd.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&td.multiplyScalar(-nd.z);let n=this.material.rotation,r,i;n!==0&&(i=Math.cos(n),r=Math.sin(n));let a=this.center;pd(od.set(-.5,-.5,0),nd,a,td,r,i),pd(sd.set(.5,-.5,0),nd,a,td,r,i),pd(cd.set(.5,.5,0),nd,a,td,r,i),ld.set(0,0),ud.set(1,0),dd.set(1,1);let o=e.ray.intersectTriangle(od,sd,cd,!1,ed);if(o===null&&(pd(sd.set(-.5,.5,0),nd,a,td,r,i),ud.set(0,1),(o=e.ray.intersectTriangle(od,cd,sd,!1,ed))===null))return;let s=e.ray.origin.distanceTo(ed);s<e.near||s>e.far||t.push({distance:s,point:ed.clone(),uv:il.getInterpolation(ed,od,sd,cd,ld,ud,dd,new H),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this.count=e.count,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t.object.count=this.count,t}};function pd(e,t,n,r,i,a){rd.subVectors(e,n).addScalar(.5).multiply(r),i===void 0?id.copy(rd):(id.x=a*rd.x-i*rd.y,id.y=i*rd.x+a*rd.y),e.copy(t),e.x+=id.x,e.y+=id.y,e.applyMatrix4(ad)}var md=new U,hd=new U,gd=new U,_d=new U,vd=class{constructor(e=new U,t=new U(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,md)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=md.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(md.copy(this.origin).addScaledVector(this.direction,t),md.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){hd.copy(e).add(t).multiplyScalar(.5),gd.copy(t).sub(e).normalize(),_d.copy(this.origin).sub(hd);let i=e.distanceTo(t)*.5,a=-this.direction.dot(gd),o=_d.dot(this.direction),s=-_d.dot(gd),c=_d.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(hd).addScaledVector(gd,d),f}intersectSphere(e,t){if(e.radius<0)return null;md.subVectors(e.center,this.origin);let n=md.dot(this.direction),r=md.dot(md)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,md)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,ee,M;if(y>=b&&y>=x?(w=s,D=u,A=p,M=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,ee=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,ee=_)):b>=x?(w=c,D=d,A=m,M=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,ee=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,ee=v)):(w=l,D=f,A=h,M=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,ee=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,ee=g)),w===0)return null;let te=S/w,ne=C/w,re=1/w,ie=T-te*D,ae=E-ne*D,oe=O-te*A,se=k-ne*A,ce=j-te*M,N=ee-ne*M,le=ce*se-N*oe,ue=ie*N-ae*ce,de=oe*ae-se*ie;if(r){if(le<0||ue<0||de<0)return null}else if((le<0||ue<0||de<0)&&(le>0||ue>0||de>0))return null;let fe=le+ue+de;if(fe===0)return null;let pe=re*(le*D+ue*A+de*M);return(fe>0?pe<0:pe>0)?null:this.at(pe/fe,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},yd=class extends wu{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new q(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hs,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},bd=new K,xd=new vd,Sd=new iu,Cd=new U,wd=new U,Td=new U,Ed=new U,ef=new U,tf=new U,nf=new U,rf=new H,af=new H,of=new H,sf=new G,cf=new G,lf=new U,uf=new U,df=class extends sc{constructor(e=new mu,t=new yd){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){cf.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(sf.fromBufferAttribute(a[e],t),o?cf.addScaledVector(sf,r):cf.addScaledVector(sf.sub(n),r))}n.add(cf)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Sd.copy(n.boundingSphere),Sd.applyMatrix4(i),xd.copy(e.ray).recast(e.near),Sd.containsPoint(xd.origin)===!1&&(xd.intersectSphere(Sd,Cd)===null||xd.origin.distanceToSquared(Cd)>(e.far-e.near)**2)||(bd.copy(i).invert(),xd.copy(e.ray).applyMatrix4(bd),(n.boundingBox===null||xd.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,xd)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=ff(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=ff(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=ff(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=ff(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function ff(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,wd),e.getVertexAttribute(`position`,c,Td),e.getVertexAttribute(`position`,l,Ed);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;uf.copy(s),uf.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(uf);return c<n.near||c>n.far?null:{distance:c,point:uf.clone(),object:e}}(e,t,n,r,wd,Td,Ed,lf);if(u){let t=new U;il.getBarycoord(lf,wd,Td,Ed,t),i&&(e.getVertexAttribute(`uv`,s,rf),e.getVertexAttribute(`uv`,c,af),e.getVertexAttribute(`uv`,l,of),u.uv=new H().addScaledVector(rf,t.x).addScaledVector(af,t.y).addScaledVector(of,t.z)),a&&(e.getVertexAttribute(`uv1`,s,rf),e.getVertexAttribute(`uv1`,c,af),e.getVertexAttribute(`uv1`,l,of),u.uv1=new H().addScaledVector(rf,t.x).addScaledVector(af,t.y).addScaledVector(of,t.z)),o&&(e.getVertexAttribute(`normal`,s,ef),e.getVertexAttribute(`normal`,c,tf),e.getVertexAttribute(`normal`,l,nf),u.normal=new U().addScaledVector(ef,t.x).addScaledVector(tf,t.y).addScaledVector(nf,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new U,materialIndex:0};il.getNormal(wd,Td,Ed,n.normal),u.face=n,u.barycoord=t}return u}var pf=new G,mf=new G,hf=new G,gf=new G,_f=new G,vf=new U,yf=new iu,bf=new K,xf=new vd,Sf=class extends df{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=mn,this.bindMatrix=new K,this.bindMatrixInverse=new K,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new al),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,vf),this.boundingBox.expandByPoint(vf)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new iu),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,vf),this.boundingSphere.expandByPoint(vf)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),yf.copy(this.boundingSphere),yf.applyMatrix4(r),e.ray.intersectsSphere(yf)!==!1&&(bf.copy(r).invert(),xf.copy(e.ray).applyMatrix4(bf),this.boundingBox===null||xf.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,xf))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e===`position`?this.applyBoneTransform(t,n):(e===`normal`||e===`tangent`)&&(_f.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,_f),n.x=_f.x,n.y=_f.y,n.z=_f.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new G,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():z(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;mf.fromBufferAttribute(r.attributes.skinIndex,e),hf.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(pf.copy(t),t.set(0,0,0,0)):(pf.set(t.x,t.y,t.z,1),t.set(0,0,0)),pf.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=hf.getComponent(e);if(r!==0){let i=mf.getComponent(e);gf.copy(pf).applyMatrix4(n.boneInverses[i]).applyMatrix4(n.bones[i].matrixWorld),t.addScaledVector(gf,r)}}return t.isVector4&&(t.w=pf.w),t.applyMatrix4(this.bindMatrixInverse)}},Cf=class extends sc{constructor(){super(),this.isBone=!0,this.type=`Bone`}},wf=class extends ts{constructor(e=null,t=1,n=1,r,i,a,o,s,c=vn,l=vn,u,d){super(null,a,o,s,c,l,r,i,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Tf=new K,Ef=new K,ep=class e{constructor(e=[],t=[]){this.uuid=ro(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){z(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new K)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new K;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:Ef;Tf.multiplyMatrices(i,t[r]),Tf.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new wf(t,e,e,fr,rr);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(z(`Skeleton: No bone found with UUID:`,r),i=new Cf),this.bones.push(i),this.boneInverses.push(new K().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},tp=class extends wl{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},np=new K,rp=new K,ip=[],ap=new al,op=new K,sp=new df,cp=new iu,lp=class extends df{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new tp(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,op)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new al),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,np),ap.copy(e.boundingBox).applyMatrix4(np),this.boundingBox.union(ap)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new iu),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,np),cp.copy(e.boundingSphere).applyMatrix4(np),this.boundingSphere.union(cp)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(sp.geometry=this.geometry,sp.material=this.material,sp.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),cp.copy(this.boundingSphere),cp.applyMatrix4(n),e.ray.intersectsSphere(cp)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,np),rp.multiplyMatrices(n,np),sp.matrixWorld=rp,sp.raycast(e,ip);for(let e=0,n=ip.length;e<n;e++){let n=ip[e];n.instanceId=i,n.object=this,t.push(n)}ip.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new tp(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new wf(new Float32Array(r*this.count),r,this.count,hr,rr));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},up=new iu,dp=new H(.5,.5),fp=new U,pp=class{constructor(e=new Su,t=new Su,n=new Su,r=new Su,i=new Su,a=new Su){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=va,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),up.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),up.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(up)}intersectsSprite(e){return up.center.set(0,0,0),up.radius=.7071067811865476+dp.distanceTo(e.center),up.applyMatrix4(e.matrixWorld),this.intersectsSphere(up)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(fp.x=r.normal.x>0?e.max.x:e.min.x,fp.y=r.normal.y>0?e.max.y:e.min.y,fp.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(fp)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},mp=new K,hp=class e{constructor(){this.coordinateSystem=va,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];mp.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new pp),n[e].setFromProjectionMatrix(mp,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new pp),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},gp=class extends wu{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new q(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},_p=new U,vp=new U,yp=new K,bp=new vd,xp=new iu,Sp=new U,Cp=new U,wp=class extends sc{constructor(e=new mu,t=new gp){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)_p.fromBufferAttribute(t,e-1),vp.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=_p.distanceTo(vp);e.setAttribute(`lineDistance`,new eu(n,1))}else z(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),xp.copy(n.boundingSphere),xp.applyMatrix4(r),xp.radius+=i,e.ray.intersectsSphere(xp)===!1)return;yp.copy(r).invert(),bp.copy(e.ray).applyMatrix4(yp);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=Tp(this,e,bp,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=Tp(this,e,bp,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=Tp(this,e,bp,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=Tp(this,e,bp,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Tp(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(_p.fromBufferAttribute(s,i),vp.fromBufferAttribute(s,a),n.distanceSqToSegment(_p,vp,Sp,Cp)>r)return;Sp.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(Sp);if(!(c<t.near||c>t.far))return{distance:c,point:Cp.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var Ep=new U,em=new U,tm=class extends wp{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)Ep.fromBufferAttribute(t,e),em.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+Ep.distanceTo(em);e.setAttribute(`lineDistance`,new eu(n,1))}else z(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},nm=class extends wp{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type=`LineLoop`}},rm=class extends wu{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new q(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},im=new K,am=new vd,om=new iu,sm=new U,cm=class extends sc{constructor(e=new mu,t=new rm){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),om.copy(n.boundingSphere),om.applyMatrix4(r),om.radius+=i,e.ray.intersectsSphere(om)===!1)return;im.copy(r).invert(),am.copy(e.ray).applyMatrix4(im);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);sm.fromBufferAttribute(l,n),lm(sm,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)sm.fromBufferAttribute(l,a),lm(sm,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function lm(e,t,n,r,i,a,o){let s=am.distanceSqToPoint(e);if(s<n){let n=new U;am.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var um=class extends ts{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},dm=class extends ts{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},fm=class extends ts{constructor(e,t,n=nr,r,i,a,o=vn,s=vn,c,l=pr,u=1){if(l!==1026&&l!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:u},r,i,a,o,s,l,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new wo(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},pm=class extends fm{constructor(e,t=nr,n=301,r,i,a=vn,o=vn,s,c=pr){let l={width:e,height:e,depth:1},u=[l,l,l,l,l,l];super(e,e,t,n,r,i,a,o,s,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},mm=class extends ts{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},hm=class e extends mu{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new eu(c,3)),this.setAttribute(`normal`,new eu(l,3)),this.setAttribute(`uv`,new eu(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new U;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},gm=class e extends mu{constructor(e=1,t=1,n=4,r=8,i=1){super(),this.type=`CapsuleGeometry`,this.parameters={radius:e,height:t,capSegments:n,radialSegments:r,heightSegments:i},t=Math.max(0,t),n=Math.max(1,Math.floor(n)),r=Math.max(3,Math.floor(r)),i=Math.max(1,Math.floor(i));let a=[],o=[],s=[],c=[],l=t/2,u=Math.PI/2*e,d=t,f=2*u+d,p=n*2+i,m=r+1,h=new U,g=new U;for(let _=0;_<=p;_++){let v=0,y=0,b=0,x=0;if(_<=n){let t=_/n,r=t*Math.PI/2;y=-l-e*Math.cos(r),b=e*Math.sin(r),x=-e*Math.cos(r),v=t*u}else if(_<=n+i){let r=(_-n)/i;y=-l+r*t,b=e,x=0,v=u+r*d}else{let t=(_-n-i)/n,r=t*Math.PI/2;y=l+e*Math.sin(r),b=e*Math.cos(r),x=e*Math.sin(r),v=u+d+t*u}let S=Math.max(0,Math.min(1,v/f)),C=0;_===0?C=-.5/r:_===p&&(C=.5/r);for(let e=0;e<=r;e++){let t=e/r,n=t*Math.PI*2,i=Math.sin(n),a=Math.cos(n);g.x=-b*a,g.y=y,g.z=b*i,o.push(g.x,g.y,g.z),h.set(-b*a,x,b*i),h.normalize(),s.push(h.x,h.y,h.z),c.push(t+C,S)}if(_>0){let e=(_-1)*m;for(let t=0;t<r;t++){let n=e+t,r=e+t+1,i=_*m+t,o=_*m+t+1;a.push(n,r,i),a.push(r,o,i)}}}this.setIndex(a),this.setAttribute(`position`,new eu(o,3)),this.setAttribute(`normal`,new eu(s,3)),this.setAttribute(`uv`,new eu(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},_m=class e extends mu{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new U,_=new U,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new eu(u,3)),this.setAttribute(`normal`,new eu(d,3)),this.setAttribute(`uv`,new eu(f,2));function _(n){let i=p,a=new H,m=new U,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},vm=class e extends _m{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ym=class e extends mu{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];(function(e){let n=new U,r=new U,i=new U;for(let a=0;a<t.length;a+=3)c(t[a+0],n),c(t[a+1],r),c(t[a+2],i),o(n,r,i,e)})(r),function(e){let t=new U;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}(n),function(){let e=new U;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=u(e)/2/Math.PI+.5,r=d(e)/Math.PI+.5;a.push(n,1-r)}(function(){let e=new U,t=new U,n=new U,r=new U,o=new H,s=new H,c=new H;for(let d=0,f=0;d<i.length;d+=9,f+=6){e.set(i[d+0],i[d+1],i[d+2]),t.set(i[d+3],i[d+4],i[d+5]),n.set(i[d+6],i[d+7],i[d+8]),o.set(a[f+0],a[f+1]),s.set(a[f+2],a[f+3]),c.set(a[f+4],a[f+5]),r.copy(e).add(t).add(n).divideScalar(3);let p=u(r);l(o,f+0,e,p),l(s,f+2,t,p),l(c,f+4,n,p)}})(),function(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}()}(),this.setAttribute(`position`,new eu(i,3)),this.setAttribute(`normal`,new eu(i.slice(),3)),this.setAttribute(`uv`,new eu(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(s(a[e][n+1]),s(a[e+1][n]),s(a[e][n])):(s(a[e][n+1]),s(a[e+1][n+1]),s(a[e+1][n]))}}function s(e){i.push(e.x,e.y,e.z)}function c(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function l(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function u(e){return Math.atan2(e.z,-e.x)}function d(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},bm=class e extends ym{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n,i=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r];super(i,[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type=`DodecahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},xm=class e extends ym{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Sm=class e extends mu{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new eu(p,3)),this.setAttribute(`normal`,new eu(m,3)),this.setAttribute(`uv`,new eu(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Cm=class e extends mu{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new U,p=new H;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r+n+1,a=r+n+2,s=r+1;o.push(r,i,s),o.push(i,a,s)}}this.setIndex(o),this.setAttribute(`position`,new eu(s,3)),this.setAttribute(`normal`,new eu(c,3)),this.setAttribute(`uv`,new eu(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},wm=class e extends mu{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new U,d=new U,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new eu(p,3)),this.setAttribute(`normal`,new eu(m,3)),this.setAttribute(`uv`,new eu(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Tm=class e extends mu{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new U,f=new U,p=new U;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new eu(c,3)),this.setAttribute(`normal`,new eu(l,3)),this.setAttribute(`uv`,new eu(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}};function Em(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(th(i))i.isRenderTargetTexture?(z(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(th(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function eh(e){let t={};for(let n=0;n<e.length;n++){let r=Em(e[n]);for(let e in r)t[e]=r[e]}return t}function th(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function nh(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:vo.workingColorSpace}var rh={clone:Em,merge:eh},ih=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ah=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,oh=class extends wu{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ih,this.fragmentShader=ah,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Em(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new q().setHex(r.value);break;case`v2`:this.uniforms[n].value=new H().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new U().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new G().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new W().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new K().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},sh=class extends oh{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},ch=class extends wu{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new q(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new q(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new H(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new hs,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},lh=class extends ch{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new H(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new q(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new q(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new q(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return V(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Ca(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Ca(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},uh=class extends wu{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=ua,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},dh=class extends wu{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function fh(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function ph(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}function mh(e){let t=e.length,n=Array(t);for(let e=0;e!==t;++e)n[e]=e;return n.sort(function(t,n){return e[t]-e[n]}),n}function hh(e,t,n){let r=e.length,i=new e.constructor(r);for(let a=0,o=0;o!==r;++a){let r=n[a]*t;for(let n=0;n!==t;++n)i[o++]=e[r+n]}return i}var gh=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},_h=class extends gh{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:oa,endingEnd:oa}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case sa:i=e,o=2*t-n;break;case ca:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case sa:a=e,s=2*n-t;break;case ca:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},vh=class extends gh{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},yh=class extends gh{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},bh=class extends gh{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Ch(n,t,g,y,r);i[p]=xh(x,o,_,b,m)}return i}};function xh(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Sh(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Ch(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=xh(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Sh(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var wh=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=fh(t,this.TimeBufferType),this.values=fh(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:fh(e.times,Array),values:fh(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),ph(e.settings)&&(n.settings={inTangents:fh(e.settings.inTangents,Array),outTangents:fh(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new yh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new vh(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new _h(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new bh(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case na:t=this.InterpolantFactoryMethodDiscrete;break;case ra:t=this.InterpolantFactoryMethodLinear;break;case ia:t=this.InterpolantFactoryMethodSmooth;break;case aa:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return z(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return na;case this.InterpolantFactoryMethodLinear:return ra;case this.InterpolantFactoryMethodSmooth:return ia;case this.InterpolantFactoryMethodBezier:return aa}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;ph(this.settings)&&(Th(this.settings.inTangents,e),Th(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;ph(this.settings)&&(Eh(this.settings.inTangents,e),Eh(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(B(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(B(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){B(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){B(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){B(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ia,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,ph(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Th(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Eh(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}wh.prototype.ValueTypeName=``,wh.prototype.TimeBufferType=Float32Array,wh.prototype.ValueBufferType=Float32Array,wh.prototype.DefaultInterpolation=ra;var eg=class extends wh{constructor(e,t,n){super(e,t,n)}};eg.prototype.ValueTypeName=`bool`,eg.prototype.ValueBufferType=Array,eg.prototype.DefaultInterpolation=na,eg.prototype.InterpolantFactoryMethodLinear=void 0,eg.prototype.InterpolantFactoryMethodSmooth=void 0;var tg=class extends wh{constructor(e,t,n,r){super(e,t,n,r)}};tg.prototype.ValueTypeName=`color`;var ng=class extends wh{constructor(e,t,n,r){super(e,t,n,r)}};ng.prototype.ValueTypeName=`number`;var rg=class extends gh{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)fo.slerpFlat(i,0,a,c-o,a,c,s);return i}},ig=class extends wh{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new rg(this.times,this.values,this.getValueSize(),e)}};ig.prototype.ValueTypeName=`quaternion`,ig.prototype.InterpolantFactoryMethodSmooth=void 0;var ag=class extends wh{constructor(e,t,n){super(e,t,n)}};ag.prototype.ValueTypeName=`string`,ag.prototype.ValueBufferType=Array,ag.prototype.DefaultInterpolation=na,ag.prototype.InterpolantFactoryMethodLinear=void 0,ag.prototype.InterpolantFactoryMethodSmooth=void 0;var og=class extends wh{constructor(e,t,n,r){super(e,t,n,r)}};og.prototype.ValueTypeName=`vector`;var sg=class{constructor(e=``,t=-1,n=[],r=la){this.name=e,this.tracks=n,this.duration=t,this.blendMode=r,this.uuid=ro(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,r=1/(e.fps||1);for(let e=0,i=n.length;e!==i;++e)t.push(cg(n[e]).scale(r));let i=new this(e.name,e.duration,t,e.blendMode);return i.uuid=e.uuid,i.userData=JSON.parse(e.userData||`{}`),i}static toJSON(e){let t=[],n=e.tracks,r={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let e=0,r=n.length;e!==r;++e)t.push(wh.toJSON(n[e]));return r}static CreateFromMorphTargetSequence(e,t,n,r){let i=t.length,a=[];for(let e=0;e<i;e++){let o=[],s=[];o.push((e+i-1)%i,e,(e+1)%i),s.push(0,1,0);let c=mh(o);o=hh(o,1,c),s=hh(s,1,c),!r&&o[0]===0&&(o.push(i),s.push(s[0])),a.push(new ng(`.morphTargetInfluences[`+t[e].name+`]`,o,s).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;Array.isArray(e)||(n=e.geometry&&e.geometry.animations||e.animations);for(let e=0;e<n.length;e++)if(n[e].name===t)return n[e];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let r={},i=/^([\w-]*?)([\d]+)$/;for(let t=0,n=e.length;t<n;t++){let n=e[t],a=n.name.match(i);if(a&&a.length>1){let e=a[1],t=r[e];t||(r[e]=t=[]),t.push(n)}}let a=[];for(let e in r)a.push(this.CreateFromMorphTargetSequence(e,r[e],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,r=e.length;n!==r;++n){let e=this.tracks[n];t=Math.max(t,e.times[e.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e&&=this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function cg(e){if(e.type===void 0)throw Error(`THREE.KeyframeTrack: track type undefined, can not parse`);let t=function(e){switch(e.toLowerCase()){case`scalar`:case`double`:case`float`:case`number`:case`integer`:return ng;case`vector`:case`vector2`:case`vector3`:case`vector4`:return og;case`color`:return tg;case`quaternion`:return ig;case`bool`:case`boolean`:return eg;case`string`:return ag}throw Error(`THREE.KeyframeTrack: Unsupported typeName: `+e)}(e.type),n;if(e.times===void 0){let t=[],n=[];(function(e,t,n,r){let i=1,a=e[0];for(;a!==void 0&&a[r]===void 0;)a=e[i++];if(a===void 0)return;let o=a[r];if(o!==void 0){if(Array.isArray(o))do(o=a[r])!==void 0&&(t.push(a.time),n.push(...o)),a=e[i++];while(a!==void 0);else if(o.toArray!==void 0)do(o=a[r])!==void 0&&(t.push(a.time),o.toArray(n,n.length)),a=e[i++];while(a!==void 0);else do(o=a[r])!==void 0&&(t.push(a.time),n.push(o)),a=e[i++];while(a!==void 0)}})(e.keys,t,n,`value`),e.times=t,e.values=n}return n=t.parse===void 0?new t(e.name,e.times,e.values,e.interpolation):t.parse(e),ph(e.settings)&&(n.settings={inTangents:fh(e.settings.inTangents,Float32Array),outTangents:fh(e.settings.outTangents,Float32Array)}),n}var lg={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(ug(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!ug(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function ug(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var dg=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},fg=class{constructor(e){this.manager=e===void 0?dg:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};fg.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var pg={},mg=class extends Error{constructor(e,t){super(e),this.response=t}},hg=class extends fg{constructor(e){super(e),this.mimeType=``,this.responseType=``,this._abortController=new AbortController}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=lg.get(`file:${e}`);if(i!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(i),this.manager.itemEnd(e)},0);return}if(pg[e]!==void 0){pg[e].push({onLoad:t,onProgress:n,onError:r});return}pg[e]=[],pg[e].push({onLoad:t,onProgress:n,onError:r});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?`include`:`same-origin`,priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,s=this.responseType;fetch(a).then(t=>{if(t.status===200||t.status===0){if(t.status===0&&z(`FileLoader: HTTP Status 0 received.`),typeof ReadableStream>`u`||t.body===void 0||t.body.getReader===void 0)return t;let n=pg[e],r=t.body.getReader(),i=t.headers.get(`X-File-Size`)||t.headers.get(`Content-Length`),a=i?parseInt(i):0,o=a!==0,s=0,c=new ReadableStream({start(e){t();function t(){r.read().then(({done:r,value:i})=>{if(r)e.close();else{s+=i.byteLength;let r=new ProgressEvent(`progress`,{lengthComputable:o,loaded:s,total:a});for(let e=0,t=n.length;e<t;e++){let t=n[e];t.onProgress&&t.onProgress(r)}e.enqueue(i),t()}},t=>{e.error(t)})}}});return new Response(c)}throw new mg(`fetch for "${t.url}" responded with ${t.status}: ${t.statusText}`,t)}).then(e=>{switch(s){case`arraybuffer`:return e.arrayBuffer();case`blob`:return e.blob();case`document`:return e.text().then(e=>new DOMParser().parseFromString(e,o));case`json`:return e.json();default:if(o===``)return e.text();{let t=/charset="?([^;"\s]*)"?/i.exec(o),n=t&&t[1]?t[1].toLowerCase():void 0,r=new TextDecoder(n);return e.arrayBuffer().then(e=>r.decode(e))}}}).then(t=>{lg.add(`file:${e}`,t);let n=pg[e];delete pg[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onLoad&&r.onLoad(t)}}).catch(t=>{let n=pg[e];if(n===void 0)throw this.manager.itemError(e),t;delete pg[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onError&&r.onError(t)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},gg=new WeakMap,_g=class extends fg{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=lg.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=gg.get(a);e===void 0&&(e=[],gg.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=ya(`img`);function s(){l(),t&&t(this);let n=gg.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}gg.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),lg.remove(`image:${e}`);let n=gg.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}gg.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),lg.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},vg=class extends fg{constructor(e){super(e)}load(e,t,n,r){let i=this,a=new wf,o=new hg(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setResponseType(`arraybuffer`),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(i.withCredentials),o.load(e,function(e){let n;try{n=i.parse(e)}catch(e){r===void 0?B(e):r(e);return}i._applyTexData(a,n),t&&t(a,n)},n,r),a}createDataTexture(e){let t=new wf;return this._applyTexData(t,this.parse(e)),t}_applyTexData(e,t){t.image===void 0?t.data!==void 0&&(e.image.width=t.width,e.image.height=t.height,e.image.data=t.data):e.image=t.image,e.wrapS=t.wrapS===void 0?gn:t.wrapS,e.wrapT=t.wrapT===void 0?gn:t.wrapT,e.magFilter=t.magFilter===void 0?xn:t.magFilter,e.minFilter=t.minFilter===void 0?xn:t.minFilter,e.anisotropy=t.anisotropy===void 0?1:t.anisotropy,t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.mipmaps!==void 0&&(e.mipmaps=t.mipmaps,e.minFilter=Cn),t.mipmapCount===1&&(e.minFilter=xn),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),e.needsUpdate=!0}},yg=class extends fg{constructor(e){super(e)}load(e,t,n,r){let i=new ts,a=new _g(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},bg=class extends sc{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new q(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},xg=class extends bg{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(sc.DEFAULT_UP),this.updateMatrix(),this.groundColor=new q(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Sg=new K,Cg=new U,wg=new U,Tg=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new H(512,512),this.mapType=wn,this.map=null,this.mapPass=null,this.matrix=new K,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new pp,this._frameExtents=new H(1,1),this._viewportCount=1,this._viewports=[new G(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Cg.setFromMatrixPosition(e.matrixWorld),t.position.copy(Cg),wg.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(wg),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Sg.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Sg,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Sg)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Eg=new U,e_=new fo,t_=new U,n_=class extends sc{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new K,this.projectionMatrix=new K,this.projectionMatrixInverse=new K,this.coordinateSystem=va,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Eg,e_,t_),t_.x===1&&t_.y===1&&t_.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Eg,e_,t_.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(Eg,e_,t_),t_.x===1&&t_.y===1&&t_.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Eg,e_,t_.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},r_=new U,i_=new H,a_=new H,o_=class extends n_{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=no*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(to*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return no*2*Math.atan(Math.tan(to*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){r_.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(r_.x,r_.y).multiplyScalar(-e/r_.z),r_.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(r_.x,r_.y).multiplyScalar(-e/r_.z)}getViewSize(e,t){return this.getViewBounds(e,i_,a_),t.subVectors(a_,i_)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(to*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},s_=class extends Tg{constructor(){super(new o_(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=no*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},c_=class extends bg{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(sc.DEFAULT_UP),this.updateMatrix(),this.target=new sc,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new s_}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},l_=class extends Tg{constructor(){super(new o_(90,1,.5,500)),this.isPointLightShadow=!0}},u_=class extends bg{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new l_}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},d_=class extends n_{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},f_=class extends Tg{constructor(){super(new d_(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},p_=class extends bg{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(sc.DEFAULT_UP),this.updateMatrix(),this.target=new sc,this.shadow=new f_}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},m_=class{static extractUrlBase(e){let t=e.lastIndexOf(`/`);return t===-1?`./`:e.slice(0,t+1)}static resolveURL(e,t){return typeof e!=`string`||e===``?``:(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,`$1`)),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}},h_=class extends mu{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type=`InstancedBufferGeometry`,this.instanceCount=1/0}copy(e){return super.copy(e),this.instanceCount=e.instanceCount,this}toJSON(){let e=super.toJSON();return e.instanceCount=this.instanceCount,e.isInstancedBufferGeometry=!0,e}},g_=new WeakMap,__=class extends fg{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>`u`&&z(`ImageBitmapLoader: createImageBitmap() not supported.`),typeof fetch>`u`&&z(`ImageBitmapLoader: fetch() not supported.`),this.options={premultiplyAlpha:`none`},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=lg.get(`image-bitmap:${e}`);if(a!==void 0){if(i.manager.itemStart(e),a.then){a.then(n=>{g_.has(a)===!0?(r&&r(g_.get(a)),i.manager.itemError(e)):t&&t(n),i.manager.itemEnd(e)});return}setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!==`anonymous`?`include`:`same-origin`,o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let s=fetch(e,o).then(function(e){return e.blob()}).then(function(e){return createImageBitmap(e,Object.assign({},i.options,{colorSpaceConversion:`none`}))}).then(function(n){return lg.add(`image-bitmap:${e}`,n),t&&t(n),i.manager.itemEnd(e),n}).catch(function(t){r&&r(t),g_.set(s,t),lg.remove(`image-bitmap:${e}`),i.manager.itemError(e),i.manager.itemEnd(e)});lg.add(`image-bitmap:${e}`,s),i.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},v_=-90,y_=1,b_=class extends sc{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new o_(v_,y_,e,t);r.layers=this.layers,this.add(r);let i=new o_(v_,y_,e,t);i.layers=this.layers,this.add(i);let a=new o_(v_,y_,e,t);a.layers=this.layers,this.add(a);let o=new o_(v_,y_,e,t);o.layers=this.layers,this.add(o);let s=new o_(v_,y_,e,t);s.layers=this.layers,this.add(s);let c=new o_(v_,y_,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},x_=class extends o_{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},S_=RegExp(`[\\[\\]\\.:\\/]`,`g`),C_=`[^\\[\\]\\.:\\/]`,w_=`((?:WC+[\\/:])*)`.replace(`WC`,C_),T_=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,C_),E_=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,C_),e1=RegExp(`^`+w_+`([^\\[\\]:\\/]+)?`+T_+E_+`$`),t1=[`material`,`materials`,`bones`,`map`],n1=[`__proto__`,`constructor`,`prototype`],r1=class{constructor(e,t,n){let r=n||i1.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},i1=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(S_,``)}static parseTrackName(e){let t=e1.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);t1.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){z(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(n1.includes(r)||n1.includes(n.objectIndex)||n1.includes(i)||n1.includes(a)){B(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){B(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){B(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){B(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){B(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){B(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){B(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){B(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){B(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){B(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){B(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){B(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};i1.Composite=r1,i1.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},i1.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},i1.prototype.GetterByBindingType=[i1.prototype._getValue_direct,i1.prototype._getValue_array,i1.prototype._getValue_arrayElement,i1.prototype._getValue_toArray],i1.prototype.SetterByBindingTypeAndVersioning=[[i1.prototype._setValue_direct,i1.prototype._setValue_direct_setNeedsUpdate,i1.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[i1.prototype._setValue_array,i1.prototype._setValue_array_setNeedsUpdate,i1.prototype._setValue_array_setMatrixWorldNeedsUpdate],[i1.prototype._setValue_arrayElement,i1.prototype._setValue_arrayElement_setNeedsUpdate,i1.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[i1.prototype._setValue_fromArray,i1.prototype._setValue_fromArray_setNeedsUpdate,i1.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};var a1=function(){let e=new ArrayBuffer(4),t=new Float32Array(e),n=new Uint32Array(e),r=new Uint32Array(512),i=new Uint32Array(512);for(let e=0;e<256;++e){let t=e-127;t<-27?(r[e]=0,r[e|256]=32768,i[e]=24,i[e|256]=24):t<-14?(r[e]=1024>>-t-14,r[e|256]=1024>>-t-14|32768,i[e]=-t-1,i[e|256]=-t-1):t<=15?(r[e]=t+15<<10,r[e|256]=t+15<<10|32768,i[e]=13,i[e|256]=13):t<128?(r[e]=31744,r[e|256]=64512,i[e]=24,i[e|256]=24):(r[e]=31744,r[e|256]=64512,i[e]=13,i[e|256]=13)}let a=new Uint32Array(2048),o=new Uint32Array(64),s=new Uint32Array(64);for(let e=1;e<1024;++e){let t=e<<13,n=0;for(;!(t&8388608);)t<<=1,n-=8388608;t&=-8388609,n+=947912704,a[e]=t|n}for(let e=1024;e<2048;++e)a[e]=939524096+(e-1024<<13);for(let e=1;e<31;++e)o[e]=e<<23;o[31]=0x47800000,o[32]=0x80000000;for(let e=33;e<63;++e)o[e]=0x80000000+(e-32<<23);o[63]=0xc7800000;for(let e=1;e<64;++e)e!==32&&(s[e]=1024);return{floatView:t,uint32View:n,baseTable:r,shiftTable:i,mantissaTable:a,exponentTable:o,offsetTable:s}}(),o1=class{static toHalfFloat(e){return function(e){Math.abs(e)>65504&&z(`DataUtils.toHalfFloat(): Value out of range.`),e=V(e,-65504,65504),a1.floatView[0]=e;let t=a1.uint32View[0],n=t>>23&511;return a1.baseTable[n]+((t&8388607)>>a1.shiftTable[n])}(e)}static fromHalfFloat(e){return function(e){let t=e>>10;return a1.uint32View[0]=a1.mantissaTable[a1.offsetTable[t]+(e&1023)]+a1.exponentTable[t],a1.floatView[0]}(e)}};function s1(e,t,n,r){let i=function(e){switch(e){case wn:case Tn:return{byteLength:1,components:1};case er:case En:case ir:return{byteLength:2,components:1};case ar:case or:return{byteLength:2,components:4};case nr:case tr:case rr:return{byteLength:4,components:1};case cr:case lr:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case ur:return e*t;case hr:case gr:return e*t/i.components*i.byteLength;case _r:case vr:return e*t*2/i.components*i.byteLength;case dr:return e*t*3/i.components*i.byteLength;case fr:case yr:return e*t*4/i.components*i.byteLength;case br:case xr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case Sr:case Cr:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case Tr:case ei:return Math.max(e,16)*Math.max(t,8)/4;case wr:case Er:return Math.max(e,8)*Math.max(t,8)/2;case ti:case ni:case ii:case ai:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ri:case oi:case si:case ci:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case li:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case ui:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case di:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case fi:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case pi:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case mi:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case hi:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case gi:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case _i:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case vi:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case yi:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case bi:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case xi:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Si:case Ci:case wi:return Math.ceil(e/4)*Math.ceil(t/4)*16;case Ti:case Ei:return Math.ceil(e/4)*Math.ceil(t/4)*8;case ea:case ta:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?z(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function c1(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function l1(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var J={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},u1=class extends rs{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new um(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new hm(5,5,5),i=new oh({name:`CubemapFromEquirect`,uniforms:Em(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new df(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=xn),new b_(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},d1=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new b_(1,10,null),this._boxMesh=new df(new hm(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=h1(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=m1(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=h1(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=m1(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function f1(e,t,n){return new u1(e,{minFilter:Cn,generateMipmaps:t,type:ir,colorSpace:fa,depthBuffer:n})}function p1(e,t,n){return new oh({name:e,uniforms:t,vertexShader:J.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function m1(e){return p1(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function h1(e){return p1(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var g1=256,_1=256,v1=512,y1=class{constructor(e){this._cubeMapGenerator=new d1(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(oo(6/i),16),g1),o=Math.min(2*a,_1),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=f1(a,!1,!1),n.texture.minFilter=xn);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=p1(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`));let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(oo(n),_1),v1);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=f1(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},Y={common:{diffuse:{value:new q(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new W}},envmap:{envMap:{value:null},envMapRotation:{value:new W},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new W}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new W}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new W},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new W},normalScale:{value:new H(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new W},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new W}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new W}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new W}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new q(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new q(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0},uvTransform:{value:new W}},sprite:{diffuse:{value:new q(0xffffff)},opacity:{value:1},center:{value:new H(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}}},b1={basic:{uniforms:eh([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.fog]),vertexShader:J.meshbasic_vert,fragmentShader:J.meshbasic_frag},lambert:{uniforms:eh([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new q(0)},envMapIntensity:{value:1}}]),vertexShader:J.meshlambert_vert,fragmentShader:J.meshlambert_frag},phong:{uniforms:eh([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new q(0)},specular:{value:new q(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:J.meshphong_vert,fragmentShader:J.meshphong_frag},standard:{uniforms:eh([Y.common,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.roughnessmap,Y.metalnessmap,Y.fog,Y.lights,{emissive:{value:new q(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag},toon:{uniforms:eh([Y.common,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.gradientmap,Y.fog,Y.lights,{emissive:{value:new q(0)}}]),vertexShader:J.meshtoon_vert,fragmentShader:J.meshtoon_frag},matcap:{uniforms:eh([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,{matcap:{value:null}}]),vertexShader:J.meshmatcap_vert,fragmentShader:J.meshmatcap_frag},points:{uniforms:eh([Y.points,Y.fog]),vertexShader:J.points_vert,fragmentShader:J.points_frag},dashed:{uniforms:eh([Y.common,Y.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:J.linedashed_vert,fragmentShader:J.linedashed_frag},depth:{uniforms:eh([Y.common,Y.displacementmap]),vertexShader:J.depth_vert,fragmentShader:J.depth_frag},normal:{uniforms:eh([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,{opacity:{value:1}}]),vertexShader:J.meshnormal_vert,fragmentShader:J.meshnormal_frag},sprite:{uniforms:eh([Y.sprite,Y.fog]),vertexShader:J.sprite_vert,fragmentShader:J.sprite_frag},background:{uniforms:{uvTransform:{value:new W},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:J.background_vert,fragmentShader:J.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new W}},vertexShader:J.backgroundCube_vert,fragmentShader:J.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:J.cube_vert,fragmentShader:J.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:J.equirect_vert,fragmentShader:J.equirect_frag},distance:{uniforms:eh([Y.common,Y.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:J.distance_vert,fragmentShader:J.distance_frag},shadow:{uniforms:eh([Y.lights,Y.fog,{color:{value:new q(0)},opacity:{value:1}}]),vertexShader:J.shadow_vert,fragmentShader:J.shadow_frag}};b1.physical={uniforms:eh([b1.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new W},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new W},clearcoatNormalScale:{value:new H(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new W},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new W},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new W},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new W},sheen:{value:0},sheenColor:{value:new q(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new W},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new W},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new W},transmissionSamplerSize:{value:new H},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new W},attenuationDistance:{value:0},attenuationColor:{value:new q(0)},specularColor:{value:new q(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new W},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new W},anisotropyVector:{value:new H},anisotropyMap:{value:null},anisotropyMapTransform:{value:new W}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag};var x1={r:0,b:0,g:0},S1=new K,C1=new W;C1.set(-1,0,0,0,1,0,0,0,1);function w1(e,t,n,r,i,a){let o=new q(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new y1(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function g(t,r){t.getRGB(x1,nh(e)),n.buffers.color.setClear(x1.r,x1.g,x1.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:function(t){let r=!1,i=h(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new df(new hm(1,1,1),new oh({name:`BackgroundCubeMaterial`,uniforms:Em(b1.backgroundCube.uniforms),vertexShader:b1.backgroundCube.vertexShader,fragmentShader:b1.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(S1.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(C1),l.material.toneMapped=vo.getTransfer(i.colorSpace)!==ma,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new df(new Sm(2,2),new oh({name:`BackgroundMaterial`,uniforms:Em(b1.background.uniforms),vertexShader:b1.background.vertexShader,fragmentShader:b1.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=vo.getTransfer(i.colorSpace)!==ma,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function T1(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function E1(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function e0(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(z(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&z(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&z(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function t0(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Su,s=new W,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var n0=256,r0=3,i0=20,a0=256,o0=16,s0=3,c0=new U,l0=new q,u0=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new d1(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=c0}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(l0));let h=new b_(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(n0,oo(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?n0:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=f1(e,!1,!1),n=Math.log2(e)-r0;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=f1(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=p1(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${a0}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`),this._integrationMaterial=p1(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:o0}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/o0);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-s0)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(a0*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=p1(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${i0}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function d0(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new u0(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new u0(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new u1(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function f0(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&Ca(`WebGLRenderer: `+e+` extension not supported.`),t}}}function p0(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?El:Tl)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function m0(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function h0(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:B(`WebGLInfo: Unknown draw mode:`,r)}}}}function g0(e,t,n){let r=new WeakMap,i=new G;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new is(h,p,m,u);g.type=rr,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}d={count:u,texture:g,size:new H(p,m)},r.set(o,d),o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function _0(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var v0={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function y0(e,t,n,r,i,a){let o=new rs(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new mu;u.setAttribute(`position`,new eu([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new eu([0,2,0,0,2,0],2));let d=new sh({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new df(u,d),p=new d_(-1,1,1,-1,0,1),m=null,h=null,g=!1,_,v=null,y=[],b=!1,x=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<y.length;n++){let r=y[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){y=e,b=y.length>0&&y[0].isRenderPass===!0;let t=o.width,n=o.height;y.length>0&&s===null&&(s=new rs(t,n,{type:ir,depthBuffer:!1,stencilBuffer:!1}),c=new rs(t,n,{type:ir,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&y.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new fm(t,n),a===!0&&(l.format=mr,l.type=sr)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<y.length;e++){let i=y[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&y.length===0)return!1;if(v=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return b===!1&&e.setRenderTarget(o),_=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return b},this.end=function(e){e.toneMapping=_,g=!0;let t=performance.now(),n=(t-x)/1e3;x=t;let r=o,i=s;for(let t=0;t<y.length;t++){let a=y[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},vo.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=v0[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(v),e.render(f,p),v=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var b0=new ts,x0=new fm(1,1),S0=new pm(1),C0=new is,w0=new as,T0=new um,E0=[],ev=[],tv=new Float32Array(16),nv=new Float32Array(9),rv=new Float32Array(4);function iv(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=E0[i];if(a===void 0&&(a=new Float32Array(i),E0[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function av(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ov(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function sv(e,t){let n=ev[t];n===void 0&&(n=new Int32Array(t),ev[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function cv(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function lv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(av(n,t))return;e.uniform2fv(this.addr,t),ov(n,t)}}function uv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(av(n,t))return;e.uniform3fv(this.addr,t),ov(n,t)}}function dv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(av(n,t))return;e.uniform4fv(this.addr,t),ov(n,t)}}function fv(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(av(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ov(n,t)}else{if(av(n,r))return;rv.set(r),e.uniformMatrix2fv(this.addr,!1,rv),ov(n,r)}}function pv(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(av(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ov(n,t)}else{if(av(n,r))return;nv.set(r),e.uniformMatrix3fv(this.addr,!1,nv),ov(n,r)}}function mv(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(av(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ov(n,t)}else{if(av(n,r))return;tv.set(r),e.uniformMatrix4fv(this.addr,!1,tv),ov(n,r)}}function hv(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function gv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(av(n,t))return;e.uniform2iv(this.addr,t),ov(n,t)}}function _v(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(av(n,t))return;e.uniform3iv(this.addr,t),ov(n,t)}}function vv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(av(n,t))return;e.uniform4iv(this.addr,t),ov(n,t)}}function yv(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function bv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(av(n,t))return;e.uniform2uiv(this.addr,t),ov(n,t)}}function xv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(av(n,t))return;e.uniform3uiv(this.addr,t),ov(n,t)}}function Sv(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(av(n,t))return;e.uniform4uiv(this.addr,t),ov(n,t)}}function Cv(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function wv(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?Cv(x0):b0,n.setTexture2D(t||a,i)}function Tv(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||w0,i)}function Ev(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?Cv(S0):T0,n.setTextureCube(t||a,i)}function ey(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||C0,i)}function ty(e,t){e.uniform1fv(this.addr,t)}function ny(e,t){let n=iv(t,this.size,2);e.uniform2fv(this.addr,n)}function ry(e,t){let n=iv(t,this.size,3);e.uniform3fv(this.addr,n)}function iy(e,t){let n=iv(t,this.size,4);e.uniform4fv(this.addr,n)}function ay(e,t){let n=iv(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function oy(e,t){let n=iv(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function sy(e,t){let n=iv(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function cy(e,t){e.uniform1iv(this.addr,t)}function ly(e,t){e.uniform2iv(this.addr,t)}function uy(e,t){e.uniform3iv(this.addr,t)}function dy(e,t){e.uniform4iv(this.addr,t)}function fy(e,t){e.uniform1uiv(this.addr,t)}function py(e,t){e.uniform2uiv(this.addr,t)}function my(e,t){e.uniform3uiv(this.addr,t)}function hy(e,t){e.uniform4uiv(this.addr,t)}function gy(e,t,n){let r=this.cache,i=t.length,a=sv(n,i),o;av(r,a)||(e.uniform1iv(this.addr,a),ov(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?Cv(x0):b0;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function _y(e,t,n){let r=this.cache,i=t.length,a=sv(n,i);av(r,a)||(e.uniform1iv(this.addr,a),ov(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||w0,a[e])}function vy(e,t,n){let r=this.cache,i=t.length,a=sv(n,i),o;av(r,a)||(e.uniform1iv(this.addr,a),ov(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?Cv(S0):T0;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function yy(e,t,n){let r=this.cache,i=t.length,a=sv(n,i);av(r,a)||(e.uniform1iv(this.addr,a),ov(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||C0,a[e])}var by=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return cv;case 35664:return lv;case 35665:return uv;case 35666:return dv;case 35674:return fv;case 35675:return pv;case 35676:return mv;case 5124:case 35670:return hv;case 35667:case 35671:return gv;case 35668:case 35672:return _v;case 35669:case 35673:return vv;case 5125:return yv;case 36294:return bv;case 36295:return xv;case 36296:return Sv;case 35678:case 36198:case 36298:case 36306:case 35682:return wv;case 35679:case 36299:case 36307:return Tv;case 35680:case 36300:case 36308:case 36293:return Ev;case 36289:case 36303:case 36311:case 36292:return ey}}(t.type)}},xy=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return ty;case 35664:return ny;case 35665:return ry;case 35666:return iy;case 35674:return ay;case 35675:return oy;case 35676:return sy;case 5124:case 35670:return cy;case 35667:case 35671:return ly;case 35668:case 35672:return uy;case 35669:case 35673:return dy;case 5125:return fy;case 36294:return py;case 36295:return my;case 36296:return hy;case 35678:case 36198:case 36298:case 36306:case 35682:return gy;case 35679:case 36299:case 36307:return _y;case 35680:case 36300:case 36308:case 36293:return vy;case 36289:case 36303:case 36311:case 36292:return yy}}(t.type)}},Sy=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Cy=/(\w+)(\])?(\[|\.)?/g;function wy(e,t){e.seq.push(t),e.map[t.id]=t}function Ty(e,t,n){let r=e.name,i=r.length;for(Cy.lastIndex=0;;){let a=Cy.exec(r),o=Cy.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){wy(n,l===void 0?new by(s,e,t):new xy(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Sy(s),wy(n,e)),n=e}}}var Ey=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Ty(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function e2(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var t2=37297,n2=0,r2=new W;function i2(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var a2={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},o2=new U;function s2(e){return e!==``}function c2(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function l2(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var u2=/^[ \t]*#include +<([\w\d./]+)>/gm;function d2(e){return e.replace(u2,f2)}function f2(e,t){let n=J[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return d2(n)}var p2=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function m2(e){return e.replace(p2,h2)}function h2(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function g2(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var _2={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},v2={302:`ENVMAP_MODE_REFRACTION`},y2={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function b2(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return _2[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:v2[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:y2[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(s2).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(s2).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(s2).join(`
`)).length>0&&(g+=`
`)):(h=[g2(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(s2).join(`
`),g=[g2(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:J.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=a2[t];return n===void 0?(z(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,J.colorspace_pars_fragment,function(e,t){let n=function(e){vo._getMatrix(r2,vo.workingColorSpace,e);let t=`mat3( ${r2.elements.map(e=>e.toFixed(4))} )`;switch(vo.getTransfer(e)){case pa:return[t,`LinearTransferOETF`];case ma:return[t,`sRGBTransferOETF`];default:return z(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(vo.getLuminanceCoefficients(o2),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${o2.x.toFixed(4)}, ${o2.y.toFixed(4)}, ${o2.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(s2).join(`
`)),o=d2(o),o=c2(o,n),o=l2(o,n),s=d2(s),s=c2(s,n),s=l2(s,n),o=m2(o),s=m2(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=e2(i,i.VERTEX_SHADER,v),x=e2(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=i2(i,b,`vertex`),n=i2(i,x,`fragment`);B(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):z(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Ey(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,t2)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=n2++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var x2=0,S2=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new C2(e),t.set(e,n)),n}},C2=class{constructor(e){this.id=x2++,this.code=e,this.usedTimes=0}};function w2(e,t,n,r,i,a){let o=new gs,s=new S2,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&z(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,O,k,A;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=b1[S];D=e.vertexShader,O=e.fragmentShader}else{D=i.vertexShader,O=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),k=e.id,A=t.id}let j=e.getRenderTarget(),ee=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,te=m.isBatchedMesh===!0,ne=!!i.map,re=!!i.matcap,ie=!!x,ae=ie&&x.isPMREMTexture===!0,oe=!!i.aoMap,se=!!i.lightMap,ce=!!i.bumpMap&&i.wireframe===!1,N=!!i.normalMap,le=!!i.displacementMap,ue=!!i.emissiveMap,de=!!i.metalnessMap,fe=!!i.roughnessMap,pe=i.anisotropy>0,me=i.clearcoat>0,he=i.diffuseRoughness>0,ge=i.dispersion>0,_e=i.retroreflectivity>0,ve=i.iridescence>0,ye=i.sheen>0,be=i.transmission>0,xe=pe&&!!i.anisotropyMap,Se=me&&!!i.clearcoatMap,Ce=me&&!!i.clearcoatNormalMap,we=me&&!!i.clearcoatRoughnessMap,P=he&&!!i.diffuseRoughnessMap,Te=ve&&!!i.iridescenceMap,F=ve&&!!i.iridescenceThicknessMap,Ee=ye&&!!i.sheenColorMap,I=ye&&!!i.sheenRoughnessMap,et=!!i.specularMap,L=!!i.specularColorMap,R=!!i.specularIntensityMap,tt=be&&!!i.transmissionMap,nt=be&&!!i.thicknessMap,rt=!!i.gradientMap,it=!!i.alphaMap,at=i.alphaTest>0,ot=!!i.alphaHash,st=!!i.extensions,ct=0;i.toneMapped&&(j===null||j.isXRRenderTarget===!0)&&(ct=e.toneMapping);let lt=ae?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,ut={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:O,defines:i.defines,customVertexShaderID:k,customFragmentShaderID:A,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:te,batchingColor:te&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:j===null?e.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:vo.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ne,matcap:re,envMap:ie,envMapMode:ie&&x.mapping,envMapPMREM:ae,envMapMaxLod:ae?lt.length-1:null,envMapSize:ae?lt[0].width:null,aoMap:oe,lightMap:se,bumpMap:ce,normalMap:N,displacementMap:le,emissiveMap:ue,normalMapObjectSpace:N&&i.normalMapType===1,normalMapTangentSpace:N&&i.normalMapType===0,packedNormalMap:N&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:de,roughnessMap:fe,anisotropy:pe,anisotropyMap:xe,clearcoat:me,clearcoatMap:Se,clearcoatNormalMap:Ce,clearcoatRoughnessMap:we,diffuseRoughness:he,diffuseRoughnessMap:P,dispersion:ge,retroreflection:_e,iridescence:ve,iridescenceMap:Te,iridescenceThicknessMap:F,sheen:ye,sheenColorMap:Ee,sheenRoughnessMap:I,specularMap:et,specularColorMap:L,specularIntensityMap:R,transmission:be,transmissionMap:tt,thicknessMap:nt,gradientMap:rt,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:it,alphaTest:at,alphaHash:ot,combine:i.combine,mapUv:ne&&p(i.map.channel),aoMapUv:oe&&p(i.aoMap.channel),lightMapUv:se&&p(i.lightMap.channel),bumpMapUv:ce&&p(i.bumpMap.channel),normalMapUv:N&&p(i.normalMap.channel),displacementMapUv:le&&p(i.displacementMap.channel),emissiveMapUv:ue&&p(i.emissiveMap.channel),metalnessMapUv:de&&p(i.metalnessMap.channel),roughnessMapUv:fe&&p(i.roughnessMap.channel),anisotropyMapUv:xe&&p(i.anisotropyMap.channel),clearcoatMapUv:Se&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:Ce&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:we&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:P&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:Te&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:F&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:I&&p(i.sheenRoughnessMap.channel),specularMapUv:et&&p(i.specularMap.channel),specularColorMapUv:L&&p(i.specularColorMap.channel),specularIntensityMapUv:R&&p(i.specularIntensityMap.channel),transmissionMapUv:tt&&p(i.transmissionMap.channel),thicknessMapUv:nt&&p(i.thicknessMap.channel),alphaMapUv:it&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(N||pe),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(ne||it),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&N===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:ee,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:ct,decodeVideoTexture:ne&&i.map.isVideoTexture===!0&&vo.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ue&&i.emissiveMap.isVideoTexture===!0&&vo.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:st&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(st&&i.extensions.multiDraw===!0||te)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return ut.vertexUv1s=c.has(1),ut.vertexUv2s=c.has(2),ut.vertexUv3s=c.has(3),c.clear(),ut},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),o.disableAll(),e.instancing&&o.enable(0),e.instancingColor&&o.enable(1),e.instancingMorph&&o.enable(2),e.matcap&&o.enable(3),e.envMap&&o.enable(4),e.normalMapObjectSpace&&o.enable(5),e.normalMapTangentSpace&&o.enable(6),e.clearcoat&&o.enable(7),e.iridescence&&o.enable(8),e.alphaTest&&o.enable(9),e.vertexColors&&o.enable(10),e.vertexAlphas&&o.enable(11),e.vertexUv1s&&o.enable(12),e.vertexUv2s&&o.enable(13),e.vertexUv3s&&o.enable(14),e.vertexTangents&&o.enable(15),e.anisotropy&&o.enable(16),e.alphaHash&&o.enable(17),e.batching&&o.enable(18),e.dispersion&&o.enable(19),e.retroreflection&&o.enable(24),e.diffuseRoughness&&o.enable(25),e.batchingColor&&o.enable(20),e.gradientMap&&o.enable(21),e.packedNormalMap&&o.enable(22),e.vertexNormals&&o.enable(23),t.push(o.mask),o.disableAll(),e.fog&&o.enable(0),e.useFog&&o.enable(1),e.flatShading&&o.enable(2),e.logarithmicDepthBuffer&&o.enable(3),e.reversedDepthBuffer&&o.enable(4),e.skinning&&o.enable(5),e.morphTargets&&o.enable(6),e.morphNormals&&o.enable(7),e.morphColors&&o.enable(8),e.premultipliedAlpha&&o.enable(9),e.shadowMapEnabled&&o.enable(10),e.doubleSided&&o.enable(11),e.flipSided&&o.enable(12),e.useDepthPacking&&o.enable(13),e.dithering&&o.enable(14),e.transmission&&o.enable(15),e.sheen&&o.enable(16),e.opaque&&o.enable(17),e.pointsUvs&&o.enable(18),e.decodeVideoTexture&&o.enable(19),e.decodeVideoTextureEmissive&&o.enable(20),e.alphaToCoverage&&o.enable(21),e.numLightProbeGrids>0&&o.enable(22),e.hasPositionAttribute&&o.enable(23),t.push(o.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=b1[t];n=rh.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new b2(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function T2(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function E2(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function e4(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function t4(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||E2),r.length>1&&r.sort(t||e4),i.length>1&&i.sort(t||e4)}}}function n4(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new t4,e.set(t,[i])):n>=r.length?(i=new t4,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function r4(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new U,color:new q};break;case`SpotLight`:n={position:new U,direction:new U,color:new q,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new U,color:new q,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new U,skyColor:new q,groundColor:new q};break;case`RectAreaLight`:n={color:new q,position:new U,halfWidth:new U,halfHeight:new U}}return e[t.id]=n,n}}}var i4=0;function a4(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function o4(e){let t=new r4,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new H};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new H,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new U,a=new K,o=new K;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(a4);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Y.LTC_FLOAT_1,r.rectAreaLTC2=Y.LTC_FLOAT_2):(r.rectAreaLTC1=Y.LTC_HALF_1,r.rectAreaLTC2=Y.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=i4++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function s4(e){let t=new o4(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function c4(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new s4(e),t.set(n,[a])):r>=i.length?(a=new s4(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var l4=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,u4=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,d4=[new U(1,0,0),new U(-1,0,0),new U(0,1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1)],f4=[new U(0,-1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1),new U(0,-1,0),new U(0,-1,0)],p4=new K,m4=new U,h4=new U;function g4(e,t,n){let r=new pp,i=new H,a=new H,o=new G,s=new uh,c=new dh,l={},u=n.maxTextureSize,d={0:1,1:0,2:2},f=new oh({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new H},radius:{value:4}},vertexShader:l4,fragmentShader:u4}),p=f.clone();p.defines.HORIZONTAL_PASS=1;let m=new mu;m.setAttribute(`position`,new wl(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let h=new df(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let _=this.type;this.render=function(t,n,s){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||t.length===0)return;this.type===2&&(z(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=_!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],d=l.shadow;if(d===void 0){z(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(d.autoUpdate===!1&&d.needsUpdate===!1)continue;i.copy(d.mapSize);let m=d.getFrameExtents();i.multiply(m),a.copy(d.mapSize),(i.x>u||i.y>u)&&(i.x>u&&(a.x=Math.floor(u/m.x),i.x=a.x*m.x,d.mapSize.x=a.x),i.y>u&&(a.y=Math.floor(u/m.y),i.y=a.y*m.y,d.mapSize.y=a.y));let h=e.state.buffers.depth.getReversed();if(d.camera._reversedDepth=h,d.map===null||p===!0){if(d.map!==null&&(d.map.depthTexture!==null&&(d.map.depthTexture.dispose(),d.map.depthTexture=null),d.map.dispose()),this.type===3){if(l.isPointLight){z(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}d.map=new rs(i.x,i.y,{format:_r,type:ir,minFilter:xn,magFilter:xn,generateMipmaps:!1}),d.map.texture.name=l.name+`.shadowMap`,d.map.depthTexture=new fm(i.x,i.y,rr),d.map.depthTexture.name=l.name+`.shadowMapDepth`,d.map.depthTexture.format=pr,d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=vn,d.map.depthTexture.magFilter=vn}else l.isPointLight?(d.map=new u1(i.x),d.map.depthTexture=new pm(i.x,nr)):(d.map=new rs(i.x,i.y),d.map.depthTexture=new fm(i.x,i.y,nr)),d.map.depthTexture.name=l.name+`.shadowMap`,d.map.depthTexture.format=pr,this.type===1?(d.map.depthTexture.compareFunction=h?518:515,d.map.depthTexture.minFilter=xn,d.map.depthTexture.magFilter=xn):(d.map.depthTexture.compareFunction=null,d.map.depthTexture.minFilter=vn,d.map.depthTexture.magFilter=vn);d.camera.updateProjectionMatrix()}d.map.isWebGLCubeRenderTarget!==!0&&(d.map.width!==i.x||d.map.height!==i.y)&&d.map.setSize(i.x,i.y);let g=d.map.isWebGLCubeRenderTarget?6:d.getViewportCount();l.isPointLight!==!0&&d.updateMatrices(l,s);let _=d.camera.layers.mask&0xfffffffe?d.camera.layers:s.layers;for(let t=0;t<g;t++){let i=d.getCamera(t);if(l.isPointLight){let e=d.camera,n=d.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),m4.setFromMatrixPosition(l.matrixWorld),e.position.copy(m4),h4.copy(e.position),h4.add(d4[t]),e.up.copy(f4[t]),e.lookAt(h4),e.updateMatrixWorld(),n.makeTranslation(-m4.x,-m4.y,-m4.z),p4.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),d._frustum.setFromProjectionMatrix(p4,e.coordinateSystem,e.reversedDepth)}if(d.map.isWebGLCubeRenderTarget)e.setRenderTarget(d.map,t),e.clear();else{t===0&&(e.setRenderTarget(d.map),e.clear());let n=d.getViewport(t);o.set(a.x*n.x,a.y*n.y,a.x*n.z,a.y*n.w),f.viewport(o)}r=d.getFrustum(t),b(n,s,i,l,_,this.type)}d.isPointLightShadow!==!0&&this.type===3&&v(d,s),d.needsUpdate=!1}_=this.type,g.needsUpdate=!1,e.setRenderTarget(c,l,d)};function v(n,r){let a=t.update(h);f.defines.VSM_SAMPLES!==n.blurSamples&&(f.defines.VSM_SAMPLES=n.blurSamples,p.defines.VSM_SAMPLES=n.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),n.mapPass===null?n.mapPass=new rs(i.x,i.y,{format:_r,type:ir}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),f.uniforms.shadow_pass.value=n.map.depthTexture,f.uniforms.resolution.value.set(n.map.width,n.map.height),f.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,f,h,null),p.uniforms.shadow_pass.value=n.mapPass.texture,p.uniforms.resolution.value.set(n.map.width,n.map.height),p.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,p,h,null)}function y(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?c:s,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=l[e];r===void 0&&(r={},l[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,x)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?d[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function b(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=y(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=y(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)b(l[e],i,a,o,s,c)}function x(e){e.target.removeEventListener(`dispose`,x);for(let t in l){let n=l[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function _4(e,t){let n=new function(){let t=!1,n=new G,r=null,i=new G(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ce(e.DEPTH_TEST):N(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=wa[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ce(e.STENCIL_TEST):N(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new q(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,k=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),A=!1,j=0,ee=e.getParameter(e.VERSION);ee.indexOf(`WebGL`)===-1?ee.indexOf(`OpenGL ES`)!==-1&&(j=parseFloat(/^OpenGL ES (\d)/.exec(ee)[1]),A=j>=2):(j=parseFloat(/^WebGL (\d)/.exec(ee)[1]),A=j>=1);let M=null,te={},ne=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),ie=new G().fromArray(ne),ae=new G().fromArray(re);function oe(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let se={};se[e.TEXTURE_2D]=oe(e.TEXTURE_2D,e.TEXTURE_2D,1),se[e.TEXTURE_CUBE_MAP]=oe(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),se[e.TEXTURE_2D_ARRAY]=oe(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),se[e.TEXTURE_3D]=oe(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ce(e.DEPTH_TEST),r.setFunc(3),fe(!1),pe(1),ce(e.CULL_FACE),de(0);function ce(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function N(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let le={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};le[103]=e.MIN,le[104]=e.MAX;let ue={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function de(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(N(e.BLEND),p=!1);else if(p===!1&&(ce(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:B(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:B(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:B(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:B(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(le[n],le[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ue[r],ue[i],ue[o],ue[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function fe(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function pe(t){t===0?N(e.CULL_FACE):(ce(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function me(t,n,i){t?(ce(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):N(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ce,disable:N,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:de,setMaterial:function(t,a){t.side===2?N(e.CULL_FACE):ce(e.CULL_FACE);let o=t.side===1;a&&(o=!o),fe(o),t.blending===1&&t.transparent===!1?de(0):de(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),me(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ce(e.SAMPLE_ALPHA_TO_COVERAGE):N(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:fe,setCullFace:pe,setLineWidth:function(t){t!==E&&(A&&e.lineWidth(t),E=t)},setPolygonOffset:me,setScissorTest:function(t){t?ce(e.SCISSOR_TEST):N(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+k-1),M!==t&&(e.activeTexture(t),M=t)},bindTexture:function(t,n,r){r===void 0&&(r=M===null?e.TEXTURE0+k-1:M);let i=te[r];i===void 0&&(i={type:void 0,texture:void 0},te[r]=i),(i.type!==t||i.texture!==n)&&(M!==r&&(e.activeTexture(r),M=r),e.bindTexture(t,n||se[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=te[M];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},scissor:function(t){ie.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ie.copy(t))},viewport:function(t){ae.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),ae.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},M=null,te={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new q(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,ie.set(0,0,e.canvas.width,e.canvas.height),ae.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function v4(e,t,n,r,i,a,o){let s=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,c=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),l=new H,u=new WeakMap,d=new Set,f,p=new WeakMap,m=new Set,h=new FinalizationRegistry(e=>m.delete(e)),g=!1;try{g=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function _(e,t){return g?new OffscreenCanvas(e,t):ya(`canvas`)}function v(e,t,n){let r=1,i=ge(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);f===void 0&&(f=_(n,a));let o=t?_(n,a):f;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),z(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&z(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function y(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function b(t){e.generateMipmap(t)}function x(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function S(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];z(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||z(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?pa:vo.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function C(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,z(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function w(e,t){return y(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function T(e){let t=new WeakRef(e);r.get(e).__ref=t,m.add(t),h.register(e,t,t)}function E(e){let t=r.get(e).__ref;t!==void 0&&(m.delete(t),h.unregister(t))}function D(e){k(e.target)}function O(e){A(e.target)}function k(e){e.removeEventListener(`dispose`,D),E(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=p.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&j(e),Object.keys(i).length===0&&p.delete(n)}r.remove(e)}(e),e.isVideoTexture&&u.delete(e),e.isHTMLTexture&&d.delete(e)}function A(t){t.removeEventListener(`dispose`,O),E(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&k(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),o.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function j(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=p.get(i);delete a[n.__cacheKey],o.memory.textures--}let ee=0;function M(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=o.render.frame;u.get(e)!==t&&(u.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)z(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)z(`WebGLRenderer: Texture marked for update but image is incomplete`);else{ce(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function te(t,o){let s=r.get(t);t.version>0&&s.__version!==t.version?function(t,o,s){if(o.image.length!==6)return;let c=oe(t,o),l=o.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+s);let u=r.get(l);if(l.version!==u.__version||c===!0){n.activeTexture(e.TEXTURE0+s);let t=vo.getPrimaries(vo.workingColorSpace),r=o.colorSpace===``?null:vo.getPrimaries(o.colorSpace),d=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,d);let f=o.isCompressedTexture||o.image[0].isCompressedTexture,p=o.image[0]&&o.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=v(o.image[e],!0,i.maxCubemapSize):m[e]=p?o.image[e].image:o.image[e],m[e]=he(o,m[e]);let h=m[0],g=a.convert(o.format,o.colorSpace),_=a.convert(o.type),x=S(o.internalFormat,g,_,o.normalized,o.colorSpace),T=o.isVideoTexture!==!0,E=u.__version===void 0||c===!0,D=l.dataReady,O=w(o,h),k;if(ae(e.TEXTURE_CUBE_MAP,o),o.isDepthTexture){if(x=C(o.format===mr,o.type),E){if(T)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,x,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,h.width,h.height,0,g,_,null)}}else if(f){T&&E&&n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,h.width,h.height);for(let t=0;t<6;t++){k=m[t].mipmaps;for(let r=0;r<k.length;r++){let i=k[r];o.format===1023?T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,g,_,i.data):g===null?z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):T?D&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,g,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,x,i.width,i.height,0,i.data)}}}else{if(k=o.mipmaps,T&&E){k.length>0&&O++;let t=ge(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,O,x,t.width,t.height)}for(let t=0;t<6;t++)if(p){T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<k.length;r++){let i=k[r].image[t].image;T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,i.width,i.height,0,g,_,i.data)}}else{T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,x,g,_,m[t]);for(let r=0;r<k.length;r++){let i=k[r];T?D&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,x,g,_,i.image[t])}}}y(o)&&o.mipmapsAutoUpdate===!0&&b(e.TEXTURE_CUBE_MAP),u.__version=l.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}(s,t,o):n.bindTexture(e.TEXTURE_CUBE_MAP,s.__webglTexture,e.TEXTURE0+o)}let ne={[hn]:e.REPEAT,[gn]:e.CLAMP_TO_EDGE,[_n]:e.MIRRORED_REPEAT},re={[vn]:e.NEAREST,[yn]:e.NEAREST_MIPMAP_NEAREST,[bn]:e.NEAREST_MIPMAP_LINEAR,[xn]:e.LINEAR,[Sn]:e.LINEAR_MIPMAP_NEAREST,[Cn]:e.LINEAR_MIPMAP_LINEAR},ie={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function ae(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&Ca(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=vn,s=s!==1003&&s!==1006&&a.mipmaps.length>0?yn:vn),e.texParameteri(n,e.TEXTURE_WRAP_S,ne[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,ne[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,ne[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,re[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,re[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ie[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function oe(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,D),T(n));let i=n.source,a=p.get(i);a===void 0&&(a={},p.set(i,a));let s=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(s!==t.__cacheKey){a[s]===void 0&&(a[s]={texture:e.createTexture(),usedTimes:0},o.memory.textures++,r=!0),a[s].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&j(n)),t.__cacheKey=s,t.__webglTexture=a[s].texture}return r}function se(e,t,n){return Math.floor(Math.floor(e/n)/t)}function ce(t,o,s){let c=e.TEXTURE_2D;(o.isDataArrayTexture||o.isCompressedArrayTexture)&&(c=e.TEXTURE_2D_ARRAY),o.isData3DTexture&&(c=e.TEXTURE_3D);let l=oe(t,o),u=o.source;n.bindTexture(c,t.__webglTexture,e.TEXTURE0+s);let f=r.get(u);if(u.version!==f.__version||l===!0){if(n.activeTexture(e.TEXTURE0+s),!(typeof ImageBitmap<`u`&&o.image instanceof ImageBitmap)){let t=vo.getPrimaries(vo.workingColorSpace),r=o.colorSpace===``?null:vo.getPrimaries(o.colorSpace),i=o.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,o.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,o.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,o.unpackAlignment);let r=v(o.image,!1,i.maxTextureSize);r=he(o,r);let p=a.convert(o.format,o.colorSpace),m=a.convert(o.type),h=S(o.internalFormat,p,m,o.normalized,o.colorSpace,o.isVideoTexture);ae(c,o);let g,_=o.mipmaps,x=o.isVideoTexture!==!0,T=f.__version===void 0||l===!0,E=u.dataReady,D=w(o,r);if(o.isDepthTexture)h=C(o.format===mr,o.type),T&&(x?n.texStorage2D(e.TEXTURE_2D,1,h,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,null));else if(o.isDataTexture){if(_.length>0){x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data);o.generateMipmaps=!1}else x?(T&&n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height),E&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=se(n.start,r.width,4),c=se(t.start,r.width,4);n.start<=i+1&&a===c&&se(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(o,r,p,m)):n.texImage2D(e.TEXTURE_2D,0,h,r.width,r.height,0,p,m,r.data)}else if(o.isCompressedTexture){if(o.isCompressedArrayTexture){x&&T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,_[0].width,_[0].height,r.depth);for(let t=0,i=_.length;t<i;t++)if(g=_[t],o.format!==1023){if(p!==null){if(x){if(E){if(o.layerUpdates.size>0){let r=s1(g.width,g.height,o.format,o.type);for(let i of o.layerUpdates){let a=g.data.subarray(i*r/g.data.BYTES_PER_ELEMENT,(i+1)*r/g.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,g.width,g.height,1,p,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,g.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,g.data,0,0)}else z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else x?E&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,g.width,g.height,r.depth,p,m,g.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,h,g.width,g.height,r.depth,0,p,m,g.data);o.layerUpdates.size>0&&o.clearLayerUpdates()}else{x&&T&&n.texStorage2D(e.TEXTURE_2D,D,h,_[0].width,_[0].height);for(let t=0,r=_.length;t<r;t++)g=_[t],o.format===1023?x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,m,g.data):n.texImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,p,m,g.data):p===null?z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):x?E&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,g.width,g.height,p,g.data):n.compressedTexImage2D(e.TEXTURE_2D,t,h,g.width,g.height,0,g.data)}}else if(o.isDataArrayTexture){if(x){if(T&&n.texStorage3D(e.TEXTURE_2D_ARRAY,D,h,r.width,r.height,r.depth),E){if(o.layerUpdates.size>0){let t=s1(r.width,r.height,o.format,o.type);for(let i of o.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,p,m,a)}o.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,h,r.width,r.height,r.depth,0,p,m,r.data)}else if(o.isData3DTexture)x?(T&&n.texStorage3D(e.TEXTURE_3D,D,h,r.width,r.height,r.depth),E&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,p,m,r.data)):n.texImage3D(e.TEXTURE_3D,0,h,r.width,r.height,r.depth,0,p,m,r.data);else if(o.isFramebufferTexture){if(T){if(x)n.texStorage2D(e.TEXTURE_2D,D,h,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<D;r++)n.texImage2D(e.TEXTURE_2D,r,h,t,i,0,p,m,null),t>>=1,i>>=1}}}else if(o.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),d.add(o),i.onpaint=e=>{let t=e.changedElements;for(let e of d)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let s=Math.ceil(a.width),c=Math.ceil(a.height);if(s===0||c===0)return;(T||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(_.length>0){if(x&&T){let t=ge(_[0]);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}for(let t=0,r=_.length;t<r;t++)g=_[t],x?E&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,p,m,g):n.texImage2D(e.TEXTURE_2D,t,h,p,m,g);o.generateMipmaps=!1}else if(x){if(T){let t=ge(r);n.texStorage2D(e.TEXTURE_2D,D,h,t.width,t.height)}E&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,p,m,r)}else n.texImage2D(e.TEXTURE_2D,0,h,p,m,r);y(o)&&o.mipmapsAutoUpdate===!0&&b(c),f.__version=u.version,o.onUpdate&&o.onUpdate(o)}t.__version=o.version}function N(t,i,o,c,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=S(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),me(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,c,l,h.__webglTexture,0,pe(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,c,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function le(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=C(n.stencilBuffer,a),c=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;me(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,pe(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,pe(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,c,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],c=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=S(o.internalFormat,c,l,o.normalized,o.colorSpace);me(n)?s.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,pe(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,pe(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function ue(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let c=r.get(i.depthTexture);c.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;c.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?te(i.depthTexture,0):M(i.depthTexture,0);let u=c.__webglTexture,d=pe(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)me(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)me(i)?s.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function de(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)ue(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?ue(i.__webglFramebuffer[0],t,0):ue(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),le(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),le(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let fe=[];function pe(e){return Math.min(i.maxSamples,e.samples)}function me(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function he(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(vo.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&z(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):B(`WebGLTextures: Unsupported texture color space:`,n)),t}function ge(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(l.width=e.naturalWidth||e.width,l.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(l.width=e.displayWidth,l.height=e.displayHeight):(l.width=e.width,l.height=e.height),l}this.allocateTextureUnit=function(){let e=ee;return e>=i.maxTextures&&z(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),ee+=1,e},this.resetTextureUnits=function(){ee=0},this.getTextureUnits=function(){return ee},this.setTextureUnits=function(e){ee=e},this.setTexture2D=M,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ce(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?ce(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=te,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&N(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&de(t)},this.setupRenderTarget=function(t){let i=t.texture,s=r.get(t),c=r.get(i);t.addEventListener(`dispose`,O),T(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,o.memory.textures++),u){s.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){s.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)s.__webglFramebuffer[t][n]=e.createFramebuffer()}else s.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){s.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)s.__webglFramebuffer[t]=e.createFramebuffer()}else s.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),o.memory.textures++)}if(t.samples>0&&me(t)===!1){s.__webglMultisampledFramebuffer=e.createFramebuffer(),s.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,s.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];s.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,s.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),o=a.convert(r.type),c=S(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=pe(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,s.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(s.__webglDepthRenderbuffer=e.createRenderbuffer(),le(s.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),ae(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)N(s.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else N(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);y(i)?b(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],o=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,o.__webglTexture),ae(c,a),N(s.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),y(a)&&b(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),ae(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)N(s.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else N(s.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);y(i)?b(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&de(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(y(a)&&a.mipmapsAutoUpdate===!0){let t=x(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),b(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(me(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,l=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),c===!0&&(fe.length=0,fe.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&fe.push(l),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,fe))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&c){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=de,this.setupFrameBufferTexture=N,this.useMultisampledRTT=me,this.dispose=function(){for(let e of m){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?A(t):k(t))}m.clear(),d.clear()}}function y4(e,t){return{convert:function(n,r=``){let i,a=vo.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var b4=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,x4=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,S4=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new mm(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new oh({vertexShader:b4,fragmentShader:x4,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new df(new Sm(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},C4=class extends Ta{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new S4,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new H,C=null,w=null,T=new o_;T.viewport=new G;let E=new o_;E.viewport=new G;let D=[T,E],O=new x_,k=null,A=null;function j(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function ee(){r.removeEventListener(`select`,j),r.removeEventListener(`selectstart`,j),r.removeEventListener(`selectend`,j),r.removeEventListener(`squeeze`,j),r.removeEventListener(`squeezestart`,j),r.removeEventListener(`squeezeend`,j),r.removeEventListener(`end`,ee),r.removeEventListener(`inputsourceschange`,M);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}k=null,A=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,re.stop(),n.isPresenting=!1,e.setPixelRatio(C),e.setSize(S.width,S.height,!1),w!==null){let e=w.camera;e.fov=w.fov,e.zoom=w.zoom,e.updateProjectionMatrix(),w=null}n.dispatchEvent({type:`sessionend`})}function M(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function te(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new uc,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new uc,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new uc,b[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&z(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&z(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,j),r.addEventListener(`selectstart`,j),r.addEventListener(`selectend`,j),r.addEventListener(`squeeze`,j),r.addEventListener(`squeezestart`,j),r.addEventListener(`squeezeend`,j),r.addEventListener(`end`,ee),r.addEventListener(`inputsourceschange`,M),_.xrCompatible!==!0&&await t.makeXRCompatible(),C=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?mr:pr,a=_.stencil?sr:nr);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new rs(d.textureWidth,d.textureHeight,{format:fr,type:wn,depthTexture:new fm(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new rs(f.framebufferWidth,f.framebufferHeight,{format:fr,type:wn,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),re.setContext(r),re.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),O.near=E.near=T.near=t,O.far=E.far=T.far=n,(k!==O.near||A!==O.far)&&(r.updateRenderState({depthNear:O.near,depthFar:O.far}),k=O.near,A=O.far),O.layers.mask=e.layers.mask|6,T.layers.mask=O.layers.mask&-5,E.layers.mask=O.layers.mask&-3;let i=e.parent,a=O.cameras;te(O,i);for(let e=0;e<a.length;e++)te(a[e],i);O.projectionMatrix.copy(T.projectionMatrix),O.projectionMatrixInverse.copy(T.projectionMatrixInverse),w===null&&e.isPerspectiveCamera&&(w={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=no*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,O,i)},this.getCamera=function(){return O},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(O)},this.getCameraTexture=function(e){return g[e]};let ne=null,re=new c1;re.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==O.cameras.length&&(O.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=D[n];o===void 0&&(o=new o_,o.layers.enable(n),o.viewport=new G,D[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(O.matrix.copy(o.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),i===!0&&O.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new mm,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ne&&ne(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){ne=e},this.dispose=function(){}}},w4=new K,T4=new W;T4.set(-1,0,0,0,1,0,0,0,1);function E4(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(w4.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(T4),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,nh(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function e3(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?z(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):z(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var t3=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),n3=null,r3=class{constructor(e={}){let{canvas:t=function(){let e=ya(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:s=!0,preserveDrawingBuffer:c=!1,powerPreference:l=`default`,failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=wn}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);p=n.getContextAttributes().alpha}else p=a;let m=f,h=new Set([yr,vr,gr]),g=new Set([wn,nr,er,sr,ar,or]),_=new Uint32Array(4),v=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,x=null,S=[],C=[],w=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,E=!1,D=null,O=null,k=null,A=null;this._outputColorSpace=da;let j=0,ee=0,M=null,te=-1,ne=null,re=new G,ie=new G,ae=null,oe=new q(0),se=0,ce=t.width,N=t.height,le=1,ue=null,de=null,fe=new G(0,0,ce,N),pe=new G(0,0,ce,N),me=!1,he=new pp,ge=new hp,_e=!1,ve=!1,ye=new K,be=new U,xe=new G,Se={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ce=!1;function we(){return M===null?le:1}let P=n;function Te(e,n){return t.getContext(e,n)}let F,Ee,I,et,L,R,tt,nt,rt,it,at,ot,st,ct,lt,ut,dt,ft,pt,mt,ht,gt,_t;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:s,preserveDrawingBuffer:c,powerPreference:l,failIfMajorPerformanceCaveat:u};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,bt,!1),t.addEventListener(`webglcontextrestored`,xt,!1),t.addEventListener(`webglcontextcreationerror`,St,!1),P===null){let t=`webgl2`;if((P=Te(t,e))===null)throw Te(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}vt()}catch(e){throw t.removeEventListener(`webglcontextlost`,bt,!1),t.removeEventListener(`webglcontextrestored`,xt,!1),t.removeEventListener(`webglcontextcreationerror`,St,!1),B(`WebGLRenderer: `+e.message),e}function vt(){F=new f0(P),F.init(),ht=new y4(P,F),Ee=new e0(P,F,e,ht),I=new _4(P,F),Ee.reversedDepthBuffer&&d&&I.buffers.depth.setReversed(!0),O=P.createFramebuffer(),k=P.createFramebuffer(),A=P.createFramebuffer(),et=new h0(P),L=new T2,R=new v4(P,F,I,L,Ee,ht,et),tt=new d0(T),nt=new l1(P),gt=new T1(P,nt),rt=new p0(P,nt,et,gt),it=new _0(P,rt,nt,gt,et),ft=new g0(P,Ee,R),lt=new t0(L),at=new w2(T,tt,F,Ee,gt,lt),ot=new E4(T,L),st=new n4,ct=new c4(F),dt=new w1(T,tt,I,it,p,s),ut=new g4(T,it,Ee),_t=new e3(P,et,Ee,I),pt=new E1(P,F,et),mt=new m0(P,F,et),et.programs=at.programs,T.capabilities=Ee,T.extensions=F,T.properties=L,T.renderLists=st,T.shadowMap=ut,T.state=I,T.info=et}m!==1009&&(w=new y0(m,t.width,t.height,o,r,i));let yt=new C4(T,P);function bt(e){e.preventDefault(),xa(`WebGLRenderer: Context Lost.`),E=!0}function xt(){xa(`WebGLRenderer: Context Restored.`),E=!1;let e=et.autoReset,t=ut.enabled,n=ut.autoUpdate,r=ut.needsUpdate,i=ut.type;vt(),et.autoReset=e,ut.enabled=t,ut.autoUpdate=n,ut.needsUpdate=r,ut.type=i}function St(e){B(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function Ct(e){let t=e.target;t.removeEventListener(`dispose`,Ct),function(e){(function(e){let t=L.get(e).programs;t!==void 0&&(t.forEach(function(e){at.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&at.releaseShaderCache(e)})(e),L.remove(e)}(t)}function wt(e,t,n,r){D!==null&&e.isNodeMaterial&&D.setObject(r,e),_e===!0&&lt.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,ln(e,t,r),e.side=0,e.needsUpdate=!0,ln(e,t,r),e.side=2):ln(e,t,r)}this.xr=yt,this.getContext=function(){return P},this.getContextAttributes=function(){return P.getContextAttributes()},this.forceContextLoss=function(){let e=F.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=F.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return le},this.setPixelRatio=function(e){e!==void 0&&e!==le&&(le=e,this.setSize(ce,N,!1))},this.getSize=function(e){return e.set(ce,N)},this.setSize=function(e,n,r=!0){yt.isPresenting?z(`WebGLRenderer: Can't change size while VR device is presenting.`):(ce=e,N=n,t.width=Math.floor(e*le),t.height=Math.floor(n*le),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ce*le,N*le).floor()},this.setDrawingBufferSize=function(e,n,r){ce=e,N=n,le=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),w!==null&&w.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(m===1009)B(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){z(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}w.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(re)},this.getViewport=function(e){return e.copy(fe)},this.setViewport=function(e,t,n,r){e.isVector4?fe.set(e.x,e.y,e.z,e.w):fe.set(e,t,n,r),I.viewport(re.copy(fe).multiplyScalar(we()).round())},this.getScissor=function(e){return e.copy(pe)},this.setScissor=function(e,t,n,r){e.isVector4?pe.set(e.x,e.y,e.z,e.w):pe.set(e,t,n,r),I.scissor(ie.copy(pe).multiplyScalar(we()).round())},this.getScissorTest=function(){return me},this.setScissorTest=function(e){I.setScissorTest(me=e)},this.setOpaqueSort=function(e){ue=e},this.setTransparentSort=function(e){de=e},this.getClearColor=function(e){return e.copy(dt.getClearColor())},this.setClearColor=function(){dt.setClearColor(...arguments)},this.getClearAlpha=function(){return dt.getClearAlpha()},this.setClearAlpha=function(){dt.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(M!==null){let t=M.texture.format;e=h.has(t)}if(e){let e=M.texture.type,t=g.has(e),n=dt.getClearColor(),r=dt.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(_[0]=i,_[1]=a,_[2]=o,_[3]=r,P.clearBufferuiv(P.COLOR,0,_)):(v[0]=i,v[1]=a,v[2]=o,v[3]=r,P.clearBufferiv(P.COLOR,0,v))}else r|=P.COLOR_BUFFER_BIT}t&&(r|=P.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=P.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&P.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),D=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,bt,!1),t.removeEventListener(`webglcontextrestored`,xt,!1),t.removeEventListener(`webglcontextcreationerror`,St,!1),w!==null&&w.dispose(),dt.dispose(),st.dispose(),ct.dispose(),R.dispose(),L.dispose(),tt.dispose(),it.dispose(),rt.dispose(),gt.dispose(),_t.dispose(),at.dispose(),yt.dispose(),yt.removeEventListener(`sessionstart`,Et),yt.removeEventListener(`sessionend`,en),tn.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Se);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=function(e,t,n,r,i){t.isScene!==!0&&(t=Se),R.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=M===null?T.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:vo.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=tt.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(h=T.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=L.get(r),b=x.state.lights;if(_e===!0&&(ve===!0||e!==ne)){let t=e===ne&&r.id===te;lt.setState(r,e,t)}let S=!1,C=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==b.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?S=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==lt.numPlanes||v.numIntersection!==lt.numIntersection)?S=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===cn(x.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(C=!0):S=!0:S=!0:(S=!0,v.__version=r.version);let w=v.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=L.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=ln(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,s,h):ln(r,t,i),D&&r.isNodeMaterial&&D.onUpdateProgram(r,w,v));let E=!1,O=!1,k=!1,A=w.getUniforms(),j=v.uniforms;if(I.useProgram(w.program)&&(k=O=E=!0),r.id!==te&&(te=r.id,O=!0),E||ne!==e){I.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(P,`projectionMatrix`,e.projectionMatrix),A.setValue(P,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(P,be.setFromMatrixPosition(e.matrixWorld)),Ee.logarithmicDepthBuffer&&A.setValue(P,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(P,`isOrthographic`,e.isOrthographicCamera===!0),ne!==e&&(ne=e,k=O=!0)}if(v.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(P,`sunShadowMap`,b.state.sunShadowMap,R),b.state.directionalShadowMap.length>0&&A.setValue(P,`directionalShadowMap`,b.state.directionalShadowMap,R),b.state.spotShadowMap.length>0&&A.setValue(P,`spotShadowMap`,b.state.spotShadowMap,R),b.state.pointShadowMap.length>0&&A.setValue(P,`pointShadowMap`,b.state.pointShadowMap,R)),i.isSkinnedMesh){A.setOptional(P,i,`bindMatrix`),A.setOptional(P,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(P,`boneTexture`,e.boneTexture,R))}i.isBatchedMesh&&(A.setOptional(P,i,`batchingTexture`),A.setValue(P,`batchingTexture`,i._matricesTexture,R),A.setOptional(P,i,`batchingIdTexture`),A.setValue(P,`batchingIdTexture`,i._indirectTexture,R),A.setOptional(P,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(P,`batchingColorTexture`,i._colorsTexture,R));let ee=n.morphAttributes;if((ee.position!==void 0||ee.normal!==void 0||ee.color!==void 0)&&ft.update(i,n,w),(O||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,A.setValue(P,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(j.envMapIntensity.value=t.environmentIntensity),j.dfgLUT!==void 0&&(j.dfgLUT.value=(n3===null&&(n3=new wf(t3,16,16,_r,ir),n3.name=`DFG_LUT`,n3.minFilter=xn,n3.magFilter=xn,n3.wrapS=gn,n3.wrapT=gn,n3.generateMipmaps=!1,n3.needsUpdate=!0),n3)),O){if(A.setValue(P,`toneMappingExposure`,T.toneMappingExposure),v.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(j,k),a&&r.fog===!0&&ot.refreshFogUniforms(j,a),ot.refreshMaterialUniforms(j,r,le,N,x.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=y,t=0;for(let n of x.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;j.probesSH.value=e.textures,j.probesMin.value=e.min,j.probesMax.value=e.max,j.probesResolution.value=e.resolution,j.probesIntensity.value=e.intensity}Ey.upload(P,un(v),j,R)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Ey.upload(P,un(v),j,R),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(P,`center`,i.center),A.setValue(P,`modelViewMatrix`,i.modelViewMatrix),A.setValue(P,`normalMatrix`,i.normalMatrix),A.setValue(P,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];_t.update(n,w),_t.bind(n,w)}}return w}(e,t,n,r,i);I.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=rt.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;gt.setup(i,r,s,n,c);let h,g=pt;if(c!==null&&(h=nt.get(c),(g=mt).setIndex(h)),i.isMesh)r.wireframe===!0?(I.setLineWidth(r.wireframeLinewidth*we()),g.setMode(P.LINES)):g.setMode(P.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),I.setLineWidth(e*we()),i.isLineSegments?g.setMode(P.LINES):i.isLineLoop?g.setMode(P.LINE_LOOP):g.setMode(P.LINE_STRIP)}else i.isPoints?g.setMode(P.POINTS):i.isSprite&&g.setMode(P.TRIANGLES);if(i.isBatchedMesh){if(F.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?nt.get(c).bytesPerElement:1,o=L.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(P,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)},this.compile=function(e,t,n=null){n===null&&(n=e),D!==null&&D.renderStart(e,t,n),x=ct.get(n),x.init(t),C.push(x),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(x.pushLight(e),e.castShadow&&x.pushShadow(e))}),x.setupLights(),D!==null&&D.updateLights(x.state.lightsArray),ve=this.localClippingEnabled,(_e=lt.init(this.clippingPlanes,ve))===!0&&lt.setGlobalState(this.clippingPlanes,t),D!==null&&ut.render(x.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];wt(o,n,t,e),r.add(o)}else wt(i,n,t,e),r.add(i)}}),x=C.pop(),D!==null&&D.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=L.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}F.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let Tt=null;function Et(){tn.stop()}function en(){tn.start()}let tn=new c1;function nn(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)x.pushLight(e),e.castShadow&&x.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?ge:he;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&xe.setFromMatrixPosition(e.matrixWorld).applyMatrix4(ye);let i=it.update(e),a=e.material;a.visible&&b.push(e,i,a,n,xe.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?ge:he;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=it.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),xe.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),xe.copy(e.boundingSphere.center)),xe.applyMatrix4(e.matrixWorld).applyMatrix4(ye)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&b.push(e,i,c,n,xe.z,s,t)}}else a.visible&&b.push(e,i,a,n,xe.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)nn(i[e],t,n,r)}function rn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;x.setupLightsView(n),_e===!0&&lt.setGlobalState(T.clippingPlanes,n),r&&I.viewport(re.copy(r)),i.length>0&&on(i,t,n),a.length>0&&on(a,t,n),o.length>0&&on(o,t,n),I.buffers.depth.setTest(!0),I.buffers.depth.setMask(!0),I.buffers.color.setMask(!0),I.setPolygonOffset(!1)}function an(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(x.state.transmissionRenderTarget[r.id]===void 0){let e=F.has(`EXT_color_buffer_half_float`)||F.has(`EXT_color_buffer_float`);x.state.transmissionRenderTarget[r.id]=new rs(1,1,{generateMipmaps:!0,type:e?ir:wn,minFilter:Cn,samples:Math.max(4,Ee.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:vo.workingColorSpace})}let a=x.state.transmissionRenderTarget[r.id],o=r.viewport||re;a.setSize(o.z*T.transmissionResolutionScale,o.w*T.transmissionResolutionScale);let s=T.getRenderTarget(),c=T.getActiveCubeFace(),l=T.getActiveMipmapLevel();T.setRenderTarget(a),T.getClearColor(oe),(se=T.getClearAlpha())<1&&T.setClearColor(0xffffff,.5),T.clear(),Ce&&dt.render(n);let u=T.toneMapping;T.toneMapping=0;let d=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),x.setupLightsView(r),_e===!0&&lt.setGlobalState(T.clippingPlanes,r),on(e,n,r),R.updateMultisampleRenderTarget(a),R.updateRenderTargetMipmap(a),F.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,sn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(R.updateMultisampleRenderTarget(a),R.updateRenderTargetMipmap(a))}T.setRenderTarget(s,c,l),T.setClearColor(oe,se),d!==void 0&&(r.viewport=d),T.toneMapping=u}function on(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&sn(o,t,n,s,l,c)}}function sn(e,t,n,r,i,a){D!==null&&i.isNodeMaterial&&D.setObject(e,i),e.onBeforeRender(T,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(T,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,T.renderBufferDirect(n,t,r,i,e,a),i.side=2):T.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(T,t,n,r,i,a)}function cn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function ln(e,t,n){t.isScene!==!0&&(t=Se);let r=L.get(e),i=x.state.lights,a=x.state.shadowsArray,o=i.state.version,s=at.getParameters(e,i.state,a,t,n,x.state.lightProbeGridArray),c=at.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=tt.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,Ct),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return dn(e,s),d}else s.uniforms=at.getUniforms(e),D!==null&&e.isNodeMaterial&&D.build(e,n,s),e.onBeforeCompile(s,T),d=at.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=lt.uniform),dn(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=cn(x.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function un(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Ey.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function dn(e,t){let n=L.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function fn(e){let t=L.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Ee.textureFormatReadable(e.format),t.__typeReadable=Ee.textureTypeReadable(e.type)),t}tn.setAnimationLoop(function(e){Tt&&Tt(e)}),typeof self<`u`&&tn.setContext(self),this.setAnimationLoop=function(e){Tt=e,yt.setAnimationLoop(e),e===null?tn.stop():tn.start()},yt.addEventListener(`sessionstart`,Et),yt.addEventListener(`sessionend`,en),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){B(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(E===!0)return;D!==null&&D.renderStart(e,t);let n=yt.enabled===!0&&yt.isPresenting===!0,r=w!==null&&(M===null||n)&&w.begin(T,M);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),yt.enabled===!0&&yt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(yt.cameraAutoUpdate===!0&&yt.updateCamera(t),t=yt.getCamera()),e.isScene===!0&&e.onBeforeRender(T,e,t,M),x=ct.get(e,C.length),x.init(t),x.state.textureUnits=R.getTextureUnits(),C.push(x),ye.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?ge.setFromArrayCamera(t):he.setFromProjectionMatrix(ye,va,t.reversedDepth),ve=this.localClippingEnabled,_e=lt.init(this.clippingPlanes,ve),b=st.get(e,S.length),b.init(),S.push(b),this.info.render.frame++,yt.enabled===!0&&yt.isPresenting===!0){let e=T.xr.getDepthSensingMesh();e!==null&&nn(e,t,-1/0,T.sortObjects)}nn(e,t,0,T.sortObjects),b.finish(),D!==null&&D.updateLights(x.state.lightsArray),T.sortObjects===!0&&b.sort(ue,de),(Ce=yt.enabled===!1||yt.isPresenting===!1||yt.hasDepthSensing()===!1)&&dt.addToRenderList(b,e),this.info.autoReset===!0&&this.info.reset(),_e===!0&&lt.beginShadows();let i=x.state.shadowsArray;if(ut.render(i,e,t),_e===!0&&lt.endShadows(),(r&&w.hasRenderPass())===!1){let n=b.opaque,r=b.transmissive;if(x.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)an(n,r,e,i[t]);Ce&&dt.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];rn(b,e,n,n.viewport)}}else r.length>0&&an(n,r,e,t),Ce&&dt.render(e),rn(b,e,t)}M!==null&&ee===0&&(R.updateMultisampleRenderTarget(M),R.updateRenderTargetMipmap(M)),r&&w.end(T),e.isScene===!0&&e.onAfterRender(T,e,t),gt.resetDefaultState(),te=-1,ne=null,C.pop(),C.length>0?(x=C[C.length-1],R.setTextureUnits(x.state.textureUnits),_e===!0&&lt.setGlobalState(T.clippingPlanes,x.state.camera)):x=null,S.pop(),b=S.length>0?S[S.length-1]:null,D!==null&&D.renderEnd()},this.getActiveCubeFace=function(){return j},this.getActiveMipmapLevel=function(){return ee},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(e,t,n){let r=L.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),L.get(e.texture).__webglTexture=t,L.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=L.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){M=e,j=t,ee=n;let r=null,i=!1,a=!1;if(e){let o=L.get(e);if(o.__useDefaultFramebuffer!==void 0){I.bindFramebuffer(P.FRAMEBUFFER,o.__webglFramebuffer),re.copy(e.viewport),ie.copy(e.scissor),ae=e.scissorTest,I.viewport(re),I.scissor(ie),I.setScissorTest(ae),te=-1;return}if(o.__webglFramebuffer===void 0)R.setupRenderTarget(e);else if(o.__hasExternalTextures)R.rebindTextures(e,L.get(e.texture).__webglTexture,L.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&L.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);R.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=L.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&R.useMultisampledRTT(e)===!1?L.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,re.copy(e.viewport),ie.copy(e.scissor),ae=e.scissorTest}else re.copy(fe).multiplyScalar(le).round(),ie.copy(pe).multiplyScalar(le).round(),ae=me;if(n!==0&&(r=O),I.bindFramebuffer(P.FRAMEBUFFER,r)&&I.drawBuffers(e,r),I.viewport(re),I.scissor(ie),I.setScissorTest(ae),i){let r=L.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=L.get(e.textures[r]);P.framebufferTextureLayer(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=L.get(e.texture);P.framebufferTexture2D(P.FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,t.__webglTexture,n)}te=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=I.getBoundFramebuffer(P.READ_FRAMEBUFFER);I.bindFramebuffer(P.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let u=fn(o);if(u.__formatReadable===!1){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&P.readPixels(t,n,r,i,ht.convert(c),ht.convert(l),a)}finally{I.bindFramebuffer(P.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=L.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=I.getBoundFramebuffer(P.READ_FRAMEBUFFER);I.bindFramebuffer(P.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&P.readBuffer(P.COLOR_ATTACHMENT0+s);let f=fn(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=P.createBuffer();P.bindBuffer(P.PIXEL_PACK_BUFFER,p),P.bufferData(P.PIXEL_PACK_BUFFER,a.byteLength,P.STREAM_READ),P.readPixels(t,n,r,i,ht.convert(u),ht.convert(d),0),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),I.bindFramebuffer(P.READ_FRAMEBUFFER,o);let m=P.fenceSync(P.SYNC_GPU_COMMANDS_COMPLETE,0);return P.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(P,m,4),P.bindBuffer(P.PIXEL_PACK_BUFFER,p),P.getBufferSubData(P.PIXEL_PACK_BUFFER,0,a),P.bindBuffer(P.PIXEL_PACK_BUFFER,null),P.deleteBuffer(p),P.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;R.setTexture2D(e,0),I.activeTexture(P.TEXTURE0),P.copyTexSubImage2D(P.TEXTURE_2D,n,0,0,o,s,i,a),I.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=ht.convert(t.format),_=ht.convert(t.type),v;t.isData3DTexture?(R.setTexture3D(t,0),v=P.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(R.setTexture2DArray(t,0),v=P.TEXTURE_2D_ARRAY):(R.setTexture2D(t,0),v=P.TEXTURE_2D),I.activeTexture(P.TEXTURE0),I.pixelStorei(P.UNPACK_FLIP_Y_WEBGL,t.flipY),I.pixelStorei(P.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),I.pixelStorei(P.UNPACK_ALIGNMENT,t.unpackAlignment);let y=I.getParameter(P.UNPACK_ROW_LENGTH),b=I.getParameter(P.UNPACK_IMAGE_HEIGHT),x=I.getParameter(P.UNPACK_SKIP_PIXELS),S=I.getParameter(P.UNPACK_SKIP_ROWS),C=I.getParameter(P.UNPACK_SKIP_IMAGES);I.pixelStorei(P.UNPACK_ROW_LENGTH,h.width),I.pixelStorei(P.UNPACK_IMAGE_HEIGHT,h.height),I.pixelStorei(P.UNPACK_SKIP_PIXELS,l),I.pixelStorei(P.UNPACK_SKIP_ROWS,u),I.pixelStorei(P.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=L.get(e),r=L.get(t),h=L.get(n.__renderTarget),g=L.get(r.__renderTarget);I.bindFramebuffer(P.READ_FRAMEBUFFER,h.__webglFramebuffer),I.bindFramebuffer(P.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,L.get(e).__webglTexture,i,d+n),P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,L.get(t).__webglTexture,a,m+n)),P.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,P.DEPTH_BUFFER_BIT,P.NEAREST);I.bindFramebuffer(P.READ_FRAMEBUFFER,null),I.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||L.has(e)){let n=L.get(e),r=L.get(t);I.bindFramebuffer(P.READ_FRAMEBUFFER,k),I.bindFramebuffer(P.DRAW_FRAMEBUFFER,A);for(let e=0;e<c;e++)w?P.framebufferTextureLayer(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):P.framebufferTexture2D(P.READ_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,n.__webglTexture,i),T?P.framebufferTextureLayer(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):P.framebufferTexture2D(P.DRAW_FRAMEBUFFER,P.COLOR_ATTACHMENT0,P.TEXTURE_2D,r.__webglTexture,a),i===0?T?P.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):P.copyTexSubImage2D(v,a,f,p,l,u,o,s):P.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,P.COLOR_BUFFER_BIT,P.NEAREST);I.bindFramebuffer(P.READ_FRAMEBUFFER,null),I.bindFramebuffer(P.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?P.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):P.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?P.compressedTexSubImage2D(P.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):P.texSubImage2D(P.TEXTURE_2D,a,f,p,o,s,g,_,h);I.pixelStorei(P.UNPACK_ROW_LENGTH,y),I.pixelStorei(P.UNPACK_IMAGE_HEIGHT,b),I.pixelStorei(P.UNPACK_SKIP_PIXELS,x),I.pixelStorei(P.UNPACK_SKIP_ROWS,S),I.pixelStorei(P.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&P.generateMipmap(v),I.unbindTexture()},this.initRenderTarget=function(e){L.get(e).__webglFramebuffer===void 0&&R.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?R.setTextureCube(e,0):e.isData3DTexture?R.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?R.setTexture2DArray(e,0):R.setTexture2D(e,0),I.unbindTexture()},this.resetState=function(){j=0,ee=0,M=null,I.reset(),gt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return va}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=vo._getDrawingBufferColorSpace(e),t.unpackColorSpace=vo._getUnpackColorSpace()}},i3={uNight:{value:0},uFlash:{value:new G(1,0,0,0)},uTint:{value:new G(1,1,1,0)},uHaze:{value:900}},a3=new yg,o3=new Map;function s3(e,t){let n=o3.get(e);if(n)return n;let r=a3.load(`./textures/${e}.webp`,void 0,void 0,()=>console.warn(`Missing texture ${e}`));return r.wrapS=r.wrapT=hn,r.anisotropy=8,t&&(r.colorSpace=da),o3.set(e,r),r}var c3=`
float gh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float gn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(gh(i), gh(i + vec2(1., 0.)), f.x), mix(gh(i + vec2(0., 1.)), gh(i + vec2(1., 1.)), f.x), f.y); }
vec3 weather(vec3 c, vec3 p, float k){
  float along = p.x + p.z * 1.37;
  // Long thin runs of rust, wide patches of it, and paint bleached by salt.
  float runs = smoothstep(.52, .86, gn(vec2(along * 1.9, p.y * .13)) * .62 + gn(vec2(along * 5.3, p.y * .3 + 9.)) * .38);
  float patches = smoothstep(.56, .80, gn(vec2(along * .33, p.y * .5)) * .6 + gn(vec2(along * 1.4, p.y * 1.3)) * .4);
  float faded = gn(vec2(along * .16, p.y * .22 + 4.));
  c *= .72 + .42 * faded;
  c = mix(c, vec3(.105, .043, .020), clamp(runs * .75 + patches * .6, 0., .85) * k);
  return c;
}`,l3=`vec3 face = normalize(cross(dFdx(vOut), dFdy(vOut))); face *= sign(dot(face, cameraPosition - vOut));`,u3={plain:``,snow:`${l3}
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.72, .78, .85), smoothstep(.40, .72, face.y + (gn(vOut.xz * .9) - .5) * .5) * smoothstep(.6, 1.6, vOut.y));`,ice:`${l3}
    float side = vOut.x + vOut.z * 1.37;
    float bands = gn(vec2(side * .10, vOut.y * 1.5)) * .55 + gn(vec2(side * .9, vOut.y * .35 + 7.)) * .45;
    float veins = smoothstep(.10, .0, abs(gn(vec2(side * .22, vOut.y * .5 + 3.)) - .5));
    vec3 old = mix(vec3(.13, .29, .37), vec3(.46, .60, .67), smoothstep(.22, .78, bands)) * (.82 + .36 * gn(vec2(side * 3.1, vOut.y * 2.7)));
    old = mix(old, vec3(.07, .25, .36), veins * .5);
    float fresh = gn(vOut.xz * .28) * .6 + gn(vOut.xz * 1.3) * .4;
    diffuseColor.rgb = mix(old, vec3(.70, .75, .80) * (.74 + .34 * fresh + .08 * gn(vOut.xz * 6.)), smoothstep(.42, .80, face.y + (fresh - .5) * .35));`},d3={value:0},f3=e=>`#include <fog_fragment>
  // Starts below the wave troughs, so nothing above the water gets fogged.
  float sunk = uTide - 1.3 - ${e}.y;
  if (sunk > 0.) {
    float seen = length(${e} - cameraPosition) * sunk / max(cameraPosition.y - ${e}.y, .1);
    gl_FragColor.rgb = mix(vec3(.010, .058, .068) * (1. - uNight * .85), gl_FragColor.rgb, exp(-seen * .16));
  }`,p3={value:new U};function m3(e,t=1.4,n=0,r=`plain`){return e.onBeforeCompile=e=>{e.uniforms.uFocus=p3,e.uniforms.uTide=d3,e.uniforms.uNight=i3.uNight,e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vOut;`).replace(`#include <project_vertex>`,`#include <project_vertex>
        vec4 outP = vec4(transformed, 1.);
        #ifdef USE_INSTANCING
          outP = instanceMatrix * outP;
        #endif
        vOut = (modelMatrix * outP).xyz;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
varying vec3 vOut; uniform vec3 uFocus; uniform float uTide, uNight;
`+c3).replace(`#include <map_fragment>`,`
        vec3 sight = uFocus - cameraPosition;
        float along = dot(vOut - cameraPosition, sight) / dot(sight, sight);
        if (along < .93) {
          float clear = smoothstep(2.2, 4.6, length(vOut - cameraPosition - sight * max(along, 0.)));
          if (clear < .999 && clear <= fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715))))) discard;
        }
        #include <map_fragment>
        ${n>0?`diffuseColor.rgb = weather(diffuseColor.rgb, vOut, ${n.toFixed(2)});`:``}
        ${u3[r]}`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
        float wet = ${t?`1. - smoothstep(${(t*.35).toFixed(2)}, ${t.toFixed(2)}, vOut.y)`:`0.`};
        diffuseColor.rgb *= mix(1., .42, wet);
        roughnessFactor = mix(roughnessFactor, .42, wet * .8);`).replace(`#include <fog_fragment>`,f3(`vOut`))},e.customProgramCacheKey=()=>`outdoor${t}-${n}-${r}`,e}function h3(e,t={}){let n=s3(`${e}_arm`,!1),r=e===`painted_steel`?1:e===`container_side`?.75:.18;return m3(new ch({map:s3(`${e}_diff`,!0),normalMap:s3(`${e}_nor`,!1),roughnessMap:n,metalnessMap:n,metalness:1,roughness:1,...t}),1.4,r)}var g3=(e,t)=>new ch({color:`#000000`,emissive:e,emissiveIntensity:t,roughness:1});function _3(e,t=!1){let n=e[0].index!==null,r=new Set(Object.keys(e[0].attributes)),i=new Set(Object.keys(e[0].morphAttributes)),a={},o={},s=e[0].morphTargetsRelative,c=new mu;c.morphTargetsRelative=s;let l=0;for(let u=0;u<e.length;++u){let d=e[u],f=0,p=0;if(n!==(d.index!==null))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them.`),null;for(let e in d.attributes){if(!r.has(e))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have compatible attributes; make sure "`+e+`" attribute exists among all geometries, or in none of them.`),null;a[e]===void 0&&(a[e]=[]),a[e].push(d.attributes[e]),f++}if(f!==r.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of attributes.`),null;if(s!==d.morphTargetsRelative)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. .morphTargetsRelative must be consistent throughout all geometries.`),null;for(let t in d.morphAttributes){if(!i.has(t))return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`.  .morphAttributes must be consistent throughout all geometries.`),null;if(d.morphAttributes[t].length!==e[0].morphAttributes[t].length)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. All geometries must have the same number of morph targets for the "`+t+`" morph attribute.`),null;o[t]===void 0&&(o[t]=[]),o[t].push(d.morphAttributes[t]),p++}if(p!==i.size)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. Make sure all geometries have the same number of morph attributes.`),null;if(t){let e;if(n)e=d.index.count;else if(d.attributes.position!==void 0)e=d.attributes.position.count;else return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index `+u+`. The geometry must have either an index or a position attribute`),null;c.addGroup(l,e,u),l+=e}}if(n){let t=0,n=[];for(let r=0;r<e.length;++r){let i=e[r].index;for(let e=0;e<i.count;++e)n.push(i.getX(e)+t);t+=e[r].attributes.position.count}c.setIndex(n)}for(let e in a){let t=v3(a[e]);if(!t)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` attribute.`),null;c.setAttribute(e,t)}for(let e in o){let t=o[e][0].length;if(t!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[e]=[];for(let n=0;n<t;++n){let t=[];for(let r=0;r<o[e].length;++r)t.push(o[e][r][n]);let r=v3(t);if(!r)return console.error(`THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the `+e+` morphAttribute.`),null;c.morphAttributes[e].push(r)}}}return c}function v3(e){let t,n,r,i=-1,a=0;for(let o=0;o<e.length;++o){let s=e[o];if(t===void 0&&(t=s.array.constructor),t!==s.array.constructor)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes.`),null;if(n===void 0&&(n=s.itemSize),n!==s.itemSize)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes.`),null;if(r===void 0&&(r=s.normalized),r!==s.normalized)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes.`),null;let c=s.isInterleavedBufferAttribute?rr:s.gpuType;if(i===-1&&(i=c),i!==c)return console.error(`THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes.`),null;a+=s.count*n}let o=new t(a),s=new wl(o,n,r),c=0;for(let t=0;t<e.length;++t){let r=e[t];if(r.isInterleavedBufferAttribute){let e=c/n;for(let t=0,i=r.count;t<i;t++)for(let i=0;i<n;i++){let n=r.getComponent(t,i);s.setComponent(t+e,i,n)}}else o.set(r.array,c);c+=r.count*n}return i!==void 0&&(s.gpuType=i),s}new Int32Array(new Float64Array(1).buffer);function y3(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function b3(e,t){let n=[[-e.x,e.y,e.z0],[e.x,e.y,e.z0],[e.x,e.y,e.z1],[-e.x,e.y,e.z1]],r=[[-t.x,t.y,t.z0],[t.x,t.y,t.z0],[t.x,t.y,t.z1],[-t.x,t.y,t.z1]],i=[[r[0],r[3],r[2],r[1]],[n[0],n[1],n[2],n[3]],[n[1],n[0],r[0],r[1]],[n[3],n[2],r[2],r[3]],[n[2],n[1],r[1],r[2]],[n[0],n[3],r[3],r[0]]],a=[];for(let[e,t,n,r]of i)for(let i of[e,t,n,e,n,r])a.push(...i);return new mu().setAttribute(`position`,new eu(a,3))}function x3(e){let t=[],n=[],r=(e,t,n)=>[e.points[t][0]*n,e.points[t][1],e.z],i=(e,...t)=>t.forEach(t=>e.push(...t));for(let a=0;a<e.length-1;a++){let o=e[a],s=e[a+1],c=o.points.length-1;for(let e=0;e<c;e++)i(t,r(o,e,1),r(o,e+1,1),r(s,e,1),r(o,e+1,1),r(s,e+1,1),r(s,e,1)),i(t,r(o,e,-1),r(s,e,-1),r(o,e+1,-1),r(o,e+1,-1),r(s,e,-1),r(s,e+1,-1));i(n,r(o,c,-1),r(s,c,-1),r(o,c,1),r(s,c,-1),r(s,c,1),r(o,c,1))}let a=(e,n)=>{for(let a=0;a<e.points.length-1;a++){let o=r(e,a,1),s=r(e,a,-1),c=r(e,a+1,1),l=r(e,a+1,-1);n?i(t,s,o,c,l,s,c):i(t,o,s,c,s,l,c)}};a(e[0],!1),a(e[e.length-1],!0);let o=e=>new mu().setAttribute(`position`,new eu(e,3));return{hull:o(t),deck:o(n)}}var S3=class{textureSize;parts=new Map;constructor(e=3){this.textureSize=e}add(e,t,n={},r=!1){let i=t.index?t.toNonIndexed():t.clone();i.applyMatrix4(new K().compose(new U(...n.at??[0,0,0]),new fo().setFromEuler(new hs(...n.turn??[0,0,0])),new U(...n.scale??[1,1,1]))),r||i.computeVertexNormals();let a=i.getAttribute(`position`),o=i.getAttribute(`normal`),s=new Float32Array(a.count*2);for(let e=0;e<a.count;e+=3){let t=0,n=0,r=0;for(let i=0;i<3;i++)t+=Math.abs(o.getX(e+i)),n+=Math.abs(o.getY(e+i)),r+=Math.abs(o.getZ(e+i));for(let i=e;i<e+3;i++){let e=n>t&&n>r;s[i*2]=(t>=r&&!e?a.getZ(i):a.getX(i))/this.textureSize,s[i*2+1]=(e?a.getZ(i):a.getY(i))/this.textureSize}}i.setAttribute(`uv`,new wl(s,2));for(let e of Object.keys(i.attributes))[`position`,`normal`,`uv`].includes(e)||i.deleteAttribute(e);return this.parts.has(e)||this.parts.set(e,[]),this.parts.get(e).push(i),this}box(e,t,n={}){return this.add(e,new hm(...t),n)}tube(e,t,n,r={},i=12,a=t){return this.add(e,new _m(a,t,n,i),r,!0)}strut(e,t,n,r,i=8){let a=new U(...t),o=new U(...n),s=o.clone().sub(a),c=new _m(r,r,s.length(),i).applyQuaternion(new fo().setFromUnitVectors(new U(0,1,0),s.clone().normalize())).translate((a.x+o.x)/2,(a.y+o.y)/2,(a.z+o.z)/2);return this.add(e,c,{},!0)}build(e){let t=new cc;for(let[n,r]of this.parts){let i=new df(_3(r),e[n]);i.name=n,i.castShadow=i.receiveShadow=!0,t.add(i)}return t}},C3=null,w3={light:[.84,.88,.97],balanced:[1,1,1],heavy:[1.17,1.1,1.05]};function T3(e){e.add(`hull`,b3({x:.84,z0:-1.75,z1:1.55,y:.8},{x:.76,z0:-1.6,z1:1.05,y:1.36})),e.add(`glass`,b3({x:.75,z0:-1.58,z1:1.02,y:1.36},{x:.58,z0:-1.25,z1:.38,y:1.8})),e.add(`hull`,b3({x:.64,z0:-1.4,z1:.52,y:1.79},{x:.54,z0:-1.2,z1:.3,y:1.93}));for(let t of[-1,1]){for(let[n,r]of[[-.55,0],[.25,0]])e.box(`hull`,[.05,.5,.13],{at:[t*.675,1.58,n],turn:[r,0,t*.37]});e.box(`hull`,[.09,.8,.09],{at:[t*.665,1.59,.72],turn:[-.95,0,t*.3]}),e.box(`hull`,[.1,.5,.3],{at:[t*.66,1.57,-1.42],turn:[.55,0,t*.36]})}e.box(`hull`,[.05,.78,.06],{at:[0,1.6,.72],turn:[-.95,0,0]});for(let t of[-1,1])e.box(`dark`,[.07,1.05,.12],{at:[t*.42,2.12,-1.4],turn:[-.25,0,t*.2]});e.box(`dark`,[.86,.07,.24],{at:[0,2.6,-1.52]}),e.box(`steel`,[.95,.12,.1],{at:[0,2.77,-1.52],turn:[0,.5,0]}),e.tube(`dark`,.05,.14,{at:[0,2.68,-1.52]},8),e.tube(`dark`,.011,1.5,{at:[.36,3.3,-1.58],turn:[-.08,0,0]},5),e.tube(`dark`,.011,1.15,{at:[-.36,3.15,-1.58],turn:[-.08,0,0]},5),e.box(`white`,[.1,.05,.05],{at:[0,2.68,-1.38]}),e.box(`red`,[.05,.06,.14],{at:[.68,1.86,-.2]}),e.box(`green`,[.05,.06,.14],{at:[-.68,1.86,-.2]});for(let t of[-.22,.22])e.tube(`white`,.07,.05,{at:[t,2.01,.3],turn:[Math.PI/2,0,0]},10);e.box(`dark`,[.62,.17,.12],{at:[0,2,.23]}),e.tube(`dark`,.42,.12,{at:[0,1.17,2.15],turn:[.07,0,0]},20),e.add(`hull`,b3({x:.34,z0:-.42,z1:.36,y:0},{x:.2,z0:-.3,z1:.1,y:.4}),{at:[0,1.2,2.1]}),e.tube(`steel`,.065,1.35,{at:[0,1.44,2.95],turn:[Math.PI/2-.05,0,0]},12,.055),e.tube(`dark`,.095,.26,{at:[0,1.475,3.62],turn:[Math.PI/2-.05,0,0]},12),e.tube(`dark`,.1,.34,{at:[0,1.41,2.45],turn:[Math.PI/2-.05,0,0]},12),e.add(`hull`,b3({x:.5,z0:-.72,z1:.6,y:0},{x:.42,z0:-.6,z1:.55,y:.3}),{at:[0,.82,-2.45]});for(let t=0;t<6;t++)e.box(`dark`,[.62,.05,.09],{at:[0,1.13,-2.92+t*.17],turn:[.5,0,0]});for(let t of[-1,1]){e.tube(`white2`,.17,.72,{at:[t*.84,1.06,-2.25],turn:[Math.PI/2,0,0]},14);for(let n of[-2.48,-2.02])e.tube(`dark`,.178,.05,{at:[t*.84,1.06,n],turn:[Math.PI/2,0,0]},14);e.box(`dark`,[.09,.62,.09],{at:[t*.98,1.1,-3.55],turn:[.12,0,t*-.05]}),e.box(`accent`,[.3,.1,.05],{at:[t*.98,.56,-3.755]}),e.box(`red`,[.16,.05,.04],{at:[t*.98,1.43,-3.56]});for(let n=0;n<4;n++)e.box(`dark`,[.44,.035,.07],{at:[t*.62,1.19,-3.38+n*.13]})}e.box(`dark`,[2.05,.08,.1],{at:[0,1.4,-3.52]}),e.box(`deck2`,[.72,.012,1.3],{at:[0,1.945,-.45]}),e.box(`deck2`,[1.5,.012,.42],{at:[0,1.075,1.75],turn:[-.085,0,0]}),e.tube(`dark`,.24,.05,{at:[0,1.95,-.85]},18)}function E3(e,t,n,r){e.box(`red`,[.05,.06,.14],{at:[t,n,r]}).box(`green`,[.05,.06,.14],{at:[-t,n,r]})}function e6(e){e.add(`hull`,b3({x:.72,z0:-.2,z1:2.1,y:.9},{x:.5,z0:.1,z1:1.5,y:1.2}));for(let t of[-1,1])e.box(`deck2`,[.16,.014,1.35],{at:[t*.24,1.215,.8]});e.add(`dark`,b3({x:.2,z0:-.34,z1:.3,y:0},{x:.15,z0:-.3,z1:.12,y:.14}),{at:[0,1.2,.42]});for(let[t,n]of[[0,0],[-.62,.62],[.62,-.62]])e.box(`glass`,[t?.46:.9,.36,.035],{at:[t,1.34,t?-.12:.04],turn:[-.72,n,0]}).box(`hull`,[t?.48:.92,.05,.06],{at:[t*.97,1.475,t?-.2:-.08],turn:[-.72,n,0]});e.box(`dark`,[1.3,.16,.3],{at:[0,1.18,-.26]}),e.box(`dark`,[1.36,.05,1.7],{at:[0,.9,-1.05]});for(let t of[-1,1]){e.box(`hull`,[.1,.42,1.9],{at:[t*.78,1.06,-.98],turn:[0,0,t*.12]}),e.box(`dark`,[.42,.14,.44],{at:[t*.34,1.06,-1]}).box(`dark`,[.42,.56,.12],{at:[t*.34,1.32,-1.26],turn:[.16,0,0]}),e.box(`accent`,[.44,.07,.13],{at:[t*.34,1.62,-1.31],turn:[.16,0,0]}),e.box(`hull`,[.09,1.15,.34],{at:[t*.86,1.36,-2.5],turn:[-.42,0,t*.1]}),e.tube(`dark`,.17,1.6,{at:[t*.5,1.02,-2.7],turn:[Math.PI/2,0,0]},14,.13),e.tube(`steel`,.13,.16,{at:[t*.5,1.02,-3.56],turn:[Math.PI/2,0,0]},14);for(let n of[-2.2,-2.6,-3])e.tube(`steel`,.182,.04,{at:[t*.5,1.02,n],turn:[Math.PI/2,0,0]},14)}e.box(`hull`,[1.86,.07,.46],{at:[0,1.92,-2.78],turn:[.08,0,0]}).box(`accent`,[1.86,.075,.07],{at:[0,1.95,-3],turn:[.08,0,0]}),e.add(`hull`,b3({x:.26,z0:-.85,z1:.6,y:0},{x:.18,z0:-.7,z1:.4,y:.4}),{at:[0,.86,-2.5]}),e.tube(`dark`,.011,1.3,{at:[.7,2.55,-2.8],turn:[-.16,0,0]},5),e.tube(`dark`,.1,.1,{at:[0,2.01,-2.76]},14),E3(e,.95,1.84,-2.7);for(let t of[-.42,.42])e.tube(`white`,.06,.05,{at:[t,1.16,1.72],turn:[Math.PI/2,0,0]},10);e.tube(`dark`,.3,.1,{at:[0,1.17,2.35],turn:[.07,0,0]},18),e.box(`hull`,[.34,.26,.5],{at:[0,1.34,2.32]}),e.tube(`steel`,.045,1.35,{at:[0,1.4,3.05],turn:[Math.PI/2-.05,0,0]},10);for(let t=0;t<4;t++)e.tube(`dark`,.068,.05,{at:[0,1.4+t*.006,2.7+t*.13],turn:[Math.PI/2-.05,0,0]},10);e.tube(`dark`,.07,.2,{at:[0,1.44,3.66],turn:[Math.PI/2-.05,0,0]},10)}function t6(e){e.add(`steel`,b3({x:.34,z0:-.7,z1:.42,y:0},{x:.42,z0:-.75,z1:.12,y:.62}),{at:[0,.34,3.78]});for(let t of[-1,1]){e.box(`steel`,[.12,.5,1.5],{at:[t*.62,.72,3.02],turn:[-.1,t*-.42,t*.3]});for(let[n,r]of[[-2.7,.55],[-1.45,.58],[-.2,.62],[1.05,.7]]){e.box(`hull`,[.1,.62,1.12],{at:[t*1.4,r,n],turn:[-.04,0,t*.12]});for(let[i,a]of[[.2,.42],[.2,-.42],[-.2,.42],[-.2,-.42]])e.box(`dark`,[.13,.06,.06],{at:[t*1.405,r+i,n+a],turn:[0,0,t*.12]})}e.box(`accent`,[.115,.1,4.9],{at:[t*1.415,.9,-.8],turn:[-.04,0,t*.12]}),e.tube(`dark`,.2,1.1,{at:[t*.86,1.45,-2.75],turn:[-.16,0,0]},14,.16),e.tube(`accent`,.205,.12,{at:[t*.86,1.72,-2.79],turn:[-.16,0,0]},14,.195);for(let n of[-3.2,-2.88])e.tube(`steel`,.15,.5,{at:[t*.86,.98,n-.05],turn:[0,0,Math.PI/2]},12)}e.add(`hull`,b3({x:.98,z0:-2.5,z1:.35,y:.8},{x:.86,z0:-2.35,z1:.05,y:1.62})),e.add(`glass`,b3({x:.82,z0:-2,z1:-.12,y:1.62},{x:.8,z0:-1.95,z1:-.24,y:1.86})),e.add(`hull`,b3({x:.92,z0:-2.12,z1:-.02,y:1.85},{x:.72,z0:-1.9,z1:-.4,y:2.16}));for(let t of[-.45,0,.45])e.box(`hull`,[.07,.3,.07],{at:[t,1.74,-.17],turn:[-.4,0,0]});for(let t of[-1,1])for(let n of[-1.6,-.9])e.box(`hull`,[.05,.28,.12],{at:[t*.815,1.74,n]});e.box(`deck2`,[.9,.014,.95],{at:[0,2.168,-1.12]});for(let t of[-1,1])e.box(`hull`,[.05,.22,1.5],{at:[t*.7,2.26,-1.2]});for(let t of[-1,1])for(let n of[-1.95,-1.6])e.box(`dark`,[.06,1.15,.06],{at:[t*.2,2.66,n],turn:[0,0,t*.09]});for(let t of[2.45,2.8,3.1])e.box(`dark`,[.42,.045,.42],{at:[0,t,-1.77]});e.box(`steel`,[1.25,.13,.1],{at:[0,3.32,-1.77],turn:[0,-.4,0]}).box(`steel`,[.6,.3,.07],{at:[0,2.62,-1.5]});for(let t of[-1,1])e.tube(`dark`,.012,1.5,{at:[t*.6,2.95,-2.15],turn:[-.08,0,0]},5);e.tube(`white`,.13,.08,{at:[.45,2.34,-.42],turn:[Math.PI/2,0,0]},14).tube(`dark`,.16,.2,{at:[.45,2.34,-.54],turn:[Math.PI/2,0,0]},14),E3(e,.9,1.98,-.9),e.tube(`dark`,.6,.14,{at:[0,1.12,1.55],turn:[.07,0,0]},24),e.add(`hull`,b3({x:.56,z0:-.62,z1:.58,y:0},{x:.38,z0:-.5,z1:.14,y:.54}),{at:[0,1.16,1.5]}),e.box(`accent`,[.5,.05,.3],{at:[0,1.715,1.32]});for(let t of[-1,1])e.tube(`steel`,.085,1.7,{at:[t*.19,1.45,2.75],turn:[Math.PI/2-.05,0,0]},12,.07),e.tube(`dark`,.13,.5,{at:[t*.19,1.41,2.2],turn:[Math.PI/2-.05,0,0]},12),e.tube(`dark`,.115,.28,{at:[t*.19,1.49,3.55],turn:[Math.PI/2-.05,0,0]},12);for(let t=0;t<5;t++)e.box(`dark`,[.95,.06,.1],{at:[0,.95,-3.4+t*.18],turn:[.5,0,0]})}var n6=new q(`#0d0c0b`),r6=(e,t)=>1-Math.exp(-e*t),i6=class{world;color;type;group=new cc;body=new cc;outline=new cc;outlineColor=new yd({color:`#031018`,transparent:!0,opacity:0,side:2,depthTest:!1,depthWrite:!1});rimColor=new yd({color:`#58d8ff`,transparent:!0,opacity:0,side:2,depthTest:!1,depthWrite:!1});jets;paint;lamps=[];burnt=-1;pitch=0;roll=0;squash=0;squashSpeed=0;down=0;dim=0;constructor(e,t,n,r){this.world=e,this.color=t,this.type=r,this.group.add(this.body,this.outline),this.group.rotation.order=`YXZ`;let{model:i,jets:a,paint:o}=function(e,t,n){let r=new S3(2.4),{hull:i,deck:a}=x3([{z:-3.75,points:[[0,-.42],[1.02,-.26],[1.3,.18],[1.2,.74]]},{z:-1.6,points:[[0,-.55],[1.12,-.32],[1.42,.2],[1.3,.82]]},{z:.9,points:[[0,-.55],[1.04,-.2],[1.36,.32],[1.22,.96]]},{z:2.5,points:[[0,-.4],[.66,.06],[.98,.52],[.88,1.12]]},{z:3.5,points:[[0,-.04],[.26,.36],[.44,.74],[.42,1.24]]},{z:4.05,points:[[0,.62],[.03,.8],[.05,1],[.05,1.3]]}]);r.add(`hull`,i).add(`deck`,a);let o=[[1.32,.2,-3.75],[1.44,.22,-1.6],[1.38,.34,.9],[1,.54,2.5],[.46,.76,3.5]];for(let e of[-1,1]){for(let t=0;t<o.length-1;t++){let n=new U(...o[t]),i=new U(...o[t+1]);n.x*=e,i.x*=e;let a=i.clone().sub(n),s=n.clone().add(i).multiplyScalar(.5);r.box(t===1||t===2?`accent`:`dark`,[.09,.13,a.length()+.04],{at:[s.x,s.y,s.z],turn:[-Math.asin(a.y/a.length()),Math.atan2(a.x,a.z),0]})}r.box(`hull`,[.07,.2,2.3],{at:[e*1.2,.93,-2.55],turn:[-.03,e*.045,e*.18]}),r.box(`hull`,[.07,.2,2.4],{at:[e*1.2,1.04,-.3],turn:[-.05,-e*.03,e*.18]}),n===`balanced`&&(r.tube(`dark`,.19,2.3,{at:[e*.98,1.16,-.75],turn:[Math.PI/2-.05,0,0]},14),r.tube(`steel`,.21,.12,{at:[e*.98,1.21,.36],turn:[Math.PI/2-.05,0,0]},14),r.tube(`steel`,.21,.1,{at:[e*.98,1.13,-1.5],turn:[Math.PI/2-.05,0,0]},14),r.tube(`accent`,.13,.1,{at:[e*.98,1.215,.41],turn:[Math.PI/2-.05,0,0]},12,.05)),r.add(`dark`,b3({x:.34,z0:-.5,z1:.45,y:0},{x:.26,z0:-.34,z1:.4,y:.42}),{at:[e*.62,.76,-3.15]}),r.tube(`steel`,.27,.36,{at:[e*.62,.3,-3.86],turn:[Math.PI/2,0,0]},16,.24),r.tube(`jet`,.19,.03,{at:[e*.62,.3,-4.05],turn:[Math.PI/2,0,0]},16),r.tube(`steel`,.02,1.5,{at:[e*.72,1.42,2.65],turn:[Math.PI/2-.09,0,e*-.38]},6);for(let t of[2,2.65,3.3])r.tube(`steel`,.016,.34,{at:[e*(.96-(t-2)*.38),1.24+(t-2)*.07,t]},5)}({light:e6,balanced:T3,heavy:t6})[n](r),r.box(`dark`,[2.3,.1,.18],{at:[0,.76,-3.74]});for(let e of[-1,1])for(let t of[-2.9,1.5])r.box(`steel`,[.06,.07,.24],{at:[e*1.08,t>0?1.06:.84,t]});let s=g3(`#ff7a2a`,1);C3??={dark:new ch({color:`#15181c`,metalness:.5,roughness:.55}),deck:new ch({color:`#23272c`,metalness:.1,roughness:.95,normalMap:s3(`metal_plate_nor`,!1),normalScale:new H(.5,.5)}),glass:new ch({color:`#05080c`,metalness:.9,roughness:.06,envMapIntensity:1.6}),steel:new ch({color:`#5d656c`,metalness:.9,roughness:.4}),white2:new ch({color:`#c9c5ba`,roughness:.5}),white:g3(`#fff0d0`,5),red:g3(`#ff1d1d`,5),green:g3(`#1dff5a`,4)};let c=new q(e).getHSL({h:0,s:0,l:0}),l={hull:new ch({color:t?new q(`#59666f`):new q(`#3f4a53`).lerp(new q().setHSL(c.h,c.s*.72,.13+c.l*.17),.62),metalness:.15,roughness:.6,map:s3(`painted_steel_diff`,!0),normalMap:s3(`painted_steel_nor`,!1),normalScale:new H(.6,.6)}),accent:new ch({color:e,metalness:.1,roughness:.45,emissive:e,emissiveIntensity:.3}),deck2:new ch({color:e,roughness:.7})},u=r.build({...C3,...l,jet:s});return u.scale.set(...w3[n]),{model:u,jets:s,paint:[`hull`,`accent`,`deck2`].map(e=>l[e])}}(t,n,r);this.jets=a,this.paint=o.map(e=>({material:e,fresh:e.color.clone(),glow:e.emissiveIntensity})),this.body.add(i);let s=new Set([a,...o]);i.traverse(e=>{let t=e instanceof df?e.material:null;t&&!s.has(t)&&(s.add(t),t.emissive?.getHex()&&this.lamps.push({material:t,glow:t.emissiveIntensity}))}),i.traverse(e=>{e.castShadow=!1}),n||this.rimColor.color.set(`#ffc46b`),this.outline.scale.y=.01,this.outline.position.y=1.7;for(let[e,t]of[[this.rimColor,2],[this.outlineColor,3]]){let n=this.body.clone();e===this.rimColor&&n.scale.set(1.09,1,1.035),n.traverse(n=>{n instanceof df&&(n.material=e,n.renderOrder=t,n.castShadow=!1)}),this.outline.add(n)}}goDown(e,t,n){this.down+=n;let r=this.down,i=this.world.seaHeightAt(e.x,e.z,t);this.pitch+=(.95*Math.min(1,r*.7)-this.pitch)*r6(2.5,n),this.roll+=(Math.min(.9,r*.5)-this.roll)*r6(2,n),this.group.position.set(e.x,i+.1-Math.max(0,r-.35)**1.6*1.7,e.z),this.group.rotation.set(-this.pitch,e.heading,this.roll),this.jets.emissiveIntensity=0,this.body.visible=r<2.9,this.outline.visible=!1}bounce(e){this.squashSpeed-=e}scorch(e){if(!(Math.abs(e-this.burnt)<.01)){this.burnt=e;for(let t of this.paint)t.material.color.lerpColors(t.fresh,n6,e*.72)}}update(e,t,n,r,i=!1){let{handling:o,boats:s}=this.world.config;if(this.scorch(a(1-e.health/s[e.type].health,0,1)**1.3),e.sunk){this.goDown(e,t,n);return}this.down=0;let c=Math.sin(e.heading),l=Math.cos(e.heading),u=e.vx*c+e.vz*l,d=(n,r)=>this.world.seaHeightAt(e.x+c*n+l*r,e.z+l*n-c*r,t),f,p,m=-e.yawRate*a(u/20,0,1)*(e.drifting?.2:.13);e.airborne?(f=a(e.vy*.055,-.45,.5),p=m*.6):(f=Math.atan2(d(3.2,0)-d(-3.2,0),6.4)+a(u/26,0,1.3)*.07,p=Math.atan2(d(0,1.4)-d(0,-1.4),2.8)+m,e.boostTime>0&&(f+=.12));let h=a((o.damage.from-e.health/s[e.type].health)/o.damage.from,0,1);p+=(e.id%2?1:-1)*h*(.27+.03*Math.sin(t*1.7)),f+=h*.075,e.divePhase===`sinking`?f=-.55:F(e)&&(f=e.divePhase===`surfacing`&&e.submerge<.95?.45:0,p=m),this.pitch+=(f-this.pitch)*r6(e.airborne?5:11,n),this.roll+=(p-this.roll)*r6(9,n),this.squashSpeed+=(-this.squash*300-this.squashSpeed*20)*n,this.squash=a(this.squash+this.squashSpeed*n,-.06,.06),this.group.position.set(e.x,e.y+.02-e.submerge*1.5,e.z),this.group.rotation.set(-this.pitch,e.heading,this.roll),this.group.scale.set(1-this.squash*.5,1+this.squash,1-this.squash*.5);let{driftSmallCharge:g,driftLargeCharge:_,boostSmall:v}=this.world.config.handling,y=e.boostTime>0?e.boostPower>v:e.driftCharge>=_,b=e.boostTime>0||e.driftCharge>=g;this.jets.emissive.set(b&&!y?`#38a8ff`:`#ff6a1c`),this.dim+=(+!!i-this.dim)*r6(3,n);for(let e of this.lamps)e.material.emissiveIntensity=e.glow*(1-this.dim);for(let e of this.paint)e.material.emissiveIntensity=e.glow*(1-this.burnt*.8)*(1-this.dim);this.jets.emissiveIntensity=e.boostTime>0?26:b?12:a(u/25,0,1)**2*.5;let x=e.submerge>.55;this.body.visible=!x&&(e.safeFor<=0||Math.sin(t*26)>-.35),this.outline.visible=r&&e.submerge>.3,this.outlineColor.opacity=a((e.submerge-.3)/.5,0,1)*.8,this.rimColor.opacity=+(this.outlineColor.opacity>.5)}},a6=class{camera=new o_(60,1,.8,4e3);shakeScale=1;heading=0;height=0;distance=13;fov=60;shake=0;ready=!1;shift=0;bank=0;kick(e){this.shake=Math.min(1,this.shake+e)}get facing(){return this.heading}snap(){this.ready=!1}film(e,t,n,r,i){let a=t&&Math.hypot(t.x-e.x,t.z-e.z)>1?t:null,o=a?e.x-a.x:Math.sin(e.heading),s=a?e.z-a.z:Math.cos(e.heading),c=Math.hypot(o,s),l=Math.atan2(o,s)+.42;this.ready||=(this.heading=l,!0),this.heading+=(Math.atan2(Math.sin(l-this.heading),Math.cos(l-this.heading))+.02)*(1-Math.exp(-2.5*i));let u=a?Math.min(c,26)+9:15,d=e.x-Math.sin(this.heading)*u,f=e.z-Math.cos(this.heading)*u,p=Math.max(e.y+4.2+u*.1,Math.max(n.seaHeightAt(d,f,r),n.groundAt(d,f))+2.4);this.camera.position.set(d,p,f),this.camera.lookAt(e.x,Math.max(e.y,-1)+1.2,e.z),this.shake=Math.max(0,this.shake-i*2.4),this.camera.position.y+=Math.sin(r*83)*this.shake**2*.4*this.shakeScale,this.fov=46,this.camera.fov=46,this.camera.clearViewOffset(),this.shift=0,this.camera.updateProjectionMatrix()}update(e,t,n,r,i){let s=i!==`play`,c=e=>1-Math.exp(-e*r);this.ready||=(this.heading=e.heading,this.height=e.y,!0);let l=a(Math.hypot(e.vx,e.vz)/24.5,0,1.4),u=e.heading;if(l>.25){let t=Math.atan2(e.vx,e.vz),n=Math.atan2(Math.sin(t-e.heading),Math.cos(t-e.heading));Math.abs(n)<1.4&&(u+=n*.35)}let d=Math.atan2(Math.sin(u-this.heading),Math.cos(u-this.heading));this.heading+=d*c(4.5),i===`menu`&&(this.heading=3.75+Math.sin(n*.07)*.5),i===`over`&&(this.heading+=r*.12),this.height+=(e.y-this.height)*c(e.airborne?5:3);let f=F(e);e.sunk&&(this.heading+=r*.22);let p=s?12.5:o(11.5,13.5,Math.min(1,l))+(e.boostTime>0?1.6:0)+(e.sunk?5:0);this.distance+=(p-this.distance)*c(3);let m=s?42:56+14*Math.min(1.1,l)+(e.boostTime>0?12:0)-(f?4:0);this.fov+=(m-this.fov)*c(e.boostTime>0?7:3);let h=Math.sin(this.heading),g=Math.cos(this.heading),_=e.x-h*this.distance,v=e.z-g*this.distance,y=s?2.5:e.sunk?8:f?7.4:5.3,b=Math.max(t.seaHeightAt(_,v,n),t.groundAt(_,v))+2.2;this.camera.position.set(_,Math.max(this.height+y,b),v),this.camera.lookAt(e.x+h*(s?0:7),this.height+(s?1.5:1.7),e.z+g*(s?0:7)),this.bank+=(a(e.yawRate,-2,2)*l*.035-this.bank)*c(4),s||this.camera.rotateZ(this.bank*Math.max(.4,this.shakeScale)),this.shake=Math.max(0,this.shake-r*2.4);let x=(this.shake*this.shake+(e.boostTime>0?.05:0))*this.shakeScale;x>0&&(this.camera.position.x+=Math.sin(n*71)*x*.5,this.camera.position.y+=Math.sin(n*83)*x*.6,this.camera.rotateZ(Math.sin(n*67)*x*.03));let S=i===`menu`&&innerWidth>640&&innerWidth>innerHeight*1.35?-.17:0;(Math.abs(this.camera.fov-this.fov)>.01||S!==this.shift)&&(this.shift=S,this.camera.fov=this.fov,S?this.camera.setViewOffset(innerWidth,innerHeight,S*innerWidth,0,innerWidth,innerHeight):this.camera.clearViewOffset(),this.camera.updateProjectionMatrix())}},o6=90,s6=60,c6=6,l6={torpedo:`M5 12c0-2 1.5-3 4-3h8c2.5 0 4.5 1.5 4.5 3s-2 3-4.5 3H9c-2.5 0-4-1-4-3zM5 12 2.5 8.500v7zM16.5 9v6`,mines:`M12 6.500a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11M12 6.500V3M12 21v-3.500M6.5 12H3M21 12h-3.500M8.1 8.1 5.6 5.600M18.4 18.400l-2.5-2.500M15.9 8.100l2.5-2.500M5.6 18.400l2.5-2.5`,harpoon:`M3 21 17 7M21 3l-7.5 2 5.500 5.500zM3 21c-1-3.500 3-3 2-6.500M8 21c1-2 0-3-1-4`,shield:`M12 2.500 20 5.500v6c0 5-3.400 8.400-8 10-4.600-1.600-8-5-8-10v-6zM12 7v9M8.500 11h7`,shockwave:`M12 10.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3M7.800 7.800a6 6 0 0 0 0 8.400M16.200 7.800a6 6 0 0 1 0 8.400M4.600 4.600a10.500 10.500 0 0 0 0 14.800M19.400 4.600a10.500 10.500 0 0 1 0 14.800`,salvo:`M4 5.500h11c2.500 0 4 1 4 1.500s-1.500 1.500-4 1.500H4zM4 10.500h13c2.500 0 4 1 4 1.500s-1.500 1.500-4 1.500H4zM4 15.500h11c2.500 0 4 1 4 1.500s-1.500 1.500-4 1.500H4z`,barrage:`M4 20 9 11M4 20l1.500-3.800M4 20l3.300-2.300M10 21l5-9M10 21l1.500-3.800M10 21l3.300-2.300M9 11c.2-2.500 1.200-4 3-5 .5 2 0 3.800-1.500 5.800zM15 12c.2-2.500 1.200-4 3-5 .5 2 0 3.800-1.500 5.800zM16.500 21l1.700-3`,rapid:`M3 9.500h7v5H3zM10 10.700h11M10 13.300h11M21 10v4M5 14.500 4 19.500M8 14.500l1 5M14 7V4.500M17.500 7V4.500M10.500 7V4.500`,mortar:`M4 20.500h9M6 20l3.500-9.500 4 1.500L10.500 20M12 8.500C13.500 4 18 3.500 20 8.500M20 8.500l-2.300-1M20 8.500l.8-2.400M20 13.500v.1M17.500 16.500h5`};function u6(e,t,n){if(e.cause===`mortar`)return e.left<.55?{x:e.x,y:n+e.left*95,z:e.z}:null;if(e.left>t)return null;let r=1-e.left/t,i=e.cause===`gun`?10:2.4;return{x:e.fromX+(e.x-e.fromX)*r,y:i+(n-i)*r+(e.cause===`gun`?34:78)*r*(1-r),z:e.fromZ+(e.z-e.fromZ)*r}}var d6=class{world;group=new cc;shells=new lp(new gm(.075,1.5,3,8).rotateX(Math.PI/2),g3(`#ff9a3a`,14),s6);mines=new lp(function(){let e=new S3(1);e.add(`m`,new xm(.62,3),{},!0).tube(`m`,.66,.09,{},24);for(let t=0;t<11;t++){let n=new U().setFromSphericalCoords(1,Math.acos(1-2*(t+.5)/11),t*2.4),r=new hs().setFromQuaternion(new fo().setFromUnitVectors(new U(0,1,0),n));e.tube(`m`,.075,.24,{at:[n.x*.7,n.y*.7,n.z*.7],turn:[r.x,r.y,r.z]},7,.05)}return e.build({m:new wu}).children[0].geometry}(),new ch({color:`#23282d`,metalness:.55,roughness:.45}),o6);mineLamps=new lp(new wm(.13,8,6),new yd({color:`#ffffff`}),o6);torpedoes=Array.from({length:14},()=>function(){let e=new S3(1),t=[Math.PI/2,0,0];e.tube(`steel`,.24,2,{turn:t},14).tube(`nose`,.24,.42,{at:[0,0,1.2],turn:t},14,.1),e.tube(`dark`,.22,.4,{at:[0,0,-1.15],turn:[-Math.PI/2,0,0]},12,.08);for(let t of[0,Math.PI/2])e.box(`dark`,[.9,.04,.3],{at:[0,0,-1.1],turn:[0,0,t]});return e.build({steel:new ch({color:`#4b545c`,metalness:.7,roughness:.4}),nose:new ch({color:`#c02318`,emissive:`#ff2a12`,emissiveIntensity:1.4,roughness:.5}),dark:new ch({color:`#15181c`,roughness:.6})})}());gold=new q(`#ffb52a`).multiplyScalar(2.2);plain=new q(`#ffd9a0`).multiplyScalar(1.6);last=new U;crates=[];icons=Object.fromEntries(Object.keys(l6).map(e=>[e,function(e){let t=document.createElement(`canvas`);t.width=t.height=128;let n=t.getContext(`2d`);n.scale(128/24,128/24),n.lineWidth=1.7,n.lineCap=n.lineJoin=`round`,n.strokeStyle=`#fff`,n.stroke(new Path2D(l6[e]));let r=new dm(t);return r.colorSpace=da,r}(e)]));harpoons=Array.from({length:4},()=>function(){let e=new S3(1),t=[Math.PI/2,0,0];e.tube(`steel`,.05,1.7,{turn:t},8).tube(`steel`,.13,.4,{at:[0,0,1],turn:t},8,.005);for(let t of[-1,1])e.box(`steel`,[.04,.05,.36],{at:[t*.13,0,.78],turn:[0,-t*.5,0]});return e.tube(`dark`,.09,.2,{at:[0,0,-.8],turn:t},8),e.build({steel:new ch({color:`#aeb8c0`,metalness:.8,roughness:.3,emissive:`#5a6a78`,emissiveIntensity:.6}),dark:new ch({color:`#15181c`,roughness:.6})})}());bombs=Array.from({length:16},()=>new df(new gm(.22,.7,4,10),g3(`#ff5a24`,7)));ropes=Array.from({length:6},()=>new df(new _m(.045,.045,1,5).rotateX(Math.PI/2),new ch({color:`#b9a582`,roughness:.9,emissive:`#4a3a20`})));shields=Array.from({length:8},()=>function(){let e=new df(new wm(1,40,24),new oh({transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0},uPower:{value:0}},vertexShader:`varying vec3 vN, vV, vP; void main(){ vP = position; vec4 v = modelViewMatrix * vec4(position, 1.); vV = -v.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * v; }`,fragmentShader:`varying vec3 vN, vV, vP; uniform float uTime, uPower;
      float hex(vec2 p){ p *= vec2(1.1547, 1.); p.y += mod(floor(p.x), 2.) * .5; p = abs(fract(p) - .5); return abs(max(p.x * 1.5 + p.y, p.y * 2.) - 1.); }
      void main(){
        float edge = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.2);
        float line = smoothstep(.10, .02, hex(vec2(atan(vP.x, vP.z) * 3.2, vP.y * 4.5)));
        float sweep = smoothstep(.12, .0, abs(fract(vP.y * .5 - uTime * .6) - .5));
        gl_FragColor = vec4(vec3(.16, .62, 1.5) * (edge * .85 + line * (.05 + edge * .6) + sweep * .05) * uPower, 1.);
      }`}));return e.renderOrder=6,e.visible=!1,e}());m=new K;q=new fo;v=new U;one=new U(1,1,1);hot=new q;constructor(e){this.world=e;for(let e of[this.shells,this.mines,this.mineLamps])e.frustumCulled=!1,this.group.add(e);this.group.add(...this.torpedoes,...this.harpoons,...this.bombs,...this.ropes,...this.shields);let t=function(){let e=new S3(2);e.box(`body`,[1.5,1,1.5],{at:[0,.35,0]});for(let t of[-.76,.76])for(let n of[-.76,.76])e.box(`frame`,[.12,1.12,.12],{at:[t,.35,n]});for(let t of[-.16,.86])for(let n of[-.76,.76])e.box(`frame`,[1.6,.1,.1],{at:[0,t,n]}).box(`frame`,[.1,.1,1.6],{at:[n,t,0]});e.box(`strap`,[1.54,.16,1.54],{at:[0,.36,0]});for(let t of[-1,1])e.tube(`float`,.27,2,{at:[t*.9,-.12,0],turn:[Math.PI/2,0,0]},12);return e.tube(`frame`,.03,.7,{at:[.6,1.2,.6]},6).box(`lamp`,[.14,.14,.14],{at:[.6,1.6,.6]}),e.build({body:new ch({color:`#4d5a45`,roughness:.7,map:s3(`container_side_diff`,!0),normalMap:s3(`container_side_nor`,!1)}),frame:new ch({color:`#1a1e21`,roughness:.6,metalness:.4}),strap:new ch({color:`#d98a1c`,roughness:.7}),float:new ch({color:`#22262a`,roughness:.85}),lamp:g3(`#ffb545`,9)})}();for(let n=0;n<e.config.map.crates.length+c6;n++){let e=t.clone(),n=new fd(new Tu({color:new q(`#ffd9a0`).multiplyScalar(1.6),transparent:!0,depthWrite:!1,fog:!1}));n.renderOrder=6,this.group.add(e,n),this.crates.push({body:e,icon:n,shown:1})}this.group.traverse(e=>{e.castShadow=!1})}update(e,t,n,r){let{world:i,m:a,q:o,v:s}=this,c=(t,n)=>i.seaHeightAt(t,n,e.time);this.shells.count=Math.min(s6,e.shots.length);for(let t=0;t<this.shells.count;t++){let n=e.shots[t];o.setFromUnitVectors(new U(0,0,1),s.set(n.vx,n.vy,n.vz).normalize()),this.shells.setMatrixAt(t,a.compose(s.set(n.x,n.y,n.z),o,this.one))}this.shells.instanceMatrix.needsUpdate=!0,this.torpedoes.forEach((t,n)=>{let r=e.torpedoes[n];t.visible=!!r,r&&(t.position.set(r.x,c(r.x,r.z)-.12,r.z),t.rotation.set(0,r.heading,0))}),this.harpoons.forEach((t,n)=>{let r=e.harpoons[n];t.visible=!!r,r&&(t.position.set(r.x,r.y,r.z),t.rotation.set(0,r.heading,0))});let l=[],u=t=>e.boats.find(e=>e.id===t);for(let t of e.harpoons){let e=u(t.by);e&&l.push([e.x+Math.sin(e.heading)*3,e.y+1.4,e.z+Math.cos(e.heading)*3,t.x,t.y,t.z])}for(let t of e.tethers){let e=u(t.by),n=u(t.to);e&&n&&n.submerge<.3&&l.push([e.x+Math.sin(e.heading)*3,e.y+1.4,e.z+Math.cos(e.heading)*3,n.x,n.y+1,n.z])}this.ropes.forEach((e,t)=>{let n=l[t];e.visible=!!n,n&&(e.position.set((n[0]+n[3])/2,(n[1]+n[4])/2,(n[2]+n[5])/2),s.set(n[3]-n[0],n[4]-n[1],n[5]-n[2]),e.scale.set(1,1,s.length()),e.quaternion.setFromUnitVectors(new U(0,0,1),s.normalize()))}),this.bombs.forEach((t,n)=>{let r=e.strikes[n],a=r?c(r.x,r.z):0,o=r?.cause===`rocket`?i.config.combat.barrage.delay:r?.delay??1,l=r&&u6(r,o,a);if(t.visible=!!l,!r||!l)return;t.position.set(l.x,l.y,l.z);let u=r.cause===`mortar`?null:u6({...r,left:Math.min(o,r.left+.02)},o,a);u?t.quaternion.setFromUnitVectors(new U(0,1,0),s.copy(t.position).sub(this.last.set(u.x,u.y,u.z)).normalize()):t.quaternion.identity(),t.scale.setScalar(r.cause===`rocket`?.7:1)}),this.shields.forEach((t,r)=>{let i=e.boats[r],{uTime:a,uPower:o}=t.material.uniforms,s=i&&!i.sunk&&i.shield>0&&i.submerge<.5?Math.min(1,i.shield*3)*(i.shield<1?.6+.4*Math.sin(e.time*30):1):0;o.value+=(s-o.value)*(1-Math.exp(-14*n)),a.value=e.time,t.visible=!!i&&o.value>.02,i&&(t.position.set(i.x,i.y+1,i.z),t.rotation.y=i.heading,t.scale.set(2.7,2.6,5.2).multiplyScalar(.7+.3*Math.min(1,o.value)))});let{armTime:d}=i.config.combat.mines;this.mines.count=this.mineLamps.count=Math.min(o6,e.mines.length);for(let n=0;n<this.mines.count;n++){let r=e.mines[n],i=c(r.x,r.z)+.12,l=Math.sin(e.time*1.6+r.id*2)*.16;o.setFromEuler(new hs(l,r.id*1.3,l*.7)),this.mines.setMatrixAt(n,a.compose(s.set(r.x,i,r.z),o,this.one)),this.mineLamps.setMatrixAt(n,a.compose(s.set(r.x,i+.8,r.z),o,this.one));let u=r.age<d?.3:Math.sin(e.time*9+r.id)>0?16:1.4;this.hot.set(r.by===t?`#2f9dff`:`#ff2413`).multiplyScalar(u),this.mineLamps.setColorAt(n,this.hot)}this.mines.instanceMatrix.needsUpdate=this.mineLamps.instanceMatrix.needsUpdate=!0,this.mineLamps.instanceColor&&(this.mineLamps.instanceColor.needsUpdate=!0),this.crates.forEach((t,i)=>{let a=e.crates[i],o=!!a&&a.returnsIn<=0;if(t.shown+=(+!!o-t.shown)*(1-Math.exp(-(o?7:30)*n)),t.body.visible=t.icon.visible=!!a&&t.shown>.03,!a||!t.body.visible)return;let s=c(a.x,a.z);t.body.position.set(a.x,s+.1,a.z),t.body.rotation.set(-(c(a.x,a.z+1.2)-s)/1.2,i*1.1+e.time*.12,(c(a.x+1.2,a.z)-s)/1.2);let l=a.left!==void 0,u=l&&a.left<7;l&&(t.body.position.y-=Math.max(0,1.5-a.left)*1.3),t.body.scale.setScalar(t.shown*(l?1.3:1));let d=Math.hypot(r.position.x-a.x,r.position.z-a.z);t.icon.position.set(a.x,s+3+Math.sin(e.time*2+i)*.12,a.z),t.icon.scale.setScalar(Math.max(1.5,d*.032)*t.shown*(l?1.45:1)),t.icon.material.color.copy(l?this.gold:this.plain),t.icon.material.map=this.icons[a.item],t.icon.material.opacity=Math.min(1,Math.max(0,(d-5)/8))*Math.min(1,Math.max(0,((l?260:150)-d)/40))*(u&&e.time*3%1<.4?.25:1)})}},f6=600,p6=class{lowest;level=0;frameMs=16;slowFor=0;smoothFor=0;sinceUp=1/0;wait=20;constructor(e){this.lowest=e}update(e){return this.frameMs+=(e*1e3-this.frameMs)*.05,this.slowFor=this.frameMs>18.5?this.slowFor+e:0,this.smoothFor=this.frameMs<17.8?this.smoothFor+e:Math.max(0,this.smoothFor-e),this.sinceUp+=e,this.slowFor>2.5&&this.level<this.lowest?(this.sinceUp<15&&(this.wait=Math.min(f6,this.wait*2)),this.change(1)):this.smoothFor>this.wait&&this.level>0&&(this.sinceUp=0,this.change(-1))}change(e){return this.level+=e,this.slowFor=this.smoothFor=0,this.frameMs=16,!0}},m6=`modulepreload`,h6={},g6={},_6=function(e,t,n){if(t in e)return e[t];let r=n();if(!r){e[t]=void 0;return}let i=r.then(()=>{e[t]=void 0},n=>{throw delete e[t],n});return e[t]=i,i},v6=function(e,t,n){let r=Promise.resolve();if(t&&t.length>0){let e,i=document.querySelector(`meta[property=csp-nonce]`),a=i?.nonce||i?.getAttribute(`nonce`);r=function(e){return Promise.all(e.map(e=>Promise.resolve(e).then(e=>({status:`fulfilled`,value:e}),e=>({status:`rejected`,reason:e}))))}(t.map(t=>{var r;t=function(e,t){return new URL(e,t).href}(t,n);let i=(r=t,import.meta.resolve?new URL(import.meta.resolve(r)):new URL(r,import.meta.url)),o=i.pathname.endsWith(`.css`);return _6(h6,i.href,()=>{if(e===void 0){e={all:new Set,styles:new Set};let t=document.getElementsByTagName(`link`);for(let n=t.length-1;n>=0;n--){let r=t[n];e.all.add(r.href),r.rel===`stylesheet`&&e.styles.add(r.href)}}let t=o?e.styles:e.all,n=o?g6[i.href]:void 0;if(!n&&t.has(i.href))return;let r=document.createElement(`link`);if(r.rel=o?`stylesheet`:m6,o||(r.as=`script`),r.crossOrigin=``,r.href=i.href,a&&r.setAttribute(`nonce`,a),n&&delete g6[i.href],n?.isConnected?n.replaceWith(r):document.head.appendChild(r),o)return new Promise((e,t)=>{let n=a=>{r.removeEventListener(`load`,n),r.removeEventListener(`error`,n),a.type===`error`?(g6[i.href]=r,t(Error(`Unable to preload CSS for ${i}`))):e(a)};r.addEventListener(`load`,n),r.addEventListener(`error`,n)})})}).filter(e=>e!==void 0))}function i(e){let t=new Event(`vite:preloadError`,{cancelable:!0});if(t.payload=e,window.dispatchEvent(t),!t.defaultPrevented)throw e}return r.then(t=>{for(let e of t||[])e.status===`rejected`&&i(e.reason);return e().catch(i)})},y6=(.6084-.5)*Math.PI*2,b6=e=>{let t=e*Math.PI/180;return new U(Math.cos(y6)*Math.cos(t),Math.sin(t),Math.sin(y6)*Math.cos(t))},x6=b6(7.2),S6=b6(24),C6={uSky:{value:null},uSunSky:{value:x6},...i3},w6={value:0},T6=`
  uniform sampler2D uSky; uniform vec3 uSunSky; uniform float uNight, uHaze; uniform vec4 uFlash, uTint;
  vec3 skyColor(vec3 d, float lod){
    d = normalize(vec3(d.x, max(d.y, .004), d.z));
    // The photo holds the top 53% of a full panorama.
    vec2 uv = vec2(atan(d.z, d.x) / 6.2831853 + .5, (asin(d.y) / 3.14159265 + .03) / .53);
    vec3 c = textureLod(uSky, uv, lod).rgb;
    float s = max(dot(d, uSunSky), 0.);
    // Darker, moodier sky, with the brightness of the real sun put back.
    c = pow(c, vec3(1.32)) * vec3(.94, .92, .97);
    float cloud = dot(c, vec3(.3, .5, .2));
    c += vec3(1., .50, .18) * pow(s, 14.) * .08 + vec3(1., .62, .28) * pow(s, 260.) * .9;
    c = mix(c, vec3(dot(c, vec3(.3, .5, .2))) * uTint.rgb, uTint.a);
    if (uNight > 0.) {
      vec3 dark = mix(vec3(.007, .011, .018), vec3(.034, .046, .064), smoothstep(.02, .75, cloud));
      float near = max(dot(normalize(vec3(d.x, .0001, d.z)), uFlash.xyz), 0.);
      dark += uFlash.w * vec3(.42, .52, .86) * (.10 + cloud * .5) * (.16 + pow(near, 5.));
      c = mix(c, dark, uNight);
    }
    return c;
  }`;async function E6(e,t){let{HDRLoader:n}=await v6(async()=>{let{HDRLoader:e}=await import(`./HDRLoader-C9IgtG7Y.js`);return{HDRLoader:e}},[],import.meta.url),[r,i]=await Promise.all([new yg().loadAsync(`./sky/sky.jpg`).catch(()=>null),new n().loadAsync(`./sky/light.hdr`).catch(()=>null)]);r&&(r.colorSpace=da,r.wrapS=hn,r.anisotropy=4);let a=new wf(new Uint8Array([120,135,160,255]),1,1);if(a.needsUpdate=!0,C6.uSky.value=r??a,i){i.mapping=303;let n=new u0(e);t.environment=n.fromEquirectangular(i).texture,t.environmentIntensity=1,i.dispose(),n.dispose()}else t.add(new xg(`#a9bbd6`,`#4a4238`,1.6));let o=new df(new wm(2600,48,24),new oh({side:1,depthWrite:!1,uniforms:{...C6,uTime:w6},vertexShader:`varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`varying vec3 vDir; uniform float uTime; ${T6}
        float sh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float sn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(sh(i), sh(i + vec2(1., 0.)), f.x), mix(sh(i + vec2(0., 1.)), sh(i + vec2(1., 1.)), f.x), f.y); }
        void main(){ vec3 d = normalize(vDir); vec3 c = skyColor(d, 0.);
          c += vec3(1., .72, .38) * smoothstep(.99955, .9998, dot(d, uSunSky)) * 9. * (1. - uNight);
          if (uNight > 0. && d.y > 0.) {
            // Low storm clouds race over the bay.
            vec2 q = d.xz / (d.y + .16) * 1.5 + vec2(.021, .013) * uTime;
            float f = sn(q) * .5 + sn(q * 2.3 + 5.) * .28 + sn(q * 5.1 + uTime * .02) * .14 + sn(q * 11.) * .08;
            float near = max(dot(normalize(vec3(d.x, .0001, d.z)), uFlash.xyz), 0.);
            c *= .35 + 1.5 * smoothstep(.28, .75, f);
            c += uFlash.w * uNight * vec3(.36, .46, .80) * smoothstep(.35, .8, f) * (.05 + .7 * pow(near, 7.));
          }
          // Below the horizon you only ever see it through water.
          c = mix(c, vec3(.010, .058, .068) * (1. - uNight * .85), smoothstep(-.01, -.04, d.y));
          gl_FragColor = vec4(c, 1.); }`}));return o.renderOrder=-1,o}var eb=2600,X=function(e){return e[e.Mist=0]=`Mist`,e[e.Spray=1]=`Spray`,e[e.Spark=2]=`Spark`,e[e.Fire=3]=`Fire`,e[e.Smoke=4]=`Smoke`,e}({}),tb=[.8,.84,.88],nb=class{mesh;density=1;live=[];geometry=new h_;place=new tp(new Float32Array(eb*4),4).setUsage(_a);tint=new tp(new Float32Array(eb*4),4).setUsage(_a);motion=new tp(new Float32Array(eb*4),4).setUsage(_a);constructor(){this.geometry.setAttribute(`position`,new wl(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),this.geometry.setIndex([0,1,2,0,2,3]),this.geometry.setAttribute(`aPlace`,this.place),this.geometry.setAttribute(`aTint`,this.tint),this.geometry.setAttribute(`aMotion`,this.motion),this.mesh=new df(this.geometry,new oh({transparent:!0,depthWrite:!1,blending:5,blendSrc:201,blendDst:205,uniforms:{uSun:{value:x6},uFocus:p3,uNight:i3.uNight,uFlash:i3.uFlash},vertexShader:`
        attribute vec4 aPlace, aTint, aMotion; varying vec2 vP; varying vec4 vTint; varying float vLook; varying float vSeed; varying float vGlow; uniform vec3 uSun, uFocus;
        void main(){
          vP = position.xy; vTint = aTint; vLook = floor(aMotion.w + .5); vSeed = fract(aMotion.w * 0. + aPlace.w * 7.13 + aMotion.z);
          vec4 v = viewMatrix * vec4(aPlace.xyz, 1.);
          // Fades close to the camera, so mist never blinds the player.
          vTint.a *= smoothstep(2.5, 9., -v.z);
          // Thins out in front of the player's boat, so a splash never hides it.
          vec3 sight = uFocus - cameraPosition;
          float along = clamp(dot(aPlace.xyz - cameraPosition, sight) / dot(sight, sight), 0., 1.);
          float beside = length(aPlace.xyz - cameraPosition - sight * along) - aPlace.w * .5;
          if (vLook < 1.5 || vLook > 3.5) vTint.a *= mix(1., mix(.12, 1., smoothstep(.6, 3.2, beside)), smoothstep(1., .9, along));
          vec2 c = position.xy;
          if (vLook > 1.5 && vLook < 2.5) {
            // Sparks stretch along their path.
            vec2 d = aMotion.xy; float l = length(d);
            vec2 a = l > .01 ? d / l : vec2(0., 1.);
            c = a * position.y * (1. + min(l * .12, 4.)) + vec2(-a.y, a.x) * position.x;
          } else { float s = sin(aMotion.z), k = cos(aMotion.z); c = mat2(k, s, -s, k) * c; }
          v.xy += c * aPlace.w;
          vec3 look = normalize(aPlace.xyz - cameraPosition);
          vGlow = pow(max(dot(look, uSun), 0.), 5.);
          gl_Position = projectionMatrix * v;
          // Counts as a little nearer than it is, so the water does not cut spray along a hard line.
          vec4 near = projectionMatrix * vec4(v.xy, min(v.z + 1.3, -1.), 1.);
          gl_Position.z = near.z / near.w * gl_Position.w;
        }`,fragmentShader:`
        varying vec2 vP; varying vec4 vTint; varying float vLook, vSeed, vGlow; uniform float uNight; uniform vec4 uFlash;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
        void main(){
          float r = length(vP);
          if (r > 1.) discard;
          float day = mix(1., .20 + uFlash.w * .7, uNight);
          vec2 q = vP * 2.4 + vSeed * 37.;
          if (vLook > 2.5) {
            // A rolling ball that burns away from the edges. The colour's first value is its heat.
            float d = n(q * 1.6) * .55 + n(q * 3.7) * .3 + n(q * 8.) * .15;
            float body = smoothstep(.95, .25, r + (d - .5) * 1.1) * smoothstep(1., .7, r);
            if (vLook > 3.5) {
              float a = body * vTint.a * (.55 + .6 * d);
              vec3 c = vTint.rgb * (.55 + .9 * d) * (vec3(.7, .75, .85) + vec3(1., .62, .34) * vGlow * 1.4) * mix(day, 1., .25);
              gl_FragColor = vec4(c * a, a);
              return;
            }
            float heat = clamp(vTint.a * 1.5 - (1. - body) * .7 - d * .35, 0., 1.);
            vec3 c = mix(vec3(.05, .035, .03), mix(vec3(2.6, .42, .04), vec3(5.5, 2.7, .8), smoothstep(.35, .95, heat)), smoothstep(.02, .4, heat));
            float a = body * smoothstep(0., .22, vTint.a);
            gl_FragColor = vec4(c * a * vTint.r, a * mix(.85, .35, heat));
            return;
          }
          if (vLook > 1.5) {
            float a = pow(1. - r, 1.6) * vTint.a;
            gl_FragColor = vec4(vTint.rgb * a, 0.);
            return;
          }
          float a;
          if (vLook < .5) a = smoothstep(1., .1, r + (n(q) - .5) * .9) * (.45 + .75 * n(q * 2.3)) * smoothstep(1., .45, r);
          else {
            // A clump of drops with torn edges
            float d = n(q * 2.) * .5 + n(q * 5.) * .3 + n(q * 11.) * .2;
            a = smoothstep(.34, .78, d + (1. - r) * .62 - .22) * smoothstep(1., .55, r);
          }
          a *= vTint.a;
          // Back-lit by the low sun.
          vec3 c = vTint.rgb * (vec3(.62, .66, .74) + vec3(1., .66, .38) * (.22 + vGlow * 1.5)) * day;
          gl_FragColor = vec4(c * a, a);
        }`})),this.mesh.frustumCulled=!1,this.mesh.renderOrder=5}clear(){this.live.length=0}spawn(e){this.live.length>=eb||this.density<1&&Math.random()>this.density||this.live.push({gravity:14,drag:.6,grow:0,alpha:1,color:tb,floor:-99,...e,age:0,spin:Math.random()*6.283})}update(e,t){for(let t=this.live.length-1;t>=0;t--){let n=this.live[t];n.age+=e,n.vy-=n.gravity*e;let r=Math.exp(-n.drag*e);n.vx*=r,n.vy*=r,n.vz*=r,n.x+=n.vx*e,n.y+=n.vy*e,n.z+=n.vz*e,(n.age>=n.life||n.vy<0&&n.y<n.floor-.6)&&(this.live[t]=this.live[this.live.length-1],this.live.pop())}let n=t.matrixWorldInverse.elements;this.live.forEach((e,t)=>{let r=e.age/e.life,i=Math.min(1,r*12)*(1-r)**1.3;this.place.setXYZW(t,e.x,e.y,e.z,e.size+e.grow*e.age),this.tint.setXYZW(t,e.color[0],e.color[1],e.color[2],e.alpha*i),this.motion.setXYZW(t,n[0]*e.vx+n[4]*e.vy+n[8]*e.vz,n[1]*e.vx+n[5]*e.vy+n[9]*e.vz,e.spin,e.look)}),this.geometry.instanceCount=this.live.length,this.place.needsUpdate=this.tint.needsUpdate=this.motion.needsUpdate=!0}},rb=[9,3.2,.7],ib=[.8,3.6,9],ab=[1.5,1.5,1.5],ob=[1,1,1],sb=[.045,.045,.05],cb=[.26,.27,.29],lb=[.42,.11,.02],ub=[.72,.9,1.02],Z=(e=1)=>(Math.random()*2-1)*e,db=1.5,fb=class{world;foam;water;particles=new nb;light=new u_(`#ff9b4a`,0,60,1.6);rings=[];ripples=[];trails=new Map;later=[];constructor(e,t,n){this.world=e,this.foam=t,this.water=n}reset(){this.particles.clear(),this.trails.clear(),this.ripples.length=this.rings.length=this.later.length=0}flash(e,t,n,r){r<this.light.intensity||(this.light.position.set(e,t+1.2,n),this.light.intensity=r)}burst(e,t,n,r,i,a=0,o=0,s=1.4){let c=this.world.seaHeightAt(e,t);for(let l=0;l<34*n;l++){let l=Math.random()*Math.PI*2,u=r*(.3+Math.random()*.9);this.particles.spawn({look:X.Spray,x:e+Math.sin(l)*s,y:c+.1,z:t+Math.cos(l)*s,vx:Math.sin(l)*u+a,vy:i*(.35+Math.random()*.8),vz:Math.cos(l)*u+o,size:.35+Math.random()*.5*Math.min(1.5,n),grow:.9,life:.8+Math.random()*.7,alpha:.9,floor:c})}for(let s=0;s<14*n;s++){let n=Math.random()*Math.PI*2;this.particles.spawn({look:X.Mist,x:e+Math.sin(n)*1.5,y:c+.6,z:t+Math.cos(n)*1.5,vx:Math.sin(n)*r*.5+a*.7,vy:i*(.15+Math.random()*.35),vz:Math.cos(n)*r*.5+o*.7,size:1+Math.random(),grow:2.2,life:1+Math.random()*.8,alpha:.3,gravity:3,drag:1.4})}}sparks(e,t,n,r,i,a=.05){for(let o=0;o<r;o++)this.particles.spawn({look:X.Spark,x:e,y:t,z:n,vx:Z(i),vy:Math.random()*i*.9,vz:Z(i),size:a,life:.4+Math.random()*.6,color:rb})}explosion(e,t,n,r){let{particles:i}=this;for(let a=0;a<9+7*r;a++){let a=Math.random()*6.283,o=Math.random()*3.4*r;i.spawn({look:X.Fire,x:e+Z(.5*r),y:t+.3+Math.random()*r*.7,z:n+Z(.5*r),vx:Math.sin(a)*o,vy:1.5+Math.random()*4*r,vz:Math.cos(a)*o,size:(.7+Math.random()*.8)*r,grow:2.6*r,life:.45+Math.random()*.45,color:ob,gravity:-1.5,drag:2.6})}for(let a=0;a<8*r;a++){let a=Math.random()*6.283,o=Math.random()*2.2*r;i.spawn({look:X.Smoke,x:e+Z(.6*r),y:t+.8*r,z:n+Z(.6*r),vx:Math.sin(a)*o,vy:1.6+Math.random()*2.6*r,vz:Math.cos(a)*o,size:(.8+Math.random()*.7)*r,grow:1.7*r,life:1.5+Math.random()*1.5,alpha:.62,color:sb,gravity:-.8,drag:1.5})}this.sparks(e,t+.5,n,20*r,11+5*r,.055),this.flash(e,t,n,900*r)}addRing(e,t,n,r,i,a=1){this.rings.push({x:e,z:t,age:0,life:i,from:n,to:r,strength:a})}crack(e,t){let n=this.world.seaHeightAt(e,t);this.burst(e,t,1.1,7,6),this.addRing(e,t,2,9,.7,.9),this.foam.stamp(e,t,6,.6);for(let r=0;r<46;r++){let r=Math.random()*6.283,i=4+Math.random()*11;this.particles.spawn({look:X.Spray,x:e+Math.sin(r)*3,y:n+.6,z:t+Math.cos(r)*3,vx:Math.sin(r)*i,vy:3+Math.random()*8,vz:Math.cos(r)*i,size:.12+Math.random()*.3,life:.9+Math.random()*.6,color:ub,drag:.3,floor:n})}}crumbs(e,t){for(let n=0;n<t;n++)this.particles.spawn({look:n%3?X.Spray:X.Mist,x:e.x+Z(4.5),y:9+Z(5),z:e.z+Z(4.5),vx:Z(4),vy:Z(2),vz:Z(4),size:n%3?.15+Math.random()*.4:1.2,grow:n%3?0:1.6,life:1.2+Math.random()*.7,alpha:n%3?1:.35,color:ub,gravity:n%3?12:3,floor:0})}icefall(e,t,n){let{radius:r,wave:i}=this.world.config.breaks[n].calve;this.burst(e,t,4.2,9,22,0,0,6),this.burst(e,t,2.4,15,10,0,0,7),this.crack(e,t),this.foam.stamp(e,t,r+3,.95);for(let[n,r]of[[0,1],[.05,.95],[.1,.8]])this.addRing(e,t,-n*i.speed,i.radius,i.radius/i.speed,r);for(let n=0;n<60;n++){let r=n/60*6.283,a=Math.sin(r),o=Math.cos(r),s=i.speed*(.92+Math.random()*.16);this.particles.spawn({look:X.Spray,x:e+a*5,y:.6,z:t+o*5,vx:a*s,vy:3.5+Math.random()*3.5,vz:o*s,size:.7+Math.random()*.8,grow:2.2,life:.85+Math.random()*.25,alpha:.85,drag:.25,gravity:8,floor:0})}for(let n=0;n<5;n++)this.later.push({left:.2+n*.16,act:()=>{let n=e+Z(r*.7),i=t+Z(r*.7);this.burst(n,i,1.4,5,9),this.foam.stamp(n,i,4,.9)}})}blowRig(e,t){this.explosion(e,9,t,4.6),this.burst(e,t,3.4,13,15,0,0,7),this.addRing(e,t,4,this.world.config.breaks.rig.blast.radius,.9),this.addRing(e,t,2,18,1.2,.8),this.foam.stamp(e,t,12,.8),this.flash(e,14,t,7e3);for(let n=0;n<9;n++)this.later.push({left:.16+n*.27+Math.random()*.2,act:()=>{let r=e+Z(8),i=t+Z(8),a=Math.max(1,15-n*1.6+Z(3));this.explosion(r,a,i,1.5+Math.random()*1.6),n>4&&this.burst(r,i,1.8,6,12)}});for(let n=0;n<40;n++)this.particles.spawn({look:X.Smoke,x:e+Z(5),y:11+Z(4),z:t+Z(5),vx:Z(17),vy:6+Math.random()*14,vz:Z(17),size:.2+Math.random()*.35,life:2.4,color:sb,alpha:1,gravity:14,drag:.15,floor:0})}dropPier(e,t){this.addRing(e,t,3,16,1.1,.8);for(let n=0;n<4;n++)this.later.push({left:.5+(n*2+1)%4*.13,act:()=>{let r=e+(n-1.5)*5.3;this.burst(r,t,1.9,6,12,0,0,2.4),this.foam.stamp(r,t,5,.85)}});this.dust(e,3,t,9,26)}dust(e,t,n,r,i){for(let a=0;a<i;a++)this.particles.spawn({look:X.Smoke,x:e+Z(r),y:t+Z(.6),z:n+Z(2.6),vx:Z(2),vy:.5+Math.random()*1.5,vz:Z(3),size:.8+Math.random(),grow:1.6,life:1.1+Math.random()*1.2,alpha:.4,color:cb,gravity:.4,drag:1.6})}supply(e,t){let n=e.supply;if(!n)return;let r=Math.sin(n.heading),i=Math.cos(n.heading),a=(e,t=0)=>[n.x+r*e+i*t,n.z+i*e-r*t];if(n.down<0){for(let e of[-2.2,2.2]){let[n,r]=a(9,e);this.foam.stamp(n,r,1.5,1.5*t)}let[e,n]=a(-14);this.foam.stamp(e,n,2.6,3*t);let[o,s]=a(13);if(Math.random()<t*40)for(let e of[-1,1])this.particles.spawn({look:X.Spray,x:o,y:.5,z:s,vx:r*7+i*e*4,vy:2+Math.random()*2,vz:i*7-r*e*4,size:.5,grow:1.2,life:.7,alpha:.7});let[c,l]=a(-12);Math.random()<t*9&&this.particles.spawn({look:X.Smoke,x:c,y:8.6,z:l,vx:Z(.4),vy:2,vz:Z(.4),size:.6,grow:1.3,life:2.2,alpha:.28,color:cb,gravity:-.4,drag:.5})}let o=n.down>=0?1:1-n.health/this.world.config.match.supply.health;if(!(o<.2))for(let e=t*o*46;e>Math.random();e--){let[e,t]=a(Z(7)-2,Z(1.4)),n=3.6+Math.random();Math.random()<.45?this.particles.spawn({look:X.Fire,x:e,y:n,z:t,vx:Z(.6),vy:2.2+Math.random()*2,vz:Z(.6),size:.8+Math.random()*.8,grow:.7,life:.5+Math.random()*.4,color:ob,gravity:-2,drag:.8}):this.particles.spawn({look:X.Smoke,x:e,y:n+1,z:t,vx:1+Z(.8),vy:3+Math.random()*2,vz:.6+Z(.8),size:1.1,grow:2,life:2+Math.random()*1.4,alpha:.4,color:sb,gravity:-.6,drag:.6})}}trailsOf(e,t){for(let n of e.strikes){if(n.cause!==`rocket`)continue;let e=u6(n,this.world.config.combat.barrage.delay,0);if(e){for(let n=t*70;n>Math.random();n--)this.particles.spawn({look:X.Smoke,x:e.x+Z(.15),y:e.y,z:e.z+Z(.15),vx:Z(.4),vy:Z(.4),vz:Z(.4),size:.35,grow:1,life:.7+Math.random()*.4,alpha:.4,color:cb,gravity:-.2,drag:1});this.particles.spawn({look:X.Spark,x:e.x,y:e.y,z:e.z,vx:Z(1),vy:Z(1),vz:Z(1),size:.16,life:.12,color:rb,gravity:0})}}for(let n of e.crates)n.left===void 0||Math.random()>t*12||this.particles.spawn({look:X.Smoke,x:n.x,y:this.world.seaHeightAt(n.x,n.z)+1.4,z:n.z,vx:2.2+Z(.3),vy:1.9+Math.random()*.6,vz:1.1+Z(.3),size:.35,grow:.9,life:2.4,alpha:.42,color:lb,gravity:-.3,drag:.4})}blaze(e,t){let n=(n,r,i,o,s,c)=>{let l=Math.hypot(n-t.x,i-t.z);if(!(l>260))for(let t=e*c*a(1.3-l/200,.3,1);t>Math.random();t--){let e=Math.random()*6.283,t=Math.sqrt(Math.random())*o,a=n+Math.sin(e)*t,c=i+Math.cos(e)*t;Math.random()<.6?this.particles.spawn({look:X.Fire,x:a,y:r+.4,z:c,vx:Z(.8),vy:2.4+Math.random()*2.6,vz:Z(.8),size:s*(.7+Math.random()*.7),grow:.7,life:.55+Math.random()*.5,color:ob,gravity:-2,drag:.8}):this.particles.spawn({look:X.Smoke,x:a,y:r+2+Math.random()*2,z:c,vx:1.5+Z(1),vy:4+Math.random()*3,vz:.8+Z(1),size:s*1.3,grow:2.4,life:2.4+Math.random()*1.8,alpha:.42,color:sb,gravity:-.6,drag:.5})}};for(let e of this.world.fires)n(e.x,this.world.seaHeightAt(e.x,e.z),e.z,e.radius*.8,1.15,Math.min(1,e.left/2)*(14+e.radius*4));for(let e of this.world.pieces){if(e.kind!==`rig`||e.state===`broken`)continue;let t=1-e.health/this.world.config.breaks.rig.health;e.state===`fuse`?n(e.o.x,9.5,e.o.z,8,1.7,75):t>.2&&n(e.o.x+4,10.8,e.o.z+2,2.2,1.1,t*26)}}onEvent(e,t){let{x:n,z:r}=e,i=(t?.vx??0)*.45,o=(t?.vz??0)*.45,s=t?.y??0,c=()=>this.world.seaHeightAt(n,r);switch(e.type){case`launch`:this.burst(n,r,.45,3,5,i,o);break;case`land`:{let t=Math.min(1.6,e.impact/7);this.burst(n,r,.5+.9*t,4+4*t,5+4*t,i,o),this.addRing(n,r,1.5,6+3*t,.7,.9),this.foam.stamp(n,r,3+2*t,.7);break}case`bump`:this.burst(n,r,.7,5,6),this.sparks(n,s+.8,r,22,9);break;case`diveStart`:this.burst(n,r,1.1,5,8,i,o),this.addRing(n,r,1,6,.8),this.foam.stamp(n,r,4.5,.75);break;case`surfaced`:this.burst(n,r,1.9,7,10,i*1.6,o*1.6,2.8),this.addRing(n,r,2,10,.8),this.foam.stamp(n,r,6,.95);break;case`boost`:this.addRing(n,r,1,e.level*3+2,.45,.8);break;case`fire`:{let t=Math.sin(e.heading),a=Math.cos(e.heading);for(let s=0;s<5;s++)this.particles.spawn({look:X.Fire,x:n+t*s*.25,y:e.y,z:r+a*s*.25,vx:i*2+t*(4+s*4)+Z(1),vy:Z(.8),vz:o*2+a*(4+s*4)+Z(1),size:.55-s*.05,grow:1.6,life:.12+Math.random()*.1,color:ab,gravity:0,drag:4}),this.particles.spawn({look:X.Smoke,x:n,y:e.y,z:r,vx:i+t*(2+s*2.2)+Z(1),vy:.7+Z(.5),vz:o+a*(2+s*2.2)+Z(1),size:.35,grow:1.5,life:.7+Math.random()*.5,alpha:.32,color:cb,gravity:-.4,drag:2.4});this.flash(n,e.y,r,160);break}case`shotSplash`:this.burst(n,r,.55,1.6,10,0,0,.2),this.addRing(n,r,.3,3,.6,.8),this.foam.stamp(n,r,1.6,.6);break;case`shotBlocked`:if(this.explosion(n,e.y-.4,r,.45),this.world.pieces.some(e=>(e.kind===`berg`||e.kind===`wall`)&&Math.hypot(e.o.x-n,e.o.z-r)<(e.o.kind===`circle`?e.o.r:0)+2))for(let t=0;t<26;t++)this.particles.spawn({look:t%4?X.Spray:X.Mist,x:n,y:e.y,z:r,vx:Z(8),vy:1+Math.random()*7,vz:Z(8),size:t%4?.2+Math.random()*.4:1.4,grow:t%4?0:2,life:1+Math.random()*.5,alpha:t%4?1:.45,color:ub,gravity:t%4?11:2,floor:0});break;case`hit`:e.cause===`cannon`?this.explosion(n,e.y+.9,r,.6):(e.cause===`ram`||e.cause===`surfacing`)&&this.sparks(n,e.y+.8,r,26,11);break;case`protected`:for(let t=0;t<14;t++)this.particles.spawn({look:X.Spark,x:n,y:e.y+1,z:r,vx:Z(8),vy:Z(8),vz:Z(8),size:.05,life:.3,color:ib,gravity:0});break;case`ram`:this.burst(n,r,.4+Math.min(1,e.impact/25),5,6),this.sparks(n,c()+.9,r,a(e.impact*1.6,6,45),6+e.impact*.3);break;case`explode`:{let t=e.kind===`torpedo`?1.35:e.kind===`mortar`?e.small?1.1:1.8:1.15,i=c();this.burst(n,r,2.2,5,17,0,0,.8),this.explosion(n,i,r,t),this.addRing(n,r,1,11,.7),this.addRing(n,r,.5,6,.9,.9),this.foam.stamp(n,r,6,.95);break}case`break`:e.kind===`floe`?this.crack(n,r):e.kind===`berg`||e.kind===`wall`?this.icefall(n,r,e.kind):e.kind===`barge`?(this.burst(n,r,2.4,7,15),this.explosion(n,c()+.6,r,2.2),this.addRing(n,r,1,this.world.config.breaks.barge.blast.radius,.7),this.foam.stamp(n,r,6,.7)):e.kind===`pier`?this.dropPier(n,r):e.kind===`container`?(this.burst(n,r,.7,3,5),this.addRing(n,r,1,6,.9,.6)):this.blowRig(n,r);break;case`fuse`:if(e.kind===`berg`||e.kind===`wall`){let{o:t}=this.world.pieces.find(t=>t.id===e.piece);for(let e=0;e<6;e++)this.later.push({left:e*.14,act:()=>this.crumbs(t,14)})}e.kind===`pier`&&(this.dust(n,2.6,r,9,22),this.addRing(n,r,4,11,.8,.5));break;case`crash`:this.burst(n,r,2.2,7,12,0,0,2.4),this.addRing(n,r,2,10,.8),this.foam.stamp(n,r,5,.9);break;case`gunFire`:{let t=Math.atan2(e.toX-n,e.toZ-r),i=n+Math.sin(t)*7.8,a=r+Math.cos(t)*7.8;for(let e=0;e<12;e++)this.particles.spawn({look:e<6?X.Fire:X.Smoke,x:i,y:10.6,z:a,vx:Math.sin(t)*(4+e*2)+Z(1.5),vy:1+Z(1),vz:Math.cos(t)*(4+e*2)+Z(1.5),size:e<6?1.1:.9,grow:2.6,life:e<6?.18:1.3,alpha:e<6?1:.45,color:e<6?ab:cb,gravity:-.3,drag:2.4});this.flash(i,10,a,1400);break}case`supplyDrop`:this.burst(n,r,1.2,4,8),this.addRing(n,r,1,7,.8,.9);break;case`supplySunk`:this.explosion(n,4,r,3),this.addRing(n,r,2,18,1);for(let e=0;e<5;e++)this.later.push({left:.4+e*.6,act:()=>{let e=n+Z(6),t=r+Z(6);this.explosion(e,3,t,1.4+Math.random()),this.burst(e,t,1.2,5,9)}});break;case`barrage`:for(let e=0;e<7;e++)this.later.push({left:e*.18,act:()=>{for(let e=0;e<4;e++)this.particles.spawn({look:e?X.Smoke:X.Fire,x:n+Z(.6),y:s+2,z:r+Z(.6),vx:Z(2),vy:e?1:6,vz:Z(2),size:.7,grow:2,life:e?1:.2,alpha:e?.4:1,color:e?cb:ab,gravity:0,drag:2});this.flash(n,s+2,r,240)}});break;case`mend`:this.addRing(n,r,1,6,.9,.6);break;case`harpoonFire`:for(let t=0;t<6;t++)this.particles.spawn({look:X.Smoke,x:n,y:s+1.3,z:r,vx:i+Math.sin(e.heading)*(3+t)+Z(1),vy:.6+Z(.4),vz:o+Math.cos(e.heading)*(3+t)+Z(1),size:.25,grow:1.1,life:.6,alpha:.35,color:cb,gravity:-.4,drag:2.5});break;case`harpoonHit`:case`harpoonSnap`:this.sparks(n,s+1,r,18,9);break;case`shieldUp`:this.addRing(n,r,1.5,6,.5,.8);for(let e=0;e<26;e++){let e=Math.random()*6.283;this.particles.spawn({look:X.Spark,x:n+Math.sin(e)*2.6,y:s+Math.random()*2,z:r+Math.cos(e)*2.6,vx:i,vy:2+Math.random()*5,vz:o,size:.05,life:.5,color:ib,gravity:0})}break;case`shockwave`:{let e=this.world.config.combat.shockwave.radius;for(let[t,i,a]of[[1,.5,1],[.5,.7,.9],[.2,.95,.6]])this.addRing(n,r,t,e,i,a);for(let e=0;e<90;e++){let t=e/90*6.283,i=Math.sin(t),a=Math.cos(t);this.particles.spawn({look:X.Spray,x:n+i*2,y:c()+.2,z:r+a*2,vx:i*(24+Z(4)),vy:4+Math.random()*4,vz:a*(24+Z(4)),size:.5+Math.random()*.5,grow:2,life:.6+Math.random()*.2,alpha:.85,drag:1.2,floor:c()}),e%3==0&&this.particles.spawn({look:X.Spark,x:n,y:s+1,z:r,vx:i*34,vy:1+Math.random()*3,vz:a*34,size:.07,life:.4,color:ib,gravity:2})}this.foam.stamp(n,r,e*.8,.6);break}case`mortarFire`:for(let e=0;e<8;e++)this.particles.spawn({look:e<3?X.Fire:X.Smoke,x:n,y:s+2,z:r,vx:i+Z(1.5),vy:7+e*2,vz:o+Z(1.5),size:.5,grow:2,life:e<3?.2:.9,alpha:e<3?1:.4,color:e<3?ab:cb,gravity:0,drag:2.6});this.flash(n,s+2,r,260);break;case`thrown`:this.burst(n,r,2.4,9,13,i,o),this.foam.stamp(n,r,6,.95);break;case`sink`:this.explosion(n,s+.4,r,1.9),this.burst(n,r,1.6,7,11),this.addRing(n,r,1.5,13,.9),this.foam.stamp(n,r,7,.9);for(let e=0;e<26;e++)this.particles.spawn({look:X.Smoke,x:n,y:s+1,z:r,vx:Z(9),vy:5+Math.random()*9,vz:Z(9),size:.1+Math.random()*.12,life:1.6,color:sb,alpha:1,gravity:15,drag:.2,floor:c()});break;case`respawn`:this.trails.delete(e.boat),this.burst(n,r,.8,4,6),this.addRing(n,r,1,7,.8);break;case`pickup`:this.burst(n,r,.5,4,5,i,o),this.addRing(n,r,.8,4.5,.4,.8);break;case`crateBack`:this.burst(n,r,.5,2.5,6),this.addRing(n,r,.5,4,.7,.8);break;case`torpedoFire`:this.burst(n,r,.7,2.5,5,Math.sin(e.heading)*10,Math.cos(e.heading)*10,.5);break;case`mineDrop`:this.burst(n,r,.35,1.5,5,0,0,.4),this.addRing(n,r,.4,2.5,.5,.7)}}wake(e,t,n,r,i){let a=e.x-t.x,o=e.z-t.z,s=Math.hypot(a,o);if(t.x=e.x,t.z=e.z,e.airborne||F(e)||s>12)return;let c=Math.sin(e.heading),l=Math.cos(e.heading),u=Math.min(1.3,Math.abs(n)/24.5),d=i>.6?.6:1.2,f=d/.6,p=d-t.carry;for(;p<=s;p+=d){let t=s-p,n=e.x-a/s*t,r=e.z-o/s*t,d=(e,t,i,a)=>this.foam.stamp(n+c*e+l*t,r+l*e-c*t,i,a*f);d(-3.7,0,1.25,.13*u+(e.boostTime>0?.14:0));let m=e.drifting?1.7:1.35,h=(.05+.15*u)*(e.drifting?1.8:1);if(d(-1.2,m,.7,h),d(-1.2,-m,.7,h),!(u<.2||i<.45||this.ripples.length>520))for(let e of[-1,1]){let t=e*(1.6+1.6*u);this.ripples.push({x:n+c*.6+l*e*1.3,z:r+l*.6-c*e*1.3,vx:l*t,vz:-c*t,age:0,strength:u*f})}}t.carry=s-(p-d);for(let[t,n]of[[3,0],[1.2,1.3],[1.2,-1.3],[-1.8,1.4],[-1.8,-1.4],[-3.6,0]])this.foam.stamp(e.x+c*t+l*n,e.z+l*t-c*n,.8,.45*r)}update(e,t,n,r){let{dive:i}=this.world.config,o=e.boats.find(e=>e.id===t);for(let t of e.boats){if(t.sunk||t.divePhase!==`surfacing`)continue;let e=i.foamWarningTime>0?t.phaseTime/i.foamWarningTime:1;this.water.ring(t.x,t.z,4.2-e*1.4,1),this.water.ring(t.x,t.z,2*e+.4,.95)}for(let r of e.boats){let e=r.id===t||!o?1:a(1.35-Math.hypot(r.x-o.x,r.z-o.z)/90,.12,1);this.trails.has(r.id)||this.trails.set(r.id,{x:r.x,z:r.z,carry:0,spray:Math.random()});let i=this.trails.get(r.id),s=Math.sin(r.heading),c=Math.cos(r.heading),l=r.vx*s+r.vz*c;for(r.sunk||this.wake(r,i,l,n,e),i.spray+=n*60*e;i.spray>=1;)--i.spray,r.sunk?this.burn(r,1):this.sprayTick(r,l,s,c,e)}for(let t of e.torpedoes){let e=Math.sin(t.heading),r=Math.cos(t.heading),i=this.world.seaHeightAt(t.x,t.z);this.foam.stamp(t.x-e*1.6,t.z-r*1.6,.85,7*n),Math.random()<n*50&&this.particles.spawn({look:X.Spray,x:t.x-e*1.4,y:i,z:t.z-r*1.4,vx:Z(1.2),vy:1+Math.random()*2,vz:Z(1.2),size:.25,grow:.9,life:.4,alpha:.8,floor:i})}for(let e=this.ripples.length-1;e>=0;e--){let t=this.ripples[e];t.age+=n,t.age>db?(this.ripples[e]=this.ripples[this.ripples.length-1],this.ripples.pop()):(t.x+=t.vx*n,t.z+=t.vz*n,this.foam.stamp(t.x,t.z,.75,2.4*n*t.strength*(1-t.age/db)))}for(let e=this.rings.length-1;e>=0;e--){let t=this.rings[e];t.age+=n;let r=t.age/t.life;if(r>=1){this.rings.splice(e,1);continue}let i=1-(1-r)*(1-r);this.water.ring(t.x,t.z,t.from+(t.to-t.from)*i,t.strength*(1-r))}o&&this.seaSpray(e.time,o,n);for(let e=this.later.length-1;e>=0;e--)(this.later[e].left-=n)<=0&&this.later.splice(e,1)[0].act();this.blaze(n,r.position),this.supply(e,n),this.trailsOf(e,n),this.light.intensity*=Math.exp(-11*n),this.particles.update(n,r)}seaSpray(e,t,n){let r=this.world.sea(e),{wave:i,whirlpool:a}=this.world.config.match;if(r.giant>.3){let a=t.x*r.dirZ-t.z*r.dirX;for(let o=n*190*(.6+Math.random()*.8);o>Math.random();o--){let n=a+Z(70);if(Math.abs(n-r.offset)>i.band*.85)continue;let o=r.dirX*r.front+r.dirZ*n,s=r.dirZ*r.front-r.dirX*n;if(Math.hypot(o-t.x,s-t.z)>110)continue;let c=this.world.seaHeightAt(o,s,e);this.particles.spawn({look:Math.random()<.6?X.Spray:X.Mist,x:o+Z(1.5),y:c+.2,z:s+Z(1.5),vx:r.dirX*(16+Z(5)),vy:3+Math.random()*5,vz:r.dirZ*(16+Z(5)),size:.7+Math.random()*1.1,grow:2.2,life:.8+Math.random()*.6,alpha:.65,gravity:11,floor:c-3})}}if(r.whirl>.2&&Math.hypot(r.whirlX-t.x,r.whirlZ-t.z)<130)for(let t=n*70*r.whirl;t>Math.random();t--){let t=Math.random()*6.283,n=3+Math.random()*a.radius*.6,i=r.whirlX+Math.sin(t)*n,o=r.whirlZ+Math.cos(t)*n,s=9+60/n;this.particles.spawn({look:Math.random()<.5?X.Spray:X.Mist,x:i,y:this.world.seaHeightAt(i,o,e)+.2,z:o,vx:Math.cos(t)*-s,vy:1.5+Math.random()*2.5,vz:Math.sin(t)*s,size:.5+Math.random()*.8,grow:1.6,life:.8,alpha:.4,gravity:5})}}burn(e,t){let n=Math.sin(e.heading),r=Math.cos(e.heading),i=e.x-n*2+Z(.5),a=e.z-r*2+Z(.5),o=(e.sunk?this.world.seaHeightAt(i,a):e.y)+1.1;Math.random()<t*.32&&this.particles.spawn({look:X.Smoke,x:i,y:o,z:a,vx:e.sunk?Z(.5):e.vx*.3,vy:2+Math.random()*1.6,vz:e.sunk?Z(.5):e.vz*.3,size:.4+Math.random()*.4,grow:1.3,life:1.4+Math.random(),alpha:.3+.3*t,color:sb,gravity:-.6,drag:1}),Math.random()<(t-.5)*.7&&this.particles.spawn({look:X.Fire,x:i+r*Z(.4),y:o-.2,z:a-n*Z(.4),vx:e.sunk?0:e.vx*.75,vy:1.6+Math.random(),vz:e.sunk?0:e.vz*.75,size:.4+Math.random()*.3,grow:.5,life:.3+Math.random()*.25,color:ob,gravity:-2,drag:1})}sprayTick(e,t,n,r,i){let{handling:a,dive:o,boats:s}=this.world.config,c=1+(1-i)*.7,l=(t,i,a,o,s,l,u,d,f,p={})=>this.particles.spawn({look:t,x:e.x+n*i+r*a,y:e.y+o,z:e.z+r*i-n*a,vx:e.vx*u+r*s+Z(.7),vy:l,vz:e.vz*u-n*s+Z(.7),size:d*c,life:f,floor:e.y,...p});if(F(e)){if(et(e,o))l(X.Spray,Z(2.4),Z(1.1),0,Z(.4),.8+Math.random(),.1,.22+Math.random()*.25,.5,{gravity:3}),this.foam.stamp(e.x+Z(1.5),e.z+Z(1.5),1,.13/i);else if(e.divePhase===`surfacing`){let t=Math.random()*6.28;this.foam.stamp(e.x+Math.sin(t)*2.6,e.z+Math.cos(t)*2.6,1,.16/i),l(X.Spray,Math.cos(t)*2.4,Math.sin(t)*2.4,0,0,1.5+Math.random()*2,.2,.3,.45)}return}let u=1-e.health/s[e.type].health;if(u>.5&&this.burn(e,(u-.4)/.6),u>.55&&Math.random()<(u-.5)*.035)for(let e=0;e<7;e++)l(X.Spark,-1+Z(1.5),Z(.7),1.3,Z(4),2+Math.random()*3,.8,.04,.4,{color:rb});let d=e.boostTime>0,f=(d?e.boostPower>a.boostSmall:e.driftCharge>=a.driftLargeCharge)?rb:ib;if(d){for(let e of[-.62,.62])for(let t=0;t<2;t++)l(X.Spark,-4-Math.random()*.8,e+Z(.08),.35,Z(.6),Z(.4),.62,.24+Math.random()*.12,.16+Math.random()*.1,{color:f,gravity:0,grow:.6,alpha:.7});Math.random()<.5&&l(X.Spark,-4.2,Z(.8),.4,Z(4),1+Math.random()*4,.3,.035,.6,{color:rb})}if(e.airborne){Math.random()<.7&&l(X.Spray,Z(3),Z(1),-.4,Z(1),-1,.6,.18,.5);return}let p=Math.abs(t)/24.5;for(let e of[-1,1])Math.random()<p*p*.95&&l(X.Spray,1.6+Z(.6),e*1.15,0,e*(3+Math.random()*3.5),1.6+Math.random()*2.8*p,.62,.24+Math.random()*.3,.55+Math.random()*.25,{grow:1.1,alpha:.75}),Math.random()<p*p*.3&&l(X.Mist,0,e*1.5,.2,e*3,1.2,.45,.6,.9,{grow:1.8,alpha:.16,gravity:2,drag:1.3});if(p>.3&&(l(X.Spray,-4,Z(.8),.05,Z(.9),(1.6+Math.random()*2)*(d?1.9:1),.2,.3+Math.random()*.35,.55,{grow:1.2,alpha:.6*p}),Math.random()<.4&&l(X.Mist,-4.5,Z(.8),.3,Z(1),1.4,.25,.8,1.1,{grow:2,alpha:.16*p,gravity:1.5,drag:1.2})),e.drifting){let t=e.driftDir;for(let e=0;e<3;e++)l(X.Spray,Z(3),t*1.35,0,t*(5+Math.random()*6),2.2+Math.random()*4.2,.5,.32+Math.random()*.45,.7,{grow:1.5,alpha:.85});if(Math.random()<.6&&l(X.Mist,Z(2.5),t*1.8,.3,t*6,2.4,.4,.9,1.1,{grow:2.4,alpha:.2,gravity:2,drag:1.4}),e.driftCharge>=a.driftSmallCharge)for(let e of[-.62,.62])l(X.Spark,-4,e,.35,Z(2.5),1+Math.random()*3,.45,.045,.35,{color:f})}}},pb=2048,mb=class{half;targets;camera=new n_;fadeScene=new _c;stampScene=new _c;fade;stamps;stampGeometry=new h_;count=0;constructor(e,t){this.half=e;let n=()=>new rs(t,t,{type:ir,format:hr,depthBuffer:!1,minFilter:xn,magFilter:xn});this.targets=[n(),n()],this.fade=new oh({depthTest:!1,depthWrite:!1,uniforms:{uPrev:{value:null},uDt:{value:0},uTexel:{value:1/t}},vertexShader:`varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`,fragmentShader:`
        varying vec2 vUv; uniform sampler2D uPrev; uniform float uDt, uTexel;
        void main(){
          float c = texture2D(uPrev, vUv).r;
          float n = texture2D(uPrev, vUv + vec2(uTexel, 0.)).r + texture2D(uPrev, vUv - vec2(uTexel, 0.)).r
                  + texture2D(uPrev, vUv + vec2(0., uTexel)).r + texture2D(uPrev, vUv - vec2(0., uTexel)).r;
          float v = mix(c, n * .25, clamp(uDt * 5., 0., .8));
          v = v * exp(-uDt * .55) - uDt * .04;
          gl_FragColor = vec4(clamp(v, 0., 1.3), 0., 0., 1.);
        }`});let r=new df(new Sm(2,2),this.fade);r.frustumCulled=!1,this.fadeScene.add(r),this.stamps=new tp(new Float32Array(pb*4),4),this.stamps.setUsage(_a),this.stampGeometry.setAttribute(`position`,new wl(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3)),this.stampGeometry.setIndex([0,1,2,0,2,3]),this.stampGeometry.setAttribute(`aStamp`,this.stamps);let i=new df(this.stampGeometry,new oh({depthTest:!1,depthWrite:!1,transparent:!0,blending:5,blendSrc:201,blendDst:201,side:2,uniforms:{uHalf:{value:e}},vertexShader:`attribute vec4 aStamp; uniform float uHalf; varying vec2 vP; varying float vS;
          void main(){ vP = position.xy; vS = aStamp.w; gl_Position = vec4((aStamp.xy + position.xy * aStamp.z) / uHalf, 0., 1.); }`,fragmentShader:`varying vec2 vP; varying float vS;
          void main(){ float d = length(vP); gl_FragColor = vec4(vS * smoothstep(1., .25, d), 0., 0., 0.); }`}));i.frustumCulled=!1,this.stampScene.add(i)}get texture(){return this.targets[0].texture}stamp(e,t,n,r){this.count>=pb||this.stamps.setXYZW(this.count++,e,t,n,r)}update(e,t){let[n,r]=this.targets;this.fade.uniforms.uPrev.value=n.texture,this.fade.uniforms.uDt.value=t;let i=e.autoClear;e.autoClear=!1,e.setRenderTarget(r),e.render(this.fadeScene,this.camera),this.count&&(this.stamps.needsUpdate=!0,this.stampGeometry.instanceCount=this.count,e.render(this.stampScene,this.camera)),e.setRenderTarget(null),e.autoClear=i,this.count=0,this.targets=[r,n]}},hb=`varying vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`,gb=(e,t)=>new oh({depthTest:!1,depthWrite:!1,uniforms:e,vertexShader:hb,fragmentShader:t}),_b=class{renderer;scene;camera;picture=new rs(4,4,{type:ir,samples:2,depthTexture:new fm(4,4,rr)});glows=[4,8,16].map(e=>({shrink:e,a:new rs(4,4,{type:ir,depthBuffer:!1}),b:new rs(4,4,{type:ir,depthBuffer:!1})}));screen=new df(new Sm(2,2));stage=new _c;eye=new n_;rich=!0;bright=gb({uFrom:{value:null},uTexel:{value:new H},uCut:{value:1.1}},`
    varying vec2 vUv; uniform sampler2D uFrom; uniform vec2 uTexel; uniform float uCut;
    vec3 pick(vec2 o){ vec3 c = min(texture2D(uFrom, vUv + o * uTexel).rgb, vec3(24.)); float l = max(c.r, max(c.g, c.b)); return c * max(l - uCut, 0.) / max(l, .001); }
    void main(){ gl_FragColor = vec4((pick(vec2(-1., -1.)) + pick(vec2(1., -1.)) + pick(vec2(-1., 1.)) + pick(vec2(1., 1.))) * .25, 1.); }`);blur=gb({uFrom:{value:null},uStep:{value:new H}},`
    varying vec2 vUv; uniform sampler2D uFrom; uniform vec2 uStep;
    void main(){
      vec3 c = texture2D(uFrom, vUv).rgb * .227;
      c += (texture2D(uFrom, vUv + uStep * 1.385).rgb + texture2D(uFrom, vUv - uStep * 1.385).rgb) * .316;
      c += (texture2D(uFrom, vUv + uStep * 3.231).rgb + texture2D(uFrom, vUv - uStep * 3.231).rgb) * .0703;
      gl_FragColor = vec4(c, 1.);
    }`);grade=gb({uPicture:{value:null},uGlow0:{value:null},uGlow1:{value:null},uGlow2:{value:null},uGlowPower:{value:.3},uTime:{value:0},uRush:{value:0},uUnder:{value:0}},`
    varying vec2 vUv; uniform sampler2D uPicture, uGlow0, uGlow1, uGlow2; uniform float uTime, uRush, uUnder, uGlowPower;
    vec3 film(vec3 x){ return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
    void main(){
      vec2 c = vUv - .5; float r = dot(c, c);
      vec3 col = vec3(0.);
      if (uRush > .01) {
        // Edges smear outwards during a boost.
        for (int i = 0; i < 6; i++) col += texture2D(uPicture, .5 + c * (1. - float(i) * .012 * uRush * smoothstep(.02, .4, r))).rgb;
        col /= 6.;
      } else col = texture2D(uPicture, vUv).rgb;
      if (uGlowPower > 0.) col += (texture2D(uGlow0, vUv).rgb * .4 + texture2D(uGlow1, vUv).rgb * .35 + texture2D(uGlow2, vUv).rgb * .35) * uGlowPower;
      col = mix(col, col * vec3(.34, .62, .80) + vec3(0., .006, .012), uUnder * smoothstep(-.12, .36, r));
      col *= 1. - smoothstep(.12, .62, r) * (.42 + uUnder * .4);
      col = film(col * 1.12);
      // Cool shadows, warm highlights
      float l = dot(col, vec3(.3, .59, .11));
      col = mix(col, col * vec3(.92, .98, 1.10), (1. - l) * .55);
      col = mix(vec3(l), col, 1.06);
      col = pow(col, vec3(1. / 2.2));
      col += (fract(sin(dot(vUv * 917. + fract(uTime) * 13., vec2(12.9898, 78.233))) * 43758.5453) - .5) * .018;
      gl_FragColor = vec4(col, 1.);
    }`);constructor(e,t,n){this.renderer=e,this.scene=t,this.camera=n,this.screen.frustumCulled=!1,this.stage.add(this.screen)}resize(e,t,n,r){let i=Math.round(e*n),a=Math.round(t*n);this.rich=r,this.picture.setSize(i,a);for(let e of this.glows)for(let t of[e.a,e.b])t.setSize(Math.max(1,Math.round(i/e.shrink)),Math.max(1,Math.round(a/e.shrink)))}draw(e,t){this.screen.material=e,this.renderer.setRenderTarget(t),this.renderer.render(this.stage,this.eye)}render(e,t,n,r){if(this.renderer.setRenderTarget(this.picture),this.renderer.render(this.scene,this.camera),this.rich){let e=this.picture;for(let{a:t,b:n}of this.glows)this.bright.uniforms.uCut.value=e===this.picture?1.1:0,this.bright.uniforms.uFrom.value=e.texture,this.bright.uniforms.uTexel.value.set(1/e.width,1/e.height),this.draw(this.bright,t),this.blur.uniforms.uFrom.value=t.texture,this.blur.uniforms.uStep.value.set(1/t.width,0),this.draw(this.blur,n),this.blur.uniforms.uFrom.value=n.texture,this.blur.uniforms.uStep.value.set(0,1/t.height),this.draw(this.blur,t),e=t}let i=this.grade.uniforms;i.uPicture.value=this.picture.texture,this.glows.forEach((e,t)=>i[`uGlow${t}`].value=e.a.texture),i.uGlowPower.value=this.rich?.32:0,i.uTime.value=e,i.uRush.value+=(n-i.uRush.value)*(1-Math.exp(-6*t)),i.uUnder.value+=(r-i.uUnder.value)*(1-Math.exp(-7*t)),this.draw(this.grade,null)}},vb=()=>{let e=e=>h3(`container_side`,{color:e,metalness:.2});return{hull:h3(`painted_steel`,{color:`#2f4356`,metalness:.25}),red:h3(`painted_steel`,{color:`#74281d`,metalness:.25}),deck:h3(`painted_steel`,{color:`#6a4434`,metalness:.25}),white:h3(`painted_steel`,{color:`#bdb7a8`,metalness:.1}),dark:m3(new ch({color:`#1b1e22`,metalness:.4,roughness:.6})),glass:m3(new ch({color:`#070b10`,metalness:.9,roughness:.12})),lamp:m3(g3(`#ffc27a`,7)),boxA:e(`#93432a`),boxB:e(`#34536e`),boxC:e(`#8e908c`),boxD:e(`#4b6251`)}};function yb(e=`cargo`){let t=vb(),n=e===`wreck`;if(e===`tanker`)for(let[e,n]of[[t.hull,`#23262b`],[t.deck,`#7c3323`]])e.color.set(n);if(e===`icebreaker`)for(let[e,n]of[[t.hull,`#96301f`],[t.red,`#1c2126`],[t.deck,`#4f5b56`],[t.white,`#c9c4b6`]])e.color.set(n);if(e===`supply`)for(let[e,n]of[[t.hull,`#56616a`],[t.red,`#b4581c`],[t.deck,`#3c4448`],[t.white,`#c4c0b2`]])e.color.set(n);if(n)for(let[e,n]of[[t.hull,`#2c363d`],[t.white,`#7c766a`],[t.deck,`#3d2c24`]])e.color.set(n);let r=new S3(6),i=(e,t,n,r,i,a)=>({z:e,points:[[t*r,i],[t*(r+(1-r)*.6),(i+a)/2],[t,a]].map(([e,t])=>[e,Math.min(t,n)])}),a=[[-31,3.7,6.6,.8],[-27,4.9,6.4,.94],[-10,5.2,6,.98],[12,5.2,6,.98],[21,4.4,6.5,.8],[27,2.4,7.4,.5],[31.5,.12,8.2,.3]],o=x3(a.map(([e,t,n,r])=>i(e,t,n,r,1,n)));r.add(`hull`,o.hull).add(`deck`,o.deck),r.add(`red`,x3(a.map(([e,t,,n])=>i(e-(e>25?1.2:0),t*n,9,.86,-3.4,1.02))).hull);let s=n?2:4;for(let e=0;e<s;e++)r.box(`white`,[8.8-e*.5,2.5,8-e*.8],{at:[0,7.7+e*2.6,-22.5-e*.2]}),r.box(`glass`,[8.9-e*.5,e===s-1?1.1:.65,7-e*.8],{at:[0,8+e*2.6,-22.4-e*.2]}),r.box(`glass`,[7-e*.4,e===s-1?1.1:.65,8.1-e*.8],{at:[0,8+e*2.6,-22.5-e*.2]});if(!n){r.box(`white`,[11,.3,4],{at:[0,16.7,-22]}),r.add(`hull`,b3({x:1.4,z0:-1.8,z1:1.8,y:0},{x:1.1,z0:-1.7,z1:1,y:5}),{at:[0,14.5,-27.4]}),r.tube(`dark`,.35,1.4,{at:[0,20,-27.6]}),r.tube(`dark`,.13,8,{at:[0,21.5,-22.5]},8),r.box(`dark`,[4,.16,.16],{at:[0,23,-22.5]}),r.box(`lamp`,[.3,.3,.3],{at:[0,25.6,-22.5]});for(let e of[-1,1])for(let t of[-19,-9,4,16])r.box(`lamp`,[.25,.25,.25],{at:[e*4.9,7.2,t]})}if(e===`cargo`){let e=l(33),t=[`boxA`,`boxB`,`boxC`,`boxD`];for(let n of[-13.5,-6.9,7.3,13.9])for(let i=-1;i<=1;i++){let a=1+Math.floor(e()*3),o=i&&n!==-13.5?1:a;for(let a=0;a<o;a++)r.box(t[Math.floor(e()*4)],[2.44,2.6,6.1],{at:[i*2.7,7.5+a*2.65,n]})}}if(e===`tanker`){for(let e of[-1.1,-.35,.4,1.15])r.tube(e===.4?`red`:`white`,.2,44,{at:[e,7.5,1],turn:[Math.PI/2,0,0]},8);for(let e=-14;e<=22;e+=6){r.box(`dark`,[3.4,.25,.3],{at:[0,7.1,e]});for(let t of[-1,1])r.tube(`dark`,.7,1,{at:[t*3.2,6.9,e+2.6]},14).box(`white`,[.12,1.1,.12],{at:[t*4.6,7.2,e]})}for(let e of[-4.4,-2.6,2.6,4.4])r.tube(`red`,.24,1.6,{at:[e,7.8,8]},8);r.box(`white`,[9.6,.35,1.4],{at:[0,8.4,8]})}e===`icebreaker`&&(r.box(`white`,[7.4,3.6,13],{at:[0,8.2,-10]}).box(`glass`,[7.5,.7,11.6],{at:[0,8.7,-10]}),r.tube(`white`,5,.3,{at:[0,8,20]},28).tube(`dark`,5.1,.12,{at:[0,7.9,20]},28),r.tube(`white`,.18,13,{at:[0,16.4,-8]},8,.1),r.add(`white`,new wm(1.7,16,10),{at:[2,11.4,-13]},!0));for(let t of e===`cargo`?[.4,19.5]:e===`tanker`||e===`supply`?[]:e===`icebreaker`?[7]:[2]){r.tube(`white`,.75,7,{at:[0,9.6,t]},14,.6),r.box(`white`,[2,1.8,2.2],{at:[0,13.6,t]});for(let e of[-.45,.45])r.box(`dark`,[.22,.34,11],{at:[e,15.2,t+(t>10?-5.4:5.4)],turn:[(t>10?1:-1)*.2,0,0]})}for(let e of[-1,1])r.box(`hull`,[.12,1.1,42],{at:[e*5.1,6.6,-4]});return r.build(t)}var bb=()=>({stone:h3(`concrete_wall_008`,{color:`#a29b8d`,metalness:0}),dark:m3(new ch({color:`#0d0f12`,roughness:.8})),steel:m3(new ch({color:`#6b6f70`,metalness:.35,roughness:.6})),red:h3(`concrete_wall_008`,{color:`#8c2f22`,metalness:0}),white:h3(`concrete_wall_008`,{color:`#cbc4b4`,metalness:0}),lamp:m3(g3(`#ffb765`,9)),boxA:h3(`container_side`,{color:`#93432a`,metalness:.2}),boxB:h3(`container_side`,{color:`#34536e`,metalness:.2}),boxC:h3(`container_side`,{color:`#8e908c`,metalness:.2})});function xb(e){let t=new cc;t.position.y=e;let n=new _m(7,.5,95,24,1,!0).translate(0,47.5,0).rotateX(Math.PI/2),r=new oh({transparent:!0,depthWrite:!1,side:2,blending:2,vertexShader:`varying float vZ; varying vec3 vN; varying vec3 vV; void main(){ vZ = position.z / 95.; vec4 v = modelViewMatrix * vec4(position, 1.); vV = -v.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * v; }`,uniforms:{uNight:C6.uNight},fragmentShader:`varying float vZ; varying vec3 vN; varying vec3 vV; uniform float uNight;
      void main(){ float edge = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0., 1.), 2.2); gl_FragColor = vec4(vec3(1., .82, .52) * edge * pow(max(1. - vZ, 0.), 1.8 - uNight * .5) * (.30 + uNight * .10), 1.); }`});for(let e of[0,Math.PI]){let i=new df(n,r),a=new cc;i.renderOrder=6,a.rotation.y=e,a.add(i),t.add(a)}return t}function Sb(){let e=bb(),t=new S3(5),n=new S3(5);t.add(`steel`,b3({x:1.6,z0:-1.9,z1:1.8,y:0},{x:1.1,z0:-1.5,z1:.8,y:2.1})),t.box(`dark`,[.9,1,.3],{at:[0,1.45,1.35]}).box(`steel`,[.5,.5,.7],{at:[.6,2.2,-.4]});for(let e of[-.38,.38])n.tube(`steel`,.24,6.4,{at:[e,1.55,4.2],turn:[Math.PI/2-.1,0,0]},12,.17),n.tube(`dark`,.25,.8,{at:[e,1.86,7.2],turn:[Math.PI/2-.1,0,0]},12);let r=t.build(e),i=n.build(e);return r.add(i),r.traverse(e=>{e.castShadow=!1}),{turret:r,barrel:i}}function Cb(e){let t=new Map,n=new Map,r=e.clone();return wb(e,r,function(e,r){t.set(r,e),n.set(e,r)}),r.traverse(function(e){if(!e.isSkinnedMesh)return;let r=t.get(e),i=r.skeleton.bones;e.skeleton=r.skeleton.clone(),e.bindMatrix.copy(r.bindMatrix),e.skeleton.bones=i.map(function(e){return n.get(e)}),e.bind(e.skeleton,e.bindMatrix)}),r}function wb(e,t,n){n(e,t);for(let r=0;r<e.children.length;r++)wb(e.children[r],t.children[r],n)}var Tb=class extends fg{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new i8(e)}),this.register(function(e){return new a8(e)}),this.register(function(e){return new o8(e)}),this.register(function(e){return new h8(e)}),this.register(function(e){return new g8(e)}),this.register(function(e){return new _8(e)}),this.register(function(e){return new c8(e)}),this.register(function(e){return new l8(e)}),this.register(function(e){return new u8(e)}),this.register(function(e){return new d8(e)}),this.register(function(e){return new r8(e)}),this.register(function(e){return new f8(e)}),this.register(function(e){return new s8(e)}),this.register(function(e){return new m8(e)}),this.register(function(e){return new p8(e)}),this.register(function(e){return new t8(e)}),this.register(function(e){return new v8(e,Q.EXT_MESHOPT_COMPRESSION)}),this.register(function(e){return new v8(e,Q.KHR_MESHOPT_COMPRESSION)}),this.register(function(e){return new y8(e)})}load(e,t,n,r){let i=this,a;if(this.resourcePath!==``)a=this.resourcePath;else if(this.path!==``){let t=m_.extractUrlBase(e);a=m_.resolveURL(t,this.path)}else a=m_.extractUrlBase(e);this.manager.itemStart(e);let o=function(t){r?r(t):console.error(t),i.manager.itemError(e),i.manager.itemEnd(e)},s=new hg(this.manager);s.setPriority(this.priority),s.setCache(this.cache),s.setPath(this.path),s.setResponseType(`arraybuffer`),s.setRequestHeader(this.requestHeader),s.setWithCredentials(this.withCredentials),s.load(e,function(n){try{i.parse(n,a,function(n){t(n),i.manager.itemEnd(e)},o)}catch(e){o(e)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,r){let i,a={},o={},s=new TextDecoder;if(typeof e==`string`)i=JSON.parse(e);else if(e instanceof ArrayBuffer){if(s.decode(new Uint8Array(e,0,4))===b8){try{a[Q.KHR_BINARY_GLTF]=new C8(e)}catch(e){r&&r(e);return}i=JSON.parse(a[Q.KHR_BINARY_GLTF].content)}else i=JSON.parse(s.decode(e))}else i=e;if(i.asset===void 0||i.asset.version[0]<2){r&&r(Error(`THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.`));return}let c=new bx(i,{path:t||this.resourcePath||``,crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let e=0;e<this.pluginCallbacks.length;e++){let t=this.pluginCallbacks[e](c);t.name||console.error(`THREE.GLTFLoader: Invalid plugin found: missing name`),o[t.name]=t,a[t.name]=!0}if(i.extensionsUsed)for(let e=0;e<i.extensionsUsed.length;++e){let t=i.extensionsUsed[e],n=i.extensionsRequired||[];switch(t){case Q.KHR_MATERIALS_UNLIT:a[t]=new n8;break;case Q.KHR_DRACO_MESH_COMPRESSION:a[t]=new w8(i,this.dracoLoader);break;case Q.KHR_TEXTURE_TRANSFORM:a[t]=new T8;break;case Q.KHR_MESH_QUANTIZATION:a[t]=new E8;break;default:n.indexOf(t)>=0&&o[t]===void 0&&console.warn(`THREE.GLTFLoader: Unknown extension "`+t+`".`)}}c.setExtensions(a),c.setPlugins(o),c.parse(n,r)}parseAsync(e,t){let n=this;return new Promise(function(r,i){n.parse(e,t,r,i)})}};function Eb(){let e={};return{get:function(t){return e[t]},add:function(t,n){e[t]=n},remove:function(t){delete e[t]},removeAll:function(){e={}}}}function e8(e,t,n){let r=e.json.materials[t];return r.extensions&&r.extensions[n]?r.extensions[n]:null}var Q={KHR_BINARY_GLTF:`KHR_binary_glTF`,KHR_DRACO_MESH_COMPRESSION:`KHR_draco_mesh_compression`,KHR_LIGHTS_PUNCTUAL:`KHR_lights_punctual`,KHR_MATERIALS_CLEARCOAT:`KHR_materials_clearcoat`,KHR_MATERIALS_DIFFUSE_ROUGHNESS:`KHR_materials_diffuse_roughness`,KHR_MATERIALS_DISPERSION:`KHR_materials_dispersion`,KHR_MATERIALS_IOR:`KHR_materials_ior`,KHR_MATERIALS_SHEEN:`KHR_materials_sheen`,KHR_MATERIALS_SPECULAR:`KHR_materials_specular`,KHR_MATERIALS_TRANSMISSION:`KHR_materials_transmission`,KHR_MATERIALS_IRIDESCENCE:`KHR_materials_iridescence`,KHR_MATERIALS_ANISOTROPY:`KHR_materials_anisotropy`,KHR_MATERIALS_UNLIT:`KHR_materials_unlit`,KHR_MATERIALS_VOLUME:`KHR_materials_volume`,KHR_TEXTURE_BASISU:`KHR_texture_basisu`,KHR_TEXTURE_TRANSFORM:`KHR_texture_transform`,KHR_MESH_QUANTIZATION:`KHR_mesh_quantization`,KHR_MATERIALS_EMISSIVE_STRENGTH:`KHR_materials_emissive_strength`,EXT_MATERIALS_BUMP:`EXT_materials_bump`,EXT_TEXTURE_WEBP:`EXT_texture_webp`,EXT_TEXTURE_AVIF:`EXT_texture_avif`,EXT_MESHOPT_COMPRESSION:`EXT_meshopt_compression`,KHR_MESHOPT_COMPRESSION:`KHR_meshopt_compression`,EXT_MESH_GPU_INSTANCING:`EXT_mesh_gpu_instancing`},t8=class{constructor(e){this.parser=e,this.name=Q.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n=`light:`+e,r=t.cache.get(n);if(r)return r;let i=t.json,a=((i.extensions&&i.extensions[this.name]||{}).lights||[])[e],o,s=new q(0xffffff);a.color!==void 0&&s.setRGB(a.color[0],a.color[1],a.color[2],fa);let c=a.range===void 0?0:a.range;switch(a.type){case`directional`:(o=new p_(s)).target.position.set(0,0,-1),o.add(o.target);break;case`point`:o=new u_(s),o.distance=c;break;case`spot`:o=new c_(s),o.distance=c,a.spot=a.spot||{},a.spot.innerConeAngle=a.spot.innerConeAngle===void 0?0:a.spot.innerConeAngle,a.spot.outerConeAngle=a.spot.outerConeAngle===void 0?Math.PI/4:a.spot.outerConeAngle,o.angle=a.spot.outerConeAngle,o.penumbra=1-a.spot.innerConeAngle/a.spot.outerConeAngle,o.target.position.set(0,0,-1),o.add(o.target);break;default:throw Error(`THREE.GLTFLoader: Unexpected light type: `+a.type)}return o.position.set(0,0,0),mx(o,a),a.intensity!==void 0&&(o.intensity=a.intensity),o.name=t.createUniqueName(a.name||`light_`+e),r=Promise.resolve(o),t.cache.add(n,r),r}getDependency(e,t){if(e===`light`)return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],i=(r.extensions&&r.extensions[this.name]||{}).light;return i===void 0?null:this._loadLight(i).then(function(e){return n._getNodeRef(t.cache,i,e)})}},n8=class{constructor(){this.name=Q.KHR_MATERIALS_UNLIT}getMaterialType(){return yd}extendParams(e,t,n){let r=[];e.color=new q(1,1,1),e.opacity=1;let i=t.pbrMetallicRoughness;if(i){if(Array.isArray(i.baseColorFactor)){let t=i.baseColorFactor;e.color.setRGB(t[0],t[1],t[2],fa),e.opacity=t[3]}i.baseColorTexture!==void 0&&r.push(n.assignTexture(e,`map`,i.baseColorTexture,da))}return Promise.all(r)}},r8=class{constructor(e){this.parser=e,this.name=Q.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=e8(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},i8=class{constructor(e){this.parser=e,this.name=Q.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return e8(this.parser,e,this.name)===null?null:lh}extendMaterialParams(e,t){let n=e8(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatMap`,n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatRoughnessMap`,n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(t,`clearcoatNormalMap`,n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let e=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new H(e,e)}return Promise.all(r)}},a8=class{constructor(e){this.parser=e,this.name=Q.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return e8(this.parser,e,this.name)===null?null:lh}extendMaterialParams(e,t){let n=e8(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.diffuseRoughness=n.diffuseRoughnessFactor===void 0?0:n.diffuseRoughnessFactor,n.diffuseRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`diffuseRoughnessMap`,n.diffuseRoughnessTexture)),Promise.all(r)}},o8=class{constructor(e){this.parser=e,this.name=Q.KHR_MATERIALS_DISPERSION}getMaterialType(e){return e8(this.parser,e,this.name)===null?null:lh}extendMaterialParams(e,t){let n=e8(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion===void 0?0:n.dispersion),Promise.resolve()}},s8=class{constructor(e){this.parser=e,this.name=Q.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return e8(this.parser,e,this.name)===null?null:lh}extendMaterialParams(e,t){let n=e8(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceMap`,n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceThicknessMap`,n.iridescenceThicknessTexture)),Promise.all(r)}},c8=class{constructor(e){this.parser=e,this.name=Q.KHR_MATERIALS_SHEEN}getMaterialType(e){return e8(this.parser,e,this.name)===null?null:lh}extendMaterialParams(e,t){let n=e8(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(t.sheenColor=new q(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let e=n.sheenColorFactor;t.sheenColor.setRGB(e[0],e[1],e[2],fa)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenColorMap`,n.sheenColorTexture,da)),n.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenRoughnessMap`,n.sheenRoughnessTexture)),Promise.all(r)}},l8=class{constructor(e){this.parser=e,this.name=Q.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return e8(this.parser,e,this.name)===null?null:lh}extendMaterialParams(e,t){let n=e8(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(t,`transmissionMap`,n.transmissionTexture)),Promise.all(r)}},u8=class{constructor(e){this.parser=e,this.name=Q.KHR_MATERIALS_VOLUME}getMaterialType(e){return e8(this.parser,e,this.name)===null?null:lh}extendMaterialParams(e,t){let n=e8(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.thickness=n.thicknessFactor===void 0?0:n.thicknessFactor,n.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`thicknessMap`,n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let i=n.attenuationColor||[1,1,1];return t.attenuationColor=new q().setRGB(i[0],i[1],i[2],fa),Promise.all(r)}},d8=class{constructor(e){this.parser=e,this.name=Q.KHR_MATERIALS_IOR}getMaterialType(e){return e8(this.parser,e,this.name)===null?null:lh}extendMaterialParams(e,t){let n=e8(this.parser,e,this.name);return n===null||(t.ior=n.ior===void 0?1.5:n.ior,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},f8=class{constructor(e){this.parser=e,this.name=Q.KHR_MATERIALS_SPECULAR}getMaterialType(e){return e8(this.parser,e,this.name)===null?null:lh}extendMaterialParams(e,t){let n=e8(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.specularIntensity=n.specularFactor===void 0?1:n.specularFactor,n.specularTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularIntensityMap`,n.specularTexture));let i=n.specularColorFactor||[1,1,1];return t.specularColor=new q().setRGB(i[0],i[1],i[2],fa),n.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularColorMap`,n.specularColorTexture,da)),Promise.all(r)}},p8=class{constructor(e){this.parser=e,this.name=Q.EXT_MATERIALS_BUMP}getMaterialType(e){return e8(this.parser,e,this.name)===null?null:lh}extendMaterialParams(e,t){let n=e8(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.bumpScale=n.bumpFactor===void 0?1:n.bumpFactor,n.bumpTexture!==void 0&&r.push(this.parser.assignTexture(t,`bumpMap`,n.bumpTexture)),Promise.all(r)}},m8=class{constructor(e){this.parser=e,this.name=Q.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return e8(this.parser,e,this.name)===null?null:lh}extendMaterialParams(e,t){let n=e8(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(t,`anisotropyMap`,n.anisotropyTexture)),Promise.all(r)}},h8=class{constructor(e){this.parser=e,this.name=Q.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,r=n.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let i=r.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures`);return null}return t.loadTextureImage(e,i.source,a)}},g8=class{constructor(e){this.parser=e,this.name=Q.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},_8=class{constructor(e){this.parser=e,this.name=Q.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},v8=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let e=n.extensions[this.name],r=this.parser.getDependency(`buffer`,e.buffer),i=this.parser.options.meshoptDecoder;if(!i||!i.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files`);return null}return r.then(function(t){let n=e.byteOffset||0,r=e.byteLength||0,a=e.count,o=e.byteStride,s=new Uint8Array(t,n,r);return i.decodeGltfBufferAsync?i.decodeGltfBufferAsync(a,o,s,e.mode,e.filter).then(function(e){return e.buffer}):i.ready.then(function(){let t=new ArrayBuffer(a*o);return i.decodeGltfBuffer(new Uint8Array(t),a,o,s,e.mode,e.filter),t})})}return null}},y8=class{constructor(e){this.name=Q.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let r=t.meshes[n.mesh];for(let e of r.primitives)if(e.mode!==rx.TRIANGLES&&e.mode!==rx.TRIANGLE_STRIP&&e.mode!==rx.TRIANGLE_FAN&&e.mode!==void 0)return null;let i=n.extensions[this.name].attributes,a=[],o={};for(let e in i)a.push(this.parser.getDependency(`accessor`,i[e]).then(t=>(o[e]=t,o[e])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(e=>{let t=e.pop(),n=t.isGroup?t.children:[t],r=e[0].count,i=[];for(let e of n){let t=new K,n=new U,a=new fo,s=new U(1,1,1),c=new lp(e.geometry,e.material,r);for(let e=0;e<r;e++)o.TRANSLATION&&n.fromBufferAttribute(o.TRANSLATION,e),o.ROTATION&&a.fromBufferAttribute(o.ROTATION,e),o.SCALE&&s.fromBufferAttribute(o.SCALE,e),c.setMatrixAt(e,t.compose(n,a,s));let l=null;for(let e in o)if(e===`_COLOR_0`){let t=o[e];c.instanceColor=new tp(t.array,t.itemSize,t.normalized)}else if(e!==`TRANSLATION`&&e!==`ROTATION`&&e!==`SCALE`){if(l===null){let e=c.geometry;l=new mu,l.name=e.name;for(let t in e.attributes)l.setAttribute(t,e.attributes[t]);for(let t in e.morphAttributes)l.morphAttributes[t]=e.morphAttributes[t];e.index!==null&&l.setIndex(e.index),l.morphTargetsRelative=e.morphTargetsRelative;for(let t of e.groups)l.addGroup(t.start,t.count,t.materialIndex);e.boundingBox!==null&&(l.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(l.boundingSphere=e.boundingSphere.clone()),l.drawRange.start=e.drawRange.start,l.drawRange.count=e.drawRange.count,l.userData=Object.assign({},e.userData),c.geometry=l}let t=o[e];l.setAttribute(e,new tp(t.array,t.itemSize,t.normalized))}sc.prototype.copy.call(c,e),this.parser.assignFinalMaterial(c),i.push(c)}return t.isGroup?(t.clear(),t.add(...i),t):i[0]}))}},b8=`glTF`,x8=12,S8={JSON:0x4e4f534a,BIN:5130562},C8=class{constructor(e){this.name=Q.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,x8),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==b8)throw Error(`THREE.GLTFLoader: Unsupported glTF-Binary header.`);if(this.header.version<2)throw Error(`THREE.GLTFLoader: Legacy binary file detected.`);let r=this.header.length-x8,i=new DataView(e,x8),a=0;for(;a<r;){let t=i.getUint32(a,!0);a+=4;let r=i.getUint32(a,!0);if(a+=4,r===S8.JSON){let r=new Uint8Array(e,x8+a,t);this.content=n.decode(r)}else if(r===S8.BIN){let n=x8+a;this.body=e.slice(n,n+t)}a+=t}if(this.content===null)throw Error(`THREE.GLTFLoader: JSON content not found.`)}},w8=class{constructor(e,t){if(!t)throw Error(`THREE.GLTFLoader: No DRACOLoader instance provided.`);this.name=Q.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,r=this.dracoLoader,i=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},s={},c={};for(let e in a){let t=cx[e]||e.toLowerCase();o[t]=a[e]}for(let t in e.attributes){let r=cx[t]||t.toLowerCase();if(a[t]!==void 0){let i=n.accessors[e.attributes[t]];c[r]=ix[i.componentType].name,s[r]=i.normalized===!0}}return t.getDependency(`bufferView`,i).then(function(e){return new Promise(function(t,n){r.decodeDracoFile(e,function(e){for(let t in e.attributes){let n=e.attributes[t],r=s[t];r!==void 0&&(n.normalized=r)}t(e)},o,c,fa,n)})})}},T8=class{constructor(){this.name=Q.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let t=Math.cos(e.rotation),n=Math.sin(e.rotation);e.matrix.set(e.repeat.x*t,e.repeat.y*n,e.offset.x,-e.repeat.x*n,e.repeat.y*t,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},E8=class{constructor(){this.name=Q.KHR_MESH_QUANTIZATION}},ex=class extends gh{constructor(e,t,n,r){super(e,t,n,r)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r*3+r;for(let e=0;e!==r;e++)t[e]=n[i+e];return t}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=o*2,c=o*3,l=r-t,u=(n-t)/l,d=u*u,f=d*u,p=e*c,m=p-c,h=-2*f+3*d,g=f-d,_=1-h,v=g-d+u;for(let e=0;e!==o;e++){let t=a[m+e+o],n=a[m+e+s]*l,r=a[p+e+o],c=a[p+e]*l;i[e]=_*t+v*n+h*r+g*c}return i}},tx=new fo,nx=class extends ex{interpolate_(e,t,n,r){let i=super.interpolate_(e,t,n,r);return tx.fromArray(i).normalize().toArray(i),i}},rx={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},ix={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},ax={9728:vn,9729:xn,9984:yn,9985:Sn,9986:bn,9987:Cn},ox={33071:gn,33648:_n,10497:hn},sx={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},cx={POSITION:`position`,NORMAL:`normal`,TANGENT:`tangent`,TEXCOORD_0:`uv`,TEXCOORD_1:`uv1`,TEXCOORD_2:`uv2`,TEXCOORD_3:`uv3`,COLOR_0:`color`,WEIGHTS_0:`skinWeight`,JOINTS_0:`skinIndex`},lx={scale:`scale`,translation:`position`,rotation:`quaternion`,weights:`morphTargetInfluences`},ux={CUBICSPLINE:void 0,LINEAR:ra,STEP:na},dx={OPAQUE:`OPAQUE`,MASK:`MASK`,BLEND:`BLEND`};function fx(e){return e.DefaultMaterial===void 0&&(e.DefaultMaterial=new ch({color:0xffffff,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:0})),e.DefaultMaterial}function px(e,t,n){for(let r in n.extensions)e[r]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[r]=n.extensions[r])}function mx(e,t){t.extras!==void 0&&(typeof t.extras==`object`?Object.assign(e.userData,t.extras):console.warn(`THREE.GLTFLoader: Ignoring primitive type .extras, `+t.extras))}function hx(e,t){if(e.updateMorphTargets(),t.weights!==void 0)for(let n=0,r=t.weights.length;n<r;n++)e.morphTargetInfluences[n]=t.weights[n];if(t.extras&&Array.isArray(t.extras.targetNames)){let n=t.extras.targetNames;if(e.morphTargetInfluences.length===n.length){e.morphTargetDictionary={};for(let t=0,r=n.length;t<r;t++)e.morphTargetDictionary[n[t]]=t}else console.warn(`THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.`)}}function gx(e){let t,n=e.extensions&&e.extensions[Q.KHR_DRACO_MESH_COMPRESSION];if(t=n?`draco:`+n.bufferView+`:`+n.indices+`:`+_x(n.attributes):e.indices+`:`+_x(e.attributes)+`:`+e.mode,e.targets!==void 0)for(let n=0,r=e.targets.length;n<r;n++)t+=`:`+_x(e.targets[n]);return t}function _x(e){let t=``,n=Object.keys(e).sort();for(let r=0,i=n.length;r<i;r++)t+=n[r]+`:`+e[n[r]]+`;`;return t}function vx(e){switch(e){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw Error(`THREE.GLTFLoader: Unsupported normalized accessor component type.`)}}var yx=new K,bx=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Eb,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,r=-1,i=!1,a=-1;if(typeof navigator<`u`&&navigator.userAgent!==void 0){let e=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(e)===!0;let t=e.match(/Version\/(\d+)/);r=n&&t?parseInt(t[1],10):-1,i=e.indexOf(`Firefox`)>-1,a=i?e.match(/Firefox\/([0-9]+)\./)[1]:-1}this.textureLoader=typeof createImageBitmap>`u`||n&&r<17||i&&a<98?new yg(this.options.manager):new __(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new hg(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType(`arraybuffer`),(this.options.withCredentials||this.options.crossOrigin===`use-credentials`)&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,r=this.json,i=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(e){return e._markDefs&&e._markDefs()}),Promise.all(this._invokeAll(function(e){return e.beforeRoot&&e.beforeRoot()})).then(function(){return Promise.all([n.getDependencies(`scene`),n.getDependencies(`animation`),n.getDependencies(`camera`)])}).then(function(t){let a={scene:t[0][r.scene||0],scenes:t[0],animations:t[1],cameras:t[2],asset:r.asset,parser:n,userData:{}};return px(i,a,r),mx(a,r),Promise.all(n._invokeAll(function(e){return e.afterRoot&&e.afterRoot(a)})).then(function(){for(let e of a.scenes)e.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n].joints;for(let t=0,n=r.length;t<n;t++)e[r[t]].isBone=!0}for(let t=0,r=e.length;t<r;t++){let r=e[t];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let r=n.clone(),i=(e,t)=>{let n=this.associations.get(e);n!=null&&this.associations.set(t,n);for(let[n,r]of e.children.entries())i(r,t.children[n])};return i(n,r),r.name+=`_instance_`+e.uses[t]++,r}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let r=e(t[n]);if(r)return r}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let r=0;r<t.length;r++){let i=e(t[r]);i&&n.push(i)}return n}getDependency(e,t){let n=e+`:`+t,r=this.cache.get(n);if(!r){switch(e){case`scene`:r=this.loadScene(t);break;case`node`:r=this._invokeOne(function(e){return e.loadNode&&e.loadNode(t)});break;case`mesh`:r=this._invokeOne(function(e){return e.loadMesh&&e.loadMesh(t)});break;case`accessor`:r=this.loadAccessor(t);break;case`bufferView`:r=this._invokeOne(function(e){return e.loadBufferView&&e.loadBufferView(t)});break;case`buffer`:r=this.loadBuffer(t);break;case`material`:r=this._invokeOne(function(e){return e.loadMaterial&&e.loadMaterial(t)});break;case`texture`:r=this._invokeOne(function(e){return e.loadTexture&&e.loadTexture(t)});break;case`skin`:r=this.loadSkin(t);break;case`animation`:r=this._invokeOne(function(e){return e.loadAnimation&&e.loadAnimation(t)});break;case`camera`:r=this.loadCamera(t);break;default:if(!(r=this._invokeOne(function(n){return n!=this&&n.getDependency&&n.getDependency(e,t)})))throw Error(`Unknown type: `+e)}this.cache.add(n,r)}return r}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,r=this.json[e+(e===`mesh`?`es`:`s`)]||[];t=Promise.all(r.map(function(t,r){return n.getDependency(e,r)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!==`arraybuffer`)throw Error(`THREE.GLTFLoader: `+t.type+` buffer type is not supported.`);if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Q.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(e,i){n.load(m_.resolveURL(t.uri,r.path),e,void 0,function(){i(Error(`THREE.GLTFLoader: Failed to load buffer "`+t.uri+`".`))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency(`buffer`,t.buffer).then(function(e){let n=t.byteLength||0,r=t.byteOffset||0;return e.slice(r,r+n)})}loadAccessor(e){let t=this,n=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let e=sx[r.type],t=ix[r.componentType],n=r.normalized===!0,i=new t(r.count*e);return Promise.resolve(new wl(i,e,n))}let i=[];return r.bufferView===void 0?i.push(null):i.push(this.getDependency(`bufferView`,r.bufferView)),r.sparse!==void 0&&(i.push(this.getDependency(`bufferView`,r.sparse.indices.bufferView)),i.push(this.getDependency(`bufferView`,r.sparse.values.bufferView))),Promise.all(i).then(function(e){let i=e[0],a=sx[r.type],o=ix[r.componentType],s=o.BYTES_PER_ELEMENT,c=s*a,l=r.byteOffset||0,u=r.bufferView===void 0?void 0:n.bufferViews[r.bufferView].byteStride,d=r.normalized===!0,f,p;if(u&&u!==c){let e=Math.floor(l/u),n=`InterleavedBuffer:`+r.bufferView+`:`+r.componentType+`:`+e+`:`+r.count,c=t.cache.get(n);c||(f=new o(i,e*u,r.count*u/s),c=new hu(f,u/s),t.cache.add(n,c)),p=new vu(c,a,l%u/s,d)}else f=i===null?new o(r.count*a):new o(i,l,r.count*a),p=new wl(f,a,d);if(r.sparse!==void 0){let t=sx.SCALAR,n=ix[r.sparse.indices.componentType],s=r.sparse.indices.byteOffset||0,c=r.sparse.values.byteOffset||0,l=new n(e[1],s,r.sparse.count*t),u=new o(e[2],c,r.sparse.count*a);i!==null&&(p=new wl(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let e=0,t=l.length;e<t;e++){let t=l[e];if(p.setX(t,u[e*a]),a>=2&&p.setY(t,u[e*a+1]),a>=3&&p.setZ(t,u[e*a+2]),a>=4&&p.setW(t,u[e*a+3]),a>=5)throw Error(`THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.`)}p.normalized=d}return p})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,i=t.images[r],a=this.textureLoader;if(i.uri){let e=n.manager.getHandler(i.uri);e!==null&&(a=e)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let r=this,i=this.json,a=i.textures[e],o=i.images[t],s=(o.uri||o.bufferView)+`:`+a.sampler;if(this.textureCache[s])return this.textureCache[s];let c=this.loadImageSource(t,n).then(function(t){t.flipY=!1,t.name=a.name||o.name||``,t.name===``&&typeof o.uri==`string`&&o.uri.startsWith(`data:image/`)===!1&&(t.name=o.uri);let n=(i.samplers||{})[a.sampler]||{};return t.magFilter=ax[n.magFilter]||1006,t.minFilter=ax[n.minFilter]||1008,t.wrapS=ox[n.wrapS]||1e3,t.wrapT=ox[n.wrapT]||1e3,t.generateMipmaps=!t.isCompressedTexture&&t.minFilter!==1003&&t.minFilter!==1006,r.associations.set(t,{textures:e}),t}).catch(function(){return null});return this.textureCache[s]=c,c}loadImageSource(e,t){let n=this,r=this.json,i=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(e=>e.clone());let a=r.images[e],o=self.URL||self.webkitURL,s=a.uri||``,c=!1,l;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)l=n.getDependency(`bufferView`,a.bufferView).then(function(e){return new Promise(function(n,r){t.parse(e,n,r)})});else{if(a.bufferView!==void 0)s=n.getDependency(`bufferView`,a.bufferView).then(function(e){c=!0;let t=new Blob([e],{type:a.mimeType});return s=o.createObjectURL(t)});else if(a.uri===void 0)throw Error(`THREE.GLTFLoader: Image `+e+` is missing URI and bufferView`);l=Promise.resolve(s).then(function(e){return new Promise(function(n,r){let a=n;t.isImageBitmapLoader===!0&&(a=function(e){let t=new ts(e);t.needsUpdate=!0,n(t)}),t.load(m_.resolveURL(e,i.path),a,void 0,r)})})}let u=l.then(function(e){var t;return c===!0&&o.revokeObjectURL(s),mx(e,a),e.userData.mimeType=a.mimeType||((t=a.uri).search(/\.jpe?g($|\?)/i)>0||t.search(/^data\:image\/jpeg/)===0?`image/jpeg`:t.search(/\.webp($|\?)/i)>0||t.search(/^data\:image\/webp/)===0?`image/webp`:t.search(/\.ktx2($|\?)/i)>0||t.search(/^data\:image\/ktx2/)===0?`image/ktx2`:`image/png`),e}).catch(function(e){throw console.error(`THREE.GLTFLoader: Couldn't load texture`,s),e});return this.sourceCache[e]=u,u}assignTexture(e,t,n,r){let i=this;return this.getDependency(`texture`,n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),i.extensions[Q.KHR_TEXTURE_TRANSFORM]){let e=n.extensions===void 0?void 0:n.extensions[Q.KHR_TEXTURE_TRANSFORM];if(e){let t=i.associations.get(a);a=i.extensions[Q.KHR_TEXTURE_TRANSFORM].extendTexture(a,e),i.associations.set(a,t)}}return r!==void 0&&(a.colorSpace=r),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,r=t.attributes.tangent===void 0,i=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let e=`PointsMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new rm,wu.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,t.sizeAttenuation=!1,this.cache.add(e,t)),n=t}else if(e.isLine){let e=`LineBasicMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new gp,wu.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,this.cache.add(e,t)),n=t}if(r||i||a){let e=`ClonedMaterial:`+n.uuid+`:`;r&&(e+=`derivative-tangents:`),i&&(e+=`vertex-colors:`),a&&(e+=`flat-shading:`);let t=this.cache.get(e);t||(t=n.clone(),i&&(t.vertexColors=!0),a&&(t.flatShading=!0),r&&(t.normalScale&&(t.normalScale.y*=-1),t.clearcoatNormalScale&&(t.clearcoatNormalScale.y*=-1)),this.cache.add(e,t),this.associations.set(t,this.associations.get(n))),n=t}e.material=n}getMaterialType(){return ch}loadMaterial(e){let t=this,n=this.json,r=this.extensions,i=n.materials[e],a,o={},s=i.extensions||{},c=[];if(s[Q.KHR_MATERIALS_UNLIT]){let e=r[Q.KHR_MATERIALS_UNLIT];a=e.getMaterialType(),c.push(e.extendParams(o,i,t))}else{let n=i.pbrMetallicRoughness||{};if(o.color=new q(1,1,1),o.opacity=1,Array.isArray(n.baseColorFactor)){let e=n.baseColorFactor;o.color.setRGB(e[0],e[1],e[2],fa),o.opacity=e[3]}n.baseColorTexture!==void 0&&c.push(t.assignTexture(o,`map`,n.baseColorTexture,da)),o.metalness=n.metallicFactor===void 0?1:n.metallicFactor,o.roughness=n.roughnessFactor===void 0?1:n.roughnessFactor,n.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,`metalnessMap`,n.metallicRoughnessTexture)),c.push(t.assignTexture(o,`roughnessMap`,n.metallicRoughnessTexture))),a=this._invokeOne(function(t){return t.getMaterialType&&t.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(t){return t.extendMaterialParams&&t.extendMaterialParams(e,o)})))}i.doubleSided===!0&&(o.side=2);let l=i.alphaMode||dx.OPAQUE;if(l===dx.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,l===dx.MASK&&(o.alphaTest=i.alphaCutoff===void 0?.5:i.alphaCutoff)),i.normalTexture!==void 0&&a!==yd&&(c.push(t.assignTexture(o,`normalMap`,i.normalTexture)),o.normalScale=new H(1,1),i.normalTexture.scale!==void 0)){let e=i.normalTexture.scale;o.normalScale.set(e,e)}if(i.occlusionTexture!==void 0&&a!==yd&&(c.push(t.assignTexture(o,`aoMap`,i.occlusionTexture)),i.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=i.occlusionTexture.strength)),i.emissiveFactor!==void 0&&a!==yd){let e=i.emissiveFactor;o.emissive=new q().setRGB(e[0],e[1],e[2],fa)}return i.emissiveTexture!==void 0&&a!==yd&&c.push(t.assignTexture(o,`emissiveMap`,i.emissiveTexture,da)),Promise.all(c).then(function(){let n=new a(o);return i.name&&(n.name=i.name),mx(n,i),t.associations.set(n,{materials:e}),i.extensions&&px(r,n,i),n})}createUniqueName(e){let t=i1.sanitizeNodeName(e||``);if(this.nodeNamesUsed.has(t)){let e=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,e),t+`_`+e}return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,r=this.primitiveCache;function i(e){return n[Q.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(e,t).then(function(n){return xx(n,e,t)})}let a=[];for(let n=0,o=e.length;n<o;n++){let o=e[n],s=gx(o),c=r[s];if(c)a.push(c.promise);else{let e;e=o.extensions&&o.extensions[Q.KHR_DRACO_MESH_COMPRESSION]?i(o):xx(new mu,o,t),o.mode===rx.TRIANGLE_STRIP?e=e.then(e=>y3(e,1)):o.mode===rx.TRIANGLE_FAN&&(e=e.then(e=>y3(e,2))),r[s]={primitive:o,promise:e},a.push(e)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,r=this.extensions,i=n.meshes[e],a=i.primitives,o=[];for(let e=0,t=a.length;e<t;e++){let t=a[e].material===void 0?fx(this.cache):this.getDependency(`material`,a[e].material);o.push(t)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(n){let o=n.slice(0,n.length-1),s=n[n.length-1],c=[];for(let n=0,l=s.length;n<l;n++){let l=s[n],u=a[n],d,f=o[n];if(u.mode===rx.TRIANGLES||u.mode===rx.TRIANGLE_STRIP||u.mode===rx.TRIANGLE_FAN||u.mode===void 0){let e=i.isSkinnedMesh===!0,t=l.hasAttribute(`skinIndex`)&&l.hasAttribute(`skinWeight`);e&&t===!1&&console.warn(`THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.`),d=e&&t?new Sf(l,f):new df(l,f),d.isSkinnedMesh===!0&&d.normalizeSkinWeights()}else if(u.mode===rx.LINES)d=new tm(l,f);else if(u.mode===rx.LINE_STRIP)d=new wp(l,f);else if(u.mode===rx.LINE_LOOP)d=new nm(l,f);else if(u.mode===rx.POINTS)d=new cm(l,f);else throw Error(`THREE.GLTFLoader: Primitive mode unsupported: `+u.mode);Object.keys(d.geometry.morphAttributes).length>0&&hx(d,i),d.name=t.createUniqueName(i.name||`mesh_`+e),mx(d,i),u.extensions&&px(r,d,u),t.assignFinalMaterial(d),c.push(d)}for(let n=0,r=c.length;n<r;n++)t.associations.set(c[n],{meshes:e,primitives:n});if(c.length===1)return i.extensions&&px(r,c[0],i),c[0];let l=new cc;i.extensions&&px(r,l,i),t.associations.set(l,{meshes:e});for(let e=0,t=c.length;e<t;e++)l.add(c[e]);return l})}loadCamera(e){let t,n=this.json.cameras[e],r=n[n.type];if(!r)console.warn(`THREE.GLTFLoader: Missing camera parameters.`);else return n.type===`perspective`?t=new o_(uo.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):n.type===`orthographic`&&(t=new d_(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),mx(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let e=0,r=t.joints.length;e<r;e++)n.push(this._loadNodeShallow(t.joints[e]));return t.inverseBindMatrices===void 0?n.push(null):n.push(this.getDependency(`accessor`,t.inverseBindMatrices)),Promise.all(n).then(function(e){let n=e.pop(),r=[],i=[];for(let a=0,o=e.length;a<o;a++){let o=e[a];if(o){r.push(o);let e=new K;n!==null&&e.fromArray(n.array,a*16),i.push(e)}else console.warn(`THREE.GLTFLoader: Joint "%s" could not be found.`,t.joints[a])}return new ep(r,i)})}loadAnimation(e){let t=this.json,n=this,r=t.animations[e],i=r.name?r.name:`animation_`+e,a=[],o=[],s=[],c=[],l=[];for(let e=0,t=r.channels.length;e<t;e++){let t=r.channels[e],n=r.samplers[t.sampler],i=t.target,u=i.node,d=r.parameters===void 0?n.input:r.parameters[n.input],f=r.parameters===void 0?n.output:r.parameters[n.output];i.node!==void 0&&(a.push(this.getDependency(`node`,u)),o.push(this.getDependency(`accessor`,d)),s.push(this.getDependency(`accessor`,f)),c.push(n),l.push(i))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(s),Promise.all(c),Promise.all(l)]).then(function(e){let t=e[0],a=e[1],o=e[2],s=e[3],c=e[4],l=[];for(let e=0,r=t.length;e<r;e++){let r=t[e],i=a[e],u=o[e],d=s[e],f=c[e];if(r===void 0)continue;r.updateMatrix&&r.updateMatrix();let p=n._createAnimationTracks(r,i,u,d,f);if(p)for(let e=0;e<p.length;e++)l.push(p[e])}let u=new sg(i,void 0,l);return mx(u,r),u})}createNodeMesh(e){let t=this.json,n=this,r=t.nodes[e];return r.mesh===void 0?null:n.getDependency(`mesh`,r.mesh).then(function(e){let t=n._getNodeRef(n.meshCache,r.mesh,e);return r.weights!==void 0&&t.traverse(function(e){if(e.isMesh)for(let t=0,n=r.weights.length;t<n;t++)e.morphTargetInfluences[t]=r.weights[t]}),t})}loadNode(e){let t=this.json,n=this,r=t.nodes[e],i=n._loadNodeShallow(e),a=[],o=r.children||[];for(let e=0,t=o.length;e<t;e++)a.push(n.getDependency(`node`,o[e]));let s=r.skin===void 0?Promise.resolve(null):n.getDependency(`skin`,r.skin);return Promise.all([i,Promise.all(a),s]).then(function(e){let t=e[0],n=e[1],r=e[2];r!==null&&t.traverse(function(e){e.isSkinnedMesh&&e.bind(r,yx)});for(let e=0,r=n.length;e<r;e++)t.add(n[e]);if(t.userData.pivot!==void 0&&n.length>0){let e=t.userData.pivot,r=n[0];t.pivot=new U().fromArray(e),t.position.x-=e[0],t.position.y-=e[1],t.position.z-=e[2],r.position.set(0,0,0),delete t.userData.pivot}return t})}_loadNodeShallow(e){let t=this.json,n=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let i=t.nodes[e],a=i.name?r.createUniqueName(i.name):``,o=[],s=r._invokeOne(function(t){return t.createNodeMesh&&t.createNodeMesh(e)});return s&&o.push(s),i.camera!==void 0&&o.push(r.getDependency(`camera`,i.camera).then(function(e){return r._getNodeRef(r.cameraCache,i.camera,e)})),r._invokeAll(function(t){return t.createNodeAttachment&&t.createNodeAttachment(e)}).forEach(function(e){o.push(e)}),this.nodeCache[e]=Promise.all(o).then(function(t){let o;if((o=i.isBone===!0?new Cf:t.length>1?new cc:t.length===1?t[0]:new sc)!==t[0])for(let e=0,n=t.length;e<n;e++)o.add(t[e]);if(i.name&&(o.userData.name=i.name,o.name=a),mx(o,i),i.extensions&&px(n,o,i),i.matrix!==void 0){let e=new K;e.fromArray(i.matrix),o.applyMatrix4(e)}else i.translation!==void 0&&o.position.fromArray(i.translation),i.rotation!==void 0&&o.quaternion.fromArray(i.rotation),i.scale!==void 0&&o.scale.fromArray(i.scale);if(!r.associations.has(o))r.associations.set(o,{});else if(i.mesh!==void 0&&r.meshCache.refs[i.mesh]>1){let e=r.associations.get(o);r.associations.set(o,{...e})}return r.associations.get(o).nodes=e,o}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],r=this,i=new cc;n.name&&(i.name=r.createUniqueName(n.name)),mx(i,n),n.extensions&&px(t,i,n);let a=n.nodes||[],o=[];for(let e=0,t=a.length;e<t;e++)o.push(r.getDependency(`node`,a[e]));return Promise.all(o).then(function(e){for(let t=0,n=e.length;t<n;t++){let n=e[t];n.parent===null?i.add(n):i.add(Cb(n))}return r.associations=(e=>{let t=new Map;for(let[e,n]of r.associations)(e instanceof wu||e instanceof ts)&&t.set(e,n);return e.traverse(e=>{let n=r.associations.get(e);n!=null&&t.set(e,n)}),t})(i),i})}_createAnimationTracks(e,t,n,r,i){let a=[],o=e.name?e.name:e.uuid,s=[],c;function l(e){e.morphTargetInfluences&&s.push(e.name?e.name:e.uuid)}switch(lx[i.path]===lx.weights?(l(e),e.isGroup&&e.children.forEach(l)):s.push(o),lx[i.path]){case lx.weights:c=ng;break;case lx.rotation:c=ig;break;case lx.translation:case lx.scale:c=og;break;default:c=n.itemSize===1?ng:og}let u=r.interpolation===void 0?ra:ux[r.interpolation],d=this._getArrayFromAccessor(n);for(let e=0,n=s.length;e<n;e++){let n=new c(s[e]+`.`+lx[i.path],t.array,d,u);r.interpolation===`CUBICSPLINE`&&this._createCubicSplineTrackInterpolant(n),a.push(n)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let e=vx(t.constructor),n=new Float32Array(t.length);for(let r=0,i=t.length;r<i;r++)n[r]=t[r]*e;t=n}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(e){return new(this instanceof ig?nx:ex)(this.times,this.values,this.getValueSize()/3,e)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function xx(e,t,n){let r=t.attributes,i=[];function a(t,r){return n.getDependency(`accessor`,t).then(function(t){e.setAttribute(r,t)})}for(let t in r){let n=cx[t]||t.toLowerCase();n in e.attributes||i.push(a(r[t],n))}if(t.indices!==void 0&&!e.index){let r=n.getDependency(`accessor`,t.indices).then(function(t){e.setIndex(t)});i.push(r)}return vo.workingColorSpace!==`srgb-linear`&&`COLOR_0`in r&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${vo.workingColorSpace}" not supported.`),mx(e,t),function(e,t,n){let r=t.attributes,i=new al;if(r.POSITION!==void 0){let e=n.json.accessors[r.POSITION],t=e.min,a=e.max;if(t!==void 0&&a!==void 0){if(i.set(new U(t[0],t[1],t[2]),new U(a[0],a[1],a[2])),e.normalized){let t=vx(ix[e.componentType]);i.min.multiplyScalar(t),i.max.multiplyScalar(t)}}else{console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`);return}}else return;let a=t.targets;if(a!==void 0){let e=new U,t=new U;for(let r=0,i=a.length;r<i;r++){let i=a[r];if(i.POSITION!==void 0){let r=n.json.accessors[i.POSITION],a=r.min,o=r.max;if(a!==void 0&&o!==void 0){if(t.setX(Math.max(Math.abs(a[0]),Math.abs(o[0]))),t.setY(Math.max(Math.abs(a[1]),Math.abs(o[1]))),t.setZ(Math.max(Math.abs(a[2]),Math.abs(o[2]))),r.normalized){let e=vx(ix[r.componentType]);t.multiplyScalar(e)}e.max(t)}else console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`)}}i.expandByVector(e)}e.boundingBox=i;let o=new iu;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,e.boundingSphere=o}(e,t,n),Promise.all(i).then(function(){return t.targets===void 0?e:function(e,t,n){let r=!1,i=!1,a=!1;for(let e=0,n=t.length;e<n;e++){let n=t[e];if(n.POSITION!==void 0&&(r=!0),n.NORMAL!==void 0&&(i=!0),n.COLOR_0!==void 0&&(a=!0),r&&i&&a)break}if(!r&&!i&&!a)return Promise.resolve(e);let o=[],s=[],c=[];for(let l=0,u=t.length;l<u;l++){let u=t[l];if(r){let t=u.POSITION===void 0?e.attributes.position:n.getDependency(`accessor`,u.POSITION);o.push(t)}if(i){let t=u.NORMAL===void 0?e.attributes.normal:n.getDependency(`accessor`,u.NORMAL);s.push(t)}if(a){let t=u.COLOR_0===void 0?e.attributes.color:n.getDependency(`accessor`,u.COLOR_0);c.push(t)}}return Promise.all([Promise.all(o),Promise.all(s),Promise.all(c)]).then(function(t){let n=t[0],o=t[1],s=t[2];return r&&(e.morphAttributes.position=n),i&&(e.morphAttributes.normal=o),a&&(e.morphAttributes.color=s),e.morphTargetsRelative=!0,e})}(e,t.targets,n)})}var Sx=(e,t)=>{let n=Math.sin(e*127.1+t*311.7)*43758.5453;return n-Math.floor(n)};function Cx(e,t){let n=Math.floor(e),r=Math.floor(t),i=s(0,1,e-n),a=s(0,1,t-r),o=Sx(n,r),c=Sx(n+1,r),l=Sx(n,r+1),u=Sx(n+1,r+1);return(o+(c-o)*i)*(1-a)+(l+(u-l)*i)*a}var wx=e=>e.kind===`circle`&&!e.breaks&&!e.id.startsWith(`berg`);function Tx(e,t,n){let r=-h(e,t,n),i=s(.6,3,r),a=-99;for(let r of e.obstacles){if(r.kind!==`circle`||!wx(r))continue;let e=Math.hypot(t-r.x,n-r.z)/r.r;e<1.6&&(a=Math.max(a,e<.7?(1-(e/.7)**2)*r.r*.42+(Math.abs(Cx(t/2.3,n/2.3)-.5)*6-1.2)*Math.min(1,(.7-e)*3):-(e-.7)*r.r*2.6))}let o=Math.abs(Cx(t/9,n/9)-.5)*5+(Cx(t/3.4,n/3.4)-.5)*1.7;return Math.max(r+i*o,a)}function Ex(e,t=!1){let n=e.radius+12,r=Math.ceil(n*2/1.35),i=new Float32Array((r+1)**2*3),a=[];for(let t=0,o=0;t<=r;t++)for(let s=0;s<=r;s++,o+=3){let c=s*1.35-n,l=t*1.35-n;if(i[o]=c,i[o+1]=Tx(e,c,l),i[o+2]=l,s===r||t===r)continue;let u=t*(r+1)+s;i[o+1]>-e.deepDepth+.5&&a.push(u,u+r+1,u+1,u+1,u+r+1,u+r+2)}let o=new mu;o.setAttribute(`position`,new wl(i,3)),o.setIndex(a),o.computeVertexNormals();let s=new ch({roughness:.95});s.onBeforeCompile=e=>{e.uniforms.uTide=d3,e.uniforms.uNight=C6.uNight,e.uniforms.uSnow={value:+!!t},e.uniforms.uRock={value:s3(`cliff_side_diff`,!0)},e.uniforms.uGrass={value:s3(`aerial_grass_rock_diff`,!0)},e.uniforms.uSand={value:s3(`coast_sand_rocks_02_diff`,!0)},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
varying vec3 vWp; varying vec3 vWn;`).replace(`#include <beginnormal_vertex>`,`#include <beginnormal_vertex>
vWp = position; vWn = normal;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
        varying vec3 vWp; varying vec3 vWn; uniform sampler2D uRock, uGrass, uSand; uniform float uTide, uNight, uSnow;
        vec3 sides(sampler2D t, vec3 p, vec3 w){ return texture2D(t, p.zy).rgb * w.x + texture2D(t, p.xz).rgb * w.y + texture2D(t, p.xy).rgb * w.z; }
        float th(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float tn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(th(i), th(i + vec2(1., 0.)), f.x), mix(th(i + vec2(0., 1.)), th(i + vec2(1., 1.)), f.x), f.y); }`).replace(`#include <map_fragment>`,`
        vec3 wn = normalize(vWn);
        vec3 w = pow(abs(wn), vec3(5.)); w /= w.x + w.y + w.z;
        vec3 rock = sides(uRock, vWp / 7., w) * .62 + sides(uRock, vWp / 23., w) * .38;
        rock *= vec3(.80, .80, .84);
        rock = mix(vec3(dot(rock, vec3(.33))), rock, .5);
        vec3 grass = texture2D(uGrass, vWp.xz / 9.).rgb * vec3(.60, .70, .46);
        vec3 sand = texture2D(uSand, vWp.xz / 5.).rgb * .85;
        float flatness = smoothstep(.62, .84, wn.y + (rock.g - .3) * .35);
        vec3 ground = mix(rock, grass, flatness * smoothstep(1.7, 2.9, vWp.y + rock.r * 2.));
        ground = mix(sand, ground, smoothstep(.5, 1.7, vWp.y + (rock.r - .3) * 3.));
        if (uSnow > .5) {
          // Snow lies on everything that is not steep, deeper in the hollows.
          rock = mix(vec3(dot(rock, vec3(.33))), rock, .35) * vec3(.62, .70, .80);
          float drift = texture2D(uSand, vWp.xz / 31.).g + texture2D(uRock, vWp.xz / 13.).g * .5;
          float lies = smoothstep(.50, .74, wn.y + (drift - .45) * .35) * smoothstep(.5, 1.5, vWp.y + drift);
          vec3 white = vec3(.74, .80, .87) * (.84 + .3 * drift);
          ground = mix(mix(sand * vec3(.55, .62, .70), rock, smoothstep(.4, 1.5, vWp.y)), white, lies);
        }
        float wet = 1. - smoothstep(.45, 1.25, vWp.y + (sand.r - .4));
        // The strip that falls dry at low tide: rippled sand, weed, stones and water left behind.
        float bed = 1. - smoothstep(-.1, .7, vWp.y + (rock.r - .3) * 1.5), puddle = 0., relief = 0.;
        if (bed > 0.) {
          vec2 q = vWp.xz;
          float broad = tn(q / 9.) * .65 + tn(q / 4.1 + 7.) * .35, mid = tn(q / 1.9 + 3.) * .6 + tn(q / .8) * .4;
          float fine = clamp(dot(sand, vec3(1.3)), 0., 1.);
          float ripple = sin(dot(q, vec2(2.1, 1.3)) + broad * 9. + mid * 1.6);
          vec3 bare = mix(vec3(.205, .160, .100), vec3(.060, .050, .036), smoothstep(.30, .70, broad + (mid - .5) * .5));
          bare *= (.62 + .8 * fine) * (1. + .16 * ripple);
          // Weed hangs thickest along the old waterline and grows in patches further down.
          float line = smoothstep(-.95, -.25, vWp.y) * smoothstep(.75, .1, vWp.y);
          float weed = smoothstep(.56, .72, mid * .55 + broad * .45 + line * .24);
          bare = mix(bare, mix(vec3(.008, .011, .004), vec3(.040, .044, .010), fine), weed * .92);
          float stones = smoothstep(.56, .78, tn(q * 2.6 + 11.) * .35 + tn(q * 1.1) * .25 + tn(q / 6. + 5.) * .4) * (1. - weed);
          bare = mix(bare, rock * .75, stones * .85);
          puddle = smoothstep(.33, .27, broad * .75 + mid * .25) * smoothstep(.80, .93, wn.y) * (1. - weed) * smoothstep(uTide + .1, uTide + .5, vWp.y);
          bare = mix(bare, vec3(.030, .036, .036), puddle * .8);
          // It dries slowly from the top down.
          bare *= mix(1.35, .8, smoothstep(1.5, .1, vWp.y - uTide));
          if (uSnow > .5) bare = mix(vec3(dot(bare, vec3(.33))), bare, .45) * vec3(.82, .92, 1.02);
          ground = mix(ground * mix(1., .46, wet), bare, bed);
          relief = (ripple * .035 * (1. - weed) + weed * fine * .10 + stones * .06) * bed * (1. - puddle);
        } else ground *= mix(1., .46, wet);
        // Water swallows the light, so the seabed gets darker with depth.
        diffuseColor.rgb = ground * exp(min(vWp.y + .3 - uTide, 0.) * .55);`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = mix(mix(.95, .80, wet), .10, puddle);`).replace(`#include <fog_fragment>`,f3(`vWp`)).replace(`#include <normal_fragment_maps>`,`
        // Bumps taken from the brightness of the ground. They fade out before the
        // texture gets finer than the pixels, which would show as blocky speckle.
        float grain = length(fwidth(vWp));
        float lum = dot(ground, vec3(.5)) * .55 * (1. - puddle) + relief;
        vec3 dpx = dFdx(-vViewPosition), dpy = dFdy(-vViewPosition);
        vec3 r1 = cross(dpy, normal), r2 = cross(normal, dpx);
        float det = dot(dpx, r1);
        vec3 grad = sign(det) * (dFdx(lum) * r1 + dFdy(lum) * r2);
        normal = normalize(abs(det) * normal - grad * (1. - smoothstep(.012, .055, grain)));`)};let c=new df(o,s);return c.receiveShadow=c.castShadow=!0,c}var e5=new Map,t5=e=>(e5.has(e)||e5.set(e,n5(e)),e5.get(e));async function n5(e){try{let t=await new Tb().loadAsync(`./models/${e}.glb`),n=null;t.scene.updateMatrixWorld(!0),t.scene.traverse(e=>{e instanceof df&&(n??=e)});let r=n;if(!r)return null;let i=r.geometry.clone(),a=i.getAttribute(`position`),o=new Float32Array(a.count*3),s=new U;for(let e=0;e<a.count;e++)s.fromBufferAttribute(a,e).applyMatrix4(r.matrixWorld).toArray(o,e*3);i.setAttribute(`position`,new wl(o,3)),i.computeBoundingSphere();let c=r.material;return c.side=2,{geometry:i,material:c}}catch(t){return console.warn(`Using a plain rock for ${e}`,t),{geometry:new bm(1.5,1),material:new ch({color:`#5a544c`})}}}async function r5(e,t,n=!1){let r=(e,n)=>Tx(t,e,n),i=[`namaqualand_cliff_02`,`namaqualand_cliff_01`,`namaqualand_boulder_02`,`rock_moss_set_01`],a=Object.fromEntries(i.map(e=>[e,[]])),o=l(5),s=(e,t,n,r,i,o,s=0)=>a[e].push(new K().compose(new U(t,n,r),new fo().setFromEuler(new hs(s,i,0,`YXZ`)),new U(o,o,o))),c=(e,t,n)=>{for(let i=60;i>0;i-=.4)if(r(e.x+Math.sin(t)*i,e.z+Math.cos(t)*i)>n)return i;return 0};for(let e of t.islands){if(e.top<0||e.id.startsWith(`glacier`))continue;let t=Math.min(e.rx,e.rz),n=Math.round((e.rx+e.rz)*.42);for(let i=0;i<n;i++){let a=(i+o()*.7)/n*Math.PI*2,l=o(),u=c(e,a,.7),d=e.x+Math.sin(a)*u,f=e.z+Math.cos(a)*u;if(l<.34&&t>12)s(`namaqualand_cliff_02`,d-Math.sin(a)*2.6,-.7,f-Math.cos(a)*2.6,a,.62+o()*.35,-.1);else if(l<.6)s(`namaqualand_cliff_01`,d-Math.sin(a)*1.8,-.5,f-Math.cos(a)*1.8,a,.55+o()*.45,-.1);else{let e=1.1+o()*1.1;s(`namaqualand_boulder_02`,d-Math.sin(a)*e,r(d,f)-.32*e,f-Math.cos(a)*e,o()*6.3,e)}}for(let n=0;n<t*.7;n++){let t=o()*6.283,n=c(e,t,1.6)*Math.sqrt(o()),i=e.x+Math.sin(t)*n,a=e.z+Math.cos(t)*n,l=.5+o()*.7;s(o()<.65?`rock_moss_set_01`:`namaqualand_boulder_02`,i,r(i,a)-.42*l,a,o()*6.3,l)}}let u=l(11);for(let e of t.islands)if(!e.id.startsWith(`glacier`))for(let t=0;t<(e.rx+e.rz)*.4;t++){let t=u()*6.283,n=c(e,t,-.9-u()),i=.3+u()**2*.55,a=e.x+Math.sin(t)*n,o=e.z+Math.cos(t)*n;n>0&&s(u()<.5?`rock_moss_set_01`:`namaqualand_boulder_02`,a,r(a,o)-.35*i,o,u()*6.3,i)}for(let e of t.obstacles){if(e.kind!==`circle`||!wx(e))continue;let t=e.r/6;for(let n=0;n<4;n++){let r=n*1.571+e.x;s(`namaqualand_cliff_01`,e.x+Math.sin(r)*e.r*.5,-1.3*t,e.z+Math.cos(r)*e.r*.5,r+n%2*.3,(1+n%2*.3)*t,-.2)}for(let n=0;n<9;n++){let r=n*.698+e.z,i=(2+o()*1.1)*t;s(`namaqualand_boulder_02`,e.x+Math.sin(r)*e.r*.74,-1.25*i,e.z+Math.cos(r)*e.r*.74,o()*6.3,i)}}await Promise.all(i.map(async i=>{let o=await t5(i);if(!o||!a[i].length)return;let s=a[i].filter(e=>(e=>t.obstacles.some(t=>t.kind===`circle`&&wx(t)&&Math.hypot(e.elements[12]-t.x,e.elements[14]-t.z)<t.r))(e)||function(e,t,n){let r=e.getAttribute(`position`),i=new U,a=new al,o=[];for(let e=0;e<r.count;e+=2)o.push(i.fromBufferAttribute(r,e).applyMatrix4(t).clone());a.setFromPoints(o);let s=a.getCenter(new U),c=e=>Math.min(9,Math.floor((Math.atan2(e.x-s.x,e.z-s.z)/Math.PI+1)/2*10)),l=Array(10).fill(0);for(let e of o){let t=c(e);l[t]=Math.max(l[t],Math.hypot(e.x-s.x,e.z-s.z))}let u=Array(10).fill(void 0);for(let e of o){let t=c(e);Math.hypot(e.x-s.x,e.z-s.z)>l[t]*.6&&(!u[t]||e.y<u[t].y)&&(u[t]=e)}let d=u.map(e=>e?e.y-Math.max(n(e.x,e.z),-2.6)+.1:0).sort((e,t)=>t-e),f=a.max.y-a.min.y,p=Math.max(0,Math.min(d[2],f*.5));return d[2]-p>f*.15?!1:(t.elements[13]-=p,!0)}(o.geometry,e,r)),c=new Map;for(let e of s){let t=`${Math.floor(e.elements[12]/55)},${Math.floor(e.elements[14]/55)}`;c.set(t,[...c.get(t)??[],e])}let l=m3(o.material.clone(),1.4,0,n?`snow`:`plain`);l.color.set(n?`#9aa6b4`:`#b5b2b0`);for(let[t,n]of c){let r=new lp(o.geometry,l,n.length);r.name=`${i} ${t}`,n.forEach((e,t)=>r.setMatrixAt(t,e)),r.computeBoundingSphere(),r.castShadow=r.receiveShadow=!0,e.add(r)}}))}var i5={},a5=()=>i5.ice??=m3(new ch({roughness:.5}),0,0,`ice`);function o5(e,t,n,r=1,i=9){let a=l(n),o=[];for(let t=0;t<8;t++){let n=(t+a()*.7)/8*Math.PI*2;o.push({n:new U(Math.sin(n),.02+a()*.34,Math.cos(n)).normalize(),d:e*(.86+a()*.16)})}for(let e=0;e<4;e++){let n=a()*6.283,r=e===0?.12:.35+a()*.5;o.push({n:new U(Math.sin(n)*r,1,Math.cos(n)*r).normalize(),d:t*(e===0?1:.86+a()*.3)})}o.push({n:new U(0,-1,0),d:4});let s=new xm(1,i),c=s.getAttribute(`position`),u=new U;for(let t=0;t<c.count;t++){u.fromBufferAttribute(c,t).normalize();let i=1/0;for(let{n:e,d:t}of o){let n=u.dot(e);n>.01&&(i=Math.min(i,t/n))}u.multiplyScalar(i);let a=Math.sin(u.x*1.9+u.y*1.3+n)*Math.sin(u.z*2.1-u.y*.9)*.2+Math.sin(u.x*5.1+u.z*4.3+u.y*6.1)*.07;u.x+=a*(u.x/e),u.z+=a*(u.z/e),u.y+=a*.7,c.setXYZ(t,u.x*r,u.y,u.z)}return s.computeVertexNormals(),s}var s5=(e,t=0,n=0)=>{let r=new df(e,a5());return r.position.set(t,0,n),r.castShadow=r.receiveShadow=!0,r},c5=new U,l5=Ee.berg.fuse;function u5(e,t,n,r,i,o,s){let c=a((n-.4)/(r-.4),0,1),l=Math.max(0,n-r),u=n>0&&n<.5?Math.sin(n*90)*.12:0,d=c**2.2*1.45+Math.min(l,1)*.25,f=c**1.6*Math.max(0,o-s*.42);e.rotation.set(0,0,0),e.quaternion.setFromAxisAngle(c5.set(Math.cos(i),0,-Math.sin(i)),d),e.position.set(t.x+Math.sin(i)*f+u,c*1.5-c**3*2.5-l*1.2-l**2*3.2,t.z+Math.cos(i)*f+u),e.visible=l<1.7}function d5(e,t,n){let r=(t[0]+n[0])/2,i=(t[1]+n[1])/2,a=n[0]-t[0],o=n[1]-t[1],s=e=>(e[0]-r)*a+(e[1]-i)*o,c=[];return e.forEach((t,n)=>{let r=e[(n+1)%e.length],i=s(t),a=s(r);if(i<=0&&c.push(t),i<=0!=a<=0){let e=i/(i-a);c.push([t[0]+(r[0]-t[0])*e,t[1]+(r[1]-t[1])*e])}}),c}var f5=e=>{let t=t=>{let n=h3(`painted_steel`,{color:t,metalness:.2});return e?n:m3(n,0,1)};return{yellow:t(`#a8761c`),white:t(`#b4b0a5`),grey:t(`#53595c`),rust:t(`#6b3a26`),red:t(`#8d2b1d`),dark:m3(new ch({color:`#191c1f`,metalness:.4,roughness:.65}),e),glass:m3(new ch({color:`#070b10`,metalness:.9,roughness:.12}),e),lamp:m3(g3(`#ffd092`,8),e),alarm:g3(`#ff2412`,.8),flame:g3(`#ff8a2a`,11)}},p5=[-10.5,-6.5,-.9,4.7,10.5],m5=[-9.3,-3.7,1.9,7.5];function h5(e,t,n,r){let i=p5[t],a=p5[t+1],o=(i+a)/2,s=a-i,c=n.hz*2;e.box(`stone`,[s,.9,c],{at:[o,3.1,0]});for(let r of[-1,1])e.box(`stone`,[s,.5,.5],{at:[o,3.75,r*(c/2-.25)]}),e.tube(`steel`,.42,14,{at:[m5[t],-4.6,r*(n.hz-.8)]},12);e.box(`stone`,[1,.9,c-.3],{at:[m5[t],2.3,0]}),t%2&&(e.tube(`steel`,.09,4.6,{at:[o,5.8,n.hz-.4]},8),e.box(`steel`,[.1,.1,1.5],{at:[o,8.05,n.hz-1]}).box(`lamp`,[.24,.1,.6],{at:[o,7.95,n.hz-1.5]})),r&&t===1&&e.box(`boxA`,[6.1,2.6,2.44],{at:[-4.5,4.85,1]}).box(`boxC`,[6.1,2.6,2.44],{at:[-4.1,7.5,.9],turn:[0,.06,0]}).box(`boxB`,[6.1,2.6,2.44],{at:[-4.9,4.85,-1.6],turn:[0,.03,0]}),!r&&t===3&&e.box(`lamp`,[.35,.35,.35],{at:[10.1,4.3,0]})}var g5=[`#b4872c`,`#3f7196`,`#5f8068`,`#c0682f`,`#a3a59f`,`#3c8a86`],_5=class{world;map;group=new cc;floaters=[];pieces=new Map;beam=null;dish=null;guns=[];shotAt=null;beacons=g3(`#ff2a1a`,6);ready;constructor(e,t){this.world=e,this.map=t;let n=t.id===`ice`;this.group.add(Ex(t,n)),t.id===`harbour`&&this.harbour(),t.id===`ice`&&this.ice(),t.id===`oil`&&this.oil();for(let e of t.obstacles)e.breaks&&this.piece(e);this.ready=Promise.all([r5(this.group,t,n),this.addBuoys()])}stand(e,t,n,r){e.position.set(t,n,r),this.group.add(e)}harbour(){let{map:e}=this,{tower:t,beam:n}=function(){let e=new S3(5);for(let t=0;t<5;t++){let n=2.7-t/5*1.05,r=2.7-(t+1)/5*1.05;e.tube(t%2?`red`:`white`,n,3.8,{at:[0,(t+.5)*3.8,0]},28,r)}e.tube(`stone`,4,1.6,{at:[0,.1,0]},24,3.6),e.tube(`steel`,2.5,.3,{at:[0,19.1,0]},24);for(let t=0;t<14;t++)e.tube(`steel`,.035,1.1,{at:[Math.cos(t*.4488)*2.35,19.75,Math.sin(t*.4488)*2.35]},5);e.add(`steel`,new Tm(2.35,.045,6,32),{at:[0,20.3,0],turn:[Math.PI/2,0,0]},!0),e.tube(`lamp`,.62,1.5,{at:[0,20.4,0]},16);for(let t=0;t<8;t++)e.tube(`dark`,.05,2.2,{at:[Math.cos(t*.7854)*1.35,20.3,Math.sin(t*.7854)*1.35]},5);return e.tube(`red`,1.65,1.3,{at:[0,22,0]},20,.15),e.box(`stone`,[6,3.2,5],{at:[5.4,1.4,.4]}),e.add(`red`,b3({x:3.3,z0:-2.8,z1:2.8,y:0},{x:3.1,z0:-.1,z1:.1,y:1.9}),{at:[5.4,3,.4]}),e.box(`lamp`,[.8,.9,.05],{at:[4.2,1.7,2.92]}).box(`dark`,[1,2,.06],{at:[6.4,1,2.92]}),{tower:e.build(bb()),beam:xb(20.4)}}(),{x:r,z:i}=e.lamp;this.stand(t,r,Tx(e,r,i)-.7,i),t.add(n),this.beam=n;let{fort:a,dish:o}=function(){let e=new S3(5),t=(t,n,r,i,a)=>{e.add(`stone`,b3({x:r/2+.7,z0:-i/2-.7,z1:i/2+.7,y:-4},{x:r/2,z0:-i/2,z1:i/2,y:a}),{at:[t,0,n]}),e.box(`stone`,[r+1.2,.7,i+1.2],{at:[t,a+.2,n]}),e.box(`dark`,[.5,.7,i*.72],{at:[t-r/2-.1,a*.62,n]})};t(0,0,9,15,4.6),t(1.5,-1,6,8,7.6),t(5,14,7,8,3.8);for(let t of[-15,11.5])e.tube(`stone`,5,5,{at:[-3,-.6,t]},24,4.4),e.tube(`steel`,1.7,.5,{at:[-3,2.1,t]},20);for(let t of[-1,1])for(let n of[-1,1])e.box(`steel`,[.18,14,.18],{at:[7+t*1.15,7,-9+n*1.15],turn:[-n*.05,0,t*.05]});for(let t=0;t<6;t++){let n=1.2+t*2.2,r=1.45-t*.12;for(let i of[-1,1])e.box(`steel`,[.08,.08,r*3.1],{at:[7+i*r,n+1,-9],turn:[t%2?.72:-.72,0,0]}),e.box(`steel`,[r*3.1,.08,.08],{at:[7,n+1,-9+i*r],turn:[0,0,t%2?.72:-.72]})}e.box(`steel`,[2.8,.2,2.8],{at:[7,14,-9]});for(let[t,n,r]of[[-4.8,3.6,-6],[-4.8,3.6,6],[2,8.5,-5.4]])e.box(`lamp`,[.3,.3,.5],{at:[t,n,r]});let n=e.build(bb()),r=new S3(5);r.box(`steel`,[5.6,1.7,.16],{at:[0,1.6,.4],turn:[-.15,0,0]});for(let e=-2;e<=2;e++)r.box(`dark`,[.08,1.8,.3],{at:[e*1.2,1.6,.3],turn:[-.15,0,0]});r.tube(`steel`,.16,1.5,{at:[0,.7,0]});let i=r.build(bb());return i.position.set(7,14,-9),n.add(i),{fort:n,dish:i}}(),s=e.islands.find(e=>e.id===`fort`);this.stand(a,s.x-3,6.2,s.z),this.dish=o;for(let{x:t,z:n}of e.guns?.barrels??[]){let e={...Sb(),kick:0,heading:-Math.PI/2};this.guns.push(e),this.stand(e.turret,t,8.5,n)}for(let t of e.obstacles)if(t.kind===`box`&&(t.id===`ship`&&this.float(yb(),t.x,t.z,-.4,.16,t.rot,0,.02),t.id===`wreck`)){let e=yb(`wreck`);e.scale.setScalar(t.hz*2/56),this.float(e,t.x,t.z,-.9,.05,t.rot,-.2,.3)}}mast(){let{x:e,z:t,height:n}=this.map.lamp,r=Tx(this.map,e,t),i=n-r-.8,a=function(e){let t=new S3(5),n=Math.round(e/2.2),r=e=>1.5-e/n*.8;for(let i=0;i<n;i++){let a=i/n*e,o=(i+1)/n*e,s=r(i),c=r(i+1);for(let[e,n,r,l]of[[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1],[-1,1,1,1]])t.strut(i%4<2?`red`:`white`,[e*s,a,n*s],[e*c,o,n*c],.11),t.strut(`steel`,[e*s,a,n*s],[r*c,o,l*c],.05,5),t.strut(`steel`,[e*c,o,n*c],[r*c,o,l*c],.05,5)}return t.box(`stone`,[4.6,3,4.6],{at:[0,-1,0]}),t.box(`steel`,[2.6,.2,2.6],{at:[0,e+.05,0]}).tube(`lamp`,.55,1,{at:[0,e+.8,0]},14).tube(`dark`,.8,.25,{at:[0,e+1.45,0]},14),t.build(bb())}(i);this.stand(a,e,r,t),this.beam=xb(i+.8),a.add(this.beam)}ice(){this.mast(),this.group.add(function(e){let t=new cc,n=l(17),r=e.obstacles.filter(e=>e.breaks===`wall`);for(let i of e.islands){if(!i.id.startsWith(`glacier`))continue;let a=[],o=()=>{a.length&&t.add(s5(_3(a.splice(0))))},s=1e9,c=1e9;for(let t=0;t<360;t++){let l=t/360*Math.PI*2,u=Math.sin(l),d=Math.cos(l),f=4;for(;f<130&&Tx(e,i.x+u*f,i.z+d*f)>.2;)f+=.4;let p=i.x+u*f,m=i.z+d*f;if(Math.hypot(p-s,m-c)<8.6||Math.hypot(p,m)>e.radius+3)continue;let g=h(e,p+1.5,m)-h(e,p-1.5,m),_=h(e,p,m+1.5)-h(e,p,m-1.5),v=Math.hypot(g,_)||1;if(h(e,p+g/v*6,m+_/v*6)<.8)continue;s=p,c=m;let y=Math.atan2(g,_)+(n()-.5)*.5;for(let[e,i,o]of[[4.2,6.4,9+n()*6],[13,8,15+n()*6]]){let n=p-g/v*e,s=m-_/v*e;e<10&&r.some(e=>Math.hypot(e.x-n,e.z-s)<6.5)||a.push(o5(i,o,t*11+e,1.15,7).rotateY(y).translate(n,0,s))}a.length>9&&o()}o()}return t}(this.map),function(e){let t=new S3(5),n=e.islands.find(e=>e.id===`station`),r=(t,r)=>Tx(e,n.x+t,n.z+r);for(let[e,n,i,a]of[[-3,4,13,.3],[2,-6,10,.3],[-9,-5,7,1.87]]){let o=r(e,n)+2,s=(t,r,i)=>[e+t*Math.cos(a)+i*Math.sin(a),o+r,n-t*Math.sin(a)+i*Math.cos(a)];t.box(`red`,[i,3,4.4],{at:s(0,1.5,0),turn:[0,a,0]}).box(`white`,[i+.5,.35,5],{at:s(0,3.1,0),turn:[0,a,0]}).box(`steel`,[i+.3,.3,4.6],{at:s(0,-.1,0),turn:[0,a,0]});for(let e=-i/2+1.4;e<i/2;e+=2.6)for(let n of[-1,1])t.box(`lamp`,[.9,.7,.08],{at:s(e,1.8,n*2.2),turn:[0,a,0]});for(let e=-i/2+.8;e<=i/2;e+=(i-1.6)/2)for(let n of[-1.7,1.7])t.tube(`steel`,.14,5,{at:s(e,-2.4,n)},8)}t.add(`white`,new wm(3.1,24,14),{at:[-11,r(-11,6)+3.6,6]},!0).tube(`steel`,1.7,3,{at:[-11,r(-11,6)+.8,6]},16);for(let e=0;e<3;e++)t.tube(`boxA`,1.1,5,{at:[6+e*.3,r(6,5)+.9,4+e*2.6],turn:[0,.2,Math.PI/2]},14);let i=t.build(bb());return i.position.set(n.x,0,n.z),i}(this.map));for(let e of this.map.obstacles)e.kind===`box`&&e.id===`ship`&&this.float(yb(`icebreaker`),e.x,e.z,-.4,.1,e.rot,0,.05)}oil(){this.mast(),this.group.add(function(e){let t=new cc;for(let n of e.islands){if(n.top<0)continue;let r=new S3(5),i=Math.min(n.rx,n.rz),a=Math.cos(n.rot),o=Math.sin(n.rot),s=n.rz>34?[[-7,-27,5],[7,-21,4.4],[-9,-12,4.4],[9,-6,4.8],[-9,11,5],[7,14,4.4],[-1,27,5.2]]:i>20?[[-10,-6,5.2],[3,-9,4.4],[-3,7,5.6],[12,5,4]]:i>12?[[-6,0,4],[5,2,3.6]]:[[-10,0,2.8],[0,.4,3.2],[10,0,2.6]];for(let[t,i,c]of s){let s=t*a+i*o,l=-t*o+i*a,u=Tx(e,n.x+s,n.z+l)-1,d=c*1.25;r.tube(`stone`,c+.7,1.8,{at:[s,u,l]},32).tube(`white`,c,d,{at:[s,u+d/2+.6,l]},36),r.tube(`white`,c,.7,{at:[s,u+d+.95,l]},36,c*.25).tube(`red`,c+.04,.5,{at:[s,u+d*.72,l]},36),r.add(`steel`,new Tm(c,.06,5,40),{at:[s,u+d+1.3,l],turn:[Math.PI/2,0,0]},!0);for(let e=0;e<14;e++){let n=e*.13+t;r.box(`steel`,[.9,.1,.4],{at:[s+Math.sin(n)*(c+.4),u+.9+e/14*d,l+Math.cos(n)*(c+.4)],turn:[0,n,0]})}r.box(`lamp`,[.35,.35,.35],{at:[s,u+d+1.7,l]})}for(let t=1;t<s.length;t++){let i=([t,r])=>{let i=t*a+r*o,s=-t*o+r*a;return[i,Tx(e,n.x+i,n.z+s)+.8,s]};r.strut(`steel`,i(s[t-1]),i(s[t]),.28,10)}let c=r.build(bb());c.position.set(n.x,0,n.z),t.add(c)}return t}(this.map),function(e){let[t,n]=[`tanksW`,`tanksE`].map(t=>e.islands.find(e=>e.id===t)),r=n.x-t.x,i=n.z-t.z,a=Math.hypot(r,i),o=Math.atan2(r,i),s=a/2-17,c=new S3(4);for(let e of[-1,1]){for(let t of[-1.9,1.9])for(let n of[-1.9,1.9])c.strut(`yellow`,[t*1.35,-4,e*s+n*1.35],[t,18,e*s+n],.3,8);for(let t=2;t<15;t+=4)for(let n of[-2.2,2.2])c.strut(`yellow`,[n,t,e*s-2],[n,t+4,e*s+2],.12,5).strut(`yellow`,[n,t,e*s+2],[n,t+4,e*s-2],.12,5);for(let t of[-1.1,0,1.1])c.strut(`white`,[t,15.9,e*s],[t*2,3,e*(s+9)],.34,10);c.add(`alarm`,new wm(.3,10,8),{at:[0,19.6,e*s]},!0).box(`lamp`,[.5,.4,.5],{at:[0,14.3,e*(s-2.5)]})}for(let e of[-1.9,1.9])for(let t of[15,17.8])c.box(`yellow`,[.24,.24,s*2],{at:[e,t,0]});let l=Math.round(s*2/3.4),u=s*2/l;for(let e=0;e<l;e++){let t=-s+e*u,n=t+u,r=e%2;for(let e of[-1.9,1.9])c.strut(`yellow`,[e,r?17.8:15,t],[e,r?15:17.8,n],.1,5);c.box(`yellow`,[3.8,.16,.16],{at:[0,15,t]})}for(let e of[-1.1,0,1.1])c.tube(e?`white`:`red`,.42,s*2,{at:[e,15.7,0],turn:[Math.PI/2,0,0]},14);c.box(`dark`,[3.4,.1,s*2],{at:[0,15.12,0]});let d=c.build(f5(1.4));return d.position.set((t.x+n.x)/2,0,(t.z+n.z)/2),d.rotation.y=o,d}(this.map));for(let e of this.map.obstacles)e.kind===`box`&&e.id===`ship`&&this.float(yb(`tanker`),e.x,e.z,-1.2,.12,e.rot,0,0)}piece(e){let{obstacles:t}=this.map;if(e.kind===`box`&&e.breaks===`pier`){let t=function(e,t){let n=bb(),r=new cc,i=new S3(5),a=m5.map((r,a)=>{h5(i,a,e,t);let o=new S3(5);h5(o,a,e,t);let s=o.build(n),c=(p5[a]+p5[a+1])/2;for(let e of s.children)e.position.set(-c,-3,0);return s.position.set(c,3,0),{g:s,mid:c,wait:(a*2+1)%4*.13,tip:a%2?1:-1}}),o=i.build(n);r.position.set(e.x,0,e.z),r.rotation.y=e.rot,r.add(o,...a.map(e=>e.g)),t&&r.add(new S3(5).box(`stone`,[6,.9,e.hz*2],{at:[-13.5,3.1,0]}).box(`stone`,[1.4,5,e.hz*2],{at:[-11.4,.4,0]}).build(n));let s=0;return{object:r,ease:0,y:0,update(e,t,n){o.visible=e.state!==`broken`,o.position.set(e.state===`fuse`?Math.sin(n*61)*.09:0,e.state===`fuse`?-.16+Math.sin(n*47)*.07:0,0),o.rotation.z=e.state===`fuse`?Math.sin(n*9)*.006:0,s=e.state===`broken`?s+t:0;for(let{g:t,mid:n,wait:r,tip:i}of a){let a=Math.max(0,s-r);t.visible=e.state===`broken`&&a<5;let o=a<.75?5.2*a*a:2.9+(a-.75)*2.6;t.position.set(n,3-o,0),t.rotation.set(i*Math.min(.5,a*.35),0,-i*Math.min(.42,a*.4))}}}}(e,e.id===`pierA`);this.group.add(t.object),this.pieces.set(e.id,{view:t,float:null});return}if(e.kind===`circle`&&(e.breaks===`berg`||e.breaks===`wall`)){let t=e.breaks===`berg`?function(e){let t=new cc,n=Math.abs(Math.round(e.x*7+e.z*13)),r={x:e.r*.2,z:-e.r*.24},i=e.r*1.8,a=s5(o5(e.r*.56,i,n+3),r.x,r.z);t.add(s5(o5(e.r*.98,e.r*1.02,n)),s5(o5(e.r*.42,e.r*.5,n+5),-e.r*.5,e.r*.42),a);let o=0;return{object:t,ease:.06,y:0,update(t,n){o=t.state===`whole`?0:o+n,u5(a,r,o,l5,Math.atan2(t.atX-e.x,t.atZ-e.z),Math.hypot(t.atX-e.x,t.atZ-e.z),i)}}}(e):function(e){let t=new cc,n=Math.abs(Math.round(e.x*5+e.z*11)),r=e.face??0,i=17+n%5,o={x:0,z:0},s=s5(o5(e.r*.98,i,n,1.05));t.add(s);let c=0;return{object:t,ease:0,y:0,update(t,n){let l=t.state===`broken`?a(1-t.left/5,0,1):0;if(l>0){let e=(1-l)**2*11;s.quaternion.identity(),s.position.set(-Math.sin(r)*e,-e*.5,-Math.cos(r)*e),s.visible=!0}else c=t.state===`whole`?0:c+n,u5(s,o,c,l5,r,Math.hypot(t.atX-e.x,t.atZ-e.z),i)}}}(e);this.pieces.set(e.id,{view:t,float:this.float(t.object,e.x,e.z,0,t.ease,0,0,0)});return}if(e.breaks===`cargo`)return;let n=t.find(e=>e.breaks===`cargo`),r=e.kind===`box`&&e.breaks===`container`&&n?.kind===`box`?function(e,t,n){let r=new S3(6);r.box(`side`,[2.44,2.6,6.1]);for(let e of[-1.22,1.22])for(let t of[-1.3,1.3])r.box(`edge`,[.16,.16,6.16],{at:[e,t,0]});for(let e of[-1.22,1.22])for(let t of[-3.05,3.05])r.box(`edge`,[.18,2.66,.18],{at:[e,0,t]});let i=g5[n%g5.length],a=r.build({side:m3(h3(`container_side`,{color:i,metalness:.2}),0,1),edge:m3(new ch({color:new q(i).multiplyScalar(.55),metalness:.3,roughness:.7}),0)});a.traverse(e=>{e.castShadow=!1});let o=new cc;o.add(a);let s=Math.cos(t.rot),c=Math.sin(t.rot),l=e.x-t.x,u=e.z-t.z,d=l*s-u*c,f=l*c+u*s,p=Math.sign(d),m=0,h={object:o,ease:.16,y:0,x:t.x,z:t.z,update(r,i,s){let c=r.spent&&r.state!==`fuse`;if(h.x=c?e.x:t.x,h.z=c?e.z:t.z,h.ease=c?1:.16,!c){m=0,o.visible=!0,h.y=-.4;let e=r.state===`fuse`?1-r.left:0,t=Math.min(1,e*1.35),n=Math.max(0,e-.32)/.68;a.position.set(p*(2.7+(Math.abs(d)-2.7)*t),10.15-9.9*n*n,f),a.rotation.set(0,0,-p*Math.min(1,e*1.2)*1.45);return}let l=r.state===`broken`||r.left<2.5;m+=l?i:0,o.visible=m<5,h.y=.3-m*m*.35,a.position.set(0,0,0),a.rotation.set(.05+Math.sin(s*.7+n)*.05+m*.12,0,-p*1.45+Math.sin(s*.9+n*2)*.07)}};return h}(e,n,t.indexOf(e)):e.breaks===`floe`&&e.kind===`circle`?function(e){let t=l(Math.abs(Math.round(e.x*31+e.z*17))),n=[];for(let r=0;r<15;r++){let i=r/15*Math.PI*2,a=e.r*(.88+t()*.18);n.push([Math.sin(i)*a,Math.cos(i)*a])}let r=Array.from({length:7},(n,r)=>{let i=r*.9+t()*.6,a=r===0?0:e.r*(.45+t()*.4);return[Math.sin(i)*a,Math.cos(i)*a]}),i=new cc,o=r.map(e=>{let a=n;for(let t of r)t!==e&&(a=d5(a,e,t));let o=[a.reduce((e,t)=>e+t[0],0)/a.length,a.reduce((e,t)=>e+t[1],0)/a.length],s=[],c=.62+t()*.24,l=[[.9,c],[.985,c-.16],[.97,.1],[.86,-1.1]],u=(e,t,n)=>[(e[0]-o[0])*t,n,(e[1]-o[1])*t];a.forEach((e,t)=>{let n=a[(t+1)%a.length];s.push(0,c+.05,0,...u(e,l[0][0],c),...u(n,l[0][0],c));for(let t=0;t<l.length-1;t++){let[r,i]=l[t],[a,o]=l[t+1];s.push(...u(e,r,i),...u(e,a,o),...u(n,r,i),...u(n,r,i),...u(e,a,o),...u(n,a,o))}});let d=new mu().setAttribute(`position`,new eu(s,3));d.computeVertexNormals();let f=new df(d,a5());f.receiveShadow=!0,f.position.set(o[0],0,o[1]),i.add(f);let p=Math.hypot(...o)||1;return{mesh:f,home:o,way:[o[0]/p,o[1]/p],push:2.5+t()*4.5,tilt:t()-.5,roll:t()-.5,late:t()*2.5}}),s=0;return{object:i,ease:.45,y:0,update(e,t){if(e.state!==`broken`){if(s)for(let e of o)e.mesh.position.set(e.home[0],0,e.home[1]),e.mesh.rotation.set(0,0,0),e.mesh.visible=!0;s=0;return}s+=t;let n=a(1-e.left/4,0,1);for(let e of o){let t=n>0?(1-n)**2*2:(1-Math.exp(-s*.8))*e.push,r=n>0?(1-n)**2*2.4:Math.max(0,s-3-e.late)**1.4*.32,i=n>0?(1-n)*.3:Math.min(1,s*1.5);e.mesh.position.set(e.home[0]+e.way[0]*t,-r-.35*i,e.home[1]+e.way[1]*t),e.mesh.rotation.set(e.tilt*i*.4+Math.sin(s*1.4+e.late)*.06*i,0,e.roll*i*.4),e.mesh.visible=r<3}}}}(e):e.breaks===`rig`&&e.kind===`box`?function(e){let{model:t,alarm:n}=function(){let e=new S3(4),t=f5(1.4),n=[[-1,-1],[1,-1],[1,1],[-1,1]],r=e=>7.7+(9-e)*.075;for(let[t,[i,a]]of n.entries()){let[o,s]=n[(t+1)%4];e.strut(`yellow`,[i*r(-16),-16,a*r(-16)],[i*r(9.4),9.4,a*r(9.4)],.85,14),e.strut(`grey`,[i*r(1.6),1.6,a*r(1.6)],[o*r(1.6),1.6,s*r(1.6)],.38,10),e.strut(`yellow`,[i*r(1.8),1.8,a*r(1.8)],[o*r(7),7,s*r(7)],.34,10),e.strut(`yellow`,[i*r(7),7,a*r(7)],[o*r(1.8),1.8,s*r(1.8)],.34,10),e.strut(`yellow`,[i*r(-1),-1,a*r(-1)],[o*r(-9),-9,s*r(-9)],.34,8)}for(let t=-2;t<=2;t++)for(let n=-1;n<=1;n++)e.tube(`rust`,.36,26,{at:[t*1.7,-3,n*2.1]},10);e.box(`grey`,[13.6,.35,11],{at:[0,3.1,0]}),e.box(`white`,[3.4,2.2,3],{at:[-4.4,4.4,-2.6]}).box(`red`,[2.4,1.8,4],{at:[4.8,4.2,1.8]}).tube(`white`,1,4.4,{at:[3.6,4.5,-3.4],turn:[0,0,Math.PI/2]},16);for(let t=-6;t<=6;t+=1.5)for(let n of[-5.4,5.4])e.box(`yellow`,[.07,1.1,.07],{at:[t,3.8,n]});for(let t of[-5.4,5.4])e.box(`yellow`,[13.6,.08,.08],{at:[0,4.35,t]});e.box(`grey`,[18.6,.8,18.6],{at:[0,7.6,0]}).box(`yellow`,[20.4,1,20.4],{at:[0,10.2,0]}).box(`dark`,[20.6,.22,20.6],{at:[0,10.75,0]});for(let t=-8;t<=8;t+=4)for(let n of[-1,1])e.box(`grey`,[.4,2,.4],{at:[t,9,n*8.6]}).box(`grey`,[.4,2,.4],{at:[n*8.6,9,t]});e.box(`white`,[5,1.9,6],{at:[5.4,9,4]}).box(`rust`,[6,1.8,3.4],{at:[-4,9,5.6]}).box(`red`,[3.2,1.7,5],{at:[-6,9,-4.6]});for(let t=-10;t<=10;t+=2)for(let n of[-10.1,10.1])e.box(`yellow`,[.08,1.2,.08],{at:[t,11.4,n]}).box(`yellow`,[.08,1.2,.08],{at:[n,11.4,t]});for(let t of[-10.1,10.1])for(let n of[11.4,12])e.box(`yellow`,[20.2,.08,.08],{at:[0,n,t]}).box(`yellow`,[.08,.08,20.2],{at:[t,n,0]});for(let t=0;t<3;t++)e.box(`white`,[6.4,2.6,7.4],{at:[-6,12.2+t*2.65,5.6]}),e.box(`glass`,[6.5,.7,6],{at:[-6,12.5+t*2.65,5.6]}).box(`glass`,[5,.7,7.5],{at:[-6,12.5+t*2.65,5.6]});e.tube(`dark`,5.4,.35,{at:[-8,19.6,7.4]},8).tube(`grey`,5.6,.16,{at:[-8,19.4,7.4]},8),e.add(`yellow`,new Cm(3,3.35,28),{at:[-8,19.8,7.4],turn:[-Math.PI/2,0,0]}),e.box(`white`,[.4,.05,2.6],{at:[-8.8,19.8,7.4]}).box(`white`,[.4,.05,2.6],{at:[-7.2,19.8,7.4]}).box(`white`,[1.6,.05,.4],{at:[-8,19.8,7.4]});let i=e=>2.9-(e-11)/21*1.9;for(let t=0;t<7;t++){let r=11+t*3,a=r+3,o=i(r),s=i(a),c=t%2?`white`:`red`;for(let[t,[i,l]]of n.entries()){let[u,d]=n[(t+1)%4],f=[3.4,-2.6];e.strut(c,[f[0]+i*o,r,f[1]+l*o],[f[0]+i*s,a,f[1]+l*s],.17,6),e.strut(c,[f[0]+i*o,r,f[1]+l*o],[f[0]+u*s,a,f[1]+d*s],.09,5),e.strut(c,[f[0]+i*s,a,f[1]+l*s],[f[0]+u*s,a,f[1]+d*s],.09,5)}}e.box(`dark`,[2.6,1,2.6],{at:[3.4,32.4,-2.6]}).tube(`grey`,.22,20,{at:[3.4,21,-2.6]},8),e.tube(`yellow`,.9,6,{at:[8,13.6,8]},14).box(`yellow`,[2.2,2,2.6],{at:[8,17.4,8]}).box(`glass`,[1.2,.9,.2],{at:[8,17.6,9.32]}),e.strut(`yellow`,[8,17.8,8.4],[15.5,25,13],.24,6).strut(`dark`,[15.5,25,13],[15.5,14,13],.05,4).strut(`dark`,[8,19.8,7.6],[15.5,25,13],.05,4);for(let t of[-.7,.7])e.strut(`red`,[-9.5,11.6,-8+t],[-19,20.4,-13+t*.4],.14,6);e.strut(`red`,[-9.5,13.4,-8],[-19,20.8,-13],.14,6).tube(`dark`,.3,2,{at:[-19,21.3,-13]},10),e.add(`flame`,new vm(.55,2.6,10),{at:[-19,23.4,-13]},!0);for(let t of[-1.4,1.2])e.tube(`white`,1.1,3.4,{at:[t,12.6,8]},18);for(let[t,n,r]of[[10.2,11.2,0],[-10.2,11.2,-4],[0,11.2,10.2],[3,11.2,-10.2],[-10,7.2,8],[9.2,7.2,-9],[-6,16,9.5],[8.6,7.2,8.8]])e.box(`lamp`,[.42,.42,.42],{at:[t,n,r]});for(let[t,n,r]of[[3.4,33.4,-2.6],[10.2,12.6,10.2],[-10.2,12.6,-10.2],[10.2,12.6,-10.2],[15.5,25.4,13],[-8,20.2,12.6]])e.add(`alarm`,new wm(.24,10,8),{at:[t,n,r]},!0);return{model:e.build(t),alarm:t.alarm}}(),r=new cc;r.add(t),t.rotation.y=e.rot;let i=l(Math.abs(Math.round(e.x)))()*6.283,a=new U(Math.cos(i),0,Math.sin(i)),o=0;return{object:r,ease:0,y:0,update(e,t,i){if(n.emissiveIntensity=e.state===`fuse`?i*6%1<.5?30:.5:Math.sin(i*2.2)>.4?5:.6,e.state!==`broken`){o=0,r.visible=!0,r.quaternion.identity(),r.position.y=0;return}o+=t;let s=Math.min(1,o/3.4);r.quaternion.setFromAxisAngle(a,s*s*.6),r.position.y=-(Math.max(0,o-.35)**2)*1.75,r.visible=o<5}}}(e):function(){let e=new S3(3),t=f5(0);e.box(`rust`,[5.2,1.1,5.2],{at:[0,.1,0]}).box(`dark`,[5.4,.18,5.4],{at:[0,.68,0]});for(let t of[-1.25,1.25]){e.tube(`red`,1.12,4.2,{at:[t,1.85,0],turn:[Math.PI/2,0,0]},20);for(let n of[-1.3,1.3])e.tube(`white`,1.15,.34,{at:[t,1.85,n],turn:[Math.PI/2,0,0]},20);e.box(`dark`,[.5,.35,.5],{at:[t,3,0]})}for(let t of[-2.5,2.5])for(let n of[-2.5,2.5])e.box(`yellow`,[.14,1.2,.14],{at:[t,1.3,n]});e.tube(`dark`,.07,2.2,{at:[0,3.2,0]},6).add(`alarm`,new wm(.24,10,8),{at:[0,4.4,0]},!0);let n=e.build(t);n.traverse(e=>{e.castShadow=!1});let r=0;return{object:n,ease:1,y:-.1,update(e,i,a){t.alarm.emissiveIntensity=Math.sin(a*4)>.2?9:.8,r=e.state===`broken`?0:Math.min(1,r+i*.9),n.visible=r>0,this.y=-.1-(1-r)**2*4}}}();e.breaks===`rig`?(this.stand(r.object,e.x,0,e.z),this.pieces.set(e.id,{view:r,float:null})):this.pieces.set(e.id,{view:r,float:this.float(r.object,e.x,e.z,r.y,r.ease,e.kind===`box`?e.rot:e.x,0,0)})}async addBuoys(){let e=await t5(`ocean_buoy`);if(!e)return;let t=new wm(.1,8,6),{radius:n}=this.map;for(let r=0;r<22;r++){let i=r/22*Math.PI*2,a=new cc,o=new df(e.geometry,e.material),s=new df(t,this.beacons);s.position.y=1.82,a.add(o,s),a.scale.setScalar(2),this.float(a,Math.sin(i)*(n+6),Math.cos(i)*(n+6),-.1,1,i,0,0)}}float(e,t,n,r,i,a,o,s){e.rotation.order=`YXZ`,this.group.add(e);let c={object:e,x:t,z:n,y:r,ease:i,heading:a,pitch:o,roll:s};return this.floaters.push(c),c}onEvent(e,t){if(e.type!==`gunFire`||!this.guns.length)return;this.shotAt={x:e.toX,z:e.toZ,time:t};let n=this.guns[e.barrel];n.kick=1,n.heading=Math.atan2(e.toX-e.x,e.toZ-e.z)}aimGuns(e,t){let n=this.world.guns,r=n&&this.world.boats.find(e=>e.id===n.owner),i=r?this.shotAt&&e-this.shotAt.time<2&&e>=this.shotAt.time?this.shotAt:{x:r.x+Math.sin(r.heading)*50,z:r.z+Math.cos(r.heading)*50}:null;for(let e of this.guns){let{x:n,z:r}=e.turret.position,o=i?Math.atan2(i.x-n,i.z-r):-Math.PI/2;e.heading+=a(u(o-e.heading),-2.6*t,2.6*t),e.kick*=Math.exp(-5*t),e.turret.rotation.y=e.heading,e.barrel.position.z=-e.kick*1.3}}update(e,t,n){this.beam&&(this.beam.rotation.y=this.world.beamAngle(e)),this.dish&&(this.dish.rotation.y=e*1.4),this.beacons.emissiveIntensity=Math.sin(e*2.6)>.55?14:.6;for(let t of this.floaters){Math.hypot(t.x,t.z)>this.map.radius&&(t.object.visible=Math.hypot(t.x-n.x,t.z-n.z)>13);let r=this.world.seaHeightAt(t.x,t.z,e),i=(this.world.seaHeightAt(t.x+1.5,t.z,e)-r)/1.5,a=(this.world.seaHeightAt(t.x,t.z+1.5,e)-r)/1.5,o=Math.sin(t.heading),s=Math.cos(t.heading),{level:c}=this.world.sea(e);t.object.position.set(t.x,t.y+(t.ease<.1?0:c)+(r-c)*t.ease,t.z),t.object.rotation.set(t.pitch-(i*o+a*s)*t.ease,t.heading,t.roll+(i*s-a*o)*t.ease)}for(let n of this.world.pieces){let r=this.pieces.get(n.id);r&&(r.view.update(n,t,e),r.float&&Object.assign(r.float,{y:r.view.y,ease:r.view.ease,x:r.view.x??r.float.x,z:r.view.z??r.float.z}))}this.aimGuns(e,t)}},v5=class{world;group=new cc;cargo=[7.6,1.6,-3.4].map(e=>{let t=function(){let e=new S3(3);for(let[t,n,r]of[[-.95,0,-.95],[.95,0,-.95],[-.95,0,.95],[.95,0,.95],[0,1.7,0]])e.box(`body`,[1.75,1.6,1.75],{at:[t,n,r]}).box(`strap`,[1.8,.24,1.8],{at:[t,n,r]});return e.box(`lamp`,[.24,.24,.24],{at:[0,2.7,0]}),e.build({body:m3(h3(`container_side`,{color:`#4d5a45`,metalness:.2}),0,1),strap:m3(new ch({color:`#d98a1c`,roughness:.7}),0),lamp:g3(`#ffb545`,9)})}();return t.position.set(0,3.6,e),t});constructor(e){this.world=e;let t=yb(`supply`);t.scale.setScalar(.435),this.group.add(t,...this.cargo),this.group.rotation.order=`YXZ`,this.group.visible=!1,this.group.traverse(e=>{e.castShadow=!1})}update(e){let t=e.supply;if(this.group.visible=!!t,!t)return;let n=n=>this.world.seaHeightAt(t.x+Math.sin(t.heading)*n,t.z+Math.cos(t.heading)*n,e.time),r=n(9),i=n(-9),a=Math.max(0,t.down);this.group.position.set(t.x,(r+i)/2-.3-a*a*.24,t.z),this.group.rotation.set(-Math.atan2(r-i,18)*.7-Math.min(.75,a*a*.028),t.heading,Math.sin(e.time*.8)*.025+Math.min(.5,a*.09)),this.cargo.forEach((e,n)=>{e.visible=n>=t.dropped})}},y5=10,b5=4,x5=10,S5=4,C5=6;function w5(e=512){let t=l(9),n=[7,15,31].map(e=>({n:e,p:Float32Array.from({length:e*e*2},t)})),r=[4,9,18].map(e=>({n:e,p:Float32Array.from({length:e*e},t)})),i=(e,t,n)=>{let{n:i,p:a}=r[n],c=e*i,l=t*i,u=Math.floor(c),d=Math.floor(l),f=s(0,1,c-u),p=s(0,1,l-d),m=(e,t)=>a[(t%i+i)%i*i+(e%i+i)%i];return o(o(m(u,d),m(u+1,d),f),o(m(u,d+1),m(u+1,d+1),f),p)},c=(e,t,r)=>{let{n:i,p:a}=n[r],o=e*i,s=t*i,c=Math.floor(o),l=Math.floor(s),u=9;for(let e=-1;e<=1;e++)for(let t=-1;t<=1;t++){let n=((l+e)%i+i)%i*i+((c+t)%i+i)%i,r=c+t+a[n*2]-o,d=l+e+a[n*2+1]-s;u=Math.min(u,r*r+d*d)}return Math.sqrt(u)},u=new Uint8Array(e*e*4);for(let t=0;t<e;t++)for(let n=0;n<e;n++){let r=n/e,o=t/e,s=i(r,o,0)*.5+i(r,o,1)*.3+i(r,o,2)*.2,l=r+(i(r,o,1)-.5)*.09,d=o+(i(o,r,1)-.5)*.09,f=c(l,d,0)*.55+c(l,d,1)*.42+c(l,d,2)*.3,p=(t*e+n)*4;u[p]=a((f-.2)/.75,0,1)*255,u[p+1]=a((s-.2)/.6,0,1)*255,u[p+3]=255}return E5(u,e)}function T5(e=256){let t=l(4),n=Array.from({length:56},()=>{let e=2+t()**1.6*30,n=(t()-.5)*2.6+.6;return{x:Math.round(Math.cos(n)*e),y:Math.round(Math.sin(n)*e),p:t()*6.283,a:1/e**.75}}),r=new Float32Array(e*e),i=new Float32Array(e*e),a=0;for(let t=0;t<e;t++)for(let o=0;o<e;o++){let s=0,c=0;for(let r of n){let n=Math.cos((r.x*o+r.y*t)/e*6.283185+r.p)*r.a;s+=n*r.x,c+=n*r.y}let l=t*e+o;r[l]=s,i[l]=c,a=Math.max(a,Math.abs(s),Math.abs(c))}let o=new Uint16Array(e*e*4);for(let t=0;t<e*e;t++)o[t*4]=o1.toHalfFloat(r[t]/a),o[t*4+1]=o1.toHalfFloat(i[t]/a),o[t*4+3]=o1.toHalfFloat(1);return E5(o,e,ir)}function E5(e,t,n=wn){let r=new wf(e,t,t,fr,n);return r.wrapS=r.wrapT=hn,r.minFilter=Cn,r.magFilter=xn,r.generateMipmaps=!0,r.anisotropy=8,r.needsUpdate=!0,r}function e7(e,t=512){let n=new Uint16Array(t*t*4);for(let r=0;r<t;r++)for(let i=0;i<t;i++){let a=(i+.5)/t*2*212-212,o=(r+.5)/t*2*212-212,s=h(e,a,o),c=60;for(let t of e.obstacles){if(t.breaks&&t.breaks!==`berg`)continue;let e=a-t.x,n=o-t.z,r;if(t.kind===`circle`)r=Math.hypot(e,n)-t.r*.85;else{let i=Math.cos(t.rot),a=Math.sin(t.rot);r=Math.hypot((e*i-n*a)/t.hx,(e*a+n*i)/t.hz),r=(r-.85)*t.hx}c=Math.min(c,.7+Math.max(0,r*.8))}let l=(r*t+i)*4;n[l]=o1.toHalfFloat(s),n[l+1]=o1.toHalfFloat(c),n[l+3]=o1.toHalfFloat(1)}let r=new wf(n,t,t,fr,ir);return r.minFilter=r.magFilter=xn,r.needsUpdate=!0,r}function t7(e){let t=Array.from({length:e+1},(t,n)=>{let r=n/e*2-1,i=Math.abs(r);return Math.sign(r)*(i<.85?i/.85*205:205+((i-.85)/.15)**2.4*2300)}),n=new Float32Array((e+1)*(e+1)*3),r=new Uint32Array(e*e*6),i=0;for(let e of t)for(let r of t)n[i]=r,n[i+2]=e,i+=3;i=0;for(let t=0;t<e;t++)for(let n=0;n<e;n++){let a=t*(e+1)+n;r.set([a,a+e+1,a+1,a+1,a+e+1,a+e+2],i),i+=6}let a=new mu;return a.setAttribute(`position`,new wl(n,3)),a.setIndex(new wl(r,1)),a}var n7=class{match;phases;mesh;grids;depths=new Map;rings=Array.from({length:y5},()=>new G);ringCount=0;constructor(e,t,n,r){this.match=n,this.phases=r;let i=t.waves.length;this.grids={high:t7(312),low:t7(204)};let a=new oh({transparent:!0,polygonOffset:!0,polygonOffsetFactor:1,polygonOffsetUnits:400,defines:{FIRES:C5,WAVES:i,RINGS:y5,SHADOWS:b5,MARKS:x5,ZONES:S5},uniforms:{uTime:{value:0},uWaveA:{value:t.waves.map(()=>new G)},uWaveB:{value:t.waves.map(()=>new H)},uSea:{value:new G},uDepth:{value:null},uFoamMap:{value:w5()},uRipple:{value:T5()},uFoam:{value:null},uHalf:{value:212},...C6,uRings:{value:this.rings},uShadow:{value:Array.from({length:b5},()=>new G)},uLevel:d3,uWhirl:{value:new G},uWhirlR:{value:new H},uGiant:{value:new G},uGiantB:{value:new G},uPath:{value:0},uZones:{value:Array.from({length:S5},()=>new G)},uZoneOwner:{value:Array(S5).fill(0)},uMarks:{value:Array.from({length:x5},()=>new G)},uBeam:{value:new G},uBeamB:{value:new H(.17,135)},uFires:{value:Array.from({length:C5},()=>new G)},uShadowSize:{value:Array(b5).fill(1)}},vertexShader:`
        uniform float uTime, uHalf; uniform vec4 uWaveA[WAVES]; uniform vec2 uWaveB[WAVES]; uniform vec4 uSea; uniform sampler2D uDepth;
        uniform float uLevel; uniform vec4 uWhirl, uGiant, uGiantB; uniform vec2 uWhirlR;
        varying vec3 vPos; varying vec3 vNormalW; varying float vCrest;
        // Must match waveHeight() in core/waves.ts and eventHeight() in core/match.ts.
        float sea(vec2 p){
          float h = 0.;
          for (int i = 0; i < WAVES; i++) {
            vec4 a = uWaveA[i];
            float ph = a.z * (dot(p, a.xy) - a.w * uTime) + uWaveB[i].y;
            h += uWaveB[i].x * (2. * pow((sin(ph) + 1.) * .5, uSea.y) - 1.);
          }
          h *= uSea.x;
          if (uWhirl.z > 0.) { float d = length(p - uWhirl.xy) / (uWhirlR.x * .36); h -= uWhirl.w * uWhirl.z * exp(-d * d); }
          if (uGiant.w > 0.) {
            float d = (dot(p, uGiant.xy) - uGiant.z) / uGiantB.z;
            if (abs(d) < 4.) h += uGiantB.y * uGiant.w * exp(-d * d) * smoothstep(uGiantB.w, uGiantB.w * .7, abs(p.x * uGiant.y - p.y * uGiant.x - uGiantB.x));
          }
          return h;
        }
        void main(){
          vec2 p = position.xz;
          float depth = texture2D(uDepth, (p + uHalf) / (2. * uHalf)).r + uLevel;
          float shoal = uSea.w + (1. - uSea.w) * smoothstep(0., uSea.z, depth);
          float h = sea(p);
          float e = .8;
          vNormalW = normalize(vec3((h - sea(p + vec2(e, 0.))) * shoal, e, (h - sea(p + vec2(0., e))) * shoal));
          vCrest = h * shoal;
          vPos = vec3(p.x, h * shoal + uLevel, p.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(vPos, 1.);
        }`,fragmentShader:`
        uniform float uTime, uHalf, uShadowSize[SHADOWS]; uniform sampler2D uDepth, uFoamMap, uRipple, uFoam;
        uniform vec4 uRings[RINGS]; uniform vec4 uShadow[SHADOWS]; uniform vec4 uMarks[MARKS]; uniform vec4 uZones[ZONES]; uniform float uZoneOwner[ZONES];
        uniform float uLevel, uPath; uniform vec4 uWhirl, uGiant, uGiantB; uniform vec2 uWhirlR; uniform vec4 uBeam, uFires[FIRES]; uniform vec2 uBeamB;
        varying vec3 vPos; varying vec3 vNormalW; varying float vCrest;
        ${T6}
        vec2 slope(vec2 uv){ return texture2D(uRipple, uv).rg; }
        void main(){
          vec2 p = vPos.xz;
          vec2 uv = (p + uHalf) / (2. * uHalf);
          vec4 field = texture2D(uDepth, uv);
          float depth = field.r + uLevel, shore = min(depth, field.g);
          vec3 toEye = cameraPosition - vPos;
          float dist = length(toEye);
          vec3 V = toEye / dist;
          float soft = texture2D(uFoamMap, p / 71. + uTime * .004).g;

          // Ripples at three sizes. Gusts of wind make some patches rougher.
          float gust = .55 + .9 * soft;
          vec2 r = slope(p / 27. + vec2(.013, .021) * uTime) * .30
                 + slope(p.yx / 11.3 + vec2(-.031, .024) * uTime) * .26
                 + slope(p / 4.1 + vec2(.055, .061) * uTime) * .20 * (1. - smoothstep(20., 90., dist));
          r *= gust * (1. - .55 * smoothstep(60., 420., dist));
          vec3 N = normalize(vec3(vNormalW.x / vNormalW.y - r.x, 1., vNormalW.z / vNormalW.y - r.y));

          // Mirror of the sky, stronger at low angles.
          float nv = max(dot(N, V), 0.);
          float mirror = .02 + .98 * pow(1. - nv, 5.);
          mirror *= mix(1., .62, smoothstep(30., 400., dist));
          vec3 R = reflect(-V, N);
          // A rounded fold instead of a sharp one, which would draw outlines in the ripples.
          R.y = sqrt(R.y * R.y + .012);
          vec3 sky = skyColor(R, 3.5) * .92;

          // Light coming up through the water, brightest in thin crests facing the sun.
          vec3 deep = vec3(.004, .021, .034), mid = vec3(.010, .070, .080), clear = vec3(.045, .150, .140);
          vec3 body = mix(clear, mid, smoothstep(.5, 4.5, depth));
          body = mix(body, deep, smoothstep(3.5, 13., depth));
          float through = pow(max(dot(V, -normalize(vec3(uSunSky.x, 0., uSunSky.z))), 0.), 2.) * .6 + .4;
          body += vec3(.010, .105, .095) * smoothstep(.1, 1.9, vCrest) * through;
          // How much light there is: day, lightning, the searchlight, and burning oil.
          float light = 1.;
          vec3 warm = vec3(0.);
          if (uNight > 0.) {
            light = mix(1., .16 + uFlash.w * .75, uNight);
            vec2 lp = p - uBeam.xy; float ld = length(lp);
            float off = abs(mod(atan(lp.x, lp.y) - uBeam.z + 1.5707963, 3.1415927) - 1.5707963);
            warm += vec3(1., .86, .62) * uBeam.w * smoothstep(uBeamB.x * 1.25, uBeamB.x * .55, off) * smoothstep(uBeamB.y * 1.1, uBeamB.y * .55, ld) * smoothstep(2., 12., ld);
          }
          float burning = 0.;
          for (int i = 0; i < FIRES; i++) {
            vec4 f = uFires[i];
            if (f.w <= 0.) continue;
            float fd = length(p - f.xy) / f.z;
            burning = max(burning, f.w * smoothstep(1.05, .75, fd + (soft - .5) * .5));
            warm += vec3(1.5, .52, .12) * f.w * exp(-fd * fd * .55) * (.75 + .25 * sin(uTime * 11. + p.x)) * mix(.25, 1., uNight);
          }
          body *= light + warm * 1.7;
          vec3 col = mix(body, sky, mirror);

          // Sun glitter.
          vec3 H = normalize(uSunSky + V);
          float nh = max(dot(N, H), 0.);
          float glint = pow(nh, 420.) * 5. + pow(nh, 60.) * .16;
          col += vec3(1., .62, .30) * glint * (1. - smoothstep(500., 1500., dist) * .6) * (1. - uNight);
          col += warm * (pow(nv, 3.) * .02 + pow(max(1. - nv, 0.), 3.) * .10 * (.5 + soft));

          // Boat shadow, so jumps are easy to read.
          float shade = 1.;
          for (int i = 0; i < SHADOWS; i++) {
            vec4 g = uShadow[i];
            vec2 sd = p - g.xy;
            if (g.w <= 0. || dot(sd, sd) > 90.) continue;
            float ch = cos(g.z), sh = sin(g.z);
            vec2 sl = vec2(sd.x * ch - sd.y * sh, sd.x * sh + sd.y * ch) / vec2(1.8, 4.2) / uShadowSize[i];
            shade *= 1. - g.w * smoothstep(1.3, .55, length(sl));
          }
          col *= shade;

          // How much foam is here, from waves, shore, wakes and splashes.
          float wake = texture2D(uFoam, uv).r * step(abs(p.x), uHalf) * step(abs(p.y), uHalf);
          float lap = .5 + .5 * sin(shore * 2.4 + uTime * 1.15 + soft * 7.);
          float cover = wake;
          cover = max(cover, (exp(-max(shore - .15, 0.) * 1.15) * (.55 + .55 * lap)) * .95);
          cover = max(cover, smoothstep(.75, 1.75, vCrest + (soft - .5) * 1.3) * .52);
          for (int i = 0; i < RINGS; i++) {
            vec4 g = uRings[i];
            if (g.w <= 0.) continue;
            float d = abs(length(p - g.xy) - g.z);
            cover = max(cover, g.w * (1. - smoothstep(.0, 1.1, d)) * .95);
          }
          float hole = 0.;
          if (uWhirl.z > 0.) {
            // Long arms of foam winding into the hole.
            vec2 w = p - uWhirl.xy; float wd = length(w), wa = atan(w.y, w.x);
            float arms = .5 + .5 * sin(wa * 3. - log(max(wd, 1.)) * 7.5 - uTime * 3.4 + soft * 2.);
            float inside = uWhirl.z * smoothstep(uWhirlR.x, uWhirlR.x * .3, wd);
            cover = max(cover, inside * (.18 + .62 * arms * arms) + uWhirl.z * .8 * smoothstep(uWhirlR.y * 1.5, uWhirlR.y * .7, wd));
            hole = uWhirl.z * smoothstep(uWhirlR.x * .5, 0., wd);
          }
          float along = dot(p, uGiant.xy), across = p.x * uGiant.y - p.y * uGiant.x - uGiantB.x;
          float band = smoothstep(uGiantB.w, uGiantB.w * .8, abs(across));
          if (uGiant.w > 0.) {
            float g = (along - uGiant.z) / uGiantB.z;
            // Breaking crest, and foam torn off behind it.
            cover = max(cover, uGiant.w * band * (smoothstep(.55, .0, abs(g - .12)) * 1.05 + smoothstep(-3.4, -.4, g) * step(g, 0.) * .5 * (.4 + soft)));
          }
          float mat = texture2D(uFoamMap, p / 9.5 + r * .02).r * .6 + texture2D(uFoamMap, p.yx / 3.7).r * .4;
          float foam = smoothstep(1. - cover, 1.42 - cover, mat) * smoothstep(0., .12, cover);
          // Milky water left behind under the foam.
          col = mix(col, vec3(.10, .26, .28) * (light + warm), clamp(cover * .55, 0., .42));
          float lit = .42 + .75 * max(dot(N, normalize(vec3(uSunSky.x, .55, uSunSky.z))), 0.);
          vec3 white = vec3(.74, .77, .80) * lit * (.72 + .38 * mat) * shade * (light + warm);
          col = mix(col, white, clamp(foam, 0., 1.) * .94);

          col *= 1. - hole * .5 * (1. - foam);
          if (uPath > 0.) {
            // Arrows on the water show the way of the giant wave before it comes.
            float chevron = fract((along + abs(across) * .55) / 34. - uTime * .5);
            float mark = smoothstep(.0, .07, chevron) * smoothstep(.08, .07, chevron) * smoothstep(uGiantB.w, uGiantB.w * .93, abs(across)) * step(uGiant.z, along);
            mark = max(mark, .8 * smoothstep(1.1, .3, abs(abs(across) - uGiantB.w * .95)) * step(uGiant.z, along));
            // Broken up by the water, like dye rather than paint.
            mark *= .35 + .65 * smoothstep(.25, .6, mat + soft * .3);
            col = mix(col, vec3(1., .42, .10), mark * uPath * .4 * smoothstep(260., 90., dist));
          }
          // Oil film: dark, shiny, with fire licking over it.
          if (burning > 0.) {
            float lick = texture2D(uFoamMap, p / 5.3 + vec2(uTime * .11, -uTime * .07)).r * texture2D(uFoamMap, p.yx / 8.1 - uTime * .05).r * 2.4;
            col = mix(col, vec3(.012, .010, .009) + sky * .05, burning * .8);
            col += vec3(3.4, .95, .16) * burning * smoothstep(.38, .95, lick);
          }
          for (int i = 0; i < ZONES; i++) {
            // A held zone has a full ring in the team colour. While it is being taken, the ring fills up around it.
            vec4 g = uZones[i];
            if (g.z <= 0.) continue;
            vec2 zp = p - g.xy;
            float d = length(zp);
            if (d > g.z + 2.) continue;
            vec3 team = g.w > 0. ? vec3(.05, .42, 1.2) : vec3(1.25, .10, .05);
            float turn = atan(zp.x, zp.y) / 6.28318 + .5;
            float filled = step(turn, abs(g.w));
            float ring = smoothstep(1.1, .5, abs(d - g.z));
            float broken = .45 + .55 * smoothstep(.2, .55, mat + soft * .3);
            col = mix(col, mix(vec3(.78, .84, .88), team, filled), ring * broken * .85);
            if (abs(uZoneOwner[i]) > .5) col = mix(col, uZoneOwner[i] > 0. ? vec3(.05, .42, 1.2) : vec3(1.25, .10, .05), .10 * smoothstep(g.z * .2, g.z, d) * step(d, g.z));
          }
          for (int i = 0; i < MARKS; i++) {
            // Mortar: a red circle that fills up as the shell comes down. Your own is blue.
            vec4 g = uMarks[i];
            if (g.z <= 0.) continue;
            float d = length(p - g.xy) / g.z;
            if (d > 1.1) continue;
            vec3 tint = g.w > 0. ? vec3(1.5, .16, .06) : vec3(.12, .62, 1.5);
            float t = abs(g.w);
            float edge = smoothstep(.09, .03, abs(d - .97)) + .55 * smoothstep(.06, .02, abs(d - t));
            edge *= .55 + .45 * smoothstep(.2, .55, mat + soft * .3);
            col = mix(col, tint, clamp(edge * .85 + (d < t ? .22 : .08) * step(d, 1.), 0., .9));
          }

          float alpha = 1. - exp(-max(depth, 0.) * .42);
          alpha = max(max(alpha, foam), mirror * .8);
          alpha = mix(.12, 1., alpha);

          float haze = 1. - exp(-pow(dist / uHaze, 1.6));
          vec3 far = skyColor(vec3(-V.x, .015, -V.z), 5.);
          col = mix(col, far, haze);
          gl_FragColor = vec4(col, max(alpha, haze));
        }`});this.mesh=new df(this.grids.high,a),this.mesh.frustumCulled=!1,this.mesh.renderOrder=1,this.syncSea(t),this.setMap(e)}setMap(e){let t=this.depths.get(e.id);t||this.depths.set(e.id,t=e7(e)),this.mesh.material.uniforms.uDepth.value=t}beam(e,t,n,r,i,a){let o=this.mesh.material.uniforms;o.uBeam.value.set(e,t,n,r),o.uBeamB.value.set(i,a)}fires(e){let t=this.mesh.material.uniforms.uFires.value;for(let n=0;n<C5;n++){let r=e[n];t[n].set(r?.x??0,r?.z??0,r?.radius??1,r?Math.min(1,r.left/2.5):0)}}setQuality(e){this.mesh.geometry=this.grids[e]}syncSea(e){let t=this.mesh.material.uniforms;e.waves.forEach((e,n)=>{let r=e.angle*Math.PI/180;t.uWaveA.value[n].set(Math.sin(r),Math.cos(r),Math.PI*2/e.length,e.speed),t.uWaveB.value[n].set(e.height,this.phases[n])}),t.uSea.value.set(e.amplitude,e.crestSharpness,e.shoalDepth,e.shoalMin)}syncEvent(e){let t=this.mesh.material.uniforms,{whirlpool:n,wave:r}=this.match;d3.value=e.level,t.uWhirl.value.set(e.whirlX,e.whirlZ,e.whirl,n.dip),t.uWhirlR.value.set(n.radius,n.core),t.uGiant.value.set(e.dirX,e.dirZ,e.front,e.giant),t.uGiantB.value.set(e.offset,r.height,r.length,r.band);let i=e.marked&&e.front!==0?1:0;t.uPath.value+=(i-t.uPath.value)*.06,t.uPath.value<.01&&(t.uPath.value=0)}zones(e){let t=this.mesh.material.uniforms;for(let n=0;n<S5;n++){let r=e[n];t.uZones.value[n].set(r?.x??0,r?.z??0,r?.radius??0,r?.hold??0),t.uZoneOwner.value[n]=r?.owner===0?1:r?.owner===1?-1:0}}marks(e){let t=this.mesh.material.uniforms.uMarks.value;for(let n=0;n<x5;n++){let r=e[n];r?t[n].set(r.x,r.z,r.radius,Math.max(.02,r.progress)*(r.own?-1:1)):t[n].set(0,0,0,0)}}ring(e,t,n,r){this.ringCount<y5&&this.rings[this.ringCount++].set(e,t,n,r)}update(e,t,n){let r=this.mesh.material.uniforms;r.uTime.value=e,r.uFoam.value=t;for(let e=0;e<b5;e++){let t=n[e];r.uShadow.value[e].set(t?.x??0,t?.z??0,t?.heading??0,t?.strength??0),r.uShadowSize.value[e]=t?.size??1}for(let e=this.ringCount;e<y5;e++)this.rings[e].set(0,0,0,0);this.ringCount=0}},r7={harbour:{sun:`#ffb679`,sunPower:4.2,sky:1,fog:`#8c93a3`,fogAmount:.0011,haze:900,tint:[1,1,1,0]},ice:{sun:`#ffd9b8`,sunPower:3.6,sky:1.1,fog:`#9fb0c4`,fogAmount:.0018,haze:620,tint:[.9,1.03,1.2,.62]},oil:{sun:`#ff9f55`,sunPower:4.4,sky:.85,fog:`#a08468`,fogAmount:.0022,haze:520,tint:[1.16,.93,.7,.66]}},i7={sun:`#8fa8d8`,sunPower:.32,sky:.17,fog:`#05080d`,fogAmount:.0034,haze:330,tint:[1,1,1,0]},a7=1500,o7=34,s7=class{world;scene;group=new cc;onStrike=()=>{};sun=new p_;flash=new xg(`#a9bdff`,`#2a3350`,0);spots=[0,Math.PI].map(()=>new c_(`#ffe0a6`,0,0,.2,.55,0));rain;bolt=null;strikeIn=3;age=9;power=0;constructor(e,t,n){this.world=e,this.scene=t;let{sun:r}=this;r.position.copy(S6).multiplyScalar(300),r.castShadow=!0,r.shadow.mapSize.setScalar(n),r.shadow.bias=-6e-4,r.shadow.normalBias=.25,Object.assign(r.shadow.camera,{left:-170,right:170,top:90,bottom:-90,near:60,far:560}),this.group.add(r,this.flash);for(let e of this.spots)this.group.add(e,e.target);let i=new Float32Array(a7*6),a=new Float32Array(a7*2);for(let e=0;e<a7;e++){let t=[Math.random(),Math.random(),Math.random()];i.set(t,e*6),i.set(t,e*6+3),a[e*2+1]=1}let o=new mu;o.setAttribute(`position`,new wl(i,3)),o.setAttribute(`aEnd`,new wl(a,1)),this.rain=new tm(o,new oh({transparent:!0,depthWrite:!1,blending:2,uniforms:{uTime:{value:0},uFlash:i3.uFlash,uEye:{value:new U}},vertexShader:`attribute float aEnd; uniform float uTime; uniform vec3 uEye; varying float vA;
        void main(){
          vec3 fall = vec3(5., -31., 3.);
          vec3 p = position * ${o7}. + fall * uTime * (.85 + .3 * fract(position.x * 91.7));
          p = mod(p - uEye, ${o7}.) - ${o7/2}. + uEye;
          float d = length(p - uEye);
          p += fall * .021 * aEnd;
          vA = smoothstep(1.5, 5., d) * smoothstep(${o7/2}., 9., d);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
        }`,fragmentShader:`varying float vA; uniform vec4 uFlash; void main(){ gl_FragColor = vec4(vec3(.42, .50, .62) * vA * (.20 + uFlash.w * .5), 1.); }`})),this.rain.frustumCulled=!1,this.rain.renderOrder=7,this.group.add(this.rain),this.set()}get storm(){return this.world.weather===`storm`}set(){let e=r7[this.world.config.map.id],t=this.storm?i7:e;this.sun.color.set(t.sun),this.sun.intensity=t.sunPower,this.scene.environmentIntensity=t.sky,this.scene.fog=new gc(t.fog,t.fogAmount),i3.uHaze.value=t.haze,i3.uTint.value.set(...t.tint),i3.uNight.value=+!!this.storm,i3.uFlash.value.w=0;let n=this.world.config.map.radius+10;Object.assign(this.sun.shadow.camera,{left:-n,right:n,top:n*.53,bottom:-n*.53}),this.sun.shadow.camera.updateProjectionMatrix();for(let e of this.spots)e.visible=this.storm;this.rain.visible=this.flash.visible=this.storm,this.age=9,this.strikeIn=2.5,this.dropBolt()}dropBolt(){this.bolt&&=(this.group.remove(this.bolt),this.bolt.geometry.dispose(),this.bolt.material.dispose(),null)}strike(e){this.dropBolt();let t=e+(Math.random()-.5)*2.6,n=Math.random(),r=420+n*700,i=[],a=[Math.cos(t),-Math.sin(t)],o=(e,n,s,c,l)=>{let u=0;for(;n>0&&n>c;){let c=e+(Math.random()-.5)*26+l*.6,d=n-8-Math.random()*12,f=r/700*s;for(let[o,s]of[[e-f,n],[e+f,n],[c-f,d],[c-f,d],[e+f,n],[c+f,d]])i.push(Math.sin(t)*r+a[0]*o,s,Math.cos(t)*r+a[1]*o);if(s>1.2&&Math.random()<.3&&o(c,d,s*.42,d-60-Math.random()*90,(Math.random()<.5?-1:1)*(12+Math.random()*14)),e=c,n=d,u++>60)break}};o(0,330,1.9,0,(Math.random()-.5)*8);let s=new mu().setAttribute(`position`,new eu(i,3));this.bolt=new df(s,new yd({color:new q(9,11,18),side:2,transparent:!0,fog:!1,blending:2,depthWrite:!1})),this.bolt.frustumCulled=!1,this.group.add(this.bolt),i3.uFlash.value.set(Math.sin(t),0,Math.cos(t),0),this.age=0,this.power=1-n*.45,this.onStrike(n)}update(e,t,n){if(!this.storm)return;if(this.rain.material.uniforms.uTime.value=e%1e3,this.rain.material.uniforms.uEye.value.copy(n.position),this.strikeIn-=t,this.age+=t,this.strikeIn<=0){let e=n.matrixWorld.elements;this.strike(Math.atan2(-e[8],-e[10])),this.strikeIn=4+Math.random()*9}let r=this.age,i=this.power*a(Math.exp(-r*7)+.75*Math.exp(-(((r-.24)/.07)**2))+.4*Math.exp(-Math.max(0,r-.3)*3.2)*(r>.3),0,1);i3.uFlash.value.w=i,this.flash.intensity=i*2.4,this.bolt&&(this.bolt.material.opacity=a(1.15-r*2.4,0,1),r>.6&&this.dropBolt());let{lamp:o}=this.world.config.map,{beamWidth:s,beamReach:c}=this.world.config.match.storm;this.spots.forEach((t,n)=>{let r=this.world.beamAngle(e)+n*Math.PI;t.position.set(o.x,o.height,o.z),t.target.position.set(o.x+Math.sin(r)*75,0,o.z+Math.cos(r)*75),t.intensity=6.5,t.angle=s*1.1,t.distance=c*1.15})}},c7=[{name:`high`,ratio:1.5,grid:`high`,particles:1,rich:!0},{name:`medium`,ratio:1,grid:`high`,particles:.7,rich:!0},{name:`medium, 85% size`,ratio:.85,grid:`high`,particles:.7,rich:!0},{name:`medium, 70% size`,ratio:.7,grid:`low`,particles:.6,rich:!0},{name:`low`,ratio:.55,grid:`low`,particles:.4,rich:!1}],l7=[{name:`phone high`,ratio:1.6,grid:`low`,particles:.6,rich:!0},{name:`phone medium`,ratio:1.25,grid:`low`,particles:.5,rich:!0},{name:`phone medium, smaller`,ratio:1,grid:`low`,particles:.45,rich:!1},{name:`phone low`,ratio:.75,grid:`low`,particles:.35,rich:!1}],u7=class{world;me;rig=new a6;enemyView=!1;auto;graphics=`auto`;shown=null;killer=-1;renderer;scene=new _c;foam;levels;water;bays=new Map;bay;weather;finish;boats=new Map;arsenal;supply;spot=new U;effects;shadowsDue=0;shadowsAt=1/0;constructor(e,t,n=0,r=!1){this.world=t,this.me=n,this.levels=r?l7:c7,this.auto=new p6(this.levels.length-1),this.foam=new mb(212,r?1024:2048),this.renderer=new r3({antialias:!1,powerPreference:`high-performance`}),this.renderer.shadowMap.enabled=!0,this.renderer.shadowMap.autoUpdate=!1,e.append(this.renderer.domElement),this.weather=new s7(t,this.scene,r?2048:4096),this.water=new n7(t.config.map,t.config.sea,t.config.match,t.phases),this.arsenal=new d6(t),this.supply=new v5(t),this.effects=new fb(t,this.foam,this.water),this.scene.add(this.weather.group,function(){let e=[],t=[],n=[],r=(r,i,a,o,s,c)=>{let l=e.length/3;for(let u=0;u<=150;u++){let d=u/150,f=r+(i-r)*d,p=Math.sin(d*9+s)*.35+Math.sin(d*23+s*2)*.2+Math.abs(Math.sin(d*47+s*3))*.14+Math.sin(d*121+s)*.045,m=Math.max(0,.55+p)*o*Math.sin(Math.PI*d)**.6,h=Math.cos(f)*a,g=Math.sin(f)*a;if(e.push(h,-12,g,h,m,g),n.push(c,c),u<150){let e=l+u*2;t.push(e,e+1,e+2,e+2,e+1,e+3)}}};r(1.5,3.3,1500,170,1,.8),r(1.9,2.9,1100,90,4,.62),r(3.9,5.6,1600,210,2.3,.82),r(4.4,5.2,1150,100,7,.65),r(-.9,.05,1550,130,5.1,.84);let i=new mu;i.setAttribute(`position`,new eu(e,3)),i.setAttribute(`aFade`,new eu(n,1)),i.setIndex(t);let a=new df(i,new oh({side:2,uniforms:C6,vertexShader:`attribute float aFade; varying float vFade; varying vec3 vP; void main(){ vFade = aFade; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,fragmentShader:`varying float vFade; varying vec3 vP; ${T6}
      void main(){ vec3 sky = skyColor(vec3(normalize(vP.xz), .03).xzy, 5.);
        float low = 1. - smoothstep(0., 60., vP.y);
        gl_FragColor = vec4(mix(vec3(.030, .040, .060) * (1. - uNight * .85), sky, clamp(vFade + low * .14, 0., 1.)), 1.); }`}));return a.frustumCulled=!1,a}(),this.water.mesh,this.arsenal.group,this.supply.group,this.effects.particles.mesh,this.effects.light),this.finish=new _b(this.renderer,this.scene,this.rig.camera),this.setPlace(),this.applyQuality(),addEventListener(`resize`,()=>{this.applyQuality(),this.redraw()})}async load(){let[e]=await Promise.all([E6(this.renderer,this.scene),this.bay.ready]);this.scene.add(e),this.weather.set(),this.shadowsDue=2}setPlace(){let e=this.world.place,t=this.bays.get(e.id);t||(this.bays.set(e.id,t=new _5(this.world,e)),this.scene.add(t.group),t.ready.then(()=>{this.shadowsDue=2}));for(let e of this.bays.values())e.group.visible=e===t;this.bay=t,this.water.setMap(e),this.weather.set(),this.shadowsDue=2}get frameMs(){return this.auto.frameMs}get quality(){return{auto:this.auto.level,high:0,medium:1,low:this.levels.length-1}[this.graphics]}get qualityName(){return this.levels[this.quality].name}setGraphics(e){e!==this.graphics&&(this.graphics=e,this.applyQuality(),this.redraw())}redraw(){this.shown&&this.render(this.shown[0],.001,this.shown[1],0)}applyQuality(){let e=this.levels[this.quality];this.renderer.setPixelRatio(Math.min(devicePixelRatio,e.ratio)),this.renderer.setSize(innerWidth,innerHeight),this.finish.resize(innerWidth,innerHeight,Math.min(devicePixelRatio,e.ratio),e.rich),this.water.setQuality(e.grid),this.effects.particles.density=e.particles,this.rig.camera.aspect=innerWidth/innerHeight,this.rig.camera.updateProjectionMatrix()}view({id:e,type:t}){let n=this.boats.get(e),r=e===this.me?lt(e):ut(this.world,e);return n&&(n.type!==t||n.color!==r)&&(this.scene.remove(n.group),n.group.traverse(e=>{e instanceof df&&e.geometry.dispose()}),n=void 0),n||(n=new i6(this.world,r,e===this.me,t),this.boats.set(e,n),this.scene.add(n.group)),n}onEvent(e,t){let n=t.boats.find(t=>t.id===e.boat);this.effects.onEvent(e,n),this.bay.onEvent(e,t.time);let r=this.boats.get(e.boat),i=e.boat===this.me,o=t.boats.find(e=>e.id===this.me),s=o?a(1-Math.hypot(e.x-o.x,e.z-o.z)/45,0,1):0,c=0;e.type===`land`&&(r?.bounce(a(e.impact*.12,.2,1)),c=a((e.impact-4)/14,0,.6)),e.type===`bump`&&(r?.bounce(.8),c=a(e.impact/20,.2,.8)),e.type===`surfaced`&&(r?.bounce(-1),c=.4),e.type===`boost`&&r?.bounce(-.5*e.level),e.type===`fire`&&(r?.bounce(n&&n.rapid>0?.12:.35),c=n&&n.rapid>0?.08:.22),e.type===`hit`&&(r?.bounce(.7),c=a(e.amount/35,.35,.9)),e.type===`ram`&&(r?.bounce(.9),c=a(e.impact/30,.2,.8)),e.type===`ram`&&e.other===this.me&&this.rig.kick(c),i&&this.rig.kick(c),(e.type===`explode`||e.type===`sink`||e.type===`supplySunk`||e.type===`crash`)&&this.rig.kick(s*.75),e.type===`break`&&e.kind!==`floe`&&this.rig.kick(s*(e.kind===`rig`?1.4:.8)),e.type===`break`&&e.kind===`pier`&&(this.shadowsAt=t.time+2.5),e.type===`break`&&(e.kind===`berg`||e.kind===`wall`)&&(this.shadowsAt=t.time+1.8),e.type===`mend`&&e.piece.startsWith(`wall`)&&(this.shadowsAt=t.time),e.type===`break`&&e.kind===`rig`&&(this.shadowsAt=t.time+5.2),i&&e.type===`respawn`&&this.rig.snap()}setMe(e){if(e!==this.me){this.me=e;for(let e of this.boats.values())this.scene.remove(e.group);this.boats.clear()}}reset(){this.effects.reset(),this.shadowsAt=1/0,this.shadowsDue=1,this.rig.snap()}project(e,t,n){let r=this.spot.set(e,t,n).project(this.rig.camera);return r.z>1||r.z<-1?null:{x:(r.x*.5+.5)*innerWidth,y:(.5-r.y*.5)*innerHeight}}render(e,t,n,r=t){r>0&&this.auto.update(r)&&this.graphics===`auto`&&this.applyQuality(),this.shown=[e,n];let{time:i}=e,o=e.boats.find(e=>e.id===this.me);this.water.syncSea(this.world.config.sea),this.water.syncEvent(this.world.sea(i));let{guns:s,config:{match:c}}=this.world,l=e=>e===this.me||!this.world.boats.some(t=>t.id===e&&t.team!==o.team)?0:1,u=!s||!this.world.timed?[]:[{...s,owner:s.owner<0?-1:l(s.owner),hold:s.owner>=0?s.left/c.guns.time*(l(s.owner)?-1:1):s.hold*(l(s.by)?-1:1)}];this.water.zones([...this.world.zones,...u]);let d=this.world.pieces.filter(e=>e.state===`fuse`).flatMap(e=>{let{blast:t,fuse:n,calve:r}=this.world.config.breaks[e.kind],i=1-e.left/n;return(e.kind===`pier`?[-5.2,5.2]:[0]).map(n=>({x:e.atX+n,z:e.atZ,radius:t?.radius??r?.radius??(e.kind===`pier`?5.4:3.8),progress:i,own:!1}))});this.water.marks([...d,...[...e.strikes].sort((e,t)=>Math.hypot(e.x-o.x,e.z-o.z)-Math.hypot(t.x-o.x,t.z-o.z)).map(e=>({x:e.x,z:e.z,radius:e.radius,progress:1-e.left/e.delay,own:e.by===this.me}))]);for(let[t,n]of this.boats)n.group.visible=e.boats.some(e=>e.id===t);for(let n of e.boats)this.view(n).update(n,i,t,n.id===this.me?!this.enemyView:this.world.lit(n,i),n.id!==this.me&&this.world.dark(o,n,i));n===`replay`?this.rig.film(o,e.boats.find(e=>e.id===this.killer),this.world,i,t):this.rig.update(o,this.world,i,t,n),this.rig.camera.updateMatrixWorld(),this.arsenal.update(e,this.me,t,this.rig.camera),this.effects.update(e,this.me,t,this.rig.camera),this.supply.update(e),this.bay.update(i,t,this.rig.camera.position),this.weather.update(i,t,this.rig.camera),w6.value=i;let{lamp:f}=this.world.config.map,{storm:p}=this.world.config.match;this.water.beam(f.x,f.z,this.world.beamAngle(i),+!!this.weather.storm,p.beamWidth,p.beamReach),this.water.fires(this.world.fires),p3.value.set(o.x,o.y+.5,o.z),i>this.shadowsAt&&(this.shadowsAt=1/0,this.shadowsDue=1),this.shadowsDue>0&&(this.shadowsDue--,this.renderer.shadowMap.needsUpdate=!0),this.foam.update(this.renderer,t);let m=e.boats.filter(e=>!e.sunk&&e.submerge<.95).sort((e,t)=>Math.hypot(e.x-o.x,e.z-o.z)-Math.hypot(t.x-o.x,t.z-o.z)).slice(0,4).map(e=>{let t=Math.max(0,e.y-this.world.seaHeightAt(e.x,e.z,i));return{x:e.x,z:e.z,heading:e.heading,size:1+t*.06,strength:(1-e.submerge)*a(.6-t*.05,.25,.6)}});this.water.update(i,this.foam.texture,m),this.finish.render(i,t,+(o.boostTime>0),F(o)&&!o.sunk?1:0)}},d7=`ABCDEFGHJKM`,f7=`NPQRSTUVWXYZ`,p7=d7+f7,m7=e=>e[Math.floor(Math.random()*e.length)],h7=e=>m7(e===`server`?f7:d7)+m7(p7)+m7(p7)+m7(p7),g7=e=>f7.includes(e[0]??`-`),_7=class extends Error{},v7=`wss://full-fathom-fight-production.up.railway.app`,y7=v7!==``,b7=30,x7=4e3;function S7(e){return new Promise((t,n)=>{let r=new WebSocket(`${v7}?room=${encodeURIComponent(e)}`),i=!1,a=e=>{clearTimeout(o),r.onclose=null,r.close(),n(e)},o=setTimeout(()=>a(Error(`The server did not answer.`)),b7*1e3),s={send:e=>{r.readyState===WebSocket.OPEN&&r.send(JSON.stringify(e))},fast:e=>{r.readyState===WebSocket.OPEN&&r.bufferedAmount<x7&&r.send(JSON.stringify(e))},close:()=>r.close(),alive:()=>r.readyState===WebSocket.OPEN,route:async()=>`through the server`,onMessage:()=>{},onClose:()=>{}};r.onclose=()=>{i?s.onClose():a(Error(`Could not reach the server.`))},r.onmessage=n=>{let r;try{r=JSON.parse(String(n.data))}catch{return}i?s.onMessage(r):r?.k===`room`&&(r.code?(i=!0,clearTimeout(o),t({code:r.code,line:s})):a(e===`new`?Error(`The server is full right now.`):new _7(`There is no game with the code ${e}.`)))}})}var C7=15,w7=90;function T7(e,t,n){if(!e||Math.hypot(e.x-t.x,e.z-t.z)>6)return t;let r=r=>o(e[r],t[r],n);return{...t,x:r(`x`),y:r(`y`),z:r(`z`),heading:r(`heading`),yawRate:r(`yawRate`),submerge:r(`submerge`)}}var E7=class{world;controllers;me;lagMs=0;tape=[];leftover=0;history=[];late=[];constructor(e,t,n=0){this.world=e,this.controllers=t,this.me=n,this.remember()}remember(){let e=this.world;this.history.push({time:e.time,boats:e.boats.map(e=>({...e})),shots:e.shots.map(e=>({...e})),torpedoes:e.torpedoes.map(e=>({...e})),mines:e.mines.map(e=>({...e})),crates:e.crates.map(e=>({...e})),harpoons:e.harpoons.map(e=>({...e})),tethers:e.tethers.map(e=>({...e})),strikes:e.strikes.map(e=>({...e})),supply:e.supply&&{...e.supply}}),this.history.length>17&&this.history.shift()}advance(e){let t=[];for(this.leftover+=Math.min(e,.25);this.leftover>=fn;){this.leftover-=fn;let e=this.world.step(new Map(this.controllers.map(e=>[e.boatId,e.read()])));for(let n of e)this.lagMs>0&&n.boat!==this.me&&n.boat>=0?this.late.push({at:this.world.time+this.lagMs/1e3,event:n}):t.push(n);this.remember(),this.tape.push({frame:this.history.at(-1),events:e}),this.tape.length>w7&&this.tape.shift()}for(;this.late.length&&this.late[0].at<=this.world.time;)t.push(this.late.shift().event);return t}reset(){this.leftover=0,this.history=[],this.tape.length=0,this.late=[],this.remember()}get viewTime(){return this.world.time-fn+this.leftover}frame(){let e=this.leftover/fn,t=this.history.length-1,n=e=>this.history[Math.max(0,e)],r=Math.min(C7,Math.round(this.lagMs/1e3/fn)),i=n(t),a=n(t-r),o=(t,n,r)=>t.boats.filter(e=>e.id===this.me===r).map(t=>T7(n.boats.find(e=>e.id===t.id),t,e)),s=fn*(1-e),c=this.world.config.combat.torpedo.speed,l=this.world.config.match.supply.speed,u=this.world.config.combat.harpoon.speed,d=e=>[...i[e].filter(e=>e.by===this.me),...a[e].filter(e=>e.by!==this.me)];return{time:this.viewTime,boats:[...o(i,n(t-1),!0),...o(a,n(t-r-1),!1)],shots:d(`shots`).map(e=>({...e,x:e.x-e.vx*s,y:e.y-e.vy*s,z:e.z-e.vz*s})),torpedoes:d(`torpedoes`).map(e=>({...e,x:e.x-Math.sin(e.heading)*c*s,z:e.z-Math.cos(e.heading)*c*s})),mines:a.mines,crates:i.crates,harpoons:d(`harpoons`).map(e=>({...e,x:e.x-Math.sin(e.heading)*u*s,z:e.z-Math.cos(e.heading)*u*s})),tethers:i.tethers,strikes:d(`strikes`).map(e=>({...e,left:e.left+s})),supply:i.supply&&{...i.supply,...i.supply.down<0&&{x:i.supply.x-Math.sin(i.supply.heading)*l*s,z:i.supply.z-Math.cos(i.supply.heading)*l*s}}}}},e9=1.35,t9=.4,n9=class{killer=-1;tape=[];shown=0;length=1;from=0;to=0;at=0;get running(){return this.tape.length>1&&this.shown<this.length}start(e,t,n,r){this.tape=e.tape.filter(e=>e.frame.time>=t-e9-.1&&e.frame.time<=t+t9+.1),this.tape.length<10?this.stop():(this.killer=n,this.shown=0,this.length=r,this.from=this.at=Math.max(this.tape[0].frame.time,t-e9),this.to=Math.min(this.tape.at(-1).frame.time,t+t9))}stop(){this.tape=[]}next(e){this.shown=Math.min(this.length,this.shown+e);let t=this.shown/this.length,n=o(this.from,this.to,1-(1-t)**1.45),r=this.tape.filter(e=>e.frame.time>this.at&&e.frame.time<=n).flatMap(e=>e.events),i=n-this.at;this.at=n;let a=Math.max(1,this.tape.findIndex(e=>e.frame.time>=n)),s=this.tape[a-1].frame,c=this.tape[a].frame,l=Math.min(1,Math.max(0,(n-s.time)/Math.max(1e-6,c.time-s.time))),u=(e,t)=>e.map(e=>{let n=t.find(t=>t.id===e.id);return n?{...e,x:o(e.x,n.x,l),z:o(e.z,n.z,l),...e.y===void 0?{}:{y:o(e.y,n.y,l)}}:e});return{frame:{...s,time:n,boats:c.boats.map(e=>T7(s.boats.find(t=>t.id===e.id),e,l)),shots:u(s.shots,c.shots),torpedoes:u(s.torpedoes,c.torpedoes),harpoons:u(s.harpoons,c.harpoons),strikes:s.strikes.map(e=>({...e,left:e.left-l/30})),supply:s.supply&&c.supply?{...c.supply,x:o(s.supply.x,c.supply.x,l),z:o(s.supply.z,c.supply.z,l)}:c.supply},events:r,dt:i}}},r9=Math.PI/180,i9=class{boatId;world;settings;styleName;habits;random;seen=new Map;noticed=new Map;plan={kind:`roam`,x:0,z:0};planFor=0;thinkIn=0;wish=0;stuckFor=0;backFor=0;diveFor=0;ambushing=!1;pauseFire=0;wobble=0;wobblePhase;health=100;alarm=0;useItem=!1;drift=!1;seaWise={round:-1,yes:!1};pace=1;constructor(e,t,n,r,i,a={}){this.boatId=e,this.world=t,this.settings=n,this.styleName=r,this.habits=a,this.random=l(i*7349+e*9176+5),this.wobblePhase=this.random()*100}get target(){return this.plan.kind===`attack`?this.plan.id:-1}crowd=()=>0;read(){let e=this.world.boats.find(e=>e.id===this.boatId);return!e||e.sunk?(this.seen.clear(),this.diveFor=0,this.thinkIn=0,this.planFor=0,this.health=100,{...Tt}):(this.look(e),this.planFor-=fn,this.pauseFire-=fn,this.alarm-=fn,this.thinkIn-=fn,e.health<this.health&&(this.alarm=1.4),this.health=e.health,this.thinkIn<=0&&(this.thinkIn=this.settings.thinkTime*(.8+this.random()*.4),this.think(e)),this.drive(e))}look(e){let t=this.world.time;for(let n of this.world.boats){if(n.id===e.id||n.team===e.team)continue;if(n.sunk){this.seen.delete(n.id);continue}let r=!this.world.lit(n)&&F(n)&&n.divePhase!==`surfacing`&&!et(n,this.world.config.dive);this.world.dark(e,n)||r?t-(this.seen.get(n.id)?.seen??-99)>this.settings.memory&&this.seen.delete(n.id):this.seen.set(n.id,{id:n.id,x:n.x,z:n.z,vx:n.vx,vz:n.vz,heading:n.heading,health:n.health,seen:t})}}guess(e){let t=Math.min(3,this.world.time-e.seen);return{...e,x:e.x+e.vx*t,z:e.z+e.vz*t}}think(e){let{settings:t,world:n,random:r}=this,i={...t.styles[this.styleName],...this.habits},a=[...this.seen.values()].map(e=>this.guess(e)),o=t=>Math.hypot(t.x-e.x,t.z-e.z),s=t=>u(Math.atan2(t.x-e.x,t.z-e.z)-e.heading);this.wobblePhase+=t.thinkTime,this.wobble=(Math.sin(this.wobblePhase*1.7)+Math.sin(this.wobblePhase*2.9+1))*.5*t.aimWobble*(1.2-t.skill)*r9;let c=null;for(let i of n.torpedoes){if(!n.foe(i.by,e))continue;let a=Math.sin(i.heading),o=Math.cos(i.heading),s=(e.x-i.x)*a+(e.z-i.z)*o,l=(e.x-i.x)*o-(e.z-i.z)*a;s<0||s>42||Math.abs(l)>6||(this.noticed.has(i.id)||this.noticed.set(i.id,r()<.25+t.skill*.6),this.noticed.get(i.id)&&(c=i.heading+(l>=0?1:-1)*1.45))}let l=e=>o(e)*(i.likes?.includes(e.item)||e.left!==void 0?.4:1),d=e.item?null:n.crates.filter(e=>e.returnsIn<=0).sort((e,t)=>l(e)-l(t))[0]??null,f=i.leader?n.standings().find(t=>t.team!==e.team):void 0,p=e=>o(e)*(.6+.4*(e.health/100))-(i.weak??0)*(100-e.health)*.7-(f&&f.sinks>0&&e.id===f.id?90*i.leader:0)+Math.abs(s(e))*9+this.crowd(e.id)*26-(e.id===this.target?14:0)+(n.time-e.seen>.3?20:0),m=a.sort((e,t)=>p(e)-p(t))[0];if(c!==null)this.plan={kind:`dodge`,heading:c};else if(this.planFor<=0||this.plan.kind===`dodge`||this.plan.kind===`crate`&&e.item||this.plan.kind===`attack`&&!this.seen.has(this.plan.id)){this.planFor=1.2+r()*1.6;let t=this.zoneFor(e,o);if(t&&!(m&&o(m)<30&&r()<.6))this.plan=t;else if(d&&l(d)<25+75*i.crate&&r()<.25+i.crate*.7&&!(m&&o(m)<22))this.plan={kind:`crate`,x:d.x,z:d.z};else if(this.wantsGuns(o,m?o(m):999))this.plan={kind:`zone`,x:n.guns.x,z:n.guns.z,radius:n.guns.radius*.8,turn:1};else if(!e.item&&n.supply&&n.supply.down<0&&o(n.supply)<95&&o(n.supply)>20&&!(m&&o(m)<35)&&r()<.55)this.plan={kind:`roam`,x:n.supply.x+n.supply.block.hx*3,z:n.supply.z};else if(m&&(o(m)<130||f?.id===m.id))this.plan={kind:`attack`,id:m.id};else if(this.plan.kind!==`roam`||o(this.plan)<20){let e=n.config.map.crates[Math.floor(r()*n.config.map.crates.length)]??{x:0,z:0};this.plan={kind:`roam`,x:e.x,z:e.z}}}let h=e.heading,g=!1,_=this.plan.kind===`attack`?a.find(e=>e.id===this.target):void 0;if(this.plan.kind===`dodge`)h=this.plan.heading,g=!0;else if(this.plan.kind===`zone`){let{x:t,z:n,radius:r,turn:i}=this.plan,a=o(this.plan),s=Math.atan2(e.x-t,e.z-n);h=a>r*.75?s+Math.PI:s+i*(Math.PI/2+(a/r-.45)),g=a>45,a<r&&m&&o(m)<45&&(h=Math.atan2(m.x-e.x,m.z-e.z)+this.wobble)}else if(this.plan.kind!==`attack`)h=Math.atan2(this.plan.x-e.x,this.plan.z-e.z),g=o(this.plan)>40;else if(_){let t=o(_),r=ue(e.x,e.z,_,t<16?30:n.config.combat.cannon.speed);h=Math.atan2(r.x-e.x,r.z-e.z)+this.wobble,g=t>55;let a=Math.abs(u(Math.atan2(e.x-_.x,e.z-_.z)-_.heading))<.6;t<Math.max(i.keep,9)&&!F(e)&&(i.ram<.6||a&&e.health<45)&&(h+=(s(_)>0?-1:1)*.75)}let v=n.sea();if(v.giant>0&&this.plan.kind!==`dodge`){this.seaWise.round!==n.round&&(this.seaWise={round:n.round,yes:r()<.3+t.skill*.6});let i=e.x*v.dirX+e.z*v.dirZ-v.front;if(this.seaWise.yes&&i>-4&&i<48&&ln(n.config.match,v,e.x,e.z)>.3){let t=Math.atan2(v.dirX,v.dirZ);h=Math.abs(u(t-e.heading))<Math.PI/2?t:t+Math.PI}}if(this.diveFor<=0&&e.diveCooldown<=0&&!e.airborne&&e.divePhase===`surface`&&n.depthAt(e.x,e.z)>n.config.dive.minDepth+1){let t=a.find(t=>o(t)<34&&Math.abs(u(Math.atan2(e.x-t.x,e.z-t.z)-t.heading))<.3);this.alarm>0&&t&&r()<i.dive*(e.health<60?.5:.28)?(this.diveFor=1.4+r()*2.2,this.ambushing=r()<i.ambush,this.ambushing&&(this.plan={kind:`attack`,id:t.id})):_&&o(_)>14&&o(_)<40&&Math.abs(s(_))<.6&&r()<i.ambush*.2&&(this.diveFor=5,this.ambushing=!0)}if(this.diveFor>0&&this.ambushing&&_){let t=n.config.dive.foamWarningTime,r=Math.hypot(e.vx,e.vz),i=Math.hypot(_.x+_.vx*t-e.x-Math.sin(e.heading)*r*t,_.z+_.vz*t-e.z-Math.cos(e.heading)*r*t);F(e)&&i<3.5&&(this.diveFor=0)}if(this.useItem=!1,(e.item===`torpedo`||e.item===`salvo`)&&_&&!F(e)){let i=ue(e.x,e.z,_,n.config.combat.torpedo.speed);Math.abs(s(i))<5*r9&&o(_)>9&&o(_)<62&&r()<.3+t.skill*.4&&this.clearLine(e,_)&&(this.useItem=!0)}if(e.item===`mines`&&!F(e)&&(a.some(e=>o(e)<30&&Math.abs(s(e))>2.3)&&r()<.4||r()<.01)&&(this.useItem=!0),_&&!F(e)){let i=o(_),a=Math.abs(s(_)),{combat:c}=n.config,l=.15+t.skill*.4,u=n.time-_.seen<.3;e.item===`harpoon`&&u&&i>9&&i<c.harpoon.range-3&&a<c.harpoon.aimAngle*.6*r9&&r()<l&&this.clearLine(e,_)&&(this.useItem=!0),e.item===`rapid`&&u&&i<c.cannon.range&&a<10*r9&&r()<l&&(this.useItem=!0),e.item===`barrage`&&u&&i>14&&i<c.mortar.range-5&&a<c.mortar.aimAngle*.8*r9&&r()<l&&(this.useItem=!0),e.item===`mortar`&&u&&i>16&&i<c.mortar.range-10&&a<c.mortar.aimAngle*.8*r9&&r()<l&&(this.useItem=!0)}if(!F(e)){let t=a.filter(e=>o(e)<n.config.combat.shockwave.radius-2).length;e.item===`shockwave`&&(t>1||t===1&&r()<.25)&&(this.useItem=!0),e.item===`shield`&&this.alarm>0&&(e.health<65||r()<.12)&&(this.useItem=!0)}this.wish=this.safeHeading(e,h);let y=Math.abs(u(this.wish-e.heading)),b=Math.hypot(e.vx,e.vz)>15;this.drift?(y<.25||!b||this.pace<1)&&(this.drift=!1):this.drift=g&&b&&this.pace===1&&y>.8-.35*(i.drift??0)&&r()<.5+.4*(i.drift??0)}wantsGuns(e,t){let n=this.world.guns;return!n||!this.world.timed||n.owner>=0||n.rest>4||n.by>=0&&n.by!==this.boatId?!1:n.by===this.boatId||e(n)<115&&t>30&&this.random()<.5}zoneFor(e,t){let n=null,r=170;for(let i of this.world.zones){let a=this.world.boats.filter(t=>t.id!==e.id&&t.team===e.team&&!t.sunk&&Math.hypot(t.x-i.x,t.z-i.z)<i.radius+25).length,o=t(i)+a*55+(i.owner===e.team&&!i.contested?80:0)+this.random()*25;o<r&&(r=o,n={kind:`zone`,x:i.x,z:i.z,radius:i.radius,turn:this.random()<.5?1:-1})}return n}shipShot(e){let t=this.world.supply;if(!t||t.down>=0)return!1;let n=Math.hypot(t.x-e.x,t.z-e.z);return n<this.world.config.combat.cannon.range-4&&Math.abs(u(Math.atan2(t.x-e.x,t.z-e.z)-e.heading))<5/Math.max(n,8)}fuelShot(e){let{breaks:t,combat:n}=this.world.config;return this.world.pieces.some(r=>{let{blast:i,calve:a,aimed:o=n.cannon.range}=t[r.kind],s=Math.hypot(r.o.x-e.x,r.o.z-e.z);if(!(i??a)||r.state!==`whole`||s>o-2)return!1;let c=a?ee(this.world,r,e.x,e.z):r.o,l=i?i.radius*.8:a.radius;if((i?s<i.radius*.95:Math.hypot(c.x-e.x,c.z-e.z)<a.radius+8)||Math.abs(u(Math.atan2(r.o.x-e.x,r.o.z-e.z)-e.heading))>(r.o.kind===`box`?r.o.hx*.8:r.o.r*.7)/s)return!1;let d=e=>Math.hypot(e.x-c.x,e.z-c.z)<l;return[...this.seen.values()].some(d)&&!this.world.boats.some(t=>t.id!==e.id&&t.team===e.team&&!t.sunk&&d(t))})}clearLine(e,t){let n=Math.hypot(t.x-e.x,t.z-e.z);for(let r=6;r<n-3;r+=5){let i=e.x+(t.x-e.x)/n*r,a=e.z+(t.z-e.z)/n*r;if(this.world.depthAt(i,a)<.5||v(this.world.config.map,i,a,.5,`shots`))return!1}return!0}safeHeading(e,t){let{map:n}=this.world.config,r=F(e),i=r?this.world.config.dive.minDepth+.5:1.2,o=e.heading+a(u(t-e.heading),-1.9,1.9),s=o,c=1/0,l=this.world.sea(),d=this.world.config.match.whirlpool.radius*.55;for(let t=0;t<13;t++){let a=Math.ceil(t/2)*(t%2?1:-1)*.26,f=o+a,p=Math.abs(a)*6+Math.abs(u(f-e.heading))*.5;for(let[t,a]of[[5,70],[10,50],[16,36],[23,22],[32,9]]){let o=e.x+Math.sin(f)*t,s=e.z+Math.cos(f)*t,c=y(n,o,s,2.6,r?`divers`:`boats`),u=c?.breaks&&this.world.config.breaks[c.breaks].ram;this.world.depthAt(o,s)<i||c&&!u?p+=a:u&&(p+=a*(Math.hypot(e.vx,e.vz)>u+2&&e.health>35?.3:.85)),!r&&this.world.fires.some(e=>Math.hypot(e.x-o,e.z-s)<e.radius+1)&&(p+=a*.8),this.world.pieces.some(e=>e.state===`fuse`&&Math.hypot(e.atX-o,e.atZ-s)<(this.world.config.breaks[e.kind].blast?24:e.kind===`pier`||this.world.config.breaks[e.kind].calve?13:6))&&(p+=a*.8),Math.hypot(o,s)>n.radius-4&&(p+=a*.6),l.whirl>0&&Math.hypot(o-l.whirlX,s-l.whirlZ)<d&&(p+=a*.8),this.world.mines.some(t=>this.world.foe(t.by,e)&&Math.hypot(t.x-o,t.z-s)<5.5)&&(p+=a*.7*this.settings.skill)}p<c&&(c=p,s=f)}this.pace=1;for(let t of[8,14,20]){let i=e.x+Math.sin(e.heading)*t,a=e.z+Math.cos(e.heading)*t,o=y(n,i,a,2,r?`divers`:`boats`);if(this.world.depthAt(i,a)<.9||o&&!(o.breaks&&this.world.config.breaks[o.breaks].ram)){this.pace=t<10?.35:t<16?.6:.85;break}}return s}drive(e){let t=u(this.wish-e.heading),n=a(-t*2.6,-1,1),r=Math.min(this.pace,Math.abs(t)>1.7?.55:1),i=this.world.guns,o=!!i&&this.plan.kind===`zone`&&this.plan.x===i.x&&this.plan.z===i.z&&Math.hypot(e.x-i.x,e.z-i.z)<i.radius;o&&(r=Math.min(r,.22));let s=Math.hypot(e.vx,e.vz);this.stuckFor=s<3&&!e.airborne&&!o?this.stuckFor+fn:0,this.stuckFor>1.1&&(this.backFor=.9,this.stuckFor=0),this.backFor>0&&(this.backFor-=fn,r=-1,n=-n||1),this.diveFor>0&&(this.diveFor-=fn);let c=de(this.world,e),l=!1;c&&se(e)&&this.pauseFire<=0&&Math.abs(c.turn)<this.settings.fireAngle*r9&&e.reload<=0&&this.clearLine(e,c.boat)&&(l=!0,this.pauseFire=this.world.config.combat.cannon.reload+this.random()*1.6*(1.1-this.settings.skill)),!l&&se(e)&&this.pauseFire<=0&&e.reload<=0&&(this.fuelShot(e)||this.shipShot(e))&&(l=!0,this.pauseFire=.7);let d=this.useItem;return this.useItem=!1,{steer:n,throttle:r,drift:this.drift&&this.backFor<=0,dive:this.diveFor>0,fire:l,item:d}}},a9=[`light`,`balanced`,`heavy`],o9=class{world;session;player;settings;type=`balanced`;mode=`solo`;party=null;demo=!1;teams=new Map;bots=[];driver;constructor(e,t,n,r){this.world=e,this.session=t,this.player=n,this.settings=r,this.driver=n}get others(){return this.demo?[]:this.party?.seats??[]}get unmanned(){return!this.demo&&this.party?.ownTeam===null}get ids(){return Array.from({length:this.settings.maxBoats},(e,t)=>t).filter(e=>this.unmanned||e!==this.player.boatId)}restart(e=!1){this.demo=e,this.driver=e?new i9(this.player.boatId,this.world,this.settings,`chaser`,this.world.seed):this.player,e?this.world.clear():this.world.startMatch(this.mode),this.pickTeams();let{spawn:t,spawns:n}=this.world.config.map,r=this.player.boatId;this.unmanned||(this.world.mode===`solo`?this.put(r,this.type,t):this.put(r,this.type,[...n].sort((e,t)=>(e.x-t.x)*(this.teamOf(r)===0?1:-1))[0]));for(let e of this.others)this.put(e.driver.boatId,e.type,this.startOf(e.driver.boatId));this.bots=[],this.fill(),this.session.reset()}pickTeams(){this.teams.clear();let e=this.player.boatId,t=this.settings.maxBoats/2,n=l(this.world.seed+this.world.round*977),r=this.ids.map(e=>({id:e,at:n()})).sort((e,t)=>e.at-t.at).map(e=>e.id),i=[0,0],a=(e,t)=>{this.teams.set(e,t),i[t]++};this.unmanned||a(e,this.demo?0:this.party?.ownTeam??0);for(let e of this.others)a(e.driver.boatId,e.team);for(let e of r)this.teams.has(e)||a(e,i[0]<t?0:1)}teamOf(e){return this.world.mode===`solo`?e:this.teams.get(e)??1}startOf(e){let{spawns:t}=this.world.config.map;if(this.world.mode===`solo`)return t[e%t.length];let n=this.teamOf(e),r=this.world.boats.filter(t=>t.team===n&&t.id!==e).length;return[...t].sort((e,t)=>(e.x-t.x)*(n===0?1:-1))[r]}put(e,t,n){this.world.addBoat(e,t,{x:n.x,z:n.z,heading:Math.atan2(-n.x,-n.z)},this.teamOf(e))}choose(e){this.type=e;let t=this.world.boats.find(e=>e.id===this.player.boatId);if(!t||t.type===e)return;let n=this.world.addBoat(t.id,e,t);n.vx=t.vx,n.vz=t.vz}makeBot(e){let t=R[e],n=new i9(e,this.world,this.settings,t.style,this.world.seed+this.world.round,t.habits);return n.crowd=t=>this.bots.filter(r=>r!==n&&r.target===t&&this.teamOf(r.boatId)===this.teamOf(e)).length,n}fill(){let e=l(this.world.seed+this.world.round*131),t=this.others.map(e=>e.driver.boatId),n=this.demo?null:this.party,r=this.ids.filter(e=>!t.includes(e)),i=r.slice(0,n?n.bots?r.length:0:this.settings.count);for(let e of this.bots)!i.includes(e.boatId)&&!t.includes(e.boatId)&&this.world.removeBoat(e.boatId);this.bots=this.bots.filter(e=>i.includes(e.boatId));for(let t of i){if(this.bots.some(e=>e.boatId===t))continue;let n=e()<.65,r=a9[Math.floor(e()*a9.length)];this.put(t,n?R[t].boat:r,this.startOf(t)),this.bots.push(this.makeBot(t))}this.drive()}drive(){this.session.controllers=[...this.unmanned?[]:[this.driver],...this.others.map(e=>e.driver),...this.bots]}join(e,t){let n=e.driver.boatId,r=this.world.boats.find(e=>e.id===n);this.party.seats.push(e),this.bots=this.bots.filter(e=>e.boatId!==n),t&&r||(r&&(e.team=r.team),this.teams.set(n,e.team),this.put(n,e.type,this.startOf(n)),this.world.boats.find(e=>e.id===n).safeFor=this.world.config.combat.respawn.protection),this.drive()}leave(e){this.party.seats=this.party.seats.filter(t=>t.driver.boatId!==e),this.party.bots?this.bots.push(this.makeBot(e)):this.world.removeBoat(e),this.drive()}},s9=[`drive`,`drift`,`fire`,`dive`,`surface`,`ram`,`crate`,`torpedo`],c9=1,l9=1.5,u9=class{world;session;player;index=0;progress=0;finished=!1;letGo=!1;rest=0;turned=0;lastHeading=0;wait=0;constructor(e,t,n){this.world=e,this.session=t,this.player=n}get step(){return this.finished?null:s9[this.index]}get resting(){return this.rest>0}start(){this.world.clear(),this.world.crates=[],this.world.addBoat(this.player.boatId,`balanced`),this.session.controllers=[this.player,{boatId:c9,read:()=>Tt}],this.session.reset(),this.index=0,this.finished=!1,this.begin()}guide(){if(this.finished||this.rest>0)return null;if(this.step===`crate`)return this.world.crates[0]??null;let e=this.target;return e&&!e.sunk?e:null}skip(){this.finished||this.next()}get me(){return this.world.boats.find(e=>e.id===this.player.boatId)}get target(){return this.world.boats.find(e=>e.id===c9)}next(){this.index++,this.rest=0,this.finished=this.index>=s9.length,this.begin()}begin(){let{world:e,me:t}=this;this.progress=this.turned=this.wait=this.rest=0,this.letGo=!1,this.lastHeading=t.heading,e.removeBoat(c9),e.crates=[],t.item=null;let n=this.step;n===`fire`&&this.putTarget(32,3*e.config.combat.cannon.damage),n===`surface`&&this.putTarget(60),n===`ram`&&this.putTarget(50),n===`torpedo`&&(this.putTarget(45),t.item=`torpedo`),n===`crate`&&(e.crates=[{id:0,...this.openWater(45),item:`torpedo`,returnsIn:0,taken:0}])}putTarget(e,t){let n=this.openWater(e),r=this.world.addBoat(c9,`balanced`,{...n,heading:Math.atan2(n.x-this.me.x,n.z-this.me.z)+Math.PI/2});t&&(r.health=t)}openWater(e){let{world:t,me:n}=this,{map:r,dive:i}=t.config,a={x:n.x,z:n.z},o=-1/0;for(let s=0;s<24;s++){let c=Math.ceil(s/2)*(s%2?1:-1)*.262;for(let s of[e,e*.75]){let l=e=>({x:n.x+Math.sin(n.heading+c)*e,z:n.z+Math.cos(n.heading+c)*e}),u=0;for(let e=6;e<=s+12;e+=4){let n=l(e);t.depthAt(n.x,n.z)>i.minDepth+.8&&!v(r,n.x,n.z,7,`boats`)&&Math.hypot(n.x,n.z)<r.radius-14?u++:e>s-8?u-=6:u--}let d=u*4/(s+12)-Math.abs(c)*.12-(s<e?.05:0);d>o&&(o=d,a=l(s))}}return a}update(e,t){let{world:n,me:r}=this;if(this.finished)return!1;if(r.sunk||(r.health=Math.max(r.health,60)),r.diveCooldown=Math.min(r.diveCooldown,2),this.step===`fire`&&this.target&&(this.target.vx=this.target.vz=0),this.rest>0)return this.rest-=t,this.rest<=0&&this.next(),!1;let i=e=>e.boat===r.id,a=t=>e.some(e=>e.type===`hit`&&e.boat===c9&&e.by===r.id&&e.cause===t),o=this.target;switch(this.letGo=!1,this.step){case`drive`:{let e=r.heading-this.lastHeading;this.turned+=Math.abs(Math.atan2(Math.sin(e),Math.cos(e))),this.lastHeading=r.heading,this.wait+=Math.hypot(r.vx,r.vz)*t,this.progress=(Math.min(1,this.wait/70)+Math.min(1,this.turned/1.4))/2;break}case`drift`:this.progress=r.drifting?Math.min(.9,r.driftCharge/n.config.handling.driftSmallCharge):0,e.some(e=>i(e)&&e.type===`boost`)&&(this.progress=1);break;case`fire`:o&&(this.progress=1-Math.max(0,o.health)/(3*n.config.combat.cannon.damage)),e.some(e=>e.type===`sink`&&e.boat===c9)&&(this.progress=1);break;case`dive`:r.divePhase===`under`&&(this.wait+=t),this.progress=Math.min(1,this.wait/1.5);break;case`surface`:if(o&&F(r)&&r.divePhase!==`surfacing`){let e=n.config.dive.foamWarningTime;this.letGo=Math.hypot(r.x+r.vx*e-o.x,r.z+r.vz*e-o.z)<5}a(`surfacing`)&&(this.progress=1);break;case`ram`:a(`ram`)&&(this.progress=1);break;case`crate`:e.some(e=>i(e)&&e.type===`pickup`)&&(this.progress=1);break;case`torpedo`:a(`torpedo`)?this.progress=1:!r.item&&!n.torpedoes.length&&(this.wait+=t,this.wait>1&&(r.item=`torpedo`,this.wait=0))}return this.progress>=1?(this.progress=1,this.rest=l9,!0):((this.step===`fire`||this.step===`surface`||this.step===`ram`||this.step===`torpedo`)&&(!o||o.sunk||Math.hypot(o.x-r.x,o.z-r.z)>130)&&!F(r)&&this.putTarget(45,this.step===`fire`?3*n.config.combat.cannon.damage:void 0),!1)}},d9=e=>document.getElementById(e);function f9(e,t,n){e.replaceChildren(...t.split(/(\{\w+\}|\*\*[^*]+\*\*)/).filter(Boolean).map(e=>{let t=e.match(/^\{(\w+)\}$/)?.[1];if(t){let e=document.createElement(`kbd`);return e.textContent=n.names(t)[0]??`?`,e}if(e.startsWith(`**`)){let t=document.createElement(`b`);return t.textContent=e.slice(2,-2),t}return document.createTextNode(e)}))}var p9=class{bindings;touching;shown=``;lessons;constructor(e,t,n){var r;this.bindings=e,this.touching=n,this.lessons=(r=Math.round(t.combat.ram.minSpeed*1.944),{drive:{title:`Take the wheel`,keys:`Hold {ahead} to go. Steer with {left} and {right}. {back} brakes and reverses.`,touch:`Push the left side of the screen forward to go, and lean your thumb to steer. Pull back to reverse.`},drift:{title:`Drift for a boost`,keys:`At speed, hold {drift} while turning. When the bar passes the line, let go.`,touch:`At speed, hold **Drift** while turning. When the bar passes the line, let go.`},fire:{title:`Sink the target`,keys:`Point the bow at it and hold {fire}. Aim is helped a little inside the orange ring.`,touch:`Point the bow at it and hold **Fire**. Aim is helped a little inside the orange ring.`},dive:{title:`Dive`,keys:`Hold {dive} in deep water. Shells and rams pass over you, but you cannot shoot.`,touch:`Hold **Dive** in deep water. Shells and rams pass over you, but you cannot shoot.`},surface:{title:`Come up under them`,keys:`Dive, steer under the target, and let go of {dive} just before you reach it. You need ${t.dive.foamWarningTime} s to come up.`,touch:`Dive, steer under the target, and let go just before you reach it. You need ${t.dive.foamWarningTime} s to come up.`},ram:{title:`Ram it`,keys:`Hit the target at full speed. Below ${r} knots a ram does nothing.`,touch:`Hit the target at full speed. Below ${r} knots a ram does nothing.`},crate:{title:`Grab a crate`,keys:`Drive into the floating crate. The picture above it shows what is inside.`,touch:`Drive into the floating crate. The picture above it shows what is inside.`},torpedo:{title:`Fire the torpedo`,keys:`It runs straight and hits divers too. Line up and press {item}.`,touch:`It runs straight and hits divers too. Line up and tap the torpedo button.`}})}refresh(){this.shown=``}update(e){let t=e?`${e.index} ${e.finished} ${e.resting} ${e.letGo} ${this.touching()}`:``;if(e&&(d9(`coach-bar`).style.transform=`scaleX(${e.progress})`),t===this.shown||(this.shown=t,document.body.classList.toggle(`lesson`,!!e),!e))return;if(d9(`coach`).dataset.state=e.finished?`end`:e.resting?`done`:e.letGo?`now`:`work`,e.finished||!e.step){d9(`coach-step`).textContent=`Tutorial finished`,d9(`coach-title`).textContent=`You are ready`,f9(d9(`coach-text`),`Two things to watch for. A **red arrow** means a torpedo is coming: turn sharply, because diving does not help. **Blinking red lights** are mines: go around them or shoot them.`,this.bindings);return}let n=this.lessons[e.step];d9(`coach-step`).textContent=`${e.index+1} of ${s9.length}`,d9(`coach-title`).textContent=e.resting?`Done`:e.letGo?`Let go now`:n.title,f9(d9(`coach-text`),this.touching()?n.touch:n.keys,this.bindings)}},m9=e=>document.getElementById(e),h9=class{bindings;touch;open=!1;waiting=null;quietUntil=0;constructor(e,t){this.bindings=e,this.touch=t,m9(`controls-done`).addEventListener(`click`,()=>this.close()),m9(`controls-reset`).addEventListener(`click`,()=>{this.stop(),e.reset(),this.draw(),this.note(`Back to the standard keys`)}),m9(`layout-done`).addEventListener(`click`,()=>this.close()),m9(`layout-reset`).addEventListener(`click`,()=>{t.reset(),this.readLayout()}),m9(`layout-size`).addEventListener(`input`,e=>{t.layout.size=Number(e.target.value),t.save()}),m9(`layout-mirror`).addEventListener(`change`,e=>{t.layout.mirror=e.target.checked,t.layout.places={},t.save()}),addEventListener(`keydown`,e=>{this.open&&(e.stopImmediatePropagation(),this.waiting?(e.preventDefault(),e.code===`Escape`?this.stop():this.choose(e.code)):e.code===`Escape`&&this.close())},!0),addEventListener(`mousedown`,e=>{this.waiting&&(e.preventDefault(),e.stopImmediatePropagation(),this.choose(`Mouse${e.button}`))},!0);for(let e of[`click`,`contextmenu`,`auxclick`])addEventListener(e,e=>{performance.now()>this.quietUntil||(e.preventDefault(),e.stopImmediatePropagation())},!0)}show(){this.open=!0,this.touch.on?(this.touch.editing=!0,document.body.dataset.panel=`layout`,this.readLayout()):(document.body.dataset.panel=`controls`,this.note(``),this.draw())}close(){this.stop(),this.open=this.touch.editing=!1,delete document.body.dataset.panel}note(e){m9(`controls-note`).textContent=e||`Click a key, then press the new one. Mouse buttons work too.`}readLayout(){m9(`layout-size`).value=String(this.touch.layout.size),m9(`layout-mirror`).checked=this.touch.layout.mirror}draw(){m9(`controls-list`).replaceChildren(...yt.map(({id:e,name:t})=>{let n=document.createElement(`div`),r=document.createElement(`span`);return r.textContent=t,n.append(r,...[0,1].map(n=>{let r=document.createElement(`button`);return r.className=`key`,r.textContent=this.bindings.name(this.bindings.keys[e][n])||`–`,r.setAttribute(`aria-label`,`${t}, key ${n+1}: ${r.textContent}`),r.addEventListener(`click`,()=>{this.stop(),this.waiting={action:e,slot:n,button:r},r.textContent=`Press a key`,r.classList.add(`waiting`),this.note(`Press the new key, or Esc to keep the old one.`)}),r})),n}))}stop(){this.waiting&&(this.waiting=null,this.note(``),this.draw())}choose(e){let{action:t,slot:n}=this.waiting;if(e.startsWith(`Mouse`)&&(this.quietUntil=performance.now()+400),!wt.allowed(e)){this.note(`The browser needs that key. Try another one.`);return}let r=this.bindings.set(t,n,e);this.waiting=null,this.draw(),this.note(r?`${this.bindings.name(e)} was used for "${yt.find(e=>e.id===r).name}". The two keys were swapped.`:`Saved`)}},g9=`full-fathom-fight-vibration`,_9=class e{me;touching;static possible=typeof navigator<`u`&&typeof navigator.vibrate==`function`;on=!0;busyUntil=0;strength=0;constructor(e,t){this.me=e,this.touching=t;try{this.on=localStorage.getItem(g9)!==`off`}catch{}}set(e){this.on=e;try{localStorage.setItem(g9,e?`on`:`off`)}catch{}e&&this.buzz(1,[40])}buzz(t,n){let r=performance.now();!e.possible||!this.on||!this.touching()||r<this.busyUntil&&t<this.strength||(this.strength=t,this.busyUntil=r+n.reduce((e,t)=>e+t,0),navigator.vibrate(n))}onEvent(e,t=0){if(e.type===`break`&&e.kind===`rig`&&t<80&&this.buzz(4,[160,60,110]),(e.type===`break`&&(e.kind===`pier`||e.kind===`berg`||e.kind===`wall`)||e.type===`supplySunk`)&&t<45&&this.buzz(3,[110,50,70]),e.type===`crash`&&t<14&&this.buzz(3,[90]),e.type===`break`&&e.kind===`floe`&&e.boat===this.me&&t<12&&this.buzz(2,[45]),e.type===`ram`&&e.other===this.me&&e.impact>8&&this.buzz(4,[130,40,90]),e.boat===this.me)switch(e.type){case`hit`:if(e.by===this.me)break;e.cause===`torpedo`||e.cause===`mortar`||e.cause===`blast`||e.cause===`gun`||e.cause===`wreck`||e.cause===`icefall`?this.buzz(5,[190,50,130]):e.cause===`ram`||e.cause===`surfacing`||e.cause===`wave`?this.buzz(4,[130,40,90]):e.cause===`mine`||e.cause===`rocket`?this.buzz(3,[75]):e.cause===`shockwave`?this.buzz(3,[90]):this.buzz(2,[32]);break;case`ram`:e.impact>8&&this.buzz(3,[70]);break;case`sink`:this.buzz(6,[260,60,160]);break;case`thrown`:this.buzz(4,[130,40,90]);break;case`gunsTaken`:this.buzz(1,[30,40,30]);break;case`pickup`:this.buzz(1,[14])}}},v9=1.944,y9=2*Math.PI*42,b9={torpedo:`Torpedo`,mines:`Mines`,harpoon:`Harpoon`,shield:`Shield`,shockwave:`Shockwave`,mortar:`Mortar`,salvo:`Torpedo salvo`,barrage:`Rocket barrage`,rapid:`Autocannon`},x9={cannon:`cannon`,ram:`ramming`,surfacing:`surfacing`,torpedo:`torpedo`,mine:`mine`,harpoon:`harpoon`,shockwave:`shockwave`,mortar:`mortar`,whirlpool:`whirlpool`,wave:`giant wave`,blast:`explosion`,fire:`burning oil`,gun:`fort guns`,rocket:`rockets`,wreck:`falling wreckage`,ice:`ramming ice`,icefall:`falling ice`},S9=e=>document.getElementById(e),C9=(e,t)=>{let n=document.createElement(`div`);return n.className=e,t.append(n),n},w9=[``,``,`Two in a row`,`Three in a row`,`Rampage`,`Unstoppable`,`Nobody is safe`],T9=class{world;renderer;me;speed=S9(`speed`);speedBar=S9(`speed-bar`);health=S9(`health`);healthBar=S9(`health-bar`);healthLate=S9(`health-late`);item=S9(`item`);itemIcon=S9(`item-icon`);itemLabel=S9(`item-label`);dive=S9(`dive`);diveRing=S9(`dive-ring`);diveNumber=S9(`dive-number`);diveLabel=S9(`dive-label`);drift=S9(`drift`);driftBar=S9(`drift-bar`);toast=S9(`toast`);aim=S9(`aim`);hitMark=S9(`hit-mark`);tally=S9(`tally`);feed=S9(`feed`);sunk=S9(`sunk`);sunkBy=S9(`sunk-by`);sunkIn=S9(`sunk-in`);sunkHow=S9(`sunk-how`);zoneMarks=[];radioBox=S9(`radio`);radioTimer=0;gunMark=null;shipMark=null;guideBox=S9(`guide`);guideArrow=this.guideBox.querySelector(`i`);guideText=this.guideBox.querySelector(`span`);labelBox=S9(`labels`);arrowBox=S9(`arrows`);labels=new Map;threats=[];hurts=[];toastTimer=0;taken=[];drops=new WeakMap;holdBox=S9(`hold`);late=1;shownItem=``;shownTally=``;shownClock=``;divedAt=0;rigAt=-9;tapHint=()=>!1;constructor(e,t,n=0){this.world=e,this.renderer=t,this.me=n,this.diveRing.style.strokeDasharray=`${y9}`}reset(){this.feed.replaceChildren();for(let e of this.hurts)e.el.remove();this.hurts.length=0;for(let e of this.labels.values())e.box.remove();this.labels.clear(),this.shownTally=``,this.late=1,this.rigAt=-9,this.toast.classList.remove(`show`),this.sunkBy.textContent=``,this.radioBox.classList.remove(`show`)}caption(e,t,n,r){let i=document.createElement(`b`);i.textContent=e,i.style.color=t,this.radioBox.replaceChildren(i,` ${n}`),this.radioBox.classList.add(`show`),clearTimeout(this.radioTimer),this.radioTimer=window.setTimeout(()=>this.radioBox.classList.remove(`show`),r*1e3+700)}replay(e){e.classList.remove(`show`),e.offsetWidth,e.classList.add(`show`)}say(e,t=1.3){this.toast.textContent=e,this.replay(this.toast),clearTimeout(this.toastTimer),this.toastTimer=window.setTimeout(()=>{this.toast.classList.remove(`show`),this.arrange()},t*1e3),this.arrange()}arrange(){let e=S9(`clock`).getBoundingClientRect();if(this.taken=e.height?[e]:[],!this.toast.classList.contains(`show`))return;this.toast.style.top=`${Math.max(innerHeight*.2,e.bottom+8)}px`;let t=document.createRange();t.selectNodeContents(this.toast),this.taken.push(t.getBoundingClientRect())}hold(e,t){this.holdBox.classList.toggle(`on`,!!e),e&&(this.holdBox.firstElementChild.textContent!==e&&(this.holdBox.firstElementChild.textContent=e),this.holdBox.querySelector(`i`).style.transform=`scaleX(${a(t,0,1)})`)}onEvent(e,t){if(e.type===`sink`&&this.addSink(e.boat,e.by,e.cause),e.type===`hit`&&e.by===this.me&&e.boat!==this.me&&this.replay(this.hitMark),e.type===`sink`&&e.by===this.me&&this.say(`Sank ${ct(e.boat)}`),e.type===`seaWarning`&&this.say(e.kind===`whirlpool`?`Whirlpool forming. Stay away from it`:`Giant wave coming. Point your bow at it`,3.2),e.type===`tideFalling`&&this.say(`The tide is falling. Watch the sandbars`,2.6),(e.type===`zoneTaken`||e.type===`zoneLost`)&&this.zoneNews(e),e.type===`streak`&&e.count>=3&&e.boat!==this.me&&this.addRow(e.boat,`has sunk ${e.count} in a row`),e.type===`streakEnd`&&e.by===this.me&&this.say(`Ended ${ct(e.boat)}'s streak of ${e.count}`,1.8),e.type===`rush`&&this.say(`Final rush. Crates return twice as fast`,2.6),e.type===`harpoonHit`&&e.by===this.me&&this.say(`Hooked ${ct(e.boat)}`),e.type===`fuse`&&e.kind===`pier`&&this.near(e,40)&&this.say(`The pier is falling. Get out from under it`,1.8),e.type===`fuse`&&(e.kind===`berg`||e.kind===`wall`)&&this.near(e,34)&&this.say(`Ice is falling. Get clear`,1.6),e.type===`supplyComes`&&this.say(`Supply ship. Shoot it for rare weapons`,3),e.type===`supplySunk`&&e.boat>=0&&this.addRow(e.boat,`sank the supply ship`),e.type===`gunsTaken`&&e.boat!==this.me&&this.addRow(e.boat,`took the fort guns`),e.type===`fuse`&&e.kind===`rig`&&this.world.boats.some(t=>t.id===this.me&&Math.hypot(t.x-e.x,t.z-e.z)<60)&&this.say(`The rig is about to blow. Get clear`,2.2),e.boat===this.me){if(e.type===`gunsTaken`&&this.say(`The fort guns are yours. They fire when you fire`,2.8),e.type===`gunsLost`&&!this.world.over&&this.say(`Fort guns lost`,1.2),e.type===`break`&&e.kind===`rig`&&(this.rigAt=this.world.time),e.type===`break`&&e.kind!==`container`&&!(e.kind===`barge`&&this.world.time-this.rigAt<1)&&this.say(e.kind===`floe`?`Through the ice`:e.kind===`berg`||e.kind===`wall`?`You brought down the ice`:e.kind===`barge`?`Fuel barge blown up`:e.kind===`pier`?`You brought down the pier`:`You blew up the rig`,1.4),e.type===`harpoonHit`&&this.say(`Hooked. Boost or dive to break free`,2),e.type===`streak`&&this.say((e=>w9[e]??`Terror of the bay, ${e} in a row`)(e.count),1.8),e.type===`thrown`&&this.say(`Thrown by the wave`),e.type===`diveStart`&&(this.divedAt=this.world.time),e.type===`foamWarning`&&e.reason===`released`&&this.world.time-this.divedAt<.65&&this.tapHint()&&this.say(`Hold the dive button to stay under`,2.2),e.type===`foamWarning`&&e.reason===`shockwave`&&this.say(`Forced up by a shockwave`),e.type===`hit`){let n=t.boats.find(t=>t.id===e.by);n&&this.hurts.push({el:C9(`hurt`,this.arrowBox),x:n.x,z:n.z,left:1.2})}if(e.type===`sink`){let t=x9[e.cause],n=st(e.by)?R[e.by]?.line:``;this.sunkBy.textContent=e.by>=0?`Sunk by ${ct(e.by)} (${t})`:`Sunk (${t})`,this.sunkHow.textContent=n?`${ct(e.by)} ${n}`:``}e.type===`pickup`&&this.say(b9[e.item]),e.type===`diveDenied`&&this.say(e.reason===`shallow`?`Too shallow to dive`:`Dive recharging`),e.type===`foamWarning`&&e.reason===`shallow`&&this.say(`Shallow water. Surfacing`),e.type===`boost`&&this.say(e.level===2?`Full boost`:`Boost`)}}name(e){let t=document.createElement(`b`);return t.textContent=ct(e),t.style.setProperty(`--c`,ut(this.world,e)),t}addSink(e,t,n){t>=0?this.addRow(t,`sank`,e,`(${x9[n]})`):this.addRow(e,`sank (${x9[n]})`)}addRow(e,t,n=-1,r=``){let i=C9(`row`,this.feed);for((e===this.me||n===this.me)&&i.classList.add(`mine`),i.append(this.name(e),` ${t} `),n>=0&&i.append(this.name(n),` ${r}`);this.feed.children.length>4;)this.feed.firstElementChild.remove();setTimeout(()=>i.remove(),6e3)}note(e){let t=C9(`row`,this.feed);for(t.textContent=e;this.feed.children.length>4;)this.feed.firstElementChild.remove();setTimeout(()=>t.remove(),6e3)}zoneNews(e){let t=this.world.zones.find(t=>t.id===e.zone)?.name??``,n=e.team===this.world.boats.find(e=>e.id===this.me)?.team;e.type===`zoneTaken`?this.say(`${n?`We`:tt[e.team]?.name??`They`} took the ${t.toLowerCase()}`,1.6):n&&this.say(`We lost the ${t.toLowerCase()}`,1.6)}near(e,t){return this.world.boats.some(n=>n.id===this.me&&Math.hypot(n.x-e.x,n.z-e.z)<t)}pin(e,t,n,r){let i=this.renderer.project(t,n,r);return e.hidden=!i||i.x<30||i.x>innerWidth-30,i&&!e.hidden&&this.pins.push({e,x:i.x,y:a(i.y,innerHeight*.2,innerHeight*.6)}),!e.hidden}pins=[];placePins(e){let t=[...this.taken];for(let{e:n,x:r,y:i}of this.pins.sort((e,t)=>e.y-t.y)){let a=n.textContent.length*3.9+8,o=i;for(let e=!0;e;){let n=t.find(e=>r+a>e.left&&r-a<e.right&&o>e.top&&o-27<e.bottom);e=!!n,n&&(o=n.bottom+27+1)}t.push({left:r-a,right:r+a,top:o-27,bottom:o});let s=this.drops.get(n)??o-i,c=s+(o-i-s)*Math.min(1,e*14);this.drops.set(n,c),n.style.transform=`translate(${r.toFixed(1)}px, ${(i+c).toFixed(1)}px) translate(-50%, -100%)`}this.pins=[]}targets(e,t){let{guns:n,timed:r,config:{match:i}}=this.world;this.gunMark??=C9(`zone`,this.labelBox);let o=n?Math.hypot(n.x-e.x,n.z-e.z):0;if(!(n&&r&&!this.world.over&&(n.owner>=0||n.rest===0&&o<110)))this.gunMark.hidden=!0;else if(this.pin(this.gunMark,n.x,6,n.z)){let e=n.owner===this.me?`Your fort guns ${Math.ceil(n.left)} s`:n.owner>=0?`${ct(n.owner)}: fort guns ${Math.ceil(n.left)} s`:n.by===this.me?`Hold on ${Math.max(1,Math.ceil((1-n.hold)*i.guns.captureTime))}`:`${n.name} ${Math.round(o)} m`;this.gunMark.textContent!==e&&(this.gunMark.textContent=e),this.gunMark.style.setProperty(`--c`,n.owner>=0?ut(this.world,n.owner):`#e9eef2`)}if(!this.shipMark){let e=C9(`label`,this.labelBox);Object.assign(C9(`name`,e),{textContent:`Supply ship`}),this.shipMark={box:e,bar:C9(`fill`,C9(`mini`,e))},e.style.setProperty(`--c`,`#ffb52a`)}let s=t.supply;!s||s.down>=0?this.shipMark.box.hidden=!0:this.pin(this.shipMark.box,s.x,10,s.z)&&(this.shipMark.bar.style.transform=`scaleX(${a(s.health/i.supply.health,0,1)})`)}zones(e){this.world.zones.forEach((t,n)=>{let r=this.zoneMarks[n]??=C9(`zone`,this.labelBox);if(!this.pin(r,t.x,9,t.z))return;r.style.setProperty(`--c`,tt[t.owner]?.color??`#e9eef2`);let i=Math.hypot(t.x-e.x,t.z-e.z),a=i<t.radius?t.contested?`${t.name}: contested`:t.name:`${t.name} ${Math.round(i)} m`;r.textContent!==a&&(r.textContent=a)});for(let e=this.world.zones.length;e<this.zoneMarks.length;e++)this.zoneMarks[e].hidden=!0}guide(e,t){let n=e.boats.find(e=>e.id===this.me);if(this.guideBox.classList.toggle(`on`,!!t&&!!n&&!n.sunk),!t||!n)return;let r=this.renderer.project(t.x,this.world.seaHeightAt(t.x,t.z)+5.2,t.z),i=r&&r.x>40&&r.x<innerWidth-40&&r.y>0&&r.y<innerHeight-40;if(this.guideBox.classList.toggle(`far`,!i),this.guideText.textContent=`${Math.round(Math.hypot(t.x-n.x,t.z-n.z))} m`,i){this.guideBox.style.transform=`translate(${r.x}px, ${Math.max(r.y-32,52)}px)`,this.guideArrow.style.transform=``;return}let a=this.renderer.project(n.x,n.y+1,n.z)??{x:innerWidth/2,y:innerHeight/2},o=this.bearing(n,t.x,t.z),s=Math.min(innerWidth,innerHeight)*.27;this.guideBox.style.transform=`translate(${a.x+Math.sin(o)*s}px, ${a.y-Math.cos(o)*s}px)`,this.guideArrow.style.transform=`rotate(${o+Math.PI}rad)`}bearing(e,t,n){let r=this.renderer.rig.facing,i=t-e.x,a=n-e.z;return Math.atan2(a*Math.sin(r)-i*Math.cos(r),i*Math.sin(r)+a*Math.cos(r))}blocked(e,t){for(let n=1;n<16;n++){let r=e.x+(t.x-e.x)*n/16,i=e.z+(t.z-e.z)*n/16;if(this.world.groundAt(r,i)>3||v(this.world.config.map,r,i,0,`shots`))return!0}return!1}update(e,t){let{config:n}=this.world,r=e.boats.find(e=>e.id===this.me);if(!r)return null;this.status(r,t),this.enemies(r,e),this.zones(r),this.targets(r,e),this.placePins(t);let i=this.world.boats.find(e=>e.id===this.me),o=!r.sunk&&se(r),s=o?de(this.world,i):null,c=o&&!s?fe(this.world,i):null,l=s&&e.boats.find(e=>e.id===s.boat.id),u=c?this.renderer.project(c.piece.o.x,7,c.piece.o.z):l&&this.renderer.project(l.x,l.y+1,l.z);this.aim.classList.toggle(`tall`,!!c),c&&(this.aim.dataset.left=`•`.repeat(Math.ceil(c.piece.health/n.combat.cannon.damage))),this.aim.classList.toggle(`on`,!!u),u&&(this.aim.style.transform=this.hitMark.style.transform=`translate(${u.x}px, ${u.y}px)`);let d=this.renderer.project(r.x,r.y+1,r.z)??{x:innerWidth/2,y:innerHeight/2},f=(e,t)=>e.style.transform=`translate(${d.x}px, ${d.y}px) rotate(${t}rad) translateY(-${Math.min(innerWidth,innerHeight)*.21}px)`,p=null,m=0;for(let t of r.sunk?[]:e.torpedoes){if(!this.world.foe(t.by,r))continue;let e=Math.sin(t.heading),n=Math.cos(t.heading),i=(r.x-t.x)*e+(r.z-t.z)*n,o=Math.abs((r.x-t.x)*n-(r.z-t.z)*e);if(i<0||i>75||o>5+i*.12)continue;let s=this.threats[m]??=C9(`threat`,this.arrowBox);m++,s.hidden=!1,s.style.setProperty(`--near`,String(a(1.35-i/90,.6,1.3))),f(s,this.bearing(r,t.x,t.z)),p=Math.min(p??1/0,i)}let h=this.world.sea(e.time),g=r.x*h.dirX+r.z*h.dirZ-h.front;if(h.marked&&this.world.plan.kind===`wave`&&g>-6&&Math.abs(r.x*h.dirZ-r.z*h.dirX-h.offset)<this.world.config.match.wave.band*1.05){let e=this.threats[m]??=C9(`threat`,this.arrowBox);m++,e.hidden=!1,e.style.setProperty(`--near`,String(a(1.7-g/130,.9,1.6))),f(e,this.bearing(r,r.x-h.dirX*50,r.z-h.dirZ*50))}for(let e=m;e<this.threats.length;e++)this.threats[e].hidden=!0;for(let e=this.hurts.length-1;e>=0;e--){let n=this.hurts[e];n.left-=t,n.left<=0?(n.el.remove(),this.hurts.splice(e,1)):(n.el.style.opacity=String(Math.min(1,n.left)),f(n.el,this.bearing(r,n.x,n.z)))}return this.sunk.classList.toggle(`on`,r.sunk),r.sunk&&(this.sunkIn.textContent=`Back in ${Math.max(1,Math.ceil(r.respawnIn))}`),document.body.classList.toggle(`low-health`,!r.sunk&&r.health/n.boats[r.type].health<.3),p}enemies(e,t){for(let[e,n]of this.labels)t.boats.some(t=>t.id===e)||(n.box.remove(),this.labels.delete(e));for(let n of t.boats){if(n.id===this.me)continue;let r=this.labels.get(n.id);if(!r){let e=C9(`label`,this.labelBox),t=C9(`name`,e),i=document.createTextNode(``);t.append(i),r={box:e,text:i,bar:C9(`fill`,C9(`mini`,e)),streak:C9(`streak`,t)},this.labels.set(n.id,r)}let i=Math.hypot(n.x-e.x,n.z-e.z),o=this.world.lit(n,t.time),s=n.sunk||F(n)&&!o||i>130||n.team!==e.team&&this.world.dark(e,n,t.time)||this.blocked(e,n)?null:this.renderer.project(n.x,n.y+3.6,n.z);if(r.box.hidden=!s,!s)continue;r.text.data!==ct(n.id)&&(r.text.data=ct(n.id)),r.box.style.setProperty(`--c`,ut(this.world,n.id)),r.box.classList.toggle(`friend`,n.team===e.team);let c=n.streak>=3?String(n.streak):``;r.streak.textContent!==c&&(r.streak.textContent=c),r.box.style.transform=`translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px) translate(-50%, -100%) scale(${a(1.1-i/260,.65,1)})`,r.box.style.opacity=String(a(1.5-i/110,.35,1)),r.bar.style.transform=`scaleX(${a(n.health/this.world.config.boats[n.type].health,0,1)})`}}teams(){let{mode:e,teamScore:t,zones:n}=this.world;for(let n of[0,1]){let r=S9(`team-${n}`);r.hidden=e===`solo`;let i=String(Math.floor(t[n]));r.textContent!==i&&(r.textContent=i)}let r=S9(`zone-chips`);for(;r.children.length>n.length;)r.lastElementChild.remove();n.forEach((e,t)=>{let n=r.children[t]??C9(`chip`,r);n.textContent!==e.name&&(n.textContent=e.name),n.style.setProperty(`--c`,tt[e.owner]?.color??`#a3b0bb`),n.style.setProperty(`--t`,tt[e.hold>0?0:1].color),n.style.setProperty(`--hold`,String(Math.abs(e.hold))),n.classList.toggle(`contested`,e.contested)})}clock(){this.teams();let{timed:e,timeLeft:t,matchTime:n,plan:r,config:{match:i}}=this.world,a=Math.ceil(t-1e-6),o=Math.ceil(i.event.from-n),s=e?n>=i.event.warnAt&&n<i.event.to?`${r.kind===`whirlpool`?`Whirlpool`:`Giant wave`}${o>0?` in ${o}`:``}`:n>=i.rush.at?`Final rush`:n>=i.tide.from?`Low tide`:``:``,c=`${Math.floor(a/60)}:${String(a%60).padStart(2,`0`)}|${s}`;if(c===this.shownClock)return;this.shownClock=c;let l=S9(`clock`);l.hidden=!e,l.dataset.late=String(a<=10),S9(`clock-time`).textContent=c.split(`|`)[0],S9(`clock-note`).textContent=s,this.arrange()}status(e,t){let{dive:n,handling:r,boats:i}=this.world.config,o=e.sunk?0:Math.hypot(e.vx,e.vz);this.speed.textContent=String(Math.round(o*v9)),this.speedBar.style.transform=`scaleX(${a(o/35,0,1)})`,this.speedBar.dataset.boost=String(e.boostTime>0);let s=a(e.health/i[e.type].health,0,1);this.late=s>this.late?s:Math.max(s,this.late-t*.55),this.health.textContent=String(Math.ceil(Math.max(0,e.health))),this.healthBar.style.transform=`scaleX(${s})`,this.healthLate.style.transform=`scaleX(${this.late})`,this.healthBar.dataset.low=String(s<.3);let c=!e.item&&e.rapid>0&&!e.sunk,l=e.item??(c?`rapid`:null),u=c?`Autocannon ${e.rapid.toFixed(1)}`:l?b9[l]:`No item`;this.shownItem!==u&&(this.shownItem=u,this.itemIcon.setAttribute(`d`,l?l6[l]:``),this.itemLabel.textContent=u,this.item.classList.toggle(`full`,!!e.item),this.item.classList.toggle(`rare`,l===`salvo`||l===`barrage`||l===`rapid`)),this.clock();let d=this.world.standings(),f=this.world.mode+d.map(e=>`${ct(e.id)}:${e.sinks}/${e.id===this.me?e.deaths:``}`).join();if(f!==this.shownTally){this.shownTally=f,this.tally.replaceChildren();let e=d.findIndex(e=>e.id===this.me);for(let t of e>2?[0,1,2,e]:[0,1,2]){let e=d[t];if(!e)continue;let n=C9(e.id===this.me?`place me`:`place`,this.tally);for(let r of[String(t+1),ct(e.id),String(e.sinks)])n.append(Object.assign(document.createElement(`span`),{textContent:r}));n.style.setProperty(`--c`,ut(this.world,e.id))}}let p=F(e)&&!e.sunk,m=i[e.type].maxDiveTime,h=1,g=`ready`,_=``,v=`Dive ready`;if(p){let t=Math.max(0,m-e.underTime);h=t/m,_=t.toFixed(1),g=t<1.2?`low`:`under`,v=e.divePhase===`surfacing`?`Surfacing`:`Release to surface`}else e.diveCooldown>0?(h=1-e.diveCooldown/n.cooldown,_=String(Math.ceil(e.diveCooldown)),g=`wait`,v=`Recharging`):this.world.depthAt(e.x,e.z)<n.minDepth&&(g=`shallow`,v=`Too shallow`);this.dive.dataset.mode=g,this.diveRing.style.strokeDashoffset=`${y9*(1-a(h,0,1))}`,this.diveNumber.textContent=_,this.diveLabel.textContent=v,this.drift.classList.toggle(`on`,e.drifting&&!e.sunk),this.drift.dataset.level=e.driftCharge>=r.driftLargeCharge?`2`:e.driftCharge>=r.driftSmallCharge?`1`:`0`,this.driftBar.style.transform=`scaleX(${a(e.driftCharge/r.driftLargeCharge,0,1)})`}},E9=function(e,t){let n=e,r=tS[t],i=null,a=0,o=null,s=[],c={},l=function(e,t){a=n*4+17,i=function(e){let t=Array(e);for(let n=0;n<e;n+=1){t[n]=Array(e);for(let r=0;r<e;r+=1)t[n][r]=null}return t}(a),u(0,0),u(a-7,0),u(0,a-7),p(),f(),h(e,t),n>=7&&m(e),o??=v(n,r,s),g(o,t)},u=function(e,t){for(let n=-1;n<=7;n+=1)if(!(e+n<=-1||a<=e+n))for(let r=-1;r<=7;r+=1)t+r<=-1||a<=t+r||(0<=n&&n<=6&&(r==0||r==6)||0<=r&&r<=6&&(n==0||n==6)||2<=n&&n<=4&&2<=r&&r<=4?i[e+n][t+r]=!0:i[e+n][t+r]=!1)},d=function(){let e=0,t=0;for(let n=0;n<8;n+=1){l(!0,n);let r=rS.getLostPoint(c);(n==0||e>r)&&(e=r,t=n)}return t},f=function(){for(let e=8;e<a-8;e+=1)i[e][6]??(i[e][6]=e%2==0);for(let e=8;e<a-8;e+=1)i[6][e]??(i[6][e]=e%2==0)},p=function(){let e=rS.getPatternPosition(n);for(let t=0;t<e.length;t+=1)for(let n=0;n<e.length;n+=1){let r=e[t],a=e[n];if(i[r][a]==null)for(let e=-2;e<=2;e+=1)for(let t=-2;t<=2;t+=1)e==-2||e==2||t==-2||t==2||e==0&&t==0?i[r+e][a+t]=!0:i[r+e][a+t]=!1}},m=function(e){let t=rS.getBCHTypeNumber(n);for(let n=0;n<18;n+=1){let r=!e&&(t>>n&1)==1;i[Math.floor(n/3)][n%3+a-8-3]=r}for(let n=0;n<18;n+=1){let r=!e&&(t>>n&1)==1;i[n%3+a-8-3][Math.floor(n/3)]=r}},h=function(e,t){let n=r<<3|t,o=rS.getBCHTypeInfo(n);for(let t=0;t<15;t+=1){let n=!e&&(o>>t&1)==1;t<6?i[t][8]=n:t<8?i[t+1][8]=n:i[a-15+t][8]=n}for(let t=0;t<15;t+=1){let n=!e&&(o>>t&1)==1;t<8?i[8][a-t-1]=n:t<9?i[8][15-t-1+1]=n:i[8][15-t-1]=n}i[a-8][8]=!e},g=function(e,t){let n=-1,r=a-1,o=7,s=0,c=rS.getMaskFunction(t);for(let t=a-1;t>0;t-=2)for(t==6&&--t;;){for(let n=0;n<2;n+=1)if(i[r][t-n]==null){let a=!1;s<e.length&&(a=(e[s]>>>o&1)==1),c(r,t-n)&&(a=!a),i[r][t-n]=a,--o==-1&&(s+=1,o=7)}if((r+=n)<0||a<=r){r-=n,n=-n;break}}},_=function(e,t){let n=0,r=0,i=0,a=Array(t.length),o=Array(t.length);for(let s=0;s<t.length;s+=1){let c=t[s].dataCount,l=t[s].totalCount-c;r=Math.max(r,c),i=Math.max(i,l),a[s]=Array(c);for(let t=0;t<a[s].length;t+=1)a[s][t]=255&e.getBuffer()[t+n];n+=c;let u=rS.getErrorCorrectPolynomial(l),d=aS(a[s],u.getLength()-1).mod(u);o[s]=Array(u.getLength()-1);for(let e=0;e<o[s].length;e+=1){let t=e+d.getLength()-o[s].length;o[s][e]=t>=0?d.getAt(t):0}}let s=0;for(let e=0;e<t.length;e+=1)s+=t[e].totalCount;let c=Array(s),l=0;for(let e=0;e<r;e+=1)for(let n=0;n<t.length;n+=1)e<a[n].length&&(c[l]=a[n][e],l+=1);for(let e=0;e<i;e+=1)for(let n=0;n<t.length;n+=1)e<o[n].length&&(c[l]=o[n][e],l+=1);return c},v=function(e,t,n){let r=oS.getRSBlocks(e,t),i=sS();for(let t=0;t<n.length;t+=1){let r=n[t];i.put(r.getMode(),4),i.put(r.getLength(),rS.getLengthInBits(r.getMode(),e)),r.write(i)}let a=0;for(let e=0;e<r.length;e+=1)a+=r[e].dataCount;if(i.getLengthInBits()>a*8)throw`code length overflow. (`+i.getLengthInBits()+`>`+a*8+`)`;for(i.getLengthInBits()+4<=a*8&&i.put(0,4);i.getLengthInBits()%8!=0;)i.putBit(!1);for(;!(i.getLengthInBits()>=a*8||(i.put(236,8),i.getLengthInBits()>=a*8));)i.put(17,8);return _(i,r)};c.addData=function(e,t){t||=`Byte`;let n=null;switch(t){case`Numeric`:n=cS(e);break;case`Alphanumeric`:n=lS(e);break;case`Byte`:n=uS(e);break;case`Kanji`:n=dS(e);break;default:throw`mode:`+t}s.push(n),o=null},c.isDark=function(e,t){if(e<0||a<=e||t<0||a<=t)throw e+`,`+t;return i[e][t]},c.getModuleCount=function(){return a},c.make=function(){if(n<1){let e=1;for(;e<40;e++){let t=oS.getRSBlocks(e,r),n=sS();for(let t=0;t<s.length;t++){let r=s[t];n.put(r.getMode(),4),n.put(r.getLength(),rS.getLengthInBits(r.getMode(),e)),r.write(n)}let i=0;for(let e=0;e<t.length;e++)i+=t[e].dataCount;if(n.getLengthInBits()<=i*8)break}n=e}l(!1,d())},c.createTableTag=function(e,t){e||=2,t=t===void 0?e*4:t;let n=``;n+=`<table style="`,n+=` border-width: 0px; border-style: none;`,n+=` border-collapse: collapse;`,n+=` padding: 0px; margin: `+t+`px;`,n+=`">`,n+=`<tbody>`;for(let t=0;t<c.getModuleCount();t+=1){n+=`<tr>`;for(let r=0;r<c.getModuleCount();r+=1)n+=`<td style="`,n+=` border-width: 0px; border-style: none;`,n+=` border-collapse: collapse;`,n+=` padding: 0px; margin: 0px;`,n+=` width: `+e+`px;`,n+=` height: `+e+`px;`,n+=` background-color: `,n+=c.isDark(t,r)?`#000000`:`#ffffff`,n+=`;`,n+=`"/>`;n+=`</tr>`}return n+=`</tbody>`,n+=`</table>`},c.createSvgTag=function(e,t,n,r){let i={};typeof arguments[0]==`object`&&(i=arguments[0],e=i.cellSize,t=i.margin,n=i.alt,r=i.title),e||=2,t=t===void 0?e*4:t,n=typeof n==`string`?{text:n}:n||{},n.text=n.text||null,n.id=n.text?n.id||`qrcode-description`:null,r=typeof r==`string`?{text:r}:r||{},r.text=r.text||null,r.id=r.text?r.id||`qrcode-title`:null;let a=c.getModuleCount()*e+t*2,o,s,l,u,d=``,f;for(f=`l`+e+`,0 0,`+e+` -`+e+`,0 0,-`+e+`z `,d+=`<svg version="1.1" xmlns="http://www.w3.org/2000/svg"`,d+=i.scalable?``:` width="`+a+`px" height="`+a+`px"`,d+=` viewBox="0 0 `+a+` `+a+`" `,d+=` preserveAspectRatio="xMinYMin meet"`,d+=r.text||n.text?` role="img" aria-labelledby="`+y([r.id,n.id].join(` `).trim())+`"`:``,d+=`>`,d+=r.text?`<title id="`+y(r.id)+`">`+y(r.text)+`</title>`:``,d+=n.text?`<description id="`+y(n.id)+`">`+y(n.text)+`</description>`:``,d+=`<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>`,d+=`<path d="`,l=0;l<c.getModuleCount();l+=1)for(u=l*e+t,o=0;o<c.getModuleCount();o+=1)c.isDark(l,o)&&(s=o*e+t,d+=`M`+s+`,`+u+f);return d+=`" stroke="transparent" fill="black"/>`,d+=`</svg>`},c.createDataURL=function(e,t){e||=2,t=t===void 0?e*4:t;let n=c.getModuleCount()*e+t*2,r=t,i=n-t;return gS(n,n,function(t,n){if(r<=t&&t<i&&r<=n&&n<i){let i=Math.floor((t-r)/e),a=Math.floor((n-r)/e);return+!c.isDark(a,i)}return 1})},c.createImgTag=function(e,t,n){e||=2,t=t===void 0?e*4:t;let r=c.getModuleCount()*e+t*2,i=``;return i+=`<img`,i+=` src="`,i+=c.createDataURL(e,t),i+=`"`,i+=` width="`,i+=r,i+=`"`,i+=` height="`,i+=r,i+=`"`,n&&(i+=` alt="`,i+=y(n),i+=`"`),i+=`/>`};let y=function(e){let t=``;for(let n=0;n<e.length;n+=1){let r=e.charAt(n);switch(r){case`<`:t+=`&lt;`;break;case`>`:t+=`&gt;`;break;case`&`:t+=`&amp;`;break;case`"`:t+=`&quot;`;break;default:t+=r}}return t},b=function(e){e=e===void 0?2:e;let t=+c.getModuleCount()+e*2,n=e,r=t-e,i,a,o,s,l,u={"██":`█`,"█ ":`▀`," █":`▄`,"  ":` `},d={"██":`▀`,"█ ":`▀`," █":` `,"  ":` `},f=``;for(i=0;i<t;i+=2){for(o=Math.floor((i-n)/1),s=Math.floor((i+1-n)/1),a=0;a<t;a+=1)l=`█`,n<=a&&a<r&&n<=i&&i<r&&c.isDark(o,Math.floor((a-n)/1))&&(l=` `),n<=a&&a<r&&n<=i+1&&i+1<r&&c.isDark(s,Math.floor((a-n)/1))?l+=` `:l+=`█`,f+=e<1&&i+1>=r?d[l]:u[l];f+=`
`}return t%2&&e>0?f.substring(0,f.length-t-1)+Array(t+1).join(`▀`):f.substring(0,f.length-1)};return c.createASCII=function(e,t){if((e||=1)<2)return b(t);--e,t=t===void 0?e*2:t;let n=c.getModuleCount()*e+t*2,r=t,i=n-t,a,o,s,l,u=Array(e+1).join(`██`),d=Array(e+1).join(`  `),f=``,p=``;for(a=0;a<n;a+=1){for(s=Math.floor((a-r)/e),p=``,o=0;o<n;o+=1)l=1,r<=o&&o<i&&r<=a&&a<i&&c.isDark(s,Math.floor((o-r)/e))&&(l=0),p+=l?u:d;for(s=0;s<e;s+=1)f+=p+`
`}return f.substring(0,f.length-1)},c.renderTo2dContext=function(e,t){t||=2;let n=c.getModuleCount();for(let r=0;r<n;r++)for(let i=0;i<n;i++)e.fillStyle=c.isDark(r,i)?`black`:`white`,e.fillRect(i*t,r*t,t,t)},c};E9.stringToBytes=function(e){let t=[];for(let n=0;n<e.length;n+=1){let r=e.charCodeAt(n);t.push(r&255)}return t},E9.createStringToBytes=function(e,t){let n=function(){let n=mS(e),r=function(){let e=n.read();if(e==-1)throw`eof`;return e},i=0,a={};for(;;){let e=n.read();if(e==-1)break;let t=r(),o=r(),s=r(),c=String.fromCharCode(e<<8|t);a[c]=o<<8|s,i+=1}if(i!=t)throw i+` != `+t;return a}();return function(e){let t=[];for(let r=0;r<e.length;r+=1){let i=e.charCodeAt(r);if(i<128)t.push(i);else{let i=n[e.charAt(r)];typeof i==`number`?(i&255)==i?t.push(i):(t.push(i>>>8),t.push(i&255)):t.push(63)}}return t}};var eS={MODE_NUMBER:1,MODE_ALPHA_NUM:2,MODE_8BIT_BYTE:4,MODE_KANJI:8},tS={L:1,M:0,Q:3,H:2},nS={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7},rS=function(){let e=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],t={},n=function(e){let t=0;for(;e!=0;)t+=1,e>>>=1;return t};return t.getBCHTypeInfo=function(e){let t=e<<10;for(;n(t)-n(1335)>=0;)t^=1335<<n(t)-n(1335);return(e<<10|t)^21522},t.getBCHTypeNumber=function(e){let t=e<<12;for(;n(t)-n(7973)>=0;)t^=7973<<n(t)-n(7973);return e<<12|t},t.getPatternPosition=function(t){return e[t-1]},t.getMaskFunction=function(e){switch(e){case nS.PATTERN000:return function(e,t){return(e+t)%2==0};case nS.PATTERN001:return function(e,t){return e%2==0};case nS.PATTERN010:return function(e,t){return t%3==0};case nS.PATTERN011:return function(e,t){return(e+t)%3==0};case nS.PATTERN100:return function(e,t){return(Math.floor(e/2)+Math.floor(t/3))%2==0};case nS.PATTERN101:return function(e,t){return e*t%2+e*t%3==0};case nS.PATTERN110:return function(e,t){return(e*t%2+e*t%3)%2==0};case nS.PATTERN111:return function(e,t){return(e*t%3+(e+t)%2)%2==0};default:throw`bad maskPattern:`+e}},t.getErrorCorrectPolynomial=function(e){let t=aS([1],0);for(let n=0;n<e;n+=1)t=t.multiply(aS([1,iS.gexp(n)],0));return t},t.getLengthInBits=function(e,t){if(1<=t&&t<10)switch(e){case eS.MODE_NUMBER:return 10;case eS.MODE_ALPHA_NUM:return 9;case eS.MODE_8BIT_BYTE:case eS.MODE_KANJI:return 8;default:throw`mode:`+e}else if(t<27)switch(e){case eS.MODE_NUMBER:return 12;case eS.MODE_ALPHA_NUM:return 11;case eS.MODE_8BIT_BYTE:return 16;case eS.MODE_KANJI:return 10;default:throw`mode:`+e}else if(t<41)switch(e){case eS.MODE_NUMBER:return 14;case eS.MODE_ALPHA_NUM:return 13;case eS.MODE_8BIT_BYTE:return 16;case eS.MODE_KANJI:return 12;default:throw`mode:`+e}else throw`type:`+t},t.getLostPoint=function(e){let t=e.getModuleCount(),n=0;for(let r=0;r<t;r+=1)for(let i=0;i<t;i+=1){let a=0,o=e.isDark(r,i);for(let n=-1;n<=1;n+=1)if(!(r+n<0||t<=r+n))for(let s=-1;s<=1;s+=1)i+s<0||t<=i+s||(n!=0||s!=0)&&o==e.isDark(r+n,i+s)&&(a+=1);a>5&&(n+=3+a-5)}for(let r=0;r<t-1;r+=1)for(let i=0;i<t-1;i+=1){let t=0;e.isDark(r,i)&&(t+=1),e.isDark(r+1,i)&&(t+=1),e.isDark(r,i+1)&&(t+=1),e.isDark(r+1,i+1)&&(t+=1),(t==0||t==4)&&(n+=3)}for(let r=0;r<t;r+=1)for(let i=0;i<t-6;i+=1)e.isDark(r,i)&&!e.isDark(r,i+1)&&e.isDark(r,i+2)&&e.isDark(r,i+3)&&e.isDark(r,i+4)&&!e.isDark(r,i+5)&&e.isDark(r,i+6)&&(n+=40);for(let r=0;r<t;r+=1)for(let i=0;i<t-6;i+=1)e.isDark(i,r)&&!e.isDark(i+1,r)&&e.isDark(i+2,r)&&e.isDark(i+3,r)&&e.isDark(i+4,r)&&!e.isDark(i+5,r)&&e.isDark(i+6,r)&&(n+=40);let r=0;for(let n=0;n<t;n+=1)for(let i=0;i<t;i+=1)e.isDark(i,n)&&(r+=1);let i=Math.abs(100*r/t/t-50)/5;return n+=i*10},t}(),iS=function(){let e=Array(256),t=Array(256);for(let t=0;t<8;t+=1)e[t]=1<<t;for(let t=8;t<256;t+=1)e[t]=e[t-4]^e[t-5]^e[t-6]^e[t-8];for(let n=0;n<255;n+=1)t[e[n]]=n;let n={};return n.glog=function(e){if(e<1)throw`glog(`+e+`)`;return t[e]},n.gexp=function(t){for(;t<0;)t+=255;for(;t>=256;)t-=255;return e[t]},n}(),aS=function(e,t){if(e.length===void 0)throw e.length+`/`+t;let n=function(){let n=0;for(;n<e.length&&e[n]==0;)n+=1;let r=Array(e.length-n+t);for(let t=0;t<e.length-n;t+=1)r[t]=e[t+n];return r}(),r={};return r.getAt=function(e){return n[e]},r.getLength=function(){return n.length},r.multiply=function(e){let t=Array(r.getLength()+e.getLength()-1);for(let n=0;n<r.getLength();n+=1)for(let i=0;i<e.getLength();i+=1)t[n+i]^=iS.gexp(iS.glog(r.getAt(n))+iS.glog(e.getAt(i)));return aS(t,0)},r.mod=function(e){if(r.getLength()-e.getLength()<0)return r;let t=iS.glog(r.getAt(0))-iS.glog(e.getAt(0)),n=Array(r.getLength());for(let e=0;e<r.getLength();e+=1)n[e]=r.getAt(e);for(let r=0;r<e.getLength();r+=1)n[r]^=iS.gexp(iS.glog(e.getAt(r))+t);return aS(n,0).mod(e)},r},oS=function(){let e=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],t=function(e,t){let n={};return n.totalCount=e,n.dataCount=t,n},n={},r=function(t,n){switch(n){case tS.L:return e[(t-1)*4+0];case tS.M:return e[(t-1)*4+1];case tS.Q:return e[(t-1)*4+2];case tS.H:return e[(t-1)*4+3]}};return n.getRSBlocks=function(e,n){let i=r(e,n);if(i===void 0)throw`bad rs block @ typeNumber:`+e+`/errorCorrectionLevel:`+n;let a=i.length/3,o=[];for(let e=0;e<a;e+=1){let n=i[e*3+0],r=i[e*3+1],a=i[e*3+2];for(let e=0;e<n;e+=1)o.push(t(r,a))}return o},n}(),sS=function(){let e=[],t=0,n={};return n.getBuffer=function(){return e},n.getAt=function(t){let n=Math.floor(t/8);return(e[n]>>>7-t%8&1)==1},n.put=function(e,t){for(let r=0;r<t;r+=1)n.putBit((e>>>t-r-1&1)==1)},n.getLengthInBits=function(){return t},n.putBit=function(n){let r=Math.floor(t/8);e.length<=r&&e.push(0),n&&(e[r]|=128>>>t%8),t+=1},n},cS=function(e){let t=eS.MODE_NUMBER,n=e,r={};r.getMode=function(){return t},r.getLength=function(e){return n.length},r.write=function(e){let t=n,r=0;for(;r+2<t.length;)e.put(i(t.substring(r,r+3)),10),r+=3;r<t.length&&(t.length-r==1?e.put(i(t.substring(r,r+1)),4):t.length-r==2&&e.put(i(t.substring(r,r+2)),7))};let i=function(e){let t=0;for(let n=0;n<e.length;n+=1)t=t*10+a(e.charAt(n));return t},a=function(e){if(`0`<=e&&e<=`9`)return e.charCodeAt(0)-48;throw`illegal char :`+e};return r},lS=function(e){let t=eS.MODE_ALPHA_NUM,n=e,r={};r.getMode=function(){return t},r.getLength=function(e){return n.length},r.write=function(e){let t=n,r=0;for(;r+1<t.length;)e.put(i(t.charAt(r))*45+i(t.charAt(r+1)),11),r+=2;r<t.length&&e.put(i(t.charAt(r)),6)};let i=function(e){if(`0`<=e&&e<=`9`)return e.charCodeAt(0)-48;if(`A`<=e&&e<=`Z`)return e.charCodeAt(0)-65+10;switch(e){case` `:return 36;case`$`:return 37;case`%`:return 38;case`*`:return 39;case`+`:return 40;case`-`:return 41;case`.`:return 42;case`/`:return 43;case`:`:return 44;default:throw`illegal char :`+e}};return r},uS=function(e){let t=eS.MODE_8BIT_BYTE,n=E9.stringToBytes(e),r={};return r.getMode=function(){return t},r.getLength=function(e){return n.length},r.write=function(e){for(let t=0;t<n.length;t+=1)e.put(n[t],8)},r},dS=function(e){let t=eS.MODE_KANJI,n=E9.stringToBytes;{let e=n(`友`);if(e.length!=2||(e[0]<<8|e[1])!=38726)throw`sjis not supported.`}let r=n(e),i={};return i.getMode=function(){return t},i.getLength=function(e){return~~(r.length/2)},i.write=function(e){let t=r,n=0;for(;n+1<t.length;){let r=(255&t[n])<<8|255&t[n+1];if(33088<=r&&r<=40956)r-=33088;else if(57408<=r&&r<=60351)r-=49472;else throw`illegal char at `+(n+1)+`/`+r;r=(r>>>8&255)*192+(r&255),e.put(r,13),n+=2}if(n<t.length)throw`illegal char at `+(n+1)},i},fS=function(){let e=[],t={};return t.writeByte=function(t){e.push(t&255)},t.writeShort=function(e){t.writeByte(e),t.writeByte(e>>>8)},t.writeBytes=function(e,n,r){n||=0,r||=e.length;for(let i=0;i<r;i+=1)t.writeByte(e[i+n])},t.writeString=function(e){for(let n=0;n<e.length;n+=1)t.writeByte(e.charCodeAt(n))},t.toByteArray=function(){return e},t.toString=function(){let t=``;t+=`[`;for(let n=0;n<e.length;n+=1)n>0&&(t+=`,`),t+=e[n];return t+=`]`},t},pS=function(){let e=0,t=0,n=0,r=``,i={},a=function(e){r+=String.fromCharCode(o(e&63))},o=function(e){if(e<0)throw`n:`+e;if(e<26)return 65+e;if(e<52)return 97+(e-26);if(e<62)return 48+(e-52);if(e==62)return 43;if(e==63)return 47;throw`n:`+e};return i.writeByte=function(r){for(e=e<<8|r&255,t+=8,n+=1;t>=6;)a(e>>>t-6),t-=6},i.flush=function(){if(t>0&&(a(e<<6-t),e=0,t=0),n%3!=0){let e=3-n%3;for(let t=0;t<e;t+=1)r+=`=`}},i.toString=function(){return r},i},mS=function(e){let t=e,n=0,r=0,i=0,a={};a.read=function(){for(;i<8;){if(n>=t.length){if(i==0)return-1;throw`unexpected end of file./`+i}let e=t.charAt(n);if(n+=1,e==`=`)return i=0,-1;e.match(/^\s$/)||(r=r<<6|o(e.charCodeAt(0)),i+=6)}let e=r>>>i-8&255;return i-=8,e};let o=function(e){if(65<=e&&e<=90)return e-65;if(97<=e&&e<=122)return e-97+26;if(48<=e&&e<=57)return e-48+52;if(e==43)return 62;if(e==47)return 63;throw`c:`+e};return a},hS=function(e,t){let n=e,r=t,i=Array(e*t),a={};a.setPixel=function(e,t,r){i[t*n+e]=r},a.write=function(e){e.writeString(`GIF87a`),e.writeShort(n),e.writeShort(r),e.writeByte(128),e.writeByte(0),e.writeByte(0),e.writeByte(0),e.writeByte(0),e.writeByte(0),e.writeByte(255),e.writeByte(255),e.writeByte(255),e.writeString(`,`),e.writeShort(0),e.writeShort(0),e.writeShort(n),e.writeShort(r),e.writeByte(0);let t=s(2);e.writeByte(2);let i=0;for(;t.length-i>255;)e.writeByte(255),e.writeBytes(t,i,255),i+=255;e.writeByte(t.length-i),e.writeBytes(t,i,t.length-i),e.writeByte(0),e.writeString(`;`)};let o=function(e){let t=e,n=0,r=0,i={};return i.write=function(e,i){if(e>>>i)throw`length over`;for(;n+i>=8;)t.writeByte(255&(e<<n|r)),i-=8-n,e>>>=8-n,r=0,n=0;r=e<<n|r,n+=i},i.flush=function(){n>0&&t.writeByte(r)},i},s=function(e){let t=1<<e,n=(1<<e)+1,r=e+1,a=c();for(let e=0;e<t;e+=1)a.add(String.fromCharCode(e));a.add(String.fromCharCode(t)),a.add(String.fromCharCode(n));let s=fS(),l=o(s);l.write(t,r);let u=0,d=String.fromCharCode(i[u]);for(u+=1;u<i.length;){let e=String.fromCharCode(i[u]);u+=1,a.contains(d+e)?d+=e:(l.write(a.indexOf(d),r),a.size()<4095&&(a.size()==1<<r&&(r+=1),a.add(d+e)),d=e)}return l.write(a.indexOf(d),r),l.write(n,r),l.flush(),s.toByteArray()},c=function(){let e={},t=0,n={};return n.add=function(r){if(n.contains(r))throw`dup key:`+r;e[r]=t,t+=1},n.size=function(){return t},n.indexOf=function(t){return e[t]},n.contains=function(t){return e[t]!==void 0},n};return a},gS=function(e,t,n){let r=hS(e,t);for(let i=0;i<t;i+=1)for(let t=0;t<e;t+=1)r.setPixel(t,i,n(t,i));let i=fS();r.write(i);let a=pS(),o=i.toByteArray();for(let e=0;e<o.length;e+=1)a.writeByte(o[e]);return a.flush(),`data:image/gif;base64,`+a};E9.stringToBytes;var _S=e=>document.getElementById(e),vS=`full-fathom-fight-match`,yS={light:{name:`Dart`,line:`Light and quick. Hit, then run.`},balanced:{name:`Corsair`,line:`Good at everything.`},heavy:{name:`Bulwark`,line:`Slow and tough. Rams hardest.`}},bS={solo:{name:`Free for all`,line:`Everyone alone. Most sinks wins.`,goal:`Most sinks wins`},teams:{name:`Team fight`,line:`Four against four. Most sinks together wins.`,goal:`Sink the other team`},zones:{name:`Capture`,line:`Four against four. Hold the marked zones to score.`,goal:`Sail into the rings to take them`}},xS={harbour:{name:`Harbour`,line:`Take the fort guns. Bring down the pier.`},ice:{name:`Ice bay`,line:`Shoot the tall ice so it falls on them. Ramming floes costs hull.`},oil:{name:`Oil field`,line:`Fight around the tank islands. Shoot barges and rigs, then get clear.`}},SS={day:{name:`Day`,line:``},storm:{name:`Night storm`,line:`Big waves. The searchlight shows hidden boats.`}},CS=(e,t)=>(e===`solo`?``:`Your team is ${tt[t].name.toLowerCase()}. `)+bS[e].goal,wS=(e,t,n=``)=>{let r=document.createElement(e);return t&&(r.className=t),r.textContent=n,r},TS=class{config;onChange;choice={boat:`balanced`,mode:`solo`,map:`harbour`,weather:`day`};constructor(e,t){this.config=e,this.onChange=t;try{let e=JSON.parse(localStorage.getItem(vS)??`{}`);e.boat&&e.boat in yS&&(this.choice.boat=e.boat),e.mode&&e.mode in bS&&(this.choice.mode=e.mode),e.map&&e.map in xS&&(this.choice.map=e.map),e.weather&&e.weather in SS&&(this.choice.weather=e.weather)}catch{}this.row(`modes`,`mode`,bS),this.row(`maps`,`map`,xS),this.row(`weathers`,`weather`,SS),this.row(`boats`,`boat`,yS);for(let[e]of ES){let t=wS(`div`,`bar`);t.append(wS(`i`,``)),_S(`boat-stats`).append(wS(`span`,``,e),t)}this.show()}row(e,t,n){for(let r of Object.keys(n)){let i=wS(`button`,``,n[r].name);i.dataset.value=r,i.addEventListener(`click`,()=>{this.choice[t]=r;try{localStorage.setItem(vS,JSON.stringify(this.choice))}catch{}this.show(),this.onChange(this.choice)}),_S(e).append(i)}}show(){let{boat:e,mode:t,map:n,weather:r}=this.choice,{boats:i}=this.config;for(let[i,a]of[[`modes`,t],[`maps`,n],[`weathers`,r],[`boats`,e]])for(let e of _S(i).children)e.setAttribute(`aria-pressed`,String(e.dataset.value===a));_S(`mode-line`).textContent=bS[t].line,_S(`map-line`).textContent=`${xS[n].line} ${SS[r].line}`,_S(`boat-line`).textContent=yS[e].line;let a=_S(`boat-stats`).querySelectorAll(`i`);ES.forEach(([,t],n)=>{let r=Math.max(...Object.values(i).map(e=>e[t]));a[n].style.transform=`scaleX(${Math.max(.12,1-(1-i[e][t]/r)*1.9)})`})}},ES=[[`Speed`,`topSpeed`],[`Turning`,`turnRate`],[`Hull`,`health`],[`Ram`,`ramDamage`],[`Dive`,`maxDiveTime`]],eC=e=>document.getElementById(e),tC=(e,t,n=``)=>Object.assign(document.createElement(e),{className:t,textContent:n}),nC=`full-fathom-fight-name`,rC=class{onRules=()=>{};onBoat=()=>{};onTeam=()=>{};view=null;qrFor=``;constructor(){try{eC(`friend-name`).value=localStorage.getItem(nC)??``}catch{}this.row(`lobby-modes`,`mode`,bS),this.row(`lobby-maps`,`map`,xS),this.row(`lobby-weathers`,`weather`,SS);for(let[e,{name:t}]of Object.entries(yS)){let n=tC(`button`,``,t);n.dataset.value=e,n.addEventListener(`click`,()=>this.onBoat(e)),eC(`lobby-boats`).append(n)}eC(`lobby-bots`).addEventListener(`change`,e=>{this.view&&this.onRules({...this.view.rules,bots:e.target.checked})}),eC(`lobby-copy`).addEventListener(`click`,()=>void this.share())}get name(){let{value:e}=eC(`friend-name`);try{localStorage.setItem(nC,e.trim())}catch{}return e}row(e,t,n){for(let r of Object.keys(n)){let i=tC(`button`,``,n[r].name);i.dataset.value=r,i.addEventListener(`click`,()=>{this.view&&this.onRules({...this.view.rules,[t]:r})}),eC(e).append(i)}}async share(){if(!this.view)return;let{link:e}=this.view,t=e=>{eC(`lobby-copy`).textContent=e,setTimeout(()=>{eC(`lobby-copy`).textContent=`Send link`},1800)};try{if(navigator.share&&matchMedia(`(pointer: coarse)`).matches){await navigator.share({title:`Full Fathom Fight`,text:`Join my match with the code ${this.view.code}`,url:e});return}await navigator.clipboard.writeText(e),t(`Copied`)}catch(e){e.name!==`AbortError`&&t(`Use the code`)}}show(e){this.view=e;let{you:t,lead:n,members:r,rules:i,code:a,link:o,playing:s}=e,c=t===n,l=r.find(e=>e.id===t);if(eC(`lobby`).dataset.host=String(c),eC(`lobby-code`).textContent=a,this.qrFor!==o){this.qrFor=o;let e=E9(0,`M`);e.addData(o),e.make(),eC(`lobby-qr`).src=e.createDataURL(6,12)}for(let[e,t]of[[`lobby-modes`,i.mode],[`lobby-maps`,i.map],[`lobby-weathers`,i.weather],[`lobby-boats`,l?.boat]])for(let n of eC(e).children)n.setAttribute(`aria-pressed`,String(n.dataset.value===t));eC(`lobby-rules`).textContent=`${bS[i.mode].name}, ${xS[i.map].name}, ${SS[i.weather].name.toLowerCase()}${i.bots?`, bots fill the empty boats`:`, no bots`}`,eC(`lobby-bots`).checked=i.bots,eC(`lobby-people`).replaceChildren(...r.map(e=>{let r=tC(`li`,e.id===t?`me`:``),a=tC(`span`,`who`,e.name);if(a.style.setProperty(`--c`,i.mode===`solo`?lt(e.id):tt[e.team].color),r.append(a,tC(`span`,`dim`,[e.id===n?`Host`:``,yS[e.boat].name].filter(Boolean).join(`, `))),i.mode!==`solo`){let n=tC(`button`,`side`,tt[e.team].name);n.style.setProperty(`--c`,tt[e.team].color),n.disabled=e.id!==t&&!c,n.setAttribute(`aria-label`,`${e.name}: ${tt[e.team].name} team. Change side`),n.addEventListener(`click`,()=>this.onTeam(e.id,1-e.team)),r.append(n)}return r})),eC(`lobby-count`).textContent=`${r.length} of 8`,eC(`lobby-note`).textContent=c?r.length===1?`Waiting for friends. You can also start now, and they can join later.`:``:s?`The match is starting.`:`The host starts the match.`}},iC=0,aC=iC,oC=e=>document.getElementById(e),sC=rt(),cC=new pn(sC,Math.floor(Math.random()*1e9)),lC=new wt(function(){try{return localStorage}catch{return null}}()),uC=new Et(lC),dC=new on,fC=new en(iC,uC,dC),pC=new E7(cC,[fC],iC),mC=new o9(cC,pC,fC,JSON.parse(JSON.stringify(e))),hC=null,gC=new TS(sC,({boat:e,mode:t})=>{mC.mode=t,mC.choose(e),EC()&&(mC.restart(!0),yC.reset())});mC.type=gC.choice.boat,mC.mode=gC.choice.mode,cC.setPlace(nt[gC.choice.map],gC.choice.weather);var _C=new n9,vC=null;mC.restart(!0);var yC=function(){try{return new u7(oC(`game`),cC,iC,dC.on&&Math.min(screen.width,screen.height)<600)}catch(e){throw startProblem(`This browser cannot show 3D graphics`,`Turn on hardware acceleration in the browser settings and restart the browser, or try another browser. On an old computer, updating the graphics driver can help.`),e}}(),bC=new T9(cC,yC,iC);bC.tapHint=()=>dC.on,yC.weather.onStrike=e=>{$===`playing`&&SC.thunder(e)};var xC=new _9(iC,()=>dC.on),SC=new vt,CC=new dt(cC,iC,(e,{who:t,text:n,seconds:r})=>{SC.speak(e),SC.settings.voices>0&&bC.caption(t,t===`Crew`?`#9fd0ff`:lt(R.findIndex(e=>e.name===t)),n,r)}),wC=new h9(lC,dC),TC=new p9(lC,sC,()=>dC.on);oC(`tuning-hint`).remove();function EC(e=!1){let{map:t,weather:n}=mw.rules??gC.choice,r=nt[e?`harbour`:t],i=e?`day`:n;return cC.place===r&&cC.weather===i?!1:(cC.setPlace(r,i),yC.setPlace(),!0)}var $=`loading`;function ew(e){$=e,document.body.dataset.mode=$,vw(),fC.enabled=$===`playing`,SC.setPaused($!==`playing`&&$!==`over`),aw()}var tw=`full-fathom-fight-stay`,nw=typeof document.documentElement.requestFullscreen==`function`,rw=!1;try{rw=!nw&&localStorage.getItem(tw)===`yes`}catch{}var iw=()=>!!document.fullscreenElement||matchMedia(`(display-mode: fullscreen), (display-mode: standalone)`).matches;function aw(){let e=dC.on&&matchMedia(`(hover: none) and (pointer: coarse)`).matches;document.body.classList.toggle(`windowed`,e&&!rw&&!iw()&&$!==`playing`&&$!==`paused`)}function ow(){if(rw=!0,!nw)try{localStorage.setItem(tw,`yes`)}catch{}aw()}async function sw(){if(dC.on&&!rw)try{document.fullscreenElement||await document.documentElement.requestFullscreen({navigationUI:`hide`}),await screen.orientation.lock(`landscape`)}catch{}}function cw(e){hC=e===`tutorial`?new u9(cC,pC,fC):null,EC(!!hC),hC?hC.start():mC.restart(),lw()}function lw(e=!hC){Tw(),yC.reset(),bC.reset(),CC.reset(),SC.start(),e&&(bC.say(CS(cC.mode,cC.boats.find(e=>e.id===aC)?.team??mw.team),3),CC.call(`crew.start`,3)),sw(),ew(`playing`)}function uw(e=`title`){hC=null,fw(iC),EC(),mC.restart(!0),Tw(),yC.reset(),bC.reset(),ew(e)}var dw=(e,t)=>oC(e).addEventListener(`click`,t);dw(`play`,()=>ew(`setup`)),dw(`start`,()=>cw(`fight`)),dw(`setup-back`,()=>ew(`title`)),dw(`rematch`,()=>{mw.on?mw.start():cw(`fight`)}),dw(`over-boat`,()=>{mw.on?mw.gather():uw(`setup`)}),dw(`over-menu`,()=>{mw.on?mw.leave():uw()}),dw(`learn`,()=>cw(`tutorial`)),dw(`title-controls`,()=>wC.show()),dw(`resume`,()=>{sw(),ew(`playing`)}),dw(`restart`,()=>{mw.on?mw.gather():cw(`fight`)}),dw(`pause-learn`,()=>cw(`tutorial`)),dw(`pause-controls`,()=>wC.show()),dw(`menu`,()=>{mw.on?mw.leave():uw()}),dw(`coach-skip`,()=>hC?.skip()),dw(`coach-fight`,()=>cw(`fight`)),dw(`coach-menu`,()=>uw()),dw(`touch-pause`,()=>ew(`paused`)),dw(`rotate`,()=>{rw=!1,sw()}),dw(`enter-full`,()=>{sw().then(()=>{iw()||ow()})}),dw(`enter-stay`,ow),document.addEventListener(`fullscreenchange`,aw),nw||(oC(`enter-full`).remove(),oC(`enter-note`).textContent=`For full screen on this phone, open the Share menu, choose Add to Home Screen, and start the game from there.`,oC(`enter-stay`).textContent=`Play here`);function fw(e){aC=fC.boatId=bC.me=CC.me=xC.me=e,yC.setMe(e)}var pw=(e,t)=>{oC(e).textContent!==t&&(oC(e).textContent=t)},mw=new class{host=null;client=null;code=``;closeRoom=()=>{};beat=0;ticker=null;awake=null;lobby=new rC;attempt=0;get on(){return!!this.host||!!this.client}get leads(){return!!this.host||!!this.client&&this.client.lead===this.client.you}get match(){return this.client?.match??null}get rules(){return this.host?.rules??this.client?.rules??null}get members(){return this.host?.members??this.client?.members??[]}get team(){return this.members.find(e=>e.id===(this.client?.you??iC))?.team??0}constructor(){dw(`friends-open`,()=>{this.note(``),ew(`friends`)}),dw(`friends-back`,()=>{this.attempt++,this.busy(!1),ew(`title`)}),dw(`friends-host`,()=>{SC.start(),sw(),this.open()}),dw(`friends-server`,()=>{SC.start(),sw(),this.enter(`new`)}),oC(`friends-server`).hidden=!y7,pw(`friends-how`,y7?`On this device works without the server, best on the same Wi-Fi. The strongest device should host.`:`The match runs on this device, so the strongest one should host.`),oC(`friends-join`).addEventListener(`submit`,e=>{e.preventDefault(),document.activeElement?.blur(),SC.start(),sw(),this.join(oC(`friend-code`).value)}),dw(`lobby-start`,()=>this.start()),dw(`lobby-leave`,()=>this.leave()),this.lobby.onRules=e=>{this.host?this.host.setRules(e):this.client?.setRules(e)},this.lobby.onTeam=(e,t)=>{this.host?this.host.setTeam(e,t):this.client?.setTeam(e,t)},this.lobby.onBoat=e=>{mC.choose(e),this.host?(this.host.members[0].boat=e,this.host.changed()):this.client?.setBoat(e)},addEventListener(`pagehide`,()=>{this.host?.close(),this.client?.leave()}),document.addEventListener(`visibilitychange`,()=>{document.hidden||this.stayAwake()})}invited(){let e=new URLSearchParams(location.search).get(`join`);return e?(history.replaceState(null,``,location.pathname),oC(`friend-code`).value=e.toUpperCase().replace(/[^A-Z]/g,``).slice(0,4),!0):!1}note(e){pw(`friends-note`,e)}busy(e){for(let t of[`friends-host`,`friends-server`,`friend-code`,`friend-name`])oC(t).disabled=e;oC(`friends-join`).querySelector(`button`).disabled=e}async open(){let e=++this.attempt;this.busy(!0),this.note(`Opening a room`);try{let[{hostRoom:t},{Host:n}]=await Promise.all([v6(()=>import(`./room-BZ-MhxEl.js`),[],import.meta.url),v6(()=>import(`./host-l0hiyU8f.js`),__vite__mapDeps([0,1]),import.meta.url)]),{map:r,weather:i,mode:a,boat:o}=gC.choice,s=new n(cC,pC,mC,{name:this.lobby.name,boat:o},{map:r,weather:i,mode:a,bots:!0}),c=await t(e=>s.add(e));if(e!==this.attempt){c.close();return}this.host=s,this.code=c.code,this.closeRoom=c.close,s.onChange=()=>this.changed(),s.onNews=e=>bC.note(e),this.ticker=new Worker(URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), 33)`])));let l=performance.now();this.ticker.onmessage=()=>{let e=performance.now();document.hidden&&s.advance((e-l)/1e3),l=e},this.begin()}catch(t){e===this.attempt&&this.note(t.message)}e===this.attempt&&this.busy(!1)}async join(e){let t=e.toUpperCase().replace(/[^A-Z]/g,``).slice(0,4);t.length===4?g7(t)&&!y7?this.note(`There is no game with the code ${t}.`):await this.enter(t):this.note(`The code has 4 letters.`)}async enter(e){let t=++this.attempt,n=e===`new`,r=n||g7(e),i=e;this.busy(!0),this.note(n?`Opening a room`:`Joining`);let a=window.setTimeout(()=>{r&&t===this.attempt&&this.note(`Waking up the server. This can take a few seconds.`)},2e3);try{let{Client:e}=await v6(async()=>{let{Client:e}=await import(`./client-DFVlarpU.js`);return{Client:e}},__vite__mapDeps([2,1]),import.meta.url),a=new e(async()=>{if(!r)return(await v6(async()=>{let{joinRoom:e}=await import(`./room-BZ-MhxEl.js`);return{joinRoom:e}},[],import.meta.url)).joinRoom(i);let e=await S7(i);return this.code=i=e.code,e.line},this.lobby.name,gC.choice.boat,this.token(),void 0,r?`server`:`host`);a.onLobby=()=>{a===this.client&&(this.changed(),!a.playing&&$!==`lobby`&&uw(`lobby`))},a.onStart=e=>{let t=$===`playing`||$===`paused`;a.play(e,cC,fC),yC.setPlace(),fw(e.you),lw(!t)},a.onNews=e=>bC.note(e),a.onTrouble=e=>{oC(`trouble`).hidden=!e,pw(`trouble`,e??``)},a.onEnd=e=>{a===this.client&&(this.stop(),this.note(e),uw(`friends`))},this.code=i,this.client=a;try{await a.join()}catch(e){throw this.client===a&&(this.client=null),e}if(t!==this.attempt){a.leave(),this.client===a&&(this.client=null);return}let{map:o,weather:s,mode:c}=gC.choice;n&&a.setRules({map:o,weather:s,mode:c,bots:!0}),this.begin()}catch(e){t===this.attempt&&this.note(`${e.message}${n?` You can still host on this device.`:``}`)}clearTimeout(a),t===this.attempt&&this.busy(!1)}token(){let e=[...crypto.getRandomValues(new Uint32Array(3))].join(`-`);try{let t=sessionStorage.getItem(`full-fathom-fight-token`)??e;return sessionStorage.setItem(`full-fathom-fight-token`,t),t}catch{return e}}begin(){this.note(``),document.body.classList.add(`online`),pw(`pause-title`,`Menu`),pw(`restart`,`Back to lobby`),pw(`over-boat`,`Back to lobby`),pw(`menu`,this.host?`End for everyone`:`Leave match`),pw(`over-menu`,`Leave`),this.beat=window.setInterval(()=>this.watch(),500),this.stayAwake(),this.changed(),$===`friends`&&uw(`lobby`)}changed(){let{rules:e}=this;if(!e||!document.body.classList.contains(`online`))return;ot(this.members),document.body.classList.toggle(`guest`,!this.leads);let t=(location.hostname,location.origin);this.lobby.show({you:this.client?.you??iC,lead:this.client?.lead??iC,members:this.members,rules:e,code:this.code,link:`${t}${location.pathname}?join=${this.code}`,playing:this.host?.playing??this.client.playing}),$===`lobby`&&EC()&&(mC.restart(!0),yC.reset())}start(){if(this.leads&&this.client?.go(`match`),!this.host)return;let{place:e,weather:t}=cC;this.host.start(),(e!==cC.place||t!==cC.weather)&&yC.setPlace(),lw()}gather(){this.leads&&this.client?.go(`lobby`),this.host&&(this.host.gather(),uw(`lobby`))}leave(){this.host?.close(),this.client?.leave(),this.stop(),uw()}stop(){let{closeRoom:e}=this;setTimeout(e,600),this.closeRoom=()=>{},this.host=this.client=null,clearInterval(this.beat),this.ticker?.terminate(),this.ticker=null,this.awake?.release().catch(()=>{}),this.awake=null,oC(`trouble`).hidden=oC(`signal`).hidden=!0,document.body.classList.remove(`online`,`guest`),ot([]),pw(`pause-title`,`Paused`),pw(`restart`,`New match`),pw(`over-boat`,`Change match`),pw(`menu`,`Main menu`),pw(`over-menu`,`Main menu`),this.busy(!1)}watch(){this.client?.tick();let e=this.client?.quality,t=`Code ${this.code}`;pw(`pause-net`,e?`${t}. Connection ${e.grade}${e.ping===null?``:`, delay ${Math.round(e.ping)} ms`}`:`${t}. Friends can still join.`);let n=!!e&&e.grade!==`good`&&$===`playing`&&oC(`trouble`).hidden;oC(`signal`).hidden=!n,n&&(oC(`signal`).dataset.grade=e.grade,pw(`signal`,e.grade===`poor`?`Poor connection`:`Weak connection`))}async stayAwake(){if(this.on&&`wakeLock`in navigator)try{this.awake=await navigator.wakeLock.request(`screen`)}catch{}}};function hw(){let e=e=>{let t=document.createElement(`kbd`);return t.textContent=e,t};for(let t of document.querySelectorAll(`[data-keys]`)){let n=t.dataset.keys.split(` `);for(let e of t.querySelectorAll(`kbd`))e.remove();t.prepend(...n.flatMap(e=>n.length>1?lC.names(e).slice(0,1):lC.names(e)).map(e))}oC(`item-key`).textContent=lC.names(`item`)[0]??``,oC(`dive-key`).textContent=lC.names(`dive`)[0]??``,TC.refresh()}lC.onChange=hw,hw(),lC.readLayout(),uC.onUse=()=>dC.use(!1),dC.onSwitch=()=>{TC.refresh(),wC.open&&wC.close()};var gw=(e,t)=>{let n=oC(e);n.value=String(SC.settings[t]),n.addEventListener(`input`,()=>{SC.settings[t]=Number(n.value),SC.applySettings()})};gw(`music-volume`,`music`),gw(`effects-volume`,`effects`),gw(`voices-volume`,`voices`);var _w=oC(`calm-camera`),vw=()=>yC.rig.shakeScale=$!==`playing`&&$!==`paused`?0:_w.checked?.15:1;_w.addEventListener(`change`,vw);var yw=oC(`graphics`),bw=`full-fathom-fight-graphics`;try{yw.value=localStorage.getItem(bw)??`auto`}catch{}yw.value||=`auto`,yC.setGraphics(yw.value),yw.addEventListener(`change`,()=>{yC.setGraphics(yw.value),yw.blur();try{localStorage.setItem(bw,yw.value)}catch{}});var xw=oC(`vibration`);xw.checked=xC.on,xw.addEventListener(`change`,()=>xC.set(xw.checked)),_9.possible||oC(`vibration-row`).remove(),addEventListener(`keydown`,e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if($===`friends`||$===`lobby`){$===`friends`&&e.code===`Escape`&&ew(`title`);return}let t=lC.actionOf(e.code);$===`title`||$===`setup`||$===`over`?($===`setup`&&e.code===`Escape`&&ew(`title`),(e.code===`Enter`||e.code===`Space`&&$!==`over`)&&!(document.activeElement instanceof HTMLButtonElement)&&(e.preventDefault(),$===`title`?ew(`setup`):mw.on?mw.start():cw(`fight`))):((e.code===`Escape`||t===`pause`)&&($===`playing`?ew(`paused`):$===`paused`&&ew(`playing`)),$===`playing`&&(e.code,e.code===`Enter`&&!t&&hC?.skip(),t===`newFight`&&!mw.on&&(Sw=e.code,Cw=0),t===`mute`&&(SC.settings.muted=!SC.settings.muted,SC.applySettings(),bC.say(SC.settings.muted?`Sound off`:`Sound on`))))}),addEventListener(`keyup`,e=>{e.code===Sw&&(Sw=``)}),addEventListener(`blur`,()=>{Sw=``}),matchMedia(`(orientation: portrait)`).addEventListener(`change`,e=>{e.matches&&dC.on&&$===`playing`&&ew(`paused`)}),document.addEventListener(`click`,()=>{document.activeElement instanceof HTMLButtonElement&&document.activeElement.blur()}),document.addEventListener(`visibilitychange`,()=>{document.hidden&&$===`playing`&&!mw.on&&ew(`paused`)});var Sw=``,Cw=0,ww=.9;function Tw(){vC=null,document.body.classList.contains(`replay`)&&(_C.stop(),document.body.classList.remove(`replay`),yC.reset())}var Ew=!1,eT=performance.now(),tT=!1;function nT(e){requestAnimationFrame(nT);let t=Math.min(.1,Math.max(.001,(e-eT)/1e3));if(eT=e,function(e){$!==`playing`&&(Sw=``),Cw=Sw?Cw+e:0,bC.hold(Sw?`Keep holding for a new ${hC?`tutorial`:`match`}`:``,Cw/ww),Cw<ww||(Sw=``,cw(hC?`tutorial`:`fight`))}(t),$===`loading`||$===`paused`&&!mw.on)return;let n=$!==`playing`&&$!==`paused`&&$!==`over`,{match:r}=mw,i=r?r.advance(t):mw.host?mw.host.advance(t):pC.advance(t);if(r&&!r.ready)return;let o=(r??pC).frame(),s=o.boats.find(e=>e.id===aC);if($===`playing`&&!hC)for(let e of i)e.type===`sink`&&e.boat===aC&&(vC={time:cC.time,by:e.by});n||function(e){if(vC&&e.sunk&&cC.time>vC.time+.55&&!cC.over&&(_C.start(mw.match??pC,vC.time,vC.by,e.respawnIn+.15),vC=null,_C.running&&(yC.killer=_C.killer,yC.reset(),document.body.classList.add(`replay`),Ew=!0)),!document.body.classList.contains(`replay`))return;let t=fC.wantsFire();t||(Ew=!1),(!_C.running||!e.sunk||cC.over||t&&!Ew)&&Tw()}(s);let c=document.body.classList.contains(`replay`)&&_C.running?_C.next(t):null;for(let e of c?.events??[])yC.onEvent(e,c.frame),SC.onEvent(e,c.frame.boats.find(e=>e.id===aC),yC.rig.facing);for(let e of i)c||yC.onEvent(e,o),n||($===`playing`&&xC.onEvent(e,Math.hypot(e.x-s.x,e.z-s.z)),c&&e.boat!==-1||SC.onEvent(e,s,yC.rig.facing),bC.onEvent(e,o),$===`playing`&&!hC&&CC.onEvent(e,o));if($===`playing`&&hC?.update(i,t)&&SC.stepDone(),TC.update(n?null:hC),($===`playing`||$===`paused`&&mw.on)&&cC.over){let e=function(e,t){let n=e.standings(),r=e.boats.find(e=>e.id===t),i=e.leader(),a=i===r.team,o=(e,t)=>e.sinks===t.sinks&&e.deaths===t.deaths,s=e=>n.findIndex(t=>o(t,e))+1,c=s(r);if(e.mode===`solo`){let e=n.filter(e=>o(e,n[0])),t=[``,`1st`,`2nd`,`3rd`][c]??`${c}th`;_S(`over-title`).textContent=i<0?`A draw`:a?`You won`:`${ct(n[0].id)} won`;let s=[...e].sort((e,t)=>Number(t===r)-Number(e===r)).map(e=>e===r?`You`:ct(e.id)),l=s.length>3?`${s.length} captains finished level`:`${s.slice(0,-1).join(`, `)} and ${s.at(-1)} finished level`;_S(`over-line`).textContent=a?`The bay is yours.`:i>=0?`You came ${t} of ${n.length}.`:e.includes(r)?`${l}.`:`${l}. You came ${t} of ${n.length}.`}else{let[t,r]=e.teamScore.map(Math.floor);_S(`over-title`).textContent=i<0?`A draw`:a?`Your team won`:`${tt[i].name} team won`,_S(`over-line`).textContent=`Blue ${t}, Red ${r}${t===r&&i>=0?`. Fewer boats lost decided it`:``}`,n.sort((e,t)=>e.team-t.team)}let l=n.map(n=>{let r=wS(`tr`,n.id===t?`me`:``),i=wS(`td`,`who`,ct(n.id));return i.style.setProperty(`--c`,ut(e,n.id)),r.append(wS(`td`,``,e.mode===`solo`?String(s(n)):``),i,wS(`td`,`dim`,yS[n.type].name),wS(`td`,`num`,String(n.sinks)),wS(`td`,`num`,String(n.deaths))),r});return _S(`over-rows`).replaceChildren(...l),i<0?`draw`:a?`won`:`lost`}(cC,aC);SC.matchOver(e),CC.reset(),e!==`draw`&&CC.call(e===`won`?`crew.win`:`crew.lose`,5),ew(`over`)}let l=s.diveCooldown>0;tT&&!l&&SC.diveReady(),tT=l,c?yC.render(c.frame,c.dt,`replay`,t):yC.render(o,t,$===`over`?`over`:n?`menu`:`play`);let u=$===`playing`||$===`paused`?bC.update(o,t):null;$===`playing`&&!hC&&CC.update(o,t,u),bC.guide(o,hC?.guide()??null),SC.update(s,fC.throttle,t,u,function(e,t){let n=cC.sea(t);return n.whirl>0?n.whirl*Math.max(0,1-Math.hypot(e.x-n.whirlX,e.z-n.whirlZ)/110):n.giant*Math.max(0,1-Math.abs(e.x*n.dirX+e.z*n.dirZ-n.front)/90)}(s,o.time),sC.boats[s.type].health,yC.weather.storm&&!n,$===`playing`&&!hC?function(e,t,n,r){if(e.sunk)return 0;let i=e.health/t,o=i<.35?.6+.4*(1-i/.35):0,s=e.streak>=n?.5+.15*(e.streak-n):0;return a(Math.max(o,s)+(r?.35:0),0,1)}(s,sC.boats[s.type].health,3,cC.timed&&cC.matchTime>=sC.match.rush.at):0)}aw(),SC.preload().catch(()=>{}),yC.load().finally(()=>{ew(mw.invited()?`friends`:`title`),requestAnimationFrame(nT)});export{F as _,o1 as a,xn as c,pn as d,Tt as f,o as g,a as h,vg as i,fa as l,rt as m,_7 as n,rr as o,nt as p,h7 as r,ir as s,T7 as t,fn as u,et as v};