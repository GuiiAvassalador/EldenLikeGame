export type HeroClassId = 'warrior' | 'mage' | 'ninja' | 'paladin' | 'pyromancer';

export type BiomeId = 'plains' | 'swamp' | 'frost' | 'volcanic';

export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export type ElementType =
  | 'physical'
  | 'arcane'
  | 'shadow'
  | 'light'
  | 'fire'
  | 'poison'
  | 'ice'
  | 'water'
  | 'lightning'
  | 'earth'
  | 'darkness';

export type GamePhase = 'title' | 'playing' | 'paused' | 'victory' | 'defeat';

export type DayPhase = 'day' | 'afternoon' | 'night';

export type RingEffectType =
  | 'mana_regen'
  | 'move_speed'
  | 'lifesteal'
  | 'damage_reduction'
  | 'crit_chance'
  | 'max_hp';

export type MeleeWeaponCategory =
  | 'straight_sword'
  | 'spear'
  | 'axe'
  | 'daggers'
  | 'greatsword'
  | 'hammer'
  | 'greatclub';

export interface MeleeWeaponCategorySpec {
  id: MeleeWeaponCategory;
  label: string;
  speedLabel: 'Muito Alta' | 'Alta' | 'Média' | 'Lenta' | 'Muito Lenta';
  damageLabel: 'Baixo' | 'Médio' | 'Alto';
  speedMult: number;
  damageMult: number;
}

export type WeaponSkillId =
  | 'noble_lunge_feint'
  | 'hunter_x_slash'
  | 'longsword_warcry'
  | 'rusty_embed_blade'
  | 'apprentice_minor_bolt'
  | 'swift_quad_thrust'
  | 'spiked_pierce_charge'
  | 'torch_flame_thrust'
  | 'wooden_spear_throw'
  | 'metal_defensive_stance'
  | 'blacksmith_warcry'
  | 'hand_axe_throw'
  | 'forked_crescent_slash'
  | 'woodcutter_twohand_smash'
  | 'battle_axe_iron_aegis'
  | 'black_flames_imbue'
  | 'royal_parry'
  | 'bone_spike_barrage'
  | 'scimitar_whirl_guard'
  | 'hook_arcane_vow'
  | 'iron_dagger_triple_flurry'
  | 'ivory_dagger_focus'
  | 'gentleman_swift_step'
  | 'butcher_halfmoon_slash'
  | 'parrying_dagger_riposte'
  | 'staff_triple_cast'
  | 'staff_repel_whirlwind'
  | 'staff_battle_charge'
  | 'staff_arcane_barrage'
  | 'staff_defensive_flow'
  | 'zweihander_colossal_smash'
  | 'katana_defensive_stance'
  | 'eel_electric_discharge'
  | 'golden_cross_prayer'
  | 'frozen_rapier_flurry'
  | 'harpoon_poise_boost'
  | 'soldering_brand_burn'
  | 'plow_impale_charge'
  | 'battle_spear_barrage'
  | 'partisan_impale_spin_throw'
  | 'mining_triple_smash'
  | 'stone_hammer_uppercut'
  | 'long_axe_charge_spin'
  | 'sacred_heavenly_light'
  | 'double_axe_seismic_stomp'
  | 'bone_axe_spike_eruption'
  | 'frost_axe_mist_wave'
  | 'royal_axe_imprison'
  | 'great_mace_colossal_roar'
  | 'morning_star_frenzy_sweep'
  | 'black_blood_dark_zone'
  | 'ritual_spear_dance'
  | 'gargoyle_double_charge'
  | 'twinblade_boomerang'
  | 'inquisitor_floating_prongs'
  | 'poison_fang_splash'
  | 'noble_backstep'
  | 'bandit_shadow_step'
  | 'curved_dagger_stance'
  | 'ritualistic_blood_throw'
  | 'crystal_dagger_volley'
  | 'murky_blood_pact'
  | 'hero_blink_step'
  | 'umbral_phase'
  | 'serpent_dagger_summon'
  | 'skeletal_staff_summon'
  | 'priest_staff_bell_haste'
  | 'black_staff_dark_vortex'
  | 'crystal_staff_omni_barrage'
  | 'forked_staff_shield_dome';

