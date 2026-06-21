import { Quaternion } from '../types/calibration.types';
import { Vector3 } from '../types/sensor.types';
import { dot, magnitude, normalize, rotateVector, scale, subtract } from './vectorMath';

export function toWorldFrame(deviceVector: Vector3, orientation?: Quaternion): Vector3 {
  return orientation ? rotateVector(deviceVector, orientation) : { ...deviceVector };
}

export function projectExerciseFrame(linearAccelerationWorld: Vector3, primaryAxis: Vector3) {
  const axis = normalize(primaryAxis);
  const primaryAcceleration = dot(linearAccelerationWorld, axis);
  const offAxisAcceleration = magnitude(subtract(linearAccelerationWorld, scale(axis, primaryAcceleration)));
  return { primaryAcceleration, offAxisAcceleration };
}
