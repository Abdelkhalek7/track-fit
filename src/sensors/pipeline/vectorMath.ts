import { Quaternion } from '../types/calibration.types';
import { Vector3 } from '../types/sensor.types';

export const add = (a: Vector3, b: Vector3): Vector3 => ({ x: a.x + b.x, y: a.y + b.y, z: a.z + b.z });
export const subtract = (a: Vector3, b: Vector3): Vector3 => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
export const scale = (value: Vector3, factor: number): Vector3 => ({ x: value.x * factor, y: value.y * factor, z: value.z * factor });
export const dot = (a: Vector3, b: Vector3): number => a.x * b.x + a.y * b.y + a.z * b.z;
export const magnitude = (value: Vector3): number => Math.hypot(value.x, value.y, value.z);
export const normalize = (value: Vector3): Vector3 => magnitude(value) > 0 ? scale(value, 1 / magnitude(value)) : { x: 0, y: 0, z: 1 };
export const lerp = (a: Vector3, b: Vector3, t: number): Vector3 => add(a, scale(subtract(b, a), t));
export const finiteVector = (value: Vector3 | undefined): boolean => !!value && [value.x, value.y, value.z].every(Number.isFinite);

export function eulerToQuaternion(alpha: number, beta: number, gamma: number): Quaternion {
  // Expo DeviceMotion uses intrinsic Z-X-Y angles: alpha around Z,
  // beta around X, then gamma around Y.
  const multiply = (a: Quaternion, b: Quaternion): Quaternion => ({
    w: a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z,
    x: a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    y: a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    z: a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
  });
  const z: Quaternion = { w: Math.cos(alpha / 2), x: 0, y: 0, z: Math.sin(alpha / 2) };
  const x: Quaternion = { w: Math.cos(beta / 2), x: Math.sin(beta / 2), y: 0, z: 0 };
  const y: Quaternion = { w: Math.cos(gamma / 2), x: 0, y: Math.sin(gamma / 2), z: 0 };
  return multiply(multiply(z, x), y);
}

export function rotateVector(value: Vector3, quaternion: Quaternion): Vector3 {
  const qVector = { x: quaternion.x, y: quaternion.y, z: quaternion.z };
  const uv = {
    x: qVector.y * value.z - qVector.z * value.y,
    y: qVector.z * value.x - qVector.x * value.z,
    z: qVector.x * value.y - qVector.y * value.x,
  };
  const uuv = {
    x: qVector.y * uv.z - qVector.z * uv.y,
    y: qVector.z * uv.x - qVector.x * uv.z,
    z: qVector.x * uv.y - qVector.y * uv.x,
  };
  return add(value, add(scale(uv, 2 * quaternion.w), scale(uuv, 2)));
}