export type WeaponSkillIconKind =
  | 'feint'
  | 'x_slash'
  | 'warcry'
  | 'embed'
  | 'arcane_bolt'
  | 'multi_thrust'
  | 'spear_charge'
  | 'flame_thrust'
  | 'spear_throw'
  | 'defensive_stance'
  | 'axe_warcry'
  | 'axe_throw'
  | 'crescent_slash'
  | 'overhead_smash'
  | 'iron_aegis'
  | 'black_flames'
  | 'royal_parry'
  | 'bone_spikes'
  | 'whirl_guard'
  | 'arcane_vow'
  | 'triple_flurry'
  | 'ivory_focus'
  | 'swift_step'
  | 'halfmoon_slash'
  | 'dagger_parry'
  | 'triple_cast'
  | 'repel_whirlwind'
  | 'battle_charge'
  | 'arcane_barrage'
  | 'defensive_flow'
  | 'colossal_smash'
  | 'katana_stance'
  | 'electric_discharge'
  | 'golden_prayer'
  | 'frost_flurry'
  | 'harpoon_poise'
  | 'soldering_brand'
  | 'plow_impale'
  | 'spear_barrage'
  | 'partisan_spin'
  | 'pickaxe_triple'
  | 'hammer_uppercut'
  | 'axe_charge_spin'
  | 'heavenly_light'
  | 'seismic_stomp'
  | 'bone_spikes_ground'
  | 'frost_mist_wave'
  | 'royal_axe_light'
  | 'colossal_roar'
  | 'frenzy_sweep'
  | 'dark_ground_wave'
  | 'ritual_dance'
  | 'gargoyle_dash'
  | 'twinblade_orbit'
  | 'candlestick_prongs'
  | 'venom_splash'
  | 'noble_hop'
  | 'shadow_sidestep'
  | 'zero_stamina_stance'
  | 'blood_arc_throw'
  | 'crystal_volley'
  | 'blood_pact_cut'
  | 'blink_step'
  | 'umbral_ghost'
  | 'serpent_summon'
  | 'skeleton_summon'
  | 'bell_haste'
  | 'dark_vortex'
  | 'crystal_barrage'
  | 'shield_dome';

export interface WeaponSkillDef {
  id: WeaponSkillId;
  name: string;
  mpCost: number;
  mpDrainPerSec?: number;
  maxChannelDuration?: number;
  cooldown: number;
  element: ElementType;
  iconKind: WeaponSkillIconKind;
  description: string;
}

export interface WeaponItem {
  id: string;
  name: string;
  rarity: Rarity;
  element: ElementType;
  kind: 'melee' | 'magic' | 'hybrid';
  meleeCategory?: MeleeWeaponCategory;
  attackStyle?: 'rapier_thrust';
  speedMultOverride?: number;
  damageMultOverride?: number;
  styleNote?: string;
  allowedClasses: HeroClassId[];
  attackBonus: number;
  magicBonus: number;
  critBonus: number;
  rangeBonus: number;
  price: number;
  description: string;
  breakChance?: number;
  bleedProcChance?: number;
  bleedProcDuration?: number;
  poisonProcChance?: number;
  poisonProcDuration?: number;
  freezeProcChance?: number;
  freezeProcDuration?: number;
  maxSpellCharges?: number;
  weaponSkill?: WeaponSkillDef;
}

export interface RingItem {
  id: string;
  name: string;
  rarity: Rarity;
  effect: RingEffectType;
  value: number;
  price: number;
  description: string;
}

export type ConsumableType = 'hp_potion' | 'mp_potion' | 'antidote' | 'arcane_bomb';

export interface ConsumableCounts {
  hp_potion: number;
  mp_potion: number;
  antidote: number;
  arcane_bomb: number;
}

export interface HeroClassDef {
  id: HeroClassId;
  name: string;
  role: string;
  color: string;
  accentColor: string;
  maxHpBase: number;
  maxMpBase: number;
  hpPerLevel: number;
  mpPerLevel: number;
  attackBase: number;
  attackPerLevel: number;
  defenseBase: number;
  moveSpeed: number;
  attackRange: number;
  attackCooldown: number;
  isRanged: boolean;
  starterWeaponId: string;
}

export interface ContractDef {
  id: string;
  title: string;
  description: string;
  biome: BiomeId;
  targetType: 'kills' | 'elites' | 'relics' | 'dungeon';
  targetCount: number;
  rewardGold: number;
  rewardXp: number;
  rewardRarity: Rarity;
}

export interface ActiveContract extends ContractDef {
  progress: number;
  completed: boolean;
  claimed: boolean;
}

