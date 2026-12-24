// 第三人称弹簧阻尼镜头、鼠标环视与地形防穿模
import { sampleHeight } from './terrain.js';
import { clamp } from './noise.js';

export function createCameraController(camera) {
  let yaw = 2.34;
  let pitch = 0.24;
  let distance = 13.5;
  let fixedShot = null;
  const smoothPos = new THREE.Vector3(-104, 30, 98);
  const smoothLook = new THREE.Vector3(-54, 18, 40);

  return {
    get yaw() {
      return yaw;
    },
    setYaw(v) {
      yaw = v;
    },
    setFixedShot(pos, target, fov = 54) {
      fixedShot = { pos: new THREE.Vector3(...pos), target: new THREE.Vector3(...target), fov };
      camera.position.copy(fixedShot.pos);
      camera.lookAt(fixedShot.target);
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    },
    clearFixedShot() {
      fixedShot = null;
    },
    orbit(dx, dy) {
      if (fixedShot) return;
      yaw -= dx * 0.0052;
      pitch = clamp(pitch + dy * 0.0042, 0.06, 0.85);
    },
    zoom(delta) {
      distance = clamp(distance + delta * 0.02, 7.5, 28);
    },
    snapToTarget(target, mounted) {
      const dist = mounted ? 14.5 : distance;
      const desiredPos = new THREE.Vector3(
        target.x - Math.sin(yaw) * Math.cos(pitch) * dist,
        target.y + 3.2 + Math.sin(pitch) * dist,
        target.z - Math.cos(yaw) * Math.cos(pitch) * dist
      );
      desiredPos.y = Math.max(desiredPos.y, sampleHeight(desiredPos.x, desiredPos.z) + 2.4);
      smoothPos.copy(desiredPos);
      smoothLook.set(target.x, target.y + 2.2, target.z);
      camera.position.copy(smoothPos);
      camera.lookAt(smoothLook);
    },
    update(dt, target, mounted, boosting, speedRatio) {
      if (fixedShot) {
        camera.position.copy(fixedShot.pos);
        camera.lookAt(fixedShot.target);
        return;
      }
      const dist = mounted ? 14.2 + speedRatio * 3.8 : distance;
      const desiredFov = mounted ? (boosting ? 68 : 58 + speedRatio * 5) : 54;
      if (Math.abs(camera.fov - desiredFov) > 0.05) {
        camera.fov += (desiredFov - camera.fov) * Math.min(1, dt * 6);
        camera.updateProjectionMatrix();
      }

      const desiredPos = new THREE.Vector3(
        target.x - Math.sin(yaw) * Math.cos(pitch) * dist,
        target.y + (mounted ? 4.4 : 3.2) + Math.sin(pitch) * dist,
        target.z - Math.cos(yaw) * Math.cos(pitch) * dist
      );
      const minY = sampleHeight(desiredPos.x, desiredPos.z) + 2.6;
      if (desiredPos.y < minY) desiredPos.y = minY;

      const lookTarget = new THREE.Vector3(
        target.x + Math.sin(yaw) * (mounted ? 6.0 : 2.5),
        target.y + (mounted ? 2.4 : 2.1),
        target.z + Math.cos(yaw) * (mounted ? 6.0 : 2.5)
      );

      const t = 1 - Math.exp(-7.5 * dt);
      smoothPos.lerp(desiredPos, t);
      smoothLook.lerp(lookTarget, t);
      camera.position.copy(smoothPos);
      camera.lookAt(smoothLook);
    },
  };
}
