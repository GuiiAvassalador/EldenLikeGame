import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BIOME_INFO,
  CONSUMABLES_CATALOG,
  COSMETICS_CATALOG,
  COSMETIC_SLOT_LABELS,
  DEBUG_BIOME_TELEPORTS,
  DebugTeleportDestination,
  DUNGEON_ORIGIN_X,
  MELEE_WEAPON_CATEGORIES,
  RARITY_COLORS,
  RARITY_LABELS,
  RING_EFFECT_LABELS,
  RINGS_CATALOG,
  WEAPONS_CATALOG,
  WORLD_HALF_X,
  WORLD_HALF_Z,
  getDebugDungeonTeleports,
} from '../game/data';
import {
  DUNGEON_1_BOSS_LOCAL,
  DUNGEON_1_DOORS,
  DUNGEON_1_EXIT_LOCAL,
  DUNGEON_1_ORIGIN_X,
  DUNGEON_1_ORIGIN_Z,
  DUNGEON_1_RECTS,
  getDungeon1RoomForRect,
} from '../game/dungeon1';
import {
  SWAMP_CAVE_ALTAR_LOCAL,
  SWAMP_CAVE_BOUNDS,
  SWAMP_CAVE_CAPSULES,
  SWAMP_CAVE_CHAMBERS,
  SWAMP_CAVE_EXIT_LOCAL,
  SWAMP_CAVE_ORIGIN_X,
  SWAMP_CAVE_ORIGIN_Z,
  SWAMP_CAVE_WATER_POOLS,
} from '../game/swampCave';
import { renderContinentAtlasCanvas } from '../game/terrain';
import {
  ConsumableType,
  FloatingTextEvent,
  HeroClassId,
  HudSnapshot,
} from '../game/types';
import { SWAMP_STALKER_MUD_BLIND_DURATION } from '../game/rules';
import { RunTimeMeter } from './RunTimeMeter';
import {
  HeroStatusMedallion,
  PoisonStatusBar,
  QuickConsumablesBar,
} from './DarkFantasyHudWidgets';
import { WeaponSkillIcon } from './InventoryItemArt';
import { TestAreaPanel } from './TestAreaPanel';
import {
  Backpack,
  Pause,
  Volume2,
  VolumeX,
  Wrench,
  Swords,
  Zap,
  Hand,
  Map as MapIcon,
  BookOpen,
  MessageSquare,
  Search,
  Plus,
  Check,
  X,
} from 'lucide-react';

