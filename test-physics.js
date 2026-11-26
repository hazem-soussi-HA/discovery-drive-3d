"use strict";
const CarPhysics = require('/root/race-car-3d/car-physics.js');
const { createCar, stepCar, speedKmh } = CarPhysics;

let passed = 0, failed = 0;
function ok(name, cond, extra){
  if (cond){ passed++; console.log('ok   - ' + name); }
  else { failed++; console.log('FAIL - ' + name + (extra !== undefined ? ' :: ' + JSON.stringify(extra) : '')); }
}
function finite(c){
  return [c.x,c.z,c.y,c.heading,c.vx,c.vz,c.vF,c.vL,c.steer,c.yawRate].every(Number.isFinite);
}
const DT = 1/120;

{
  const car = createCar({});
  const v0 = speedKmh(car);
  for (let i=0;i<240;i++) stepCar(car, {throttle:1, steer:0}, DT, {onTrack:true});
  ok('throttle accelerates', speedKmh(car) > v0 + 10, speedKmh(car));
  ok('moves forward (+Z)', car.z > 0.5, car.z);
  ok('no lateral drift when straight', Math.abs(car.vL) < 0.5, car.vL);
  ok('state stays finite', finite(car));
}

{
  const car = createCar({});
  for (let i=0;i<240;i++) stepCar(car, {throttle:1}, DT, {});
  const top = speedKmh(car);
  for (let i=0;i<240;i++) stepCar(car, {throttle:-1}, DT, {});
  ok('braking slows down', speedKmh(car) < top, {top, now: speedKmh(car)});
}

{
  const car = createCar({});
  for (let i=0;i<120;i++) stepCar(car, {throttle:1}, DT, {});
  ok('can reverse from standstill', (() => { const c = createCar({}); for (let i=0;i<120;i++) stepCar(c, {throttle:-1}, DT, {}); return c.vF < -0.5; })());
}

{
  const car = createCar({});
  for (let i=0;i<180;i++) stepCar(car, {throttle:1}, DT, {});
  const h0 = car.heading;
  for (let i=0;i<120;i++) stepCar(car, {throttle:1, steer:1}, DT, {});
  ok('steering right increases heading', car.heading > h0 + 0.05, {h0, h: car.heading});
  const car2 = createCar({});
  for (let i=0;i<180;i++) stepCar(car2, {throttle:1}, DT, {});
  const h1 = car2.heading;
  for (let i=0;i<120;i++) stepCar(car2, {throttle:1, steer:-1}, DT, {});
  ok('steering left decreases heading', car2.heading < h1 - 0.05, {h1, h: car2.heading});
}

{
  const car = createCar({});
  for (let i=0;i<180;i++) stepCar(car, {throttle:1}, DT, {});
  const before = speedKmh(car);
  for (let i=0;i<60;i++) stepCar(car, {throttle:1, steer:1, handbrake:true}, DT, {});
  ok('handbrake drifts (lateral slip)', Math.abs(car.vL) > 0.5 || car.yawRate !== 0, {vL: car.vL, yaw: car.yawRate});
  ok('handbrake scrubs speed', speedKmh(car) <= before + 0.01, {before, now: speedKmh(car)});
}

{
  const onTrack = createCar({}), offTrack = createCar({});
  for (let i=0;i<240;i++){ stepCar(onTrack, {throttle:1}, DT, {onTrack:true}); stepCar(offTrack, {throttle:1}, DT, {onTrack:false}); }
  ok('off-track is slower', speedKmh(offTrack) < speedKmh(onTrack), {on: speedKmh(onTrack), off: speedKmh(offTrack)});
}

{
  const car = createCar({});
  for (let i=0;i<600;i++){ stepCar(car, {throttle:Math.sin(i)>0?1:-1, steer:Math.sin(i*0.3)}, DT, {onTrack:i%2===0}); if (!finite(car)) break; }
  ok('chaotic input never NaN/Infinity', finite(car));
  ok('speed bounded', Math.hypot(car.vx, car.vz) <= car.cfg.maxSpeed + 1e-6, Math.hypot(car.vx, car.vz));
  const c0 = createCar({}); stepCar(c0, {throttle:1}, 0, {}); ok('dt=0 is a no-op', c0.x===0 && c0.z===0 && c0.vF===0);
}

console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
