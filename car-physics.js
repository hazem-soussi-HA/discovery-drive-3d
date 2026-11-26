(function(root, factory){
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.CarPhysics = factory();
})(typeof self !== 'undefined' ? self : this, function(){
"use strict";

var DEFAULTS = {
  engineForce: 26.0,
  brakeForce: 42.0,
  reverseForce: 12.0,
  maxSpeed: 62.0,
  maxReverse: 14.0,
  dragK: 0.0032,
  rollResist: 0.9,
  offTrackDrag: 3.4,
  offTrackMaxSpeed: 0.55,
  gripRoad: 9.5,
  gripOff: 3.0,
  gripHandbrake: 1.4,
  steerMax: 0.55,
  steerSpeedK: 0.012,
  steerRate: 9.0,
  wheelbase: 2.6,
  handbrakeYaw: 0.55
};

function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }

function createCar(opts){
  opts = opts || {};
  var cfg = {};
  for (var k in DEFAULTS) cfg[k] = (opts[k] !== undefined) ? opts[k] : DEFAULTS[k];
  return {
    cfg: cfg,
    x: opts.x || 0, z: opts.z || 0, y: opts.y || 0,
    heading: opts.heading || 0,
    vx: 0, vz: 0,
    vF: 0, vL: 0,
    steer: 0, yawRate: 0, wheelSpin: 0,
    onTrack: true
  };
}

function stepCar(car, input, dt, surface){
  input = input || {};
  surface = surface || {};
  var c = car.cfg;
  var throttle = clamp(input.throttle || 0, -1, 1);
  var steerIn = clamp(input.steer || 0, -1, 1);
  var handbrake = !!input.handbrake;
  var onTrack = (surface.onTrack !== undefined) ? surface.onTrack : car.onTrack;
  car.onTrack = onTrack;

  if (!(dt > 0)) dt = 0;
  dt = Math.min(dt, 0.05);

  var sin = Math.sin(car.heading), cos = Math.cos(car.heading);
  var fwdX = sin, fwdZ = cos;
  var rgtX = cos, rgtZ = -sin;

  var vF = car.vx * fwdX + car.vz * fwdZ;
  var vL = car.vx * rgtX + car.vz * rgtZ;

  var accel = 0;
  if (throttle > 0) accel += throttle * c.engineForce;
  else if (throttle < 0) accel += throttle * (vF > 0.6 ? c.brakeForce : c.reverseForce);

  accel -= c.dragK * vF * Math.abs(vF);
  accel -= c.rollResist * (vF > 0 ? 1 : vF < 0 ? -1 : 0);
  if (!onTrack) accel -= c.offTrackDrag * (vF > 0 ? 1 : vF < 0 ? -1 : 0);

  vF += accel * dt;

  var cap = c.maxSpeed * (onTrack ? 1 : c.offTrackMaxSpeed);
  if (vF > cap) vF = cap;
  if (vF < -c.maxReverse) vF = -c.maxReverse;
  if (handbrake) vF *= (1 - Math.min(1, dt * 1.5));

  var grip = handbrake ? c.gripHandbrake : (onTrack ? c.gripRoad : c.gripOff);
  vL *= Math.exp(-grip * dt);

  var maxSteer = c.steerMax / (1 + c.steerSpeedK * Math.abs(vF));
  var steerTarget = steerIn * maxSteer;
  car.steer += (steerTarget - car.steer) * Math.min(1, dt * c.steerRate);
  car.steer = clamp(car.steer, -c.steerMax, c.steerMax);

  var yawRate = (vF / c.wheelbase) * Math.tan(car.steer);
  if (handbrake) yawRate *= c.handbrakeYaw;
  car.yawRate = yawRate;
  car.heading += yawRate * dt;

  car.vx = fwdX * vF + rgtX * vL;
  car.vz = fwdZ * vF + rgtZ * vL;
  car.x += car.vx * dt;
  car.z += car.vz * dt;
  car.vF = vF; car.vL = vL;
  car.wheelSpin += vF * dt;

  return car;
}

function speedKmh(car){ return Math.hypot(car.vx, car.vz) * 3.6; }

return { DEFAULTS: DEFAULTS, createCar: createCar, stepCar: stepCar, speedKmh: speedKmh, clamp: clamp };
});