export type PoiType = 'merchant' | 'contract' | 'dungeon';

export interface PoiData {
  id: string;
  type: PoiType;
  name: string;
  biome: BiomeId;
  x: number;
  z: number;
  cleared?: boolean;
  contractId?: string;
}

export type EnemyArchetype =
  | 'amber_wolf'
  | 'dire_wolf'
  | 'goblin_dagger'
  | 'goblin_spear'
  | 'goblin_raider'
  | 'briar_hound'
  | 'swamp_wraith_moth'
  | 'swamp_amber_wisp'
  | 'swamp_mire_stalker'
  | 'swamp_cave_ghost'
  | 'swamp_clot_host'
  | 'swamp_venom_worm'
  | 'village_bell_giant'
  | 'village_fishman_dagger'
  | 'swamp_abomination'
  | 'plague_spitter'
  | 'frost_revenant'
  | 'ruin_sentinel'
  | 'ember_brute'
  | 'magma_imp'
  | 'corrupted_idol'
  | 'living_jar'
  | 'zombie_mage'
  | 'bastion_colossus'
  | 'cursed_avian_hero'
  | 'desert_judge'
  | 'dungeon_warden'
  | 'final_boss';

export type LivingJarVariant = 'warrior' | 'balloon' | 'tall' | 'round';

export type CosmeticSlot = 'head' | 'cloak' | 'shoulders';

export interface CosmeticItem {
  id: string;
  name: string;
  biome: BiomeId;
  slot: CosmeticSlot;
  rarity: Rarity;
  price: number;
  styleKey: string;
  description: string;
}

export interface ConsumableDef {
  id: ConsumableType;
  name: string;
  keyHint: string;
  rarity: Rarity;
  price: number;
  color: string;
  effectSummary: string;
  description: string;
}

export interface EnemyArchetypeDef {
  archetype: EnemyArchetype;
  name: string;
  tier: 'Comum' | 'Fera Alfa' | 'Elite de Bioma' | 'Guardião de Dungeon' | 'Boss Épico' | 'Boss Final';
  biomeLabel: string;
  biome: BiomeId | 'dungeon' | 'all';
  hp: number;
  atk: number;
  def: number;
  poise: number | null;
  spd: number;
  rng: number;
  ranged: boolean;
  xp: number;
  gold: number;
  behavior: string;
  description: string;
}

export interface SpellChargeSnapshot {
  charges: number;
  maxCharges: number;
  rechargeProgress: number;
  overloaded: boolean;
  readyFlash: number;
  accentColor: string;
}

export interface PlayerStateSnapshot {
  id: 'p1' | 'p2';
  name: string;
  isBot: boolean;
  classId: HeroClassId;
  level: number;
  xp: number;
  xpToNext: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  stamina: number;
  maxStamina: number;
  staminaWarnTimer: number;
  attack: number;
  defense: number;
  moveSpeed: number;
  critChance: number;
  lifesteal: number;
  damageReduction: number;
  alive: boolean;
  lifeState: 'alive' | 'downed' | 'dead';
  downedTimer: number;
  downedMaxTimer: number;
  reviveProgress: number;
  isBeingRevived: boolean;
  isRevivingAlly: boolean;
  canReviveAlly: boolean;
  screenX: number;
  screenY: number;
  screenVisible: boolean;
  spellCharges?: SpellChargeSnapshot | null;
  respawnTimer: number;
  deaths: number;
  poisonTimer: number;
  chillTimer: number;
  burnTimer: number;
  bleedTimer: number;
  mudBlindTimer: number;
  shieldTimer: number;
  weapon: WeaponItem;
  rings: (RingItem | null)[];
  cosmetics: Record<CosmeticSlot, CosmeticItem | null>;
  weaponSkillCooldown: number;
  weaponSkillMaxCooldown: number;
  weaponSkillManaWarnTimer: number;
  warcryTimer: number;
  blacksmithWarcryTimer: number;
  defensiveStanceTimer: number;
  harpoonPoiseTimer: number;
  colossalBuffTimer?: number;
  royalLightAxeActive?: boolean;
  ritualStaminaTimer?: number;
  inquisitorProngsTimer?: number;
  curvedDaggerStanceTimer?: number;
  ritualDaggerBloodTimer?: number;
  murkyBloodPactTimer?: number;
  umbralTimer?: number;
  serpentSummonTimer?: number;
  ironAegisTimer: number;
  ironAegisCharging: boolean;
  rustyBladeEmbedded: boolean;
  rustyBladeDroppedOnGround: boolean;
  woodenSpearAiming: boolean;
  woodenSpearMissing: boolean;
  handAxeMissing: boolean;
  blackFlamesTimer: number;
  royalParryTimer: number;
  scimitarWhirlActive: boolean;
  scimitarWhirlTimer: number;
  arcaneVowCharging: boolean;
  arcaneVowTimer: number;
  ivoryFocusTimer: number;
  swiftStepTimer: number;
  daggerParryTimer: number;
  defensiveFlowTimer: number;
  katanaStanceActive: boolean;
  katanaStanceTimer: number;
  electricImbueTimer: number;
  goldenPrayerCharging: boolean;
  goldenPrayerTimer: number;
  dashCooldown: number;
  isRolling: boolean;
  isGrabbed?: boolean;
  grabbedByName?: string | null;
  x: number;
  z: number;
}

