// 高对比度玻璃拟态 HUD 更新：罗盘、任务卡、速度/耐力条、交互提示与大地图开关
export function createHudController() {
  const compassTrack = document.getElementById('compass-track');
  const compassTarget = document.getElementById('compass-target');
  const taskProgress = document.getElementById('task-progress');
  const taskFill = document.getElementById('task-fill');
  const taskObjective = document.getElementById('task-objective');
  const taskDistance = document.getElementById('task-distance');
  const shardCount = document.getElementById('shard-count');
  const modeLabel = document.getElementById('mode-label');
  const speedReadout = document.getElementById('speed-readout');
  const energyFill = document.getElementById('energy-fill');
  const keyMountLabel = document.getElementById('key-mount-label');
  const promptEl = document.getElementById('interact-prompt');
  const promptKey = document.getElementById('prompt-key');
  const promptText = document.getElementById('prompt-text');
  const bannerEl = document.getElementById('region-banner');
  const bannerTitle = document.getElementById('banner-title');
  const bannerSub = document.getElementById('banner-sub');
  const dialogEl = document.getElementById('npc-dialog');
  const dialogName = document.getElementById('dialog-name');
  const dialogText = document.getElementById('dialog-text');
  const mapOverlay = document.getElementById('world-map-overlay');
  const mapSummary = document.getElementById('map-summary');
  const mapNext = document.getElementById('map-next');
  const titleCard = document.getElementById('title-card');

  const cardinals = [
    { deg: 0, label: 'N' },
    { deg: 45, label: 'NE' },
    { deg: 90, label: 'E' },
    { deg: 135, label: 'SE' },
    { deg: 180, label: 'S' },
    { deg: 225, label: 'SW' },
    { deg: 270, label: 'W' },
    { deg: 315, label: 'NW' },
  ];

  function wrapAngleDeg(deg) {
    let d = ((deg + 180) % 360 + 360) % 360 - 180;
    return d;
  }

  function updateCompass(cameraYaw, beacons, px, pz) {
    // 将 Three.js 偏航角转换为罗盘度数（0° 朝 -Z 北，90° 朝 +X 东）
    const headingDeg = ((Math.atan2(Math.sin(cameraYaw), -Math.cos(cameraYaw)) * 180) / Math.PI + 360) % 360;
    const width = 420;
    const fovHalf = 68;
    const fragments = [];

    for (const c of cardinals) {
      const diff = wrapAngleDeg(c.deg - headingDeg);
      if (Math.abs(diff) <= fovHalf) {
        const x = width * 0.5 + (diff / fovHalf) * (width * 0.46);
        const cls = c.label.length === 1 ? 'compass-cardinal' : 'compass-sub';
        fragments.push(`<span class="${cls}" style="left:${x.toFixed(1)}px">${c.label}</span>`);
      }
    }
    for (const b of beacons) {
      const bDeg = ((Math.atan2(b.x - px, -(b.z - pz)) * 180) / Math.PI + 360) % 360;
      const diff = wrapAngleDeg(bDeg - headingDeg);
      if (Math.abs(diff) <= fovHalf) {
        const x = width * 0.5 + (diff / fovHalf) * (width * 0.46);
        const cls = b.lit ? 'compass-pin lit' : 'compass-pin unlit';
        fragments.push(`<span class="${cls}" style="left:${x.toFixed(1)}px" title="${b.shortName}"></span>`);
      }
    }
    compassTrack.innerHTML = fragments.join('');
  }

  return {
    hideTitle() {
      if (titleCard) titleCard.classList.add('hidden');
    },
    setMapOpen(open) {
      mapOverlay.classList.toggle('hidden', !open);
    },
    update(snapshot, playerState, vehicleState, cameraYaw) {
      updateCompass(cameraYaw, snapshot.beacons, playerState.x, playerState.z);

      taskProgress.textContent = `${snapshot.litCount} / ${snapshot.totalBeacons}`;
      taskFill.style.width = `${(snapshot.litCount / snapshot.totalBeacons) * 100}%`;
      shardCount.textContent = `${snapshot.shardsCollected} / ${snapshot.totalShards}`;

      if (snapshot.objective) {
        taskObjective.textContent = snapshot.objective.shortName;
        const m = Math.round(snapshot.objective.dist);
        taskDistance.textContent = `${m} m`;
        compassTarget.textContent = `${snapshot.objective.shortName.toUpperCase()} · ${m}m`;
        mapNext.textContent = `Next: ${snapshot.objective.name} (${m} m)`;
      } else {
        taskObjective.textContent = 'All Beacons Lit';
        taskDistance.textContent = 'DONE';
        compassTarget.textContent = 'ISLES RESTORED';
        mapNext.textContent = 'All 5 Sky Beacons Restored';
      }

      mapSummary.textContent = `${snapshot.litCount}/${snapshot.totalBeacons} Beacons · ${snapshot.shardsCollected}/${snapshot.totalShards} Shards`;

      const mounted = vehicleState.occupied;
      modeLabel.textContent = mounted ? (vehicleState.boosting ? 'SUNSKIFF · BOOST' : 'SUNSKIFF') : 'ON FOOT';
      modeLabel.classList.toggle('boost', mounted && vehicleState.boosting);
      const kmh = Math.round((mounted ? Math.abs(vehicleState.speed) : playerState.speed) * 2.6);
      speedReadout.textContent = `${kmh} km/h`;
      energyFill.style.width = `${Math.round(mounted ? vehicleState.boostEnergy : playerState.stamina)}%`;
      energyFill.classList.toggle('vehicle', mounted);
      keyMountLabel.textContent = mounted ? 'DISMOUNT' : 'RIDE';

      if (snapshot.prompt && mapOverlay.classList.contains('hidden') && !snapshot.npcDialog) {
        promptEl.classList.remove('hidden');
        promptKey.textContent = snapshot.prompt.key;
        promptText.textContent = snapshot.prompt.text;
      } else {
        promptEl.classList.add('hidden');
      }

      if (snapshot.banner) {
        bannerEl.classList.remove('hidden');
        bannerTitle.textContent = snapshot.banner.title;
        bannerSub.textContent = snapshot.banner.subtitle;
      } else {
        bannerEl.classList.add('hidden');
      }

      if (snapshot.npcDialog) {
        dialogEl.classList.remove('hidden');
        dialogName.textContent = snapshot.npcDialog.name;
        dialogText.textContent = snapshot.npcDialog.text;
      } else {
        dialogEl.classList.add('hidden');
      }
    },
  };
}