interface GameHUDProps {
  hud: HudSnapshot;
  floatingTexts: FloatingTextEvent[];
  muted: boolean;
  onToggleMute: () => void;
  onOpenInventory: () => void;
  onOpenPause: () => void;
  onOpenWorldMap: () => void;
  onTouchMove: (dx: number, dz: number) => void;
  onPrimaryAttack: () => void;
  onWeaponSkill: () => void;
  onDash: () => void;
  onInteract: () => void;
  onTalkNpc: () => void;
  dialogueActive: boolean;
  onUseConsumable: (type: ConsumableType) => void;
  onDebugSetTimer: (minutes: number) => void;
  onDebugGrantResources: () => void;
  onDebugGrantItem: (
    kind: 'weapon' | 'ring' | 'cosmetic' | 'consumable',
    id: string,
    amount?: number,
    equipOnP1?: boolean
  ) => void;
  onDebugGrantItemsBatch: (
    items: Array<{ kind: 'weapon' | 'ring' | 'cosmetic' | 'consumable'; id: string; amount?: number }>
  ) => void;
  onDebugTeleportDestination: (dest: DebugTeleportDestination) => void;
  onDebugSpawnBoss: () => void;
  onOpenBacklog: () => void;
  onTestSwitchClass?: (id: HeroClassId) => void;
  onTestEquipWeapon?: (weaponId: string) => void;
  onTestRefillVitals?: () => void;
  onReturnToMenu?: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  floatingTexts,
  muted,
  onToggleMute,
  onOpenInventory,
  onOpenPause,
  onOpenWorldMap,
  onTouchMove,
  onPrimaryAttack,
  onWeaponSkill,
  onDash,
  onInteract,
  onTalkNpc,
  dialogueActive,
  onUseConsumable,
  onDebugSetTimer,
  onDebugGrantResources,
  onDebugGrantItem,
  onDebugGrantItemsBatch,
  onDebugTeleportDestination,
  onDebugSpawnBoss,
  onOpenBacklog,
  onTestSwitchClass,
  onTestEquipWeapon,
  onTestRefillVitals,
  onReturnToMenu,
}) => {
  const isTestMode = Boolean(hud.testMode);
  const [debugOpen, setDebugOpen] = useState(false);
  const [perfOpen, setPerfOpen] = useState(false);
  const [perfStats, setPerfStats] = useState({ fps: 0, frameMs: 0, drawCalls: 0, triangles: 0 });
  const [debugTab, setDebugTab] = useState<'general' | 'items'>('general');
  const [debugItemFilter, setDebugItemFilter] = useState<'all' | 'weapon' | 'cosmetic' | 'ring' | 'consumable'>('all');
  const [debugItemSearch, setDebugItemSearch] = useState('');
  const debugDungeonTeleports = useMemo(() => getDebugDungeonTeleports(), []);
  const debugCatalogItems = useMemo(() => {
    const list: Array<{
      kind: 'weapon' | 'cosmetic' | 'ring' | 'consumable';
      id: string;
      name: string;
      rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
      subtitle: string;
      searchText: string;
    }> = [];

    for (const w of WEAPONS_CATALOG) {
      const cat = w.meleeCategory ? MELEE_WEAPON_CATEGORIES[w.meleeCategory].label : w.kind === 'magic' ? 'Cajado' : 'Arma';
      const skillText = w.weaponSkill ? ` · ${w.weaponSkill.name}` : '';
      const sub = `${RARITY_LABELS[w.rarity]} · ${cat}${skillText}`;
      list.push({
        kind: 'weapon',
        id: w.id,
        name: w.name,
        rarity: w.rarity,
        subtitle: sub,
        searchText: `${w.name} ${sub} ${w.description} ${w.weaponSkill?.name ?? ''}`.toLowerCase(),
      });
    }

    for (const c of COSMETICS_CATALOG) {
      const sub = `${RARITY_LABELS[c.rarity]} · ${COSMETIC_SLOT_LABELS[c.slot]} · ${BIOME_INFO[c.biome].name}`;
      list.push({
        kind: 'cosmetic',
        id: c.id,
        name: c.name,
        rarity: c.rarity,
        subtitle: sub,
        searchText: `${c.name} ${sub} armadura`.toLowerCase(),
      });
    }

    for (const r of RINGS_CATALOG) {
      const sub = `${RARITY_LABELS[r.rarity]} · ${RING_EFFECT_LABELS[r.effect]}`;
      list.push({
        kind: 'ring',
        id: r.id,
        name: r.name,
        rarity: r.rarity,
        subtitle: sub,
        searchText: `${r.name} ${sub} anel acessorio`.toLowerCase(),
      });
    }

    for (const con of CONSUMABLES_CATALOG) {
      const sub = `${RARITY_LABELS[con.rarity]} · ${con.effectSummary}`;
      list.push({
        kind: 'consumable',
        id: con.id,
        name: con.name,
        rarity: con.rarity,
        subtitle: sub,
        searchText: `${con.name} ${sub} consumivel pocao item`.toLowerCase(),
      });
    }

    return list;
  }, []);

  const filteredDebugItems = useMemo(() => {
    const q = debugItemSearch.trim().toLowerCase();
    return debugCatalogItems.filter((item) => {
      if (debugItemFilter !== 'all' && item.kind !== debugItemFilter) return false;
      if (q && !item.searchText.includes(q)) return false;
      return true;
    });
  }, [debugCatalogItems, debugItemFilter, debugItemSearch]);
  const minimapRef = useRef<HTMLCanvasElement | null>(null);
  const minimapBgCacheRef = useRef<HTMLCanvasElement | null>(null);
  const minimapBgKeyRef = useRef<string>('');
  const lastMinimapDrawRef = useRef<number>(0);
  const stickRef = useRef<HTMLDivElement | null>(null);
  const [stickKnob, setStickKnob] = useState({ x: 0, y: 0, active: false });
  const continentAtlas = useMemo(() => (isTestMode ? null : renderContinentAtlasCanvas(84, 136)), [isTestMode]);

  // Toggle discreet mini Performance Monitor with F3
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'F3') {
        e.preventDefault();
        setPerfOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Poll zero-allocation engine perf stats every 500ms only while monitor is open
  useEffect(() => {
    if (!perfOpen) return;
    const readStats = () => {
      const stats = (
        window as unknown as {
          __gamePerfStats?: { fps: number; frameMs: number; drawCalls: number; triangles: number };
        }
      ).__gamePerfStats;
      if (stats) {
        setPerfStats({
          fps: stats.fps,
          frameMs: stats.frameMs,
          drawCalls: stats.drawCalls,
          triangles: stats.triangles,
        });
      }
    };
    readStats();
    const id = window.setInterval(readStats, 500);
    return () => window.clearInterval(id);
  }, [perfOpen]);

  // Render Minimap Canvas (cached static background + max 10 FPS entity overlay)
  useEffect(() => {
    if (isTestMode || !continentAtlas) return;
    const canvas = minimapRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const isD1 = hud.inDungeon && hud.activeDungeonId === 'poi_dungeon_plains';
    const isSwampCave = hud.inDungeon && hud.activeDungeonId === 'poi_dungeon_swamp';
    const bgKey = `${w}x${h}|${hud.inDungeon ? 1 : 0}|${hud.activeDungeonId ?? ''}|${(
      hud.dungeonRevealedRooms ?? ['room_spawn']
    ).join(',')}|${(hud.dungeonOpenDoors ?? []).join(',')}`;

    const now = performance.now();
    const bgDirty = minimapBgKeyRef.current !== bgKey;
    if (!bgDirty && now - lastMinimapDrawRef.current < 100) {
      return;
    }
    lastMinimapDrawRef.current = now;

    const d1MinX = -45;
    const d1MaxX = 63;
    const d1MinZ = -38;
    const d1MaxZ = 32;
    const d1SpanX = d1MaxX - d1MinX;
    const d1SpanZ = d1MaxZ - d1MinZ;
    const d1Scale = Math.min((w - 8) / d1SpanX, (h - 8) / d1SpanZ);
    const d1OffsetX = (w - d1SpanX * d1Scale) * 0.5;
    const d1OffsetY = (h - d1SpanZ * d1Scale) * 0.5;
    const mapD1Local = (lx: number, lz: number): [number, number] => [
      d1OffsetX + (lx - d1MinX) * d1Scale,
      d1OffsetY + (lz - d1MinZ) * d1Scale,
    ];

    const scSpanX = SWAMP_CAVE_BOUNDS.maxX - SWAMP_CAVE_BOUNDS.minX;
    const scSpanZ = SWAMP_CAVE_BOUNDS.maxZ - SWAMP_CAVE_BOUNDS.minZ;
    const scScale = Math.min((w - 8) / scSpanX, (h - 8) / scSpanZ);
    const scOffsetX = (w - scSpanX * scScale) * 0.5;
    const scOffsetY = (h - scSpanZ * scScale) * 0.5;
    const mapSwampCaveLocal = (lx: number, lz: number): [number, number] => [
      scOffsetX + (lx - SWAMP_CAVE_BOUNDS.minX) * scScale,
      scOffsetY + (lz - SWAMP_CAVE_BOUNDS.minZ) * scScale,
    ];

    if (bgDirty || !minimapBgCacheRef.current) {
      if (!minimapBgCacheRef.current) {
        minimapBgCacheRef.current = document.createElement('canvas');
      }
      const bgCanvas = minimapBgCacheRef.current;
      if (bgCanvas.width !== w || bgCanvas.height !== h) {
        bgCanvas.width = w;
        bgCanvas.height = h;
      }
      const bgCtx = bgCanvas.getContext('2d');
      if (bgCtx) {
        bgCtx.clearRect(0, 0, w, h);
        if (isD1) {
          bgCtx.fillStyle = '#0e1017';
          bgCtx.fillRect(0, 0, w, h);

          const revealed = new Set(hud.dungeonRevealedRooms ?? ['room_spawn']);
          const openDoors = new Set(hud.dungeonOpenDoors ?? []);

          bgCtx.lineWidth = 0.8;
          bgCtx.strokeStyle = '#6b7280';
          for (const rect of DUNGEON_1_RECTS) {
            const roomId = getDungeon1RoomForRect(rect.id);
            if (roomId) {
              if (!revealed.has(roomId)) continue;
            } else {
              if (!openDoors.has(rect.id)) continue;
            }
            const [rx1, rz1] = mapD1Local(rect.x1, rect.z1);
            const [rx2, rz2] = mapD1Local(rect.x2, rect.z2);
            const rw = rx2 - rx1;
            const rh = rz2 - rz1;
            bgCtx.fillStyle = rect.id === 'boss_room' ? '#3d2429' : '#353a46';
            bgCtx.fillRect(rx1, rz1, rw, rh);
            bgCtx.strokeRect(rx1, rz1, rw, rh);
          }

          for (const d of DUNGEON_1_DOORS) {
            if (!revealed.has(d.fromRoom) && !revealed.has(d.toRoom)) continue;
            if (openDoors.has(d.id)) continue;
            const [dx1, dz1] = mapD1Local(d.x1, d.z1);
            const [dx2, dz2] = mapD1Local(d.x2, d.z2);
            bgCtx.fillStyle = '#f59e0b';
            bgCtx.fillRect(dx1, dz1, Math.max(1.8, dx2 - dx1), Math.max(1.8, dz2 - dz1));
          }

          const [ex, ey] = mapD1Local(DUNGEON_1_EXIT_LOCAL.x, DUNGEON_1_EXIT_LOCAL.z);
          bgCtx.fillStyle = '#38bdf8';
          bgCtx.fillRect(ex - 3.2, ey - 1.5, 6.4, 3);

          if (revealed.has('room_boss')) {
            const [bx, by] = mapD1Local(DUNGEON_1_BOSS_LOCAL.x, DUNGEON_1_BOSS_LOCAL.z);
            bgCtx.beginPath();
            bgCtx.fillStyle = 'rgba(239, 68, 68, 0.32)';
            bgCtx.arc(bx, by, 4.8, 0, Math.PI * 2);
            bgCtx.fill();
          }
        } else if (isSwampCave) {
          bgCtx.fillStyle = '#060a0c';
          bgCtx.fillRect(0, 0, w, h);

          bgCtx.lineCap = 'round';
          bgCtx.lineJoin = 'round';
          for (const cap of SWAMP_CAVE_CAPSULES) {
            const [ax, ay] = mapSwampCaveLocal(cap.ax, cap.az);
            const [bx, by] = mapSwampCaveLocal(cap.bx, cap.bz);
            bgCtx.strokeStyle =
              cap.zone === 'biolum'
                ? '#1d5239'
                : cap.zone === 'boss'
                ? '#33462c'
                : cap.zone === 'ruins'
                ? '#3b4840'
                : '#2c3732';
            bgCtx.lineWidth = cap.r * 2 * scScale;
            bgCtx.beginPath();
            bgCtx.moveTo(ax, ay);
            bgCtx.lineTo(bx, by);
            bgCtx.stroke();
          }
          for (const ch of SWAMP_CAVE_CHAMBERS) {
            const [cx, cy] = mapSwampCaveLocal(ch.cx, ch.cz);
            bgCtx.fillStyle =
              ch.zone === 'biolum'
                ? '#1d5239'
                : ch.zone === 'boss'
                ? '#33462c'
                : ch.zone === 'ruins'
                ? '#3b4840'
                : '#2c3732';
            bgCtx.beginPath();
            bgCtx.arc(cx, cy, ch.r * scScale, 0, Math.PI * 2);
            bgCtx.fill();
          }

          bgCtx.fillStyle = 'rgba(24, 72, 102, 0.65)';
          for (const pool of SWAMP_CAVE_WATER_POOLS) {
            const [px, py] = mapSwampCaveLocal(pool.cx, pool.cz);
            bgCtx.beginPath();
            bgCtx.ellipse(px, py, pool.rx * scScale * 0.85, pool.rz * scScale * 0.85, pool.rot ?? 0, 0, Math.PI * 2);
            bgCtx.fill();
          }

          const [alx, aly] = mapSwampCaveLocal(SWAMP_CAVE_ALTAR_LOCAL.x, SWAMP_CAVE_ALTAR_LOCAL.z);
          bgCtx.fillStyle = '#a3e635';
          bgCtx.fillRect(alx - 2, aly - 2, 4, 4);

          const [ex, ey] = mapSwampCaveLocal(SWAMP_CAVE_EXIT_LOCAL.x, SWAMP_CAVE_EXIT_LOCAL.z);
          bgCtx.fillStyle = '#38bdf8';
          bgCtx.fillRect(ex - 3.2, ey - 1.6, 6.4, 3.2);
        } else if (hud.inDungeon) {
          bgCtx.fillStyle = '#151726';
          bgCtx.fillRect(0, 0, w, h);
          const pad = 8;
          const box = w - pad * 2;
          bgCtx.fillStyle = '#1e2135';
          bgCtx.fillRect(pad, h / 2 - box / 2, box, box);
          bgCtx.strokeStyle = '#a855f7';
          bgCtx.lineWidth = 2;
          bgCtx.strokeRect(pad, h / 2 - box / 2, box, box);
        } else {
          bgCtx.drawImage(continentAtlas, 0, 0, w, h);
        }
      }
      minimapBgKeyRef.current = bgKey;
    }

    ctx.clearRect(0, 0, w, h);
    if (minimapBgCacheRef.current) {
      ctx.drawImage(minimapBgCacheRef.current, 0, 0);
    }

    const toMini = (wx: number, wz: number): [number, number] => {
      if (isD1) {
        return mapD1Local(wx - DUNGEON_1_ORIGIN_X, wz - DUNGEON_1_ORIGIN_Z);
      }
      if (isSwampCave) {
        return mapSwampCaveLocal(wx - SWAMP_CAVE_ORIGIN_X, wz - SWAMP_CAVE_ORIGIN_Z);
      }
      if (hud.inDungeon) {
        const dx = (wx - DUNGEON_ORIGIN_X) / 20;
        const dz = wz / 20;
        const box = (w - 16) / 2;
        return [w / 2 + dx * box, h / 2 + dz * box];
      }
      return [
        ((wx + WORLD_HALF_X) / (WORLD_HALF_X * 2)) * w,
        ((wz + WORLD_HALF_Z) / (WORLD_HALF_Z * 2)) * h,
      ];
    };

    for (const ent of hud.minimapEntities) {
      const [mx, my] = toMini(ent.x, ent.z);
      ctx.beginPath();
      if (ent.kind === 'p1') {
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 1.4;
        ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        continue;
      } else if (ent.kind === 'p2') {
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 1.2;
        ctx.arc(mx, my, 2.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        continue;
      } else if (ent.kind === 'boss') {
        ctx.fillStyle = '#ef4444';
        ctx.arc(mx, my, 4.8, 0, Math.PI * 2);
      } else if (ent.kind === 'epic_boss') {
        ctx.fillStyle = '#a855f7';
        ctx.strokeStyle = '#f3e8ff';
        ctx.lineWidth = 1.1;
        ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        continue;
      } else if (ent.kind === 'elite') {
        ctx.fillStyle = '#f97316';
        ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
      } else if (ent.kind === 'enemy') {
        ctx.fillStyle = '#ef4444';
        ctx.arc(mx, my, 1.3, 0, Math.PI * 2);
      } else if (ent.kind === 'merchant') {
        ctx.fillStyle = '#fde047';
        ctx.fillRect(mx - 2.2, my - 2.2, 4.4, 4.4);
      } else if (ent.kind === 'contract') {
        ctx.fillStyle = '#60a5fa';
        ctx.fillRect(mx - 2.2, my - 2.2, 4.4, 4.4);
      } else if (ent.kind === 'dungeon') {
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(mx - 2.6, my - 2.6, 5.2, 5.2);
      } else if (ent.kind === 'cave_dungeon') {
        // Distinct cave-arch silhouette (mossy stone rim + dark cave mouth)
        ctx.fillStyle = '#84cc16';
        ctx.strokeStyle = '#090b10';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(mx, my + 0.6, 3.8, Math.PI, 0, false);
        ctx.lineTo(mx + 3.8, my + 3.1);
        ctx.lineTo(mx - 3.8, my + 3.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#0b110d';
        ctx.beginPath();
        ctx.arc(mx, my + 1.1, 1.9, Math.PI, 0, false);
        ctx.lineTo(mx + 1.9, my + 3.1);
        ctx.lineTo(mx - 1.9, my + 3.1);
        ctx.closePath();
        ctx.fill();
        continue;
      } else if (ent.kind === 'loot') {
        ctx.fillStyle = '#4ade80';
        ctx.arc(mx, my, 1.8, 0, Math.PI * 2);
      } else if (ent.kind === 'rare_chest') {
        ctx.fillStyle = '#38bdf8';
        ctx.strokeStyle = '#082f49';
        ctx.lineWidth = 1;
        ctx.fillRect(mx - 2.2, my - 2.2, 4.4, 4.4);
        ctx.strokeRect(mx - 2.2, my - 2.2, 4.4, 4.4);
        continue;
      } else if (ent.kind === 'epic_chest') {
        ctx.fillStyle = '#c084fc';
        ctx.strokeStyle = '#3b0764';
        ctx.lineWidth = 1;
        ctx.fillRect(mx - 2.3, my - 2.3, 4.6, 4.6);
        ctx.strokeRect(mx - 2.3, my - 2.3, 4.6, 4.6);
        continue;
      } else if (ent.kind === 'npc') {
        ctx.fillStyle = '#34d399';
        ctx.strokeStyle = '#064e3b';
        ctx.lineWidth = 1.2;
        ctx.arc(mx, my, 3.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        continue;
      }
      ctx.fill();
    }
  }, [
    hud.minimapEntities,
    hud.inDungeon,
    hud.activeDungeonId,
    hud.dungeonRevealedRooms,
    hud.dungeonOpenDoors,
    continentAtlas,
  ]);

  // Virtual Joystick Pointer Handler
  const handleStickPointer = (clientX: number, clientY: number) => {
    const el = stickRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.42;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setStickKnob({ x: dx, y: dy, active: true });
    onTouchMove(dx / maxR, dy / maxR);
  };

  const releaseStick = () => {
    setStickKnob({ x: 0, y: 0, active: false });
    onTouchMove(0, 0);
  };

  const isRareZone = !hud.inDungeon && hud.currentRegionRarity === 'rare';
  const isEpicZone = !hud.inDungeon && hud.currentRegionRarity === 'epic';
  const biomeName = hud.inDungeon
    ? `Dungeon: ${hud.activeDungeonName}`
    : hud.currentRegionName || BIOME_INFO[hud.currentBiome].name;

  const [areaTitleVisible, setAreaTitleVisible] = useState(false);

  useEffect(() => {
    setAreaTitleVisible(false);
    let raf1 = 0;
    let raf2 = 0;
    let hideTimer: ReturnType<typeof setTimeout> | null = null;

    raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setAreaTitleVisible(true);
        hideTimer = setTimeout(() => {
          setAreaTitleVisible(false);
        }, 3200);
      });
    });

    return () => {
      if (raf1) window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [biomeName]);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between p-2 sm:p-3">
      {/* Floating Damage / Heal Numbers (kept behind HUD chrome at z-[5]) */}
      <div className="fixed inset-0 z-[5] pointer-events-none overflow-hidden">
        {floatingTexts.map((ft) => (
          <div
            key={ft.id}
            style={{
              left: `${ft.x}px`,
              top: `${ft.y}px`,
              color: ft.color,
              opacity: Math.max(0, 1 - ft.age / 0.85),
              transform: `translate(-50%, -50%) scale(${ft.isCrit ? 1.2 : 1})`,
              textShadow: '0 2px 4px rgba(0,0,0,0.95)',
            }}
            className="absolute font-mono-num font-bold text-xs sm:text-sm whitespace-nowrap"
          >
            {ft.text}
          </div>
        ))}

        {/* Over-character Downed 15s Countdown & Live Circular Revive Progress Ring */}
        {[hud.p1, hud.p2].map((actor) => {
          if (actor.lifeState !== 'downed' || !actor.screenVisible) return null;
          const ally = actor.id === 'p1' ? hud.p2 : hud.p1;
          const timePct = Math.max(0, Math.min(100, (actor.downedTimer / Math.max(1, actor.downedMaxTimer)) * 100));
          const revFrac = Math.max(0, Math.min(1, actor.reviveProgress));
          const ringR = 16;
          const ringC = 2 * Math.PI * ringR;
          const ringOffset = ringC * (1 - revFrac);

          return (
            <div
              key={`downed_${actor.id}`}
              style={{
                left: `${actor.screenX}px`,
                top: `${actor.screenY}px`,
                transform: 'translate(-50%, -105%)',
              }}
              className="absolute flex flex-col items-center gap-1 select-none"
            >
              {actor.isBeingRevived ? (
                <div className="relative flex items-center justify-center w-11 h-11 rounded-full bg-[#091512]/90 border border-[#34d399]/60 shadow-lg">
                  <svg className="w-10 h-10 -rotate-90" viewBox="0 0 40 40">
                    <circle
                      cx="20"
                      cy="20"
                      r={ringR}
                      fill="none"
                      stroke="rgba(52, 211, 153, 0.2)"
                      strokeWidth="3.5"
                    />
                    <circle
                      cx="20"
                      cy="20"
                      r={ringR}
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeDasharray={ringC}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <span className="absolute font-mono-num text-[10px] font-bold text-[#a7f3d0]">
                    {Math.round(revFrac * 100)}%
                  </span>
                </div>
              ) : null}

              <div
                className={`px-2 py-1 rounded bg-[#0c0e14]/92 border text-center shadow-lg min-w-[92px] ${
                  actor.isBeingRevived ? 'border-[#34d399]/75' : 'border-[#ef4444]/80'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] font-bold leading-none">
                  <span className={actor.isBeingRevived ? 'text-[#6ee7b7]' : 'text-[#fca5a5]'}>
                    {actor.isBeingRevived ? 'REVIVENDO' : 'DERRUBADO'}
                  </span>
                  <span className="font-mono-num text-[#fef08a]">{actor.downedTimer.toFixed(1)}s</span>
                </div>
                <div className="w-full h-1.5 bg-[#1f1316] rounded-sm overflow-hidden mt-1">
                  <div
                    className={`h-full transition-[width] duration-75 ${
                      actor.isBeingRevived ? 'bg-[#34d399]' : 'bg-[#ef4444]'
                    }`}
                    style={{ width: `${actor.isBeingRevived ? revFrac * 100 : timePct}%` }}
                  />
                </div>
                {!actor.isBeingRevived && ally.id === 'p1' && ally.canReviveAlly && (
                  <div className="mt-1 text-[9px] font-bold text-[#6ee7b7] tracking-wide">
                    [Ataque] Reviver
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Brawl Stars-style 3-Charge Overhead Pill Bars for Staff Magic Casters (J1 & J2) */}
        {[hud.p1, hud.p2].map((actor) => {
          const sc = actor.spellCharges;
          if (!sc || actor.lifeState !== 'alive' || !actor.screenVisible) return null;
          const isFlashing = sc.readyFlash > 0;
          const slots = Array.from({ length: sc.maxCharges }, (_, i) => i);

          return (
            <div
              key={`spell_charges_${actor.id}`}
              data-testid={`spell-charges-${actor.id}`}
              data-overloaded={sc.overloaded ? 'true' : 'false'}
              data-charges={sc.charges}
              style={{
                left: `${actor.screenX}px`,
                top: `${actor.screenY}px`,
                transform: `translate(-50%, -100%) scale(${isFlashing ? 1.12 : 1})`,
                transition: 'transform 120ms ease-out',
              }}
              className="absolute flex items-center gap-[3px] select-none pointer-events-none drop-shadow-[0_1px_3px_rgba(0,0,0,0.92)]"
            >
              {slots.map((idx) => {
                const isFilledSlot = idx < sc.charges;
                const isFillingSlot = idx === sc.charges && sc.charges < sc.maxCharges;
                const fillPct = isFilledSlot
                  ? 100
                  : isFillingSlot
                  ? Math.max(0, Math.min(100, sc.rechargeProgress * 100))
                  : 0;

                const isReadyColor = isFilledSlot && !sc.overloaded;
                const barFillColor = isReadyColor
                  ? sc.accentColor
                  : sc.overloaded
                  ? isFilledSlot
                    ? '#6b7280'
                    : '#94a3b8'
                  : '#8c97a8';

                const borderColor = isFlashing
                  ? 'rgba(254, 240, 138, 0.95)'
                  : isReadyColor
                  ? 'rgba(200, 168, 107, 0.78)'
                  : 'rgba(100, 116, 139, 0.45)';

                const outerGlow = isFlashing
                  ? '0 0 7px rgba(254, 240, 138, 0.78)'
                  : isReadyColor
                  ? `0 0 5px ${sc.accentColor}66`
                  : 'none';

                return (
                  <div
                    key={idx}
                    style={{
                      borderColor,
                      boxShadow: outerGlow,
                    }}
                    className="relative w-[15px] sm:w-[17px] h-[5px] rounded-full bg-[#0b0a0d]/88 border overflow-hidden"
                  >
                    {fillPct > 0 && (
                      <div
                        style={{
                          width: `${fillPct}%`,
                          backgroundColor: barFillColor,
                          boxShadow: isReadyColor
                            ? 'inset 0 1px 0 rgba(255,255,255,0.45)'
                            : 'inset 0 1px 0 rgba(255,255,255,0.16)',
                        }}
                        className="h-full rounded-full"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}

        {/* Overhead Dark Fantasy HP + Poise + Status Bar for Immortal Training Dummy (Test Area only) */}
        {isTestMode && hud.testDummy && hud.testDummy.screenVisible && (() => {
          const d = hud.testDummy;
          const hpPct = Math.max(0, Math.min(100, (d.hp / Math.max(1, d.maxHp)) * 100));
          const poisePct = Math.max(0, Math.min(100, (d.poise / Math.max(1, d.maxPoise)) * 100));
          const activeStatuses: Array<{ label: string; color: string; bg: string }> = [];
          if (d.bleedTimer > 0 || d.hasEmbeddedRusty) {
            activeStatuses.push({
              label: d.hasEmbeddedRusty ? 'Sangramento ∞' : `Sangramento ${d.bleedTimer.toFixed(1)}s`,
              color: '#fca5a5',
              bg: 'rgba(127, 29, 29, 0.88)',
            });
          }
          if (d.hemorrhageTimer > 0 || d.hasEmbeddedAxe) {
            activeStatuses.push({
              label: d.hasEmbeddedAxe ? 'Hemorragia ∞' : `Hemorragia ${d.hemorrhageTimer.toFixed(1)}s`,
              color: '#fda4af',
              bg: 'rgba(136, 19, 55, 0.88)',
            });
          }
          if (d.burnTimer > 0) {
            activeStatuses.push({
              label: `Chamas ${d.burnTimer.toFixed(1)}s`,
              color: '#fed7aa',
              bg: 'rgba(154, 52, 18, 0.88)',
            });
          }
          if (d.poisonTimer > 0) {
            activeStatuses.push({
              label: `Veneno ${d.poisonTimer.toFixed(1)}s`,
              color: '#d9f99d',
              bg: 'rgba(54, 83, 20, 0.88)',
            });
          }
          if (d.knockdownTimer > 0) {
            activeStatuses.push({
              label: `Desmaiado ${d.knockdownTimer.toFixed(1)}s`,
              color: '#fef08a',
              bg: 'rgba(120, 53, 15, 0.92)',
            });
          }
          if (d.freezeTimer > 0) {
            activeStatuses.push({
              label: `Congelado ${d.freezeTimer.toFixed(1)}s`,
              color: '#e0f2fe',
              bg: 'rgba(12, 74, 110, 0.92)',
            });
          }
          return (
            <div
              data-testid="test-dummy-bar"
              style={{
                left: `${d.screenX}px`,
                top: `${d.screenY}px`,
                transform: 'translate(-50%, -100%)',
              }}
              className="absolute w-48 sm:w-56 bg-[#0d1018]/92 border border-[#d99b26]/65 px-2.5 py-1.5 shadow-[0_6px_18px_rgba(0,0,0,0.75)] select-none"
            >
              <div className="flex items-center justify-between gap-2 text-[10px] leading-none mb-1">
                <span className="font-display font-bold tracking-wide text-[#f3d485] truncate">
                  {d.name}
                </span>
                <span className="font-mono-num text-[#f3efe6] shrink-0">
                  {d.hp}/{d.maxHp}
                </span>
              </div>
              {/* HP Bar */}
              <div className="h-2 bg-[#231014] border border-[#7f1d1d]/70 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#991b1b] via-[#dc2626] to-[#ef4444] transition-[width] duration-75"
                  style={{ width: `${hpPct}%` }}
                />
              </div>
              {/* Equilíbrio (Poise) Bar */}
              <div className="flex items-center justify-between text-[9px] text-[#cbb893] mt-1 mb-0.5 leading-none">
                <span>{d.poiseBroken ? 'Equilíbrio Quebrado!' : 'Equilíbrio'}</span>
                <span className="font-mono-num">
                  {d.poise}/{d.maxPoise}
                </span>
              </div>
              <div className="h-1.5 bg-[#1b160c] border border-[#a16207]/60 overflow-hidden">
                <div
                  className={`h-full transition-[width] duration-75 ${
                    d.poiseBroken
                      ? 'bg-[#ef4444]'
                      : 'bg-gradient-to-r from-[#b45309] via-[#d99b26] to-[#fde047]'
                  }`}
                  style={{ width: `${poisePct}%` }}
                />
              </div>
              {activeStatuses.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {activeStatuses.map((st) => (
                    <span
                      key={st.label}
                      style={{ backgroundColor: st.bg, color: st.color }}
                      className="px-1.5 py-0.5 text-[9px] font-mono-num border border-white/15 leading-none"
                    >
                      {st.label}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </div>

      {/* P1 Mud-Splatter Screen Blindness Overlay (never triggered when J2 Bot is hit; pointer-events-none keeps HUD/controls 100% responsive) */}
      {hud.p1.mudBlindTimer > 0 && (() => {
        const remaining = hud.p1.mudBlindTimer;
        const elapsedFrac = Math.max(0, Math.min(1, 1 - remaining / SWAMP_STALKER_MUD_BLIND_DURATION));
        const fadeOpacity = Math.max(0, Math.min(1, remaining / 1.35));
        const mainDropY = elapsedFrac * 42;
        const dripDropY = elapsedFrac * 112;

        return (
          <div
            aria-hidden="true"
            style={{ opacity: fadeOpacity }}
            className="fixed inset-0 z-[12] pointer-events-none overflow-hidden select-none"
          >
            {/* Murky swamp grime vignette */}
            <div
              style={{
                background:
                  'radial-gradient(ellipse at 50% 48%, rgba(44, 30, 17, 0.38) 0%, rgba(30, 20, 11, 0.72) 64%, rgba(18, 12, 7, 0.88) 100%)',
              }}
              className="absolute inset-0"
            />

            {/* Primary organic mud splatters sliding slowly downward */}
            <svg
              viewBox="0 0 1200 720"
              preserveAspectRatio="xMidYMid slice"
              style={{ transform: `translateY(${mainDropY}px)` }}
              className="absolute -inset-x-4 -top-12 w-[calc(100%+2rem)] h-[calc(100%+6rem)]"
            >
              <defs>
                <radialGradient id="mudCoreDark" cx="42%" cy="38%" r="65%">
                  <stop offset="0%" stopColor="#4c3721" stopOpacity="0.97" />
                  <stop offset="52%" stopColor="#312214" stopOpacity="0.96" />
                  <stop offset="100%" stopColor="#1b120a" stopOpacity="0.93" />
                </radialGradient>
                <radialGradient id="mudMossTint" cx="50%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#463a21" stopOpacity="0.95" />
                  <stop offset="58%" stopColor="#2c2113" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#1a120a" stopOpacity="0.9" />
                </radialGradient>
              </defs>

              {/* Big central-left mud impact blotch */}
              <path
                d="M270,190 C325,130 430,138 485,182 C545,152 628,185 636,255 C678,295 654,378 588,408 C552,462 454,484 388,442 C315,470 228,425 224,352 C176,306 208,224 270,190 Z"
                fill="url(#mudCoreDark)"
              />
              {/* Big upper-right mud impact blotch */}
              <path
                d="M715,132 C780,84 892,104 942,164 C1014,174 1054,252 1006,318 C1022,388 952,445 876,426 C815,468 720,444 694,374 C638,346 648,258 702,226 C688,186 694,152 715,132 Z"
                fill="url(#mudMossTint)"
              />
              {/* Lower-center thick swamp clump */}
              <path
                d="M465,455 C525,408 642,415 702,464 C766,472 795,546 742,602 C698,654 585,664 514,625 C442,638 386,582 406,522 C412,486 436,468 465,455 Z"
                fill="url(#mudCoreDark)"
              />
              {/* Far-left & far-right edge splatters */}
              <path
                d="M36,245 C92,198 175,218 192,286 C215,342 168,415 104,418 C48,432 -4,375 8,314 C10,282 18,262 36,245 Z"
                fill="url(#mudMossTint)"
              />
              <path
                d="M998,388 C1054,344 1142,364 1168,428 C1194,485 1152,556 1086,562 C1028,574 966,522 974,462 C974,428 982,406 998,388 Z"
                fill="url(#mudCoreDark)"
              />

              {/* Scattered smaller wet mud droplets & gritty speckles */}
              <circle cx="592" cy="148" r="24" fill="#2d1f12" opacity="0.92" />
              <circle cx="645" cy="120" r="13" fill="#3e2c1a" opacity="0.88" />
              <circle cx="204" cy="162" r="19" fill="#352516" opacity="0.9" />
              <circle cx="152" cy="462" r="26" fill="#291c10" opacity="0.92" />
              <circle cx="298" cy="534" r="32" fill="#362617" opacity="0.9" />
              <circle cx="842" cy="518" r="29" fill="#2d1f12" opacity="0.92" />
              <circle cx="928" cy="566" r="18" fill="#3f2e1b" opacity="0.88" />
              <circle cx="1062" cy="212" r="22" fill="#322315" opacity="0.9" />
              <circle cx="418" cy="112" r="16" fill="#3c2b19" opacity="0.88" />
              <circle cx="520" cy="368" r="22" fill="#22170d" opacity="0.72" />
              <circle cx="812" cy="264" r="26" fill="#21160c" opacity="0.68" />
            </svg>

            {/* Thick oozing mud drip rivulets sliding further down the screen */}
            <svg
              viewBox="0 0 1200 720"
              preserveAspectRatio="xMidYMid slice"
              style={{ transform: `translateY(${dripDropY}px)` }}
              className="absolute -inset-x-4 -top-24 w-[calc(100%+2rem)] h-[calc(100%+8rem)]"
            >
              <defs>
                <linearGradient id="mudDripGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2c1e12" stopOpacity="0.95" />
                  <stop offset="72%" stopColor="#3d2b19" stopOpacity="0.92" />
                  <stop offset="100%" stopColor="#24170d" stopOpacity="0.82" />
                </linearGradient>
              </defs>
              <rect x="278" y="340" width="22" height="190" rx="11" fill="url(#mudDripGrad)" />
              <rect x="366" y="395" width="30" height="230" rx="15" fill="url(#mudDripGrad)" />
              <rect x="494" y="370" width="20" height="175" rx="10" fill="url(#mudDripGrad)" />
              <rect x="572" y="355" width="28" height="245" rx="14" fill="url(#mudDripGrad)" />
              <rect x="748" y="350" width="24" height="220" rx="12" fill="url(#mudDripGrad)" />
              <rect x="876" y="365" width="32" height="250" rx="16" fill="url(#mudDripGrad)" />
              <rect x="965" y="295" width="18" height="185" rx="9" fill="url(#mudDripGrad)" />
              <rect x="118" y="350" width="20" height="175" rx="10" fill="url(#mudDripGrad)" />
              <rect x="1084" y="485" width="24" height="165" rx="12" fill="url(#mudDripGrad)" />
            </svg>
          </div>
        );
      })()}

      {/* Subtle Southeast Desert edge-only golden sand vignette (center stays 100% clear) */}
      {(hud.desertStormIntensity ?? 0) > 0.01 && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[5] transition-opacity duration-300"
          style={{
            opacity: Math.min(0.22, (hud.desertStormIntensity ?? 0) * 0.19),
            background:
              'radial-gradient(ellipse at center, rgba(226,192,130,0) 56%, rgba(214,174,108,0.42) 84%, rgba(190,142,82,0.72) 100%)',
          }}
        />
      )}

      {/* TOP BAR CLUSTER */}
      <div className="relative z-20 flex items-start justify-between gap-2">
        {/* Top-Left: Smooth Dark Fantasy J1 Medallion + Compact Stacked J2 IA */}
        <div className="flex flex-col gap-1.5 sm:gap-2 pointer-events-auto shrink-0 pt-0.5 pl-0.5">
          <HeroStatusMedallion
            actor={hud.p1}
            activeContract={isTestMode ? null : hud.activeContracts.find((c) => !c.claimed) ?? null}
          />
          {!isTestMode && <HeroStatusMedallion actor={hud.p2} compact />}
          {/* Discreet Dark Fantasy Active Dagger Buff Indicators (Foco de Marfim / Passo Ligeiro) */}
          {(hud.p1.ivoryFocusTimer > 0 || hud.p1.swiftStepTimer > 0) && (
            <div className="flex flex-wrap items-center gap-1.5 pointer-events-none select-none pt-0.5">
              {hud.p1.ivoryFocusTimer > 0 && (
                <div
                  className="flex items-center gap-1.5 px-2 py-0.5 bg-[#120e09]/92 border border-[#e2c275]/70 text-[#fef3c7] shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
                  style={{ clipPath: 'polygon(4px 0, 100% 0, calc(100% - 4px) 100%, 0 100%)' }}
                >
                  <WeaponSkillIcon kind="ivory_focus" className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-display text-[10px] tracking-wide text-[#f3d485]">
                    Foco +22% ATQ
                  </span>
                  <span className="font-mono-num tabular-nums text-[10px] font-bold text-[#fef3c7]">
                    {Math.ceil(hud.p1.ivoryFocusTimer)}s
                  </span>
                </div>
              )}
              {hud.p1.swiftStepTimer > 0 && (
                <div
                  className="flex items-center gap-1.5 px-2 py-0.5 bg-[#0b1218]/92 border border-[#93c5fd]/70 text-[#e0f2fe] shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
                  style={{ clipPath: 'polygon(4px 0, 100% 0, calc(100% - 4px) 100%, 0 100%)' }}
                >
                  <WeaponSkillIcon kind="swift_step" className="w-3.5 h-3.5 shrink-0" />
                  <span className="font-display text-[10px] tracking-wide text-[#bae6fd]">
                    Passo Ligeiro +Vel.
                  </span>
                  <span className="font-mono-num tabular-nums text-[10px] font-bold text-[#f0f9ff]">
                    {Math.ceil(hud.p1.swiftStepTimer)}s
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top-Center: Ornamental Visual Run Time Meter + Biome + Boss Bar (hidden in Test Area for clean focus) */}
        <div className="flex flex-col items-center gap-1 min-w-0">
          {!isTestMode && (
            <>
              <RunTimeMeter
                runTimeRemaining={hud.runTimeRemaining}
                runDurationTotal={hud.runDurationTotal}
                timerPaused={hud.timerPaused}
                bossSpawned={hud.bossSpawned}
              />

              {/* Area / Biome Entry Title: transparent background, fades in on entry and fades out after a few seconds */}
              <div
                data-day-phase={hud.dayPhase}
                data-region-rarity={hud.currentRegionRarity ?? ''}
                aria-live="polite"
                className={`flex items-center justify-center gap-1.5 px-1 py-0.5 text-xs sm:text-sm text-[#efe5d1] whitespace-nowrap max-w-[280px] sm:max-w-none pointer-events-none select-none transition-opacity duration-700 ease-in-out ${
                  areaTitleVisible ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  textShadow: isEpicZone
                    ? '0 2px 6px rgba(0,0,0,0.98), 0 0 14px rgba(168,85,247,0.55)'
                    : isRareZone
                    ? '0 2px 6px rgba(0,0,0,0.98), 0 0 14px rgba(56,189,248,0.5)'
                    : '0 2px 6px rgba(0,0,0,0.98), 0 0 10px rgba(0,0,0,0.85)',
                }}
              >
                <span
                  className={`font-display tracking-wider truncate ${
                    isEpicZone
                      ? 'text-[#d8b4fe] font-bold'
                      : isRareZone
                      ? 'text-[#7dd3fc] font-bold'
                      : 'font-semibold'
                  }`}
                >
                  {biomeName}
                </span>
                {isEpicZone && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#e9d5ff] shrink-0">
                    · Épico
                  </span>
                )}
                {isRareZone && (
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#bae6fd] shrink-0">
                    · Raro
                  </span>
                )}
              </div>
            </>
          )}

          {hud.bossSpawned && hud.bossHp > 0 && (
            <div className="w-48 sm:w-72 bg-[#120b0e]/95 border border-[#ef4444]/60 rounded p-1.5">
              <div className="flex justify-between text-[10px] sm:text-[11px] font-display font-bold text-[#fca5a5] mb-0.5">
                <span className="truncate">{hud.bossName}</span>
                <span className="font-mono-num shrink-0 ml-2">
                  {hud.bossHp}/{hud.bossMaxHp}
                </span>
              </div>
              <div className="h-2 bg-[#291216] rounded-sm overflow-hidden">
                <div
                  className="h-full bg-[#dc2626] transition-all duration-150"
                  style={{ width: `${(hud.bossHp / Math.max(1, hud.bossMaxHp)) * 100}%` }}
                />
              </div>
            </div>
          )}

          {!hud.bossSpawned && hud.regionalBoss && hud.regionalBoss.hp > 0 && (() => {
            const isRegen = Boolean(hud.regionalBoss.isRegenerating);
            return (
              <div
                data-testid="epic-boss-bar"
                className={`w-60 sm:w-96 rounded-md px-2.5 py-1.5 border-2 transition-colors duration-200 ${
                  isRegen
                    ? 'bg-[#062019]/95 border-[#34d399] shadow-[0_0_24px_rgba(52,211,153,0.52)] animate-pulse'
                    : 'bg-[#140a24]/95 border-[#a855f7] shadow-[0_0_24px_rgba(168,85,247,0.42)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-sm border shrink-0 ${
                        isRegen
                          ? 'bg-[#065f46] text-[#d1fae5] border-[#6ee7b7]/70'
                          : 'bg-[#581c87] text-[#f3e8ff] border-[#c084fc]/60'
                      }`}
                    >
                      {isRegen ? 'Regenerando' : hud.inDungeon ? 'Chefe da Dungeon' : 'Chefe Épico'}
                    </span>
                    <span
                      className={`text-[11px] sm:text-xs font-display font-bold truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] ${
                        isRegen ? 'text-[#d1fae5]' : 'text-[#e9d5ff]'
                      }`}
                    >
                      {hud.regionalBoss.name}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] sm:text-[11px] font-mono-num font-bold shrink-0 ${
                      isRegen ? 'text-[#6ee7b7]' : 'text-[#d8b4fe]'
                    }`}
                  >
                    {hud.regionalBoss.hp}/{hud.regionalBoss.maxHp}
                  </span>
                </div>
                <div
                  className={`text-[9px] tracking-wide mb-1 truncate ${
                    isRegen ? 'text-[#6ee7b7]/95' : 'text-[#c4b5fd]/90'
                  }`}
                >
                  {isRegen ? 'Fora do bioma · Recuperando vida...' : hud.regionalBoss.subtitle}
                </div>
                <div
                  className={`h-2.5 rounded-sm overflow-hidden border ${
                    isRegen ? 'bg-[#052e22] border-[#10b981]/70' : 'bg-[#23103d] border-[#7e22ce]/60'
                  }`}
                >
                  <div
                    className={`h-full transition-all duration-150 ${
                      isRegen
                        ? 'bg-gradient-to-r from-[#059669] via-[#10b981] to-[#6ee7b7]'
                        : 'bg-gradient-to-r from-[#6b21a8] via-[#a855f7] to-[#e879f9]'
                    }`}
                    style={{
                      width: `${(hud.regionalBoss.hp / Math.max(1, hud.regionalBoss.maxHp)) * 100}%`,
                    }}
                  />
                </div>
              </div>
            );
          })()}

          {hud.p1.isGrabbed && (
            <div className="bg-[#1b0b0d]/96 border-2 border-[#ef4444]/85 text-[#fecaca] text-[11px] sm:text-xs font-display font-bold px-3 py-1.5 rounded shadow-[0_0_20px_rgba(239,68,68,0.45)] max-w-sm text-center animate-pulse">
              AGARRADO! Precisa de ajuda do aliado!
            </div>
          )}

          {!hud.p1.isGrabbed && hud.p2.isGrabbed && (
            <div className="bg-[#18140c]/96 border-2 border-[#d99b26]/85 text-[#fef3c7] text-[11px] sm:text-xs font-display font-bold px-3 py-1.5 rounded shadow-[0_0_18px_rgba(217,155,38,0.38)] max-w-sm text-center animate-pulse">
              ALIADO AGARRADO! Ataque a criatura nas costas de J2!
            </div>
          )}

          {hud.bannerMessage && (
            <div className="bg-[#121620]/95 border border-[#fbbf24]/50 text-[#fef3c7] text-[11px] sm:text-xs font-medium px-2.5 py-1 rounded shadow-lg max-w-sm text-center">
              {hud.bannerMessage}
            </div>
          )}
        </div>

        {/* Top-Right: Test Area Collapsible Panel OR Utility Buttons + Minimap */}
        {isTestMode ? (
          <div className="flex items-start gap-1.5 pointer-events-auto shrink-0">
            <button
              type="button"
              aria-label="Abrir inventário"
              title="Inventário (I)"
              onClick={onOpenInventory}
              className="w-8 h-8 bg-[#0e121b]/94 border border-[#d99b26]/45 hover:border-[#fbbf24] text-[#f3efe6] flex items-center justify-center cursor-pointer"
            >
              <Backpack className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label={muted ? 'Ativar som' : 'Silenciar som'}
              title="Som (M)"
              onClick={onToggleMute}
              className="w-8 h-8 bg-[#0e121b]/94 border border-[#d99b26]/45 hover:border-[#fbbf24] text-[#f3efe6] flex items-center justify-center cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            {onTestSwitchClass && onTestEquipWeapon && onTestRefillVitals && onReturnToMenu && (
              <TestAreaPanel
                currentClass={hud.p1.classId}
                equippedWeaponId={hud.p1.weapon.id}
                onSelectClass={onTestSwitchClass}
                onEquipWeapon={onTestEquipWeapon}
                onRefillVitals={onTestRefillVitals}
                onReturnToMenu={onReturnToMenu}
              />
            )}
          </div>
        ) : (
          <div className="flex items-start gap-1.5 pointer-events-auto shrink-0">
            <div className="grid grid-cols-2 sm:flex gap-1">
              <button
                type="button"
                aria-label="Abrir inventário"
                title="Inventário (I)"
                onClick={onOpenInventory}
                className="w-8 h-8 rounded bg-[#0e121b]/92 border border-[#d99b26]/35 hover:border-[#fbbf24] text-[#f3efe6] flex items-center justify-center cursor-pointer"
              >
                <Backpack className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label={muted ? 'Ativar som' : 'Silenciar som'}
                title="Som (M)"
                onClick={onToggleMute}
                className="w-8 h-8 rounded bg-[#0e121b]/92 border border-[#d99b26]/35 hover:border-[#fbbf24] text-[#f3efe6] flex items-center justify-center cursor-pointer"
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                aria-label="Pausar jogo"
                title="Pausar (Esc)"
                onClick={onOpenPause}
                className="w-8 h-8 rounded bg-[#0e121b]/92 border border-[#d99b26]/35 hover:border-[#fbbf24] text-[#f3efe6] flex items-center justify-center cursor-pointer"
              >
                <Pause className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Painel de testes e desempenho"
                title="Testes e Desempenho"
                onClick={() => setDebugOpen((v) => !v)}
                className={`w-8 h-8 rounded border flex items-center justify-center cursor-pointer ${
                  debugOpen
                    ? 'bg-[#d99b26] border-[#fbbf24] text-[#0b0d12]'
                    : 'bg-[#0e121b]/92 border-[#d99b26]/35 text-[#cbd5e1]'
                }`}
              >
                <Wrench className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              aria-label="Abrir Mapa do Continente"
              title="Abrir Mapa do Continente"
              onClick={onOpenWorldMap}
              className="bg-[#0e121b]/94 border border-[#d99b26]/45 hover:border-[#fbbf24] rounded p-1 shrink-0 cursor-pointer group flex flex-col items-center gap-0.5"
            >
              <canvas
                ref={minimapRef}
                width={84}
                height={136}
                className="w-[54px] h-[88px] sm:w-[70px] sm:h-[113px] rounded-sm block"
              />
              <span className="text-[9px] font-semibold text-[#d6cbb7] group-hover:text-[#fbbf24] flex items-center gap-1 leading-none pt-0.5">
                <MapIcon className="w-2.5 h-2.5" /> Mapa
              </span>
            </button>
          </div>
        )}
      </div>

      {/* Floating Discreet Tests & Performance Drawer (pinned cleanly inside viewport) */}
      {!isTestMode && debugOpen && (
        <div
          className={`fixed right-2.5 top-20 sm:top-14 z-30 pointer-events-auto bg-[#0e121b]/96 border border-[#d99b26]/45 rounded p-2.5 max-h-[82vh] flex flex-col text-xs space-y-2 shadow-xl transition-[width] duration-150 ${
            debugTab === 'items' ? 'w-72 sm:w-80' : 'w-64'
          }`}
        >
          {/* Header + Tab Switcher */}
          <div className="shrink-0 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="font-semibold text-[#fbbf24]">Testes & Desempenho</div>
              <button
                type="button"
                aria-label="Fechar painel de testes"
                onClick={() => setDebugOpen(false)}
                className="p-0.5 text-[#94a3b8] hover:text-[#f8fafc] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1 p-0.5 rounded bg-[#090c12] border border-[#252c3f]">
              <button
                type="button"
                onClick={() => setDebugTab('general')}
                className={`py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                  debugTab === 'general'
                    ? 'bg-[#d99b26] text-[#0b0d12]'
                    : 'text-[#cbd5e1] hover:bg-[#1a2233]'
                }`}
              >
                Geral
              </button>
              <button
                type="button"
                onClick={() => setDebugTab('items')}
                className={`py-1 rounded text-[11px] font-semibold transition-colors cursor-pointer ${
                  debugTab === 'items'
                    ? 'bg-[#d99b26] text-[#0b0d12]'
                    : 'text-[#cbd5e1] hover:bg-[#1a2233]'
                }`}
              >
                Itens & Gear
              </button>
            </div>
          </div>

          {debugTab === 'general' ? (
            <div className="overflow-y-auto space-y-2 pr-0.5">
              <div className="flex flex-wrap gap-1">
                {[1, 2, 5, 10, 35].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onDebugSetTimer(m)}
                    className="px-2 py-0.5 bg-[#1b2232] hover:bg-[#2a344c] rounded font-mono-num cursor-pointer"
                  >
                    {m}m
                  </button>
                ))}
              </div>

              {/* Biomas & Regiões (data-driven from DEBUG_BIOME_TELEPORTS) */}
              <div className="space-y-1">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94a3b8]">
                  TP · Biomas & Regiões
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {DEBUG_BIOME_TELEPORTS.map((dest) => {
                    const btnStyle =
                      dest.accent === 'epic'
                        ? 'bg-[#221436] hover:bg-[#311d4d] border border-[#a855f7]/45 text-[#e9d5ff]'
                        : dest.accent === 'rare'
                        ? 'bg-[#12263a] hover:bg-[#1a3754] border border-[#38bdf8]/45 text-[#bae6fd]'
                        : dest.accent === 'beach'
                        ? 'bg-[#1a2936] hover:bg-[#233a4c] border border-[#7dd3fc]/35 text-[#e0f2fe]'
                        : 'bg-[#1b2232] hover:bg-[#273147] border border-transparent text-[#e2e8f0]';
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => {
                          setDebugOpen(false);
                          onDebugTeleportDestination(dest);
                        }}
                        className={`px-2 py-1 rounded text-[10.5px] leading-tight truncate cursor-pointer text-left ${btnStyle}`}
                        title={`Teleportar para ${dest.label}`}
                      >
                        {dest.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dungeons (auto-populated from all INITIAL_POIS dungeons) */}
              {debugDungeonTeleports.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#c4b5fd]">
                    TP · Dungeons
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {debugDungeonTeleports.map((dest) => (
                      <button
                        key={dest.id}
                        type="button"
                        onClick={() => {
                          setDebugOpen(false);
                          onDebugTeleportDestination(dest);
                        }}
                        className="px-2 py-1 bg-[#1e162e] hover:bg-[#2d2145] border border-[#c084fc]/35 text-[#e9d5ff] rounded text-[10.5px] leading-tight truncate cursor-pointer text-left"
                        title={`Teleportar para ${dest.label}`}
                      >
                        {dest.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={onDebugGrantResources}
                className="w-full py-1 bg-[#2563eb] hover:bg-[#3b82f6] text-white rounded text-[11px] font-semibold cursor-pointer"
              >
                +250 XP · +300 Ouro · Loot
              </button>
              <button
                type="button"
                onClick={onDebugSpawnBoss}
                className="w-full py-1 bg-[#dc2626] hover:bg-[#ef4444] text-white rounded text-[11px] font-semibold cursor-pointer"
              >
                Invocar Boss Final Agora
              </button>
              <div className="pt-1 border-t border-[#252c3f]">
                <button
                  type="button"
                  onClick={() => {
                    setDebugOpen(false);
                    onOpenBacklog();
                  }}
                  className="w-full py-1.5 px-2 bg-[#d99b26] hover:bg-[#f59e0b] text-[#0b0d12] rounded text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Backlog (Itens, Armas & Inimigos)</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col min-h-0 flex-1 space-y-1.5">
              {/* Search Bar */}
              <div className="relative shrink-0">
                <Search className="w-3.5 h-3.5 text-[#94a3b8] absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={debugItemSearch}
                  onChange={(e) => setDebugItemSearch(e.target.value)}
                  placeholder="Buscar arma, armadura, item..."
                  className="w-full pl-7 pr-6 py-1 rounded bg-[#090c12] border border-[#2d364d] focus:border-[#d99b26] focus:outline-none text-[11px] text-[#f1f5f9] placeholder:text-[#64748b]"
                />
                {debugItemSearch && (
                  <button
                    type="button"
                    aria-label="Limpar busca"
                    onClick={() => setDebugItemSearch('')}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Category Filter Row */}
              <div className="shrink-0 grid grid-cols-5 gap-1">
                {(
                  [
                    { id: 'all', label: 'Todos' },
                    { id: 'weapon', label: 'Armas' },
                    { id: 'cosmetic', label: 'Armad.' },
                    { id: 'ring', label: 'Anéis' },
                    { id: 'consumable', label: 'Itens' },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setDebugItemFilter(cat.id)}
                    className={`py-1 px-1 rounded text-[10px] font-semibold transition-colors cursor-pointer truncate ${
                      debugItemFilter === cat.id
                        ? 'bg-[#2a2215] border border-[#d99b26]/80 text-[#fde68a]'
                        : 'bg-[#151b29] border border-transparent text-[#94a3b8] hover:text-[#e2e8f0]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Count + Batch Add */}
              <div className="shrink-0 flex items-center justify-between gap-2 text-[10px] text-[#94a3b8]">
                <span>{filteredDebugItems.length} encontrados</span>
                {filteredDebugItems.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onDebugGrantItemsBatch(
                        filteredDebugItems.map((it) => ({
                          kind: it.kind,
                          id: it.id,
                          amount: it.kind === 'consumable' ? 3 : 1,
                        }))
                      )
                    }
                    className="px-2 py-0.5 rounded bg-[#1e293b] hover:bg-[#334155] border border-[#d99b26]/40 text-[#fde68a] font-semibold cursor-pointer"
                  >
                    + Todos da aba
                  </button>
                )}
              </div>

              {/* Scrollable Item Catalog */}
              <div className="flex-1 min-h-0 max-h-[50vh] overflow-y-auto space-y-1 pr-0.5">
                {filteredDebugItems.length === 0 ? (
                  <div className="py-6 text-center text-[11px] text-[#64748b]">
                    Nenhum item encontrado.
                  </div>
                ) : (
                  filteredDebugItems.map((item) => {
                    const isOwned =
                      item.kind === 'weapon'
                        ? hud.inventoryWeapons.some((w) => w.id === item.id)
                        : item.kind === 'cosmetic'
                        ? hud.inventoryCosmetics.some((c) => c.id === item.id)
                        : item.kind === 'ring'
                        ? hud.inventoryRings.some((r) => r.id === item.id)
                        : false;

                    const isEquippedP1 =
                      item.kind === 'weapon'
                        ? hud.p1.weapon.id === item.id
                        : item.kind === 'cosmetic'
                        ? Object.values(hud.p1.cosmetics).some((c) => c?.id === item.id)
                        : item.kind === 'ring'
                        ? hud.p1.rings.some((r) => r?.id === item.id)
                        : false;

                    const consumableQty =
                      item.kind === 'consumable' ? hud.consumables[item.id as ConsumableType] : 0;

                    const rarityHex = RARITY_COLORS[item.rarity];
                    const nameColor = item.rarity === 'common' ? '#f1f5f9' : rarityHex;

                    return (
                      <div
                        key={`${item.kind}_${item.id}`}
                        className="flex items-center justify-between gap-1.5 px-2 py-1.5 rounded bg-[#141926]/95 border border-[#252e42] hover:border-[#d99b26]/45 transition-colors"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span
                              aria-hidden="true"
                              className="w-1.5 h-1.5 rotate-45 shrink-0"
                              style={{ backgroundColor: rarityHex }}
                            />
                            <span
                              className="text-[11px] font-semibold truncate leading-tight"
                              style={{ color: nameColor }}
                              title={item.name}
                            >
                              {item.name}
                            </span>
                          </div>
                          <div className="text-[9.5px] text-[#94a3b8] truncate leading-tight mt-0.5">
                            {item.kind === 'consumable'
                              ? `${item.subtitle} · Inv: ${consumableQty}`
                              : item.subtitle}
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-1">
                          {item.kind === 'consumable' ? (
                            <>
                              <button
                                type="button"
                                onClick={() => onDebugGrantItem('consumable', item.id, 1, false)}
                                className="px-1.5 py-0.5 rounded bg-[#1e293b] hover:bg-[#334155] border border-[#475569] text-[#f8fafc] font-mono-num text-[10px] font-semibold cursor-pointer"
                              >
                                +1
                              </button>
                              <button
                                type="button"
                                onClick={() => onDebugGrantItem('consumable', item.id, 5, false)}
                                className="px-1.5 py-0.5 rounded bg-[#2a2215] hover:bg-[#3d301c] border border-[#d99b26]/65 text-[#fde68a] font-mono-num text-[10px] font-semibold cursor-pointer"
                              >
                                +5
                              </button>
                            </>
                          ) : (
                            <>
                              {!isOwned ? (
                                <button
                                  type="button"
                                  onClick={() => onDebugGrantItem(item.kind, item.id, 1, false)}
                                  title="Adicionar ao inventário"
                                  className="px-1.5 py-0.5 rounded bg-[#1e293b] hover:bg-[#334155] border border-[#475569] text-[#e2e8f0] text-[10px] font-semibold inline-flex items-center gap-0.5 cursor-pointer"
                                >
                                  <Plus className="w-2.5 h-2.5" />
                                  Inv
                                </button>
                              ) : (
                                <span
                                  title="Já está no inventário"
                                  className="px-1 py-0.5 text-[9.5px] font-semibold text-[#6ee7b7] inline-flex items-center gap-0.5"
                                >
                                  <Check className="w-2.5 h-2.5" />
                                  Inv
                                </span>
                              )}
                              {isEquippedP1 ? (
                                <span className="px-1.5 py-0.5 rounded bg-[#064e3b]/70 border border-[#34d399]/50 text-[#a7f3d0] text-[9.5px] font-semibold">
                                  Eq.
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => onDebugGrantItem(item.kind, item.id, 1, true)}
                                  title="Adicionar e equipar imediatamente em J1"
                                  className="px-1.5 py-0.5 rounded bg-[#2a2215] hover:bg-[#3d301c] border border-[#d99b26]/65 text-[#fde68a] text-[10px] font-semibold cursor-pointer"
                                >
                                  Equip.
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* BOTTOM CONTROLS CLUSTER (Hidden while DialogueBox is open so mobile & desktop stay clean) */}
      {!dialogueActive && (
      <div className="flex items-end justify-between gap-2">
        {/* Bottom-Left: Touch Analog Joystick */}
        <div className="pointer-events-auto flex items-end gap-2">
          <div
            ref={stickRef}
            role="application"
            aria-label="Analógico virtual de movimento"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              handleStickPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (stickKnob.active) handleStickPointer(e.clientX, e.clientY);
            }}
            onPointerUp={releaseStick}
            onPointerCancel={releaseStick}
            className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#0e121b]/75 border-2 border-[#d99b26]/40 flex items-center justify-center touch-none cursor-grab active:cursor-grabbing"
          >
            <div
              className="w-10 h-10 rounded-full bg-[#d99b26]/85 border border-[#fde047] shadow-md pointer-events-none"
              style={{
                transform: `translate(${stickKnob.x}px, ${stickKnob.y}px)`,
              }}
            />
          </div>
        </div>

        {/* Bottom-Center: Context Interact / NPC Talk Prompt + Consumables */}
        <div className="flex flex-col items-center gap-2 pointer-events-auto">
          {hud.nearbyTalkNpc && (
            <button
              type="button"
              onClick={onTalkNpc}
              className="min-h-[44px] px-4 py-2 font-bold text-xs sm:text-sm rounded-md shadow-[0_6px_22px_rgba(0,0,0,0.65)] bg-[#141925]/96 hover:bg-[#1e2536] active:scale-95 text-[#fef3c7] border-2 border-[#d99b26]/85 flex items-center gap-2.5 cursor-pointer transition-transform"
            >
              <MessageSquare className="w-4 h-4 text-[#fbbf24] shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">Conversar</span>
              <span className="text-[11px] font-normal text-[#cbb893] hidden sm:inline">
                · {hud.nearbyTalkNpc.name}
              </span>
              <span className="px-1.5 py-0.5 rounded-sm bg-[#251c12] border border-[#fbbf24]/60 font-mono-num text-[10px] font-bold text-[#fbbf24] shrink-0">
                [Z]
              </span>
            </button>
          )}

          {hud.nearbyPrompt && (
            <button
              type="button"
              onClick={onInteract}
              className={`px-4 py-2 font-bold text-xs sm:text-sm rounded shadow-lg flex items-center gap-2 cursor-pointer ${
                hud.nearbyPrompt.poiId.startsWith('desert_chest_')
                  ? 'bg-[#7e22ce] hover:bg-[#9333ea] text-white border border-[#d8b4fe]/75'
                  : hud.nearbyPrompt.poiId.startsWith('south_village_chest_')
                  ? 'bg-[#0284c7] hover:bg-[#0ea5e9] text-white border border-[#7dd3fc]/70'
                  : 'bg-[#d99b26] hover:bg-[#f59e0b] text-[#0b0d12]'
              }`}
            >
              <Hand className="w-4 h-4" />
              <span>
                {hud.nearbyPrompt.label} · {hud.nearbyPrompt.sublabel}
              </span>
            </button>
          )}

          <div className="flex flex-col items-center gap-1">
            <PoisonStatusBar
              poisonTimer={hud.p1.poisonTimer}
              alive={hud.p1.lifeState !== 'dead'}
              isPlaying={hud.phase === 'playing'}
            />

            {!isTestMode && (
              <div
                className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs select-none leading-none"
                style={{ textShadow: '0 1px 3px rgba(0,0,0,0.98), 0 0 6px rgba(0,0,0,0.85)' }}
              >
                <span className="font-display text-[#e6c882] tracking-wide">Ouro:</span>
                <span className="font-mono-num font-semibold text-[#f7f0df]">{hud.gold}</span>
              </div>
            )}

            <QuickConsumablesBar
              consumables={hud.consumables}
              onUseConsumable={onUseConsumable}
            />
          </div>
        </div>

        {/* Bottom-Right: Attack, Skills & Dash */}
        <div className="pointer-events-auto flex items-end gap-2">
          {/* Roll */}
          <button
            type="button"
            aria-label="Rolamento"
            title="Rolamento na direção indicada (Shift)"
            onClick={onDash}
            className={`relative w-12 h-12 rounded-full bg-[#131824]/92 border-2 text-[#f8fafc] flex flex-col items-center justify-center cursor-pointer active:scale-95 ${
              hud.p1.isRolling
                ? 'border-[#38bdf8] opacity-75'
                : 'border-[#94a3b8]/50 hover:border-[#f8fafc]'
            }`}
          >
            <Zap className="w-4 h-4" />
            <span className="text-[9px] font-mono-num leading-tight">Rolar</span>
          </button>

          {/* Dynamic Weapon Skill Button (Q) — Dark Fantasy Ornamental Frame */}
          {(() => {
            const weaponSkill = hud.p1.weapon.weaponSkill ?? null;
            const isRustyEquipped = hud.p1.weapon.id === 'wp_rusty_sword';
            const isEmbedded = isRustyEquipped && hud.p1.rustyBladeEmbedded;
            const isDropped = isRustyEquipped && hud.p1.rustyBladeDroppedOnGround;
            const isRustyMissing = isEmbedded || isDropped;
            const isWoodenEquipped = hud.p1.weapon.id === 'wp_wooden_spear';
            const isWoodenAiming = isWoodenEquipped && hud.p1.woodenSpearAiming;
            const isWoodenMissing = isWoodenEquipped && hud.p1.woodenSpearMissing;
            const isHandAxeMissing =
              hud.p1.weapon.id === 'wp_hand_axe' && hud.p1.handAxeMissing;
            const isDefensiveStanceActive =
              hud.p1.weapon.id === 'wp_metal_spear' && hud.p1.defensiveStanceTimer > 0;
            const isHarpoonPoiseActive =
              hud.p1.weapon.id === 'wp_metal_harpoon' && hud.p1.harpoonPoiseTimer > 0;
            const isIronAegisCharging =
              hud.p1.weapon.id === 'wp_battle_axe' && hud.p1.ironAegisCharging;
            const isIronAegisActive =
              hud.p1.weapon.id === 'wp_battle_axe' && hud.p1.ironAegisTimer > 0;
            const isBlacksmithWarcryActive =
              hud.p1.weapon.id === 'wp_blacksmith_axe' && hud.p1.blacksmithWarcryTimer > 0;
            const isBlackFlamesActive =
              hud.p1.weapon.id === 'wp_black_curved_sword' && hud.p1.blackFlamesTimer > 0;
            const isRoyalParryActive =
              hud.p1.weapon.id === 'wp_royal_rapier' && hud.p1.royalParryTimer > 0;
            const isScimitarWhirlActive =
              hud.p1.weapon.id === 'wp_scimitar' && hud.p1.scimitarWhirlActive;
            const isArcaneVowCharging =
              hud.p1.weapon.id === 'wp_the_hook' && hud.p1.arcaneVowCharging;
            const isArcaneVowActive =
              hud.p1.weapon.id === 'wp_the_hook' && hud.p1.arcaneVowTimer > 0;
            const isDefensiveFlowActive = hud.p1.defensiveFlowTimer > 0;
            const isIvoryFocusActive = hud.p1.ivoryFocusTimer > 0;
            const isSwiftStepActive = hud.p1.swiftStepTimer > 0;
            const isDaggerParryActive =
              hud.p1.weapon.id === 'wp_parrying_dagger' && hud.p1.daggerParryTimer > 0;
            const isKatanaStanceActive =
              hud.p1.weapon.id === 'wp_katana' && hud.p1.katanaStanceActive;
            const isElectricImbueActive =
              hud.p1.weapon.id === 'wp_eel_tooth_sword' && hud.p1.electricImbueTimer > 0;
            const isGoldenPrayerCharging =
              hud.p1.weapon.id === 'wp_golden_cross_sword' && hud.p1.goldenPrayerCharging;
            const isGoldenPrayerActive =
              hud.p1.weapon.id === 'wp_golden_cross_sword' && hud.p1.goldenPrayerTimer > 0;
            const isCurvedStanceActive =
              hud.p1.weapon.id === 'wp_curved_dagger' && (hud.p1.curvedDaggerStanceTimer ?? 0) > 0;
            const isRitualBloodReady =
              hud.p1.weapon.id === 'wp_ritualistic_dagger' && (hud.p1.ritualDaggerBloodTimer ?? 0) > 0;
            const isMurkyPactActive =
              hud.p1.weapon.id === 'wp_murky_dagger' && (hud.p1.murkyBloodPactTimer ?? 0) > 0;
            const isUmbralActive =
              hud.p1.weapon.id === 'wp_umbral_dagger' && (hud.p1.umbralTimer ?? 0) > 0;
            const isSerpentActive =
              hud.p1.weapon.id === 'wp_serpent_dagger' && (hud.p1.serpentSummonTimer ?? 0) > 0;
            const isWeaponMissing = isRustyMissing || isWoodenMissing || isHandAxeMissing;
            const isBuffActive =
              isDefensiveStanceActive ||
              isHarpoonPoiseActive ||
              isIronAegisActive ||
              isBlacksmithWarcryActive ||
              isBlackFlamesActive ||
              isRoyalParryActive ||
              isScimitarWhirlActive ||
              isArcaneVowActive ||
              isDefensiveFlowActive ||
              isIvoryFocusActive ||
              isSwiftStepActive ||
              isDaggerParryActive ||
              isKatanaStanceActive ||
              isElectricImbueActive ||
              isGoldenPrayerActive ||
              isCurvedStanceActive ||
              isRitualBloodReady ||
              isMurkyPactActive ||
              isUmbralActive ||
              isSerpentActive;
            const cd = hud.p1.weaponSkillCooldown;
            const mpCost = weaponSkill?.mpCost ?? 0;
            const mpDrain = weaponSkill?.mpDrainPerSec ?? 0;
            const hasEnoughMp = isScimitarWhirlActive || isKatanaStanceActive || hud.p1.mp >= mpCost;
            const manaWarn = hud.p1.weaponSkillManaWarnTimer > 0;
            const onCooldown =
              !isWeaponMissing &&
              !isWoodenAiming &&
              !isIronAegisCharging &&
              !isArcaneVowCharging &&
              !isGoldenPrayerCharging &&
              !isRoyalParryActive &&
              !isDaggerParryActive &&
              !isScimitarWhirlActive &&
              !isKatanaStanceActive &&
              cd > 0;
            const activeSkill = Boolean(weaponSkill);

            const buttonTitle = isWoodenAiming
              ? 'Mirando Lança de Madeira — pressione [Q] ou Ataque novamente para arremessar'
              : isWoodenMissing
              ? 'Lança de Madeira arremessada — caminhe até a lança cravada no chão ou no inimigo para recuperá-la'
              : isHandAxeMissing
              ? 'Machado de Mão arremessado — caminhe até o machado cravado no inimigo ou no chão para recuperá-lo'
              : isDropped
              ? 'Espada Enferrujada caiu no chão — aproxime-se e pegue com [F]'
              : isEmbedded
              ? 'Espada Enferrujada cravada no inimigo — mate-o e pegue-a do chão [F] para recuperar'
              : isKatanaStanceActive
              ? `Postura Defensiva ativa (${Math.ceil(hud.p1.katanaStanceTimer)}s) — 40% de bloqueio automático; pressione [Q] para sair sem gastar Mana`
              : isElectricImbueActive
              ? `Descarga Elétrica ativa (${Math.ceil(hud.p1.electricImbueTimer)}s) — lâmina energizada causando dano adicional de Raio`
              : isGoldenPrayerCharging
              ? 'Ajoelhado em Prece Dourada — canalizando bênção de regeneração acelerada de Stamina'
              : isGoldenPrayerActive
              ? `Prece Dourada ativa (${Math.ceil(hud.p1.goldenPrayerTimer)}s) — regeneração de Stamina grandemente acelerada`
              : isScimitarWhirlActive
              ? `Torvelinho Defensivo ativo (${hud.p1.scimitarWhirlTimer.toFixed(1)}s) — drena ${mpDrain} MP/s; pressione [Q] ou role para encerrar`
              : isDaggerParryActive
              ? `Aparar e Contra-Atacar ativo (${hud.p1.daggerParryTimer.toFixed(1)}s) — imóvel em guarda; nega o golpe e executa contra-ataque brutal`
              : isRoyalParryActive
              ? `Aparar Real ativo (${hud.p1.royalParryTimer.toFixed(1)}s) — nega o próximo golpe inimigo e repele o atacante`
              : isArcaneVowCharging
              ? 'Canalizando Voto Arcano — segurando O Anzol no peito para ativar -48% de dano mágico por 20s'
              : isArcaneVowActive
              ? `Voto Arcano ativo (${Math.ceil(hud.p1.arcaneVowTimer)}s) — -48% de dano mágico recebido`
              : isBlackFlamesActive
              ? `Chamas Negras ativas (${Math.ceil(hud.p1.blackFlamesTimer)}s) — ataques causam dano adicional de Escuridão`
              : isIronAegisCharging
              ? 'Canalizando Égide de Ferro — mantendo guarda elevada para ativar -32% de dano recebido'
              : isIronAegisActive
              ? `Égide de Ferro ativa (${Math.ceil(hud.p1.ironAegisTimer)}s) — -32% de dano recebido de todas as fontes`
              : isDefensiveFlowActive && hud.p1.weapon.id === 'wp_staff_improvised'
              ? `Fluxo Defensivo ativo (${Math.ceil(hud.p1.defensiveFlowTimer)}s) — -28% de dano recebido`
              : isIvoryFocusActive && hud.p1.weapon.id === 'wp_ivory_dagger'
              ? `Foco de Marfim ativo (${Math.ceil(hud.p1.ivoryFocusTimer)}s) — +22% de dano causado`
              : isSwiftStepActive && hud.p1.weapon.id === 'wp_gentleman_dagger'
              ? `Passo Ligeiro ativo (${Math.ceil(hud.p1.swiftStepTimer)}s) — +32% de velocidade de movimento`
              : isBlacksmithWarcryActive
              ? `Grito de Guerra ativo (${Math.ceil(hud.p1.blacksmithWarcryTimer)}s) — +12% de poder de ataque`
              : isDefensiveStanceActive
              ? `Postura de Defesa ativa (${Math.ceil(hud.p1.defensiveStanceTimer)}s) — movimentação lateral acelerada`
              : isHarpoonPoiseActive
              ? `Postura Inabalável ativa (${Math.ceil(hud.p1.harpoonPoiseTimer)}s) — ataques e habilidades não podem ser interrompidos`
              : weaponSkill
              ? `${weaponSkill.name} [Q] · ${
                  mpDrain > 0
                    ? `${mpDrain} MP/s (até ${weaponSkill.maxChannelDuration ?? 6}s)`
                    : `${weaponSkill.mpCost} MP`
                } · Recarga ${weaponSkill.cooldown}s — ${weaponSkill.description}`
              : 'Esta arma não possui habilidade extra';

            const borderStyle = isWoodenAiming
              ? 'border-[#fbbf24] bg-gradient-to-b from-[#3d290c]/96 to-[#1a1106]/97 text-[#fef3c7] shadow-[0_0_16px_rgba(251,191,36,0.48)] animate-pulse'
              : isGoldenPrayerCharging || isDaggerParryActive || isRoyalParryActive
              ? 'border-[#f3d485] bg-gradient-to-b from-[#352a14]/96 to-[#171108]/97 text-[#fef3c7] shadow-[0_0_16px_rgba(243,212,133,0.52)] animate-pulse'
              : isKatanaStanceActive || isScimitarWhirlActive
              ? 'border-[#e2e8f0] bg-gradient-to-b from-[#263140]/96 to-[#10151d]/97 text-[#f8fafc] shadow-[0_0_16px_rgba(226,232,240,0.5)] animate-pulse'
              : isArcaneVowCharging
              ? 'border-[#7dd3fc] bg-gradient-to-b from-[#13293f]/96 to-[#0a1421]/97 text-[#e0f2fe] shadow-[0_0_16px_rgba(125,211,252,0.5)] animate-pulse'
              : isIronAegisCharging
              ? 'border-[#e2e8f0] bg-gradient-to-b from-[#2b3442]/96 to-[#11161e]/97 text-[#f8fafc] shadow-[0_0_16px_rgba(203,213,225,0.48)] animate-pulse'
              : isWoodenMissing
              ? 'border-[#d97706]/85 bg-gradient-to-b from-[#2b1c09]/92 to-[#140d05]/96 text-[#fcd34d] opacity-85'
              : isHandAxeMissing
              ? 'border-[#94a3b8]/85 bg-gradient-to-b from-[#1f2630]/92 to-[#10141a]/96 text-[#e2e8f0] opacity-85'
              : isDropped
              ? 'border-[#f59e0b] bg-gradient-to-b from-[#33220a]/95 to-[#170f05]/96 text-[#fde68a] shadow-[0_0_14px_rgba(245,158,11,0.38)]'
              : isEmbedded
              ? 'border-[#b91c1c]/70 bg-gradient-to-b from-[#260f12]/92 to-[#12080a]/96 text-[#fda4af] opacity-85'
              : !activeSkill
              ? 'border-[#6e5a38]/45 bg-[#120e0b]/82 text-[#7c6a4d] opacity-65'
              : manaWarn
              ? 'border-[#f87171] bg-gradient-to-b from-[#331317]/95 to-[#160a0c]/96 text-[#fca5a5] stamina-warn-shake shadow-[0_0_14px_rgba(239,68,68,0.42)]'
              : isBlackFlamesActive
              ? 'border-[#d4d4d8] bg-gradient-to-b from-[#222227]/96 to-[#0a0a0d]/98 text-[#f4f4f5] shadow-[0_0_16px_rgba(228,228,231,0.38)]'
              : isElectricImbueActive ||
                isArcaneVowActive ||
                (isSwiftStepActive && hud.p1.weapon.id === 'wp_gentleman_dagger')
              ? 'border-[#38bdf8] bg-gradient-to-b from-[#11253a]/95 to-[#081320]/97 text-[#bae6fd] shadow-[0_0_15px_rgba(56,189,248,0.4)]'
              : isIronAegisActive || isDefensiveStanceActive
              ? 'border-[#cbd5e1] bg-gradient-to-b from-[#1f2937]/95 to-[#0f141c]/97 text-[#f1f5f9] shadow-[0_0_15px_rgba(203,213,225,0.38)]'
              : isGoldenPrayerActive ||
                isBlacksmithWarcryActive ||
                isHarpoonPoiseActive ||
                (isIvoryFocusActive && hud.p1.weapon.id === 'wp_ivory_dagger')
              ? 'border-[#f59e0b] bg-gradient-to-b from-[#3b240b]/95 to-[#1a1005]/97 text-[#fef3c7] shadow-[0_0_15px_rgba(245,158,11,0.42)]'
              : onCooldown
              ? 'border-[#8f7545]/55 bg-gradient-to-b from-[#17120e]/92 to-[#0d0a08]/96 text-[#cbb893]'
              : !hasEnoughMp
              ? 'border-[#3b82f6]/55 bg-gradient-to-b from-[#111726]/92 to-[#0b0e18]/96 text-[#93c5fd] opacity-80'
              : 'border-[#d6b267] hover:border-[#f5dfa0] bg-gradient-to-b from-[#211810]/95 to-[#0e0b08]/97 text-[#f5e3b8] shadow-[0_4px_16px_rgba(0,0,0,0.72),inset_0_0_12px_rgba(214,178,103,0.18)]';

            return (
              <button
                type="button"
                aria-label={
                  isWoodenAiming
                    ? 'Arremessar lança de madeira'
                    : isWoodenMissing
                    ? 'Recuperar lança de madeira'
                    : isHandAxeMissing
                    ? 'Recuperar machado de mão'
                    : isKatanaStanceActive
                    ? 'Sair da Postura Defensiva'
                    : isGoldenPrayerCharging
                    ? 'Canalizando Prece Dourada'
                    : isScimitarWhirlActive
                    ? 'Encerrar Torvelinho Defensivo'
                    : isDaggerParryActive
                    ? 'Postura de Aparar e Contra-Atacar'
                    : isRoyalParryActive
                    ? 'Postura de Aparar Real'
                    : isArcaneVowCharging
                    ? 'Canalizando Voto Arcano'
                    : isIronAegisCharging
                    ? 'Focando Égide de Ferro'
                    : isDropped
                    ? 'Espada no chão'
                    : isEmbedded
                    ? 'Espada cravada no inimigo'
                    : weaponSkill?.name ?? 'Habilidade da Arma'
                }
                title={buttonTitle}
                onClick={onWeaponSkill}
                className={`relative w-14 h-14 sm:w-[60px] sm:h-[60px] rounded-full border-2 flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-all select-none ${borderStyle}`}
              >
                {/* Inner subtle dark fantasy ring */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-[3px] rounded-full border border-[#c8a86b]/25"
                />

                {/* Top-Left Hotkey Badge */}
                <span
                  className="pointer-events-none absolute -top-1 -left-0.5 px-1 py-[1px] rounded-sm bg-[#0d0a08]/95 border border-[#c8a86b]/70 font-display text-[8.5px] font-bold leading-none text-[#e8d5ae]"
                >
                  Q
                </span>

                {/* Dynamic Weapon Skill Vector Icon */}
                <WeaponSkillIcon
                  kind={weaponSkill?.iconKind ?? null}
                  className={`w-5 h-5 sm:w-6 sm:h-6 ${
                    isWeaponMissing || (onCooldown && !isBuffActive)
                      ? 'opacity-45'
                      : !hasEnoughMp &&
                        activeSkill &&
                        !isWoodenAiming &&
                        !isIronAegisCharging &&
                        !isArcaneVowCharging &&
                        !isGoldenPrayerCharging &&
                        !isBuffActive
                      ? 'opacity-70'
                      : ''
                  }`}
                />

                {/* Live Cost / Cooldown / State Micro-Label */}
                <span
                  className={`mt-0.5 font-mono-num text-[8.5px] sm:text-[9px] font-bold leading-none tracking-tight ${
                    isWoodenAiming ||
                    isGoldenPrayerCharging ||
                    isGoldenPrayerActive ||
                    isBlacksmithWarcryActive ||
                    isRoyalParryActive ||
                    isDaggerParryActive ||
                    (isIvoryFocusActive && hud.p1.weapon.id === 'wp_ivory_dagger')
                      ? 'text-[#fef3c7]'
                      : isElectricImbueActive ||
                        isArcaneVowCharging ||
                        isArcaneVowActive ||
                        (isSwiftStepActive && hud.p1.weapon.id === 'wp_gentleman_dagger')
                      ? 'text-[#bae6fd]'
                      : isKatanaStanceActive ||
                        isScimitarWhirlActive ||
                        isBlackFlamesActive ||
                        isIronAegisCharging ||
                        isIronAegisActive ||
                        isDefensiveStanceActive ||
                        isHandAxeMissing
                      ? 'text-[#e2e8f0]'
                      : isWoodenMissing || isDropped
                      ? 'text-[#fde68a]'
                      : isEmbedded
                      ? 'text-[#fda4af]'
                      : onCooldown
                      ? 'text-[#fde68a]'
                      : !activeSkill
                      ? 'text-[#8f7d5d]'
                      : !hasEnoughMp || manaWarn
                      ? 'text-[#fca5a5]'
                      : 'text-[#93c5fd]'
                  }`}
                  style={{ textShadow: '0 1px 2px rgba(0,0,0,0.95)' }}
                >
                  {isWoodenAiming
                    ? 'SOLTAR'
                    : isKatanaStanceActive
                    ? 'SAIR'
                    : isGoldenPrayerCharging
                    ? 'PRECE'
                    : isScimitarWhirlActive
                    ? 'PARAR'
                    : isDaggerParryActive || isRoyalParryActive
                    ? 'APARAR'
                    : isArcaneVowCharging
                    ? 'VOTO'
                    : isIronAegisCharging
                    ? 'FOCO'
                    : isWoodenMissing || isHandAxeMissing
                    ? 'PEGAR'
                    : isDropped
                    ? 'No Chão'
                    : isEmbedded
                    ? 'Cravada'
                    : isElectricImbueActive
                    ? `${Math.ceil(hud.p1.electricImbueTimer)}s`
                    : isGoldenPrayerActive
                    ? `${Math.ceil(hud.p1.goldenPrayerTimer)}s`
                    : isBlackFlamesActive
                    ? `${Math.ceil(hud.p1.blackFlamesTimer)}s`
                    : isArcaneVowActive
                    ? `${Math.ceil(hud.p1.arcaneVowTimer)}s`
                    : isHarpoonPoiseActive
                    ? `${Math.ceil(hud.p1.harpoonPoiseTimer)}s`
                    : isIronAegisActive
                    ? `${Math.ceil(hud.p1.ironAegisTimer)}s`
                    : isDefensiveFlowActive && hud.p1.weapon.id === 'wp_staff_improvised'
                    ? `${Math.ceil(hud.p1.defensiveFlowTimer)}s`
                    : isIvoryFocusActive && hud.p1.weapon.id === 'wp_ivory_dagger'
                    ? `${Math.ceil(hud.p1.ivoryFocusTimer)}s`
                    : isSwiftStepActive && hud.p1.weapon.id === 'wp_gentleman_dagger'
                    ? `${Math.ceil(hud.p1.swiftStepTimer)}s`
                    : isBlacksmithWarcryActive
                    ? `${Math.ceil(hud.p1.blacksmithWarcryTimer)}s`
                    : isDefensiveStanceActive
                    ? `${Math.ceil(hud.p1.defensiveStanceTimer)}s`
                    : onCooldown
                    ? `${cd.toFixed(1)}s`
                    : weaponSkill
                    ? mpDrain > 0
                      ? `${mpDrain}/s`
                      : `${mpCost} MP`
                    : 'Sem Hab.'}
                </span>
              </button>
            );
          })()}

          {/* Primary Attack */}
          <button
            type="button"
            aria-label="Ataque básico"
            onClick={onPrimaryAttack}
            className="w-16 h-16 sm:w-18 sm:h-18 rounded-full bg-[#b45309]/95 border-2 border-[#fbbf24] hover:bg-[#d97706] text-[#fef3c7] flex flex-col items-center justify-center shadow-lg cursor-pointer active:scale-95"
          >
            <Swords className="w-6 h-6" />
            <span className="text-[10px] font-bold">Atacar</span>
          </button>
        </div>
      </div>
      )}

      {/* Discreet corner Performance Monitor (toggled with F3) */}
      {perfOpen ? (
        <button
          type="button"
          onClick={() => setPerfOpen(false)}
          title="Fechar monitor (F3)"
          className="fixed bottom-2 left-2 z-50 pointer-events-auto px-2 py-1 rounded bg-black/75 border border-stone-600/70 text-[10px] font-mono leading-tight text-stone-200 text-left backdrop-blur-sm cursor-pointer hover:border-amber-400/70"
        >
          <div>FPS: <span className={perfStats.fps >= 50 ? 'text-emerald-400' : perfStats.fps >= 30 ? 'text-amber-300' : 'text-red-400'}>{perfStats.fps}</span> · {perfStats.frameMs.toFixed(1)}ms</div>
          <div>Draws: <span className="text-sky-300">{perfStats.drawCalls}</span> · Tris: <span className="text-purple-300">{perfStats.triangles.toLocaleString('pt-BR')}</span></div>
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setPerfOpen(true)}
          title="Monitor de performance (F3)"
          className="fixed bottom-2 left-2 z-40 pointer-events-auto px-1.5 py-0.5 rounded bg-black/45 border border-stone-700/50 text-[9px] font-mono text-stone-400 hover:text-stone-200 hover:bg-black/75 cursor-pointer"
        >
          F3
        </button>
      )}
    </div>
  );
};