export interface FloatingTextEvent {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  isCrit?: boolean;
  age: number;
}

export interface MinimapEntity {
  x: number;
  z: number;
  kind:
    | 'p1'
    | 'p2'
    | 'enemy'
    | 'elite'
    | 'boss'
    | 'epic_boss'
    | 'merchant'
    | 'contract'
    | 'dungeon'
    | 'cave_dungeon'
    | 'loot'
    | 'rare_chest'
    | 'epic_chest'
    | 'npc';
}

export interface NearbyTalkNpc {
  id: string;
  name: string;
}

export interface NpcDialogueState {
  npcId: string;
  npcName: string;
  lines: readonly string[];
  currentIndex: number;
}

export interface NearbyPrompt {
  poiId: string;
  type: PoiType | 'loot' | 'dungeon_exit' | 'chest';
  label: string;
  sublabel: string;
}

export interface TestDummySnapshot {
  name: string;
  hp: number;
  maxHp: number;
  poise: number;
  maxPoise: number;
  poiseBroken: boolean;
  bleedTimer: number;
  hemorrhageTimer: number;
  burnTimer: number;
  poisonTimer: number;
  knockdownTimer: number;
  freezeTimer: number;
  hasEmbeddedRusty: boolean;
  hasEmbeddedSpear: boolean;
  hasEmbeddedAxe: boolean;
  screenX: number;
  screenY: number;
  screenVisible: boolean;
}

export interface HudSnapshot {
  phase: GamePhase;
  testMode?: boolean;
  testDummy?: TestDummySnapshot | null;
  runTimeRemaining: number;
  runDurationTotal: number;
  timerPaused: boolean;
  inDungeon: boolean;
  activeDungeonId?: string | null;
  activeDungeonName: string | null;
  dungeonEnemiesRemaining: number;
  dungeonRevealedRooms?: string[];
  dungeonOpenDoors?: string[];
  bossSpawned: boolean;
  bossHp: number;
  bossMaxHp: number;
  bossName: string;
  regionalBoss?: {
    name: string;
    subtitle: string;
    hp: number;
    maxHp: number;
    rarity: Rarity;
    isRegenerating?: boolean;
  } | null;
  currentBiome: BiomeId;
  currentRegionName?: string;
  currentRegionRarity?: Rarity;
  gold: number;
  kills: number;
  p1: PlayerStateSnapshot;
  p2: PlayerStateSnapshot;
  consumables: ConsumableCounts;
  inventoryWeapons: WeaponItem[];
  inventoryRings: RingItem[];
  inventoryCosmetics: CosmeticItem[];
  activeContracts: ActiveContract[];
  nearbyPrompt: NearbyPrompt | null;
  nearbyTalkNpc: NearbyTalkNpc | null;
  minimapEntities: MinimapEntity[];
  bannerMessage: string | null;
  elapsedTime: number;
  dayPhase: DayPhase;
  dayPhaseLabel: string;
  dayCycleTime: number;
  desertStormIntensity?: number;
}

/**
 * Clean multiplayer-ready abstraction so the local AI partner
 * can later be swapped with a WebSocket / WebRTC remote player bridge.
 */
export interface PartnerInputIntent {
  moveX: number;
  moveZ: number;
  attack: boolean;
  castWeaponSkill: boolean;
  dash: boolean;
  aimX: number;
  aimZ: number;
}

export interface PartnerController {
  readonly isRemote: boolean;
  computeIntent(dt: number): PartnerInputIntent;
}
