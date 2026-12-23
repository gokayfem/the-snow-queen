import {
  V,
  Q,
  X,
  Y,
  Z,
  D,
  clamp,
  sin,
  cos,
  abs,
  sqrt,
  min,
  max,
  add,
  sub,
  rot,
  smooth,
  along,
  axis,
  face,
  basis,
  cross,
  projectOff,
  rx,
  ry,
  rz,
  curve,
  mix,
} from '../math.mjs'
const SQ = (x) => x * x
const softMin = (a, b, width) => {
  const d = max(width - abs(a - b), 0) / width
  return min(a, b) - 0.25 * width * d * d
}
const norm = (a, fallback) => (a.lengthSq() > 1e-9 ? a.normalize() : fallback.clone())

export function chain(a, c, hint, P, R, arm = false) {
  const ac = sub(c, a),
    d = clamp(ac.length(), abs(P - R) + 1e-5, P + R - 0.00001)
  const n = ac.normalize()
  const axis = norm(projectOff(hint, n), X)
  const t = (P * P - R * R + d * d) / (2 * d)
  const b = add(add(a, n, t), axis, sqrt(max(0, P * P - t * t)))
  const z = cross(n, axis)
    .multiplyScalar(arm ? -1 : 1)
    .normalize()
  function look(u, v) {
    const y = sub(u, v).normalize()
    return basis(cross(y, z).normalize(), y, z)
  }
  return { b, q1: look(a, b), q2: look(b, c), extension: d / (P + R), axis }
}

