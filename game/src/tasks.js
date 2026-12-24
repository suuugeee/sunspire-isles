// 主线信标任务、日耀碎片收集、生态区发现与 NPC 交互管理
import { LANDMARKS, REGION_ZONES } from './config.js';

export function createTaskSystem(landmarksCtrl, propsCtrl, vfx, audio) {
  const discovered = new Set(['overlook']);
  let activeBanner = null;
  let bannerTimer = 0;
  let npcDialog = null;
  let npcTimer = 0;
  let shardsCollected = 0;
  let completed = false;
  let nearestPrompt = null;

  function getBeaconsStatus() {
    let litCount = 0;
    const list = [];
    for (const lm of LANDMARKS) {
      const b = landmarksCtrl.beacons.get(lm.id);
      if (b.lit) litCount++;
      list.push({ id: lm.id, name: lm.name, shortName: lm.shortName, x: b.x, y: b.y, z: b.z, lit: b.lit, icon: lm.icon });
    }
    return { litCount, total: LANDMARKS.length, list };
  }

  function findActiveObjective(px, pz) {
    const status = getBeaconsStatus();
    let best = null;
    let bestDist = Infinity;
    for (const b of status.list) {
      if (b.lit) continue;
      const d = Math.hypot(b.x - px, b.z - pz);
      if (d < bestDist) {
        bestDist = d;
        best = { ...b, dist: d };
      }
    }
    return best;
  }

  function relightBeacon(id, burst = true) {
    const b = landmarksCtrl.beacons.get(id);
    if (!b || b.lit) return false;
    landmarksCtrl.setBeaconLit(id, true);
    if (burst && vfx) vfx.spawnBeaconBurst(b.x, b.y, b.z, 42);
    if (audio) audio.playBeaconLit();
    activeBanner = { title: `${b.landmark.shortName} Relit`, subtitle: 'Sky Beacon restored to the archipelago' };
    bannerTimer = 4.2;
    const status = getBeaconsStatus();
    if (status.litCount >= status.total) {
      completed = true;
      activeBanner = { title: 'All 5 Sky Beacons Lit', subtitle: 'The strait shines golden across Sunspire Isles!' };
      bannerTimer = 6.5;
    }
    return true;
  }

  function update(dt, px, pz, vehicleState, interactPressed) {
    if (bannerTimer > 0) {
      bannerTimer -= dt;
      if (bannerTimer <= 0) activeBanner = null;
    }
    if (npcTimer > 0) {
      npcTimer -= dt;
      if (npcTimer <= 0) npcDialog = null;
    }

    // 检查区域发现横幅
    for (const zone of REGION_ZONES) {
      if (discovered.has(zone.id)) continue;
      if (Math.hypot(px - zone.x, pz - zone.z) < zone.radius) {
        discovered.add(zone.id);
        activeBanner = { title: zone.name, subtitle: 'Region Discovered' };
        bannerTimer = 3.4;
        if (audio) audio.playDiscover();
      }
    }

    // 检查日耀碎片自动拾取
    for (const s of propsCtrl.shards) {
      if (s.collected) continue;
      if (Math.hypot(px - s.x, pz - s.z) < 4.2) {
        s.collected = true;
        s.mesh.visible = false;
        shardsCollected++;
        if (vfx) vfx.spawnBeaconBurst(s.x, s.y - 2.8, s.z, 14);
        if (audio) audio.playShard();
      }
    }

    // 检查最近的信标、载具或 NPC 交互提示
    nearestPrompt = null;
    for (const lm of LANDMARKS) {
      const b = landmarksCtrl.beacons.get(lm.id);
      if (b.lit) continue;
      const d = Math.hypot(px - b.x, pz - b.z);
      if (d < 10.5) {
        nearestPrompt = { key: 'F', text: `Relight ${lm.shortName} Beacon`, kind: 'beacon', id: lm.id };
        if (interactPressed) {
          relightBeacon(lm.id, true);
        }
        return;
      }
    }

    const npcDist = Math.hypot(px - propsCtrl.npc.x, pz - propsCtrl.npc.z);
    if (npcDist < 7.8) {
      nearestPrompt = { key: 'F', text: `Speak with ${propsCtrl.npc.name}`, kind: 'npc' };
      if (interactPressed) {
        npcDialog = { name: propsCtrl.npc.name, text: propsCtrl.npc.dialogue };
        npcTimer = 6.0;
        if (audio) audio.playDiscover();
      }
      return;
    }

    if (!vehicleState.occupied) {
      const vd = Math.hypot(px - vehicleState.x, pz - vehicleState.z);
      if (vd < 7.2) {
        nearestPrompt = { key: 'E', text: 'Board Sunskiff', kind: 'vehicle' };
      }
    }
  }

  return {
    update,
    relightBeacon,
    getBeaconsStatus,
    findActiveObjective,
    setBanner(title, subtitle, duration = 4.0) {
      activeBanner = { title, subtitle };
      bannerTimer = duration;
    },
    setNpcDialog(name, text, duration = 6.0) {
      npcDialog = { name, text };
      npcTimer = duration;
    },
    setShardsCollected(count) {
      shardsCollected = count;
      propsCtrl.shards.forEach((s, i) => {
        if (i < count) {
          s.collected = true;
          s.mesh.visible = false;
        }
      });
    },
    getHudSnapshot(px, pz) {
      const status = getBeaconsStatus();
      const objective = findActiveObjective(px, pz);
      return {
        litCount: status.litCount,
        totalBeacons: status.total,
        shardsCollected,
        totalShards: propsCtrl.shards.length,
        objective,
        completed,
        banner: activeBanner,
        npcDialog,
        prompt: nearestPrompt,
        beacons: status.list,
      };
    },
  };
}
