import { useCallback, useEffect, useRef, useState } from 'react';
import { GameEngine } from './game/engine';
import { soundSynth } from './game/audio';
import {
  ConsumableType,
  FloatingTextEvent,
  HeroClassId,
  HudSnapshot,
  NpcDialogueState,
  PoiData,
} from './game/types';
import {
  WOUNDED_KNIGHT_DIALOGUE_LINES,
  WOUNDED_KNIGHT_NPC_ID,
  WOUNDED_KNIGHT_NPC_NAME,
} from './game/woundedKnightNpc';
import { TitleScreen } from './components/TitleScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { GameHUD } from './components/GameHUD';
import { ModalKind, Modals } from './components/Modals';
import { DialogueBox } from './components/DialogueBox';

type AppMode = 'menu' | 'loading' | 'playing_main' | 'playing_test';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const loadTokenRef = useRef<number>(0);
  const fadeTimerRef = useRef<number | null>(null);

  const [appMode, setAppMode] = useState<AppMode>('menu');
  const [loadProgress, setLoadProgress] = useState<number>(0);
  const [loadStage, setLoadStage] = useState<string>('Inicializando mundo...');
  const [showLoadingOverlay, setShowLoadingOverlay] = useState<boolean>(false);
  const [loadingFadingOut, setLoadingFadingOut] = useState<boolean>(false);

  const [p1Class, setP1Class] = useState<HeroClassId>('warrior');
  const [p2Class, setP2Class] = useState<HeroClassId>('mage');
  const [runMinutes, setRunMinutes] = useState<number>(35);

  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [floatingTexts, setFloatingTexts] = useState<FloatingTextEvent[]>([]);
  const [openModal, setOpenModal] = useState<ModalKind>('none');
  const [activePoi, setActivePoi] = useState<PoiData | null>(null);
  const [activeDialogue, setActiveDialogue] = useState<NpcDialogueState | null>(null);
  const [muted, setMuted] = useState(false);

  const p1ClassRef = useRef(p1Class);
  const p2ClassRef = useRef(p2Class);
  const runMinutesRef = useRef(runMinutes);
  p1ClassRef.current = p1Class;
  p2ClassRef.current = p2Class;
  runMinutesRef.current = runMinutes;

  const disposeActiveEngine = useCallback(() => {
    loadTokenRef.current += 1;
    if (fadeTimerRef.current !== null) {
      window.clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (engineRef.current) {
      engineRef.current.dispose();
      engineRef.current = null;
    }
    soundSynth.stopDesertWind();
  }, []);

  const createCallbacks = useCallback(
    () => ({
      onHudUpdate: (snap: HudSnapshot) => {
        setHud(snap);
      },
      onFloatingTexts: (texts: FloatingTextEvent[]) => {
        setFloatingTexts(texts);
      },
      onOpenMerchant: (poi: PoiData) => {
        setActivePoi(poi);
        setOpenModal('merchant');
      },
      onOpenContract: (poi: PoiData) => {
        setActivePoi(poi);
        setOpenModal('contract');
      },
    }),
    []
  );

  // Return cleanly to the lightweight zero-3D Main Menu
  const handleReturnToMenu = useCallback(() => {
    disposeActiveEngine();
    setOpenModal('none');
    setActivePoi(null);
    setActiveDialogue(null);
    setHud(null);
    setFloatingTexts([]);
    setShowLoadingOverlay(false);
    setLoadingFadingOut(false);
    setLoadProgress(0);
    setAppMode('menu');
  }, [disposeActiveEngine]);

  // START: Construct and load the full 3D main world asynchronously with Dark Fantasy progress bar
  const handleStartGame = useCallback(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    disposeActiveEngine();
    const myToken = loadTokenRef.current;

    setOpenModal('none');
    setActivePoi(null);
    setActiveDialogue(null);
    setFloatingTexts([]);
    setHud(null);
    setLoadProgress(0);
    setLoadStage('Preparando expedição...');
    setLoadingFadingOut(false);
    setShowLoadingOverlay(true);
    setAppMode('loading');

    const engine = new GameEngine(
      mount,
      createCallbacks(),
      p1ClassRef.current,
      p2ClassRef.current,
      runMinutesRef.current,
      { deferInit: true }
    );
    engineRef.current = engine;

    void engine
      .initMainWorldAsync(
        p1ClassRef.current,
        p2ClassRef.current,
        runMinutesRef.current,
        (pct, stage) => {
          if (loadTokenRef.current !== myToken) return;
          setLoadProgress(pct);
          setLoadStage(stage);
        }
      )
      .then(() => {
        if (loadTokenRef.current !== myToken) return;
        setLoadProgress(100);
        setAppMode('playing_main');
        setLoadingFadingOut(true);
        fadeTimerRef.current = window.setTimeout(() => {
          if (loadTokenRef.current !== myToken) return;
          setShowLoadingOverlay(false);
          setLoadingFadingOut(false);
        }, 480);
      });
  }, [createCallbacks, disposeActiveEngine]);

  // ÁREA DE TESTES: Instant lightweight flat arena + immortal static Training Dummy (zero continent load)
  const handleStartTestArea = useCallback(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    disposeActiveEngine();
    setOpenModal('none');
    setActivePoi(null);
    setActiveDialogue(null);
    setFloatingTexts([]);
    setShowLoadingOverlay(false);
    setLoadingFadingOut(false);

    const engine = new GameEngine(
      mount,
      createCallbacks(),
      p1ClassRef.current,
      p2ClassRef.current,
      runMinutesRef.current,
      { deferInit: true }
    );
    engineRef.current = engine;
    engine.initTestArea(p1ClassRef.current);
    setAppMode('playing_test');
  }, [createCallbacks, disposeActiveEngine]);

  // Support optional ?autostart=1 query param without loading 3D during normal Main Menu entry
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const mount = canvasMountRef.current;
      if (mount) {
        const engine = new GameEngine(
          mount,
          createCallbacks(),
          p1ClassRef.current,
          p2ClassRef.current,
          runMinutesRef.current
        );
        engineRef.current = engine;
        engine.startNewRun(p1ClassRef.current, p2ClassRef.current, runMinutesRef.current);
        const px = Number(params.get('px'));
        const pz = Number(params.get('pz'));
        if (params.get('vault') === '1') {
          engine.enterDungeon1VaultForInspection();
        } else if (params.get('swampcave') === '1') {
          const lxParam = params.get('lx');
          const lzParam = params.get('lz');
          const lx = lxParam !== null ? Number(lxParam) : undefined;
          const lz = lzParam !== null ? Number(lzParam) : undefined;
          engine.enterSwampCaveForInspection(
            lx !== undefined && Number.isFinite(lx) ? lx : undefined,
            lz !== undefined && Number.isFinite(lz) ? lz : undefined
          );
        } else if (Number.isFinite(px) && Number.isFinite(pz)) {
          engine.teleportToPoint(px, pz);
        }
        const tod = params.get('tod');
        if (tod) {
          const preset: Record<string, number> = { day: 120, afternoon: 420, night: 600 };
          const sec = tod in preset ? preset[tod] : Number(tod);
          if (Number.isFinite(sec)) {
            engine.setDayCycleTime(sec);
          }
        }
        setAppMode('playing_main');
      }
    }

    return () => {
      disposeActiveEngine();
    };
  }, [createCallbacks, disposeActiveEngine]);

  // Sync document.body.dataset.state & dayPhase
  useEffect(() => {
    if (appMode === 'menu') {
      document.body.dataset.state = 'title';
      document.body.dataset.dayPhase = 'day';
      return;
    }
    if (appMode === 'loading') {
      document.body.dataset.state = 'loading';
      document.body.dataset.dayPhase = 'day';
      return;
    }
    const phase = hud?.phase ?? 'playing';
    const mapped =
      phase === 'victory' || phase === 'defeat' ? 'gameover' : openModal !== 'none' ? 'paused' : phase;
    document.body.dataset.state = mapped;
    document.body.dataset.dayPhase = hud?.dayPhase ?? 'day';
  }, [appMode, hud?.phase, hud?.dayPhase, openModal]);

  const handleCloseModal = useCallback(() => {
    setOpenModal('none');
    setActivePoi(null);
    if (engineRef.current && engineRef.current.phase === 'paused') {
      engineRef.current.setPhase('playing');
    }
  }, []);

  const handleStartNpcDialogue = useCallback(() => {
    if (!hud?.nearbyTalkNpc || openModal !== 'none') return;
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setActiveDialogue({
      npcId: WOUNDED_KNIGHT_NPC_ID,
      npcName: WOUNDED_KNIGHT_NPC_NAME,
      lines: WOUNDED_KNIGHT_DIALOGUE_LINES,
      currentIndex: 0,
    });
    engineRef.current?.setDialogueActive(true);
    engineRef.current?.triggerNpcDialogueReaction(0);
  }, [hud?.nearbyTalkNpc, openModal]);

  const handleAdvanceDialogue = useCallback(() => {
    setActiveDialogue((prev) => {
      if (!prev) return null;
      const nextIndex = prev.currentIndex + 1;
      if (nextIndex >= prev.lines.length) {
        engineRef.current?.setDialogueActive(false);
        return null;
      }
      engineRef.current?.triggerNpcDialogueReaction(nextIndex);
      return { ...prev, currentIndex: nextIndex };
    });
  }, []);

  // Keyboard shortcuts for Title Start (Enter), Talk (Z), Inventory (I), Pause (Escape/P), Mute (M)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)
      ) {
        if (e.code === 'Escape') {
          target.blur();
        }
        return;
      }

      if (appMode === 'loading') return;

      if (appMode === 'menu') {
        if (e.code === 'Enter') {
          e.preventDefault();
          handleStartGame();
        }
        return;
      }

      const phase = hud?.phase ?? 'playing';

      if (activeDialogue) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setActiveDialogue(null);
          engineRef.current?.setDialogueActive(false);
        }
        return;
      }

      if (e.code === 'KeyZ' && !e.repeat && phase === 'playing' && openModal === 'none' && hud?.nearbyTalkNpc) {
        e.preventDefault();
        handleStartNpcDialogue();
      } else if (e.code === 'KeyM') {
        setMuted(soundSynth.toggleMute());
      } else if (e.code === 'KeyI' && (phase === 'playing' || openModal === 'inventory')) {
        if (openModal === 'inventory') {
          handleCloseModal();
        } else {
          engineRef.current?.setPhase('paused');
          setOpenModal('inventory');
        }
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        if (openModal !== 'none') {
          handleCloseModal();
        } else if (phase === 'playing') {
          engineRef.current?.setPhase('paused');
          setOpenModal('pause');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    appMode,
    hud?.phase,
    hud?.nearbyTalkNpc,
    openModal,
    activeDialogue,
    handleStartGame,
    handleCloseModal,
    handleStartNpcDialogue,
  ]);

  const isPlaying = appMode === 'playing_main' || appMode === 'playing_test';

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#0b0d12]">
      {/* Dedicated WebGL canvas mount (stays completely empty while on Main Menu) */}
      <div
        ref={canvasMountRef}
        data-testid="game-viewport"
        className="absolute inset-0 w-full h-full"
      />

      {appMode === 'menu' && (
        <TitleScreen
          p1Class={p1Class}
          p2Class={p2Class}
          runMinutes={runMinutes}
          onSelectP1={setP1Class}
          onSelectP2={setP2Class}
          onSelectMinutes={setRunMinutes}
          onStart={handleStartGame}
          onStartTestArea={handleStartTestArea}
        />
      )}

      {showLoadingOverlay && (
        <LoadingScreen
          progress={loadProgress}
          stage={loadStage}
          fadingOut={loadingFadingOut}
        />
      )}

      {hud && isPlaying && (
        <GameHUD
          hud={hud}
          floatingTexts={floatingTexts}
          muted={muted}
          onToggleMute={() => setMuted(soundSynth.toggleMute())}
          onOpenInventory={() => {
            engineRef.current?.setPhase('paused');
            setOpenModal('inventory');
          }}
          onOpenPause={() => {
            engineRef.current?.setPhase('paused');
            setOpenModal('pause');
          }}
          onOpenWorldMap={() => {
            engineRef.current?.setPhase('paused');
            setOpenModal('worldmap');
          }}
          onTouchMove={(dx, dz) => engineRef.current?.setTouchMove(dx, dz)}
          onPrimaryAttack={() => engineRef.current?.triggerPrimaryAttack()}
          onWeaponSkill={() => engineRef.current?.triggerWeaponSkill()}
          onDash={() => engineRef.current?.triggerDash()}
          onInteract={() => engineRef.current?.interactNearest()}
          onTalkNpc={handleStartNpcDialogue}
          dialogueActive={Boolean(activeDialogue)}
          onUseConsumable={(t: ConsumableType) => engineRef.current?.useConsumable(t)}
          onDebugSetTimer={(m: number) => engineRef.current?.setRunTimerMinutes(m)}
          onDebugGrantResources={() => engineRef.current?.grantDebugResources(250, 300)}
          onDebugGrantItem={(kind, id, amount, equipOnP1) =>
            engineRef.current?.grantDebugItem(kind, id, amount, equipOnP1)
          }
          onDebugGrantItemsBatch={(items) => engineRef.current?.grantDebugItemsBatch(items)}
          onDebugTeleportDestination={(dest) => engineRef.current?.teleportToDestination(dest)}
          onDebugSpawnBoss={() => engineRef.current?.spawnDebugBoss()}
          onOpenBacklog={() => {
            setActiveDialogue(null);
            engineRef.current?.setDialogueActive(false);
            engineRef.current?.setPhase('paused');
            setOpenModal('backlog');
          }}
          onTestSwitchClass={(cid) => {
            setP1Class(cid);
            engineRef.current?.switchTestAreaClass(cid);
          }}
          onTestEquipWeapon={(wid) => engineRef.current?.equipTestAreaWeapon(wid)}
          onTestRefillVitals={() => engineRef.current?.refillTestAreaVitals()}
          onReturnToMenu={handleReturnToMenu}
        />
      )}

      {hud && appMode === 'playing_main' && hud.phase === 'playing' && activeDialogue && (
        <DialogueBox dialogue={activeDialogue} onAdvance={handleAdvanceDialogue} />
      )}

      {hud && isPlaying && (
        <Modals
          hud={hud}
          openModal={openModal}
          activePoi={activePoi}
          onCloseModal={handleCloseModal}
          onTeleportPraiaDistante={() => {
            setOpenModal('none');
            engineRef.current?.setPhase('playing');
            engineRef.current?.teleportToPraiaDistante();
          }}
          onTeleportBastionBoss={() => {
            setOpenModal('none');
            engineRef.current?.setPhase('playing');
            engineRef.current?.teleportToBastionBoss();
          }}
          onEquipWeapon={(id, target) => {
            if (hud.testMode && target === 'p1') {
              engineRef.current?.equipTestAreaWeapon(id);
            } else {
              engineRef.current?.equipWeapon(id, target);
            }
          }}
          onEquipRing={(id, slot, target) => engineRef.current?.equipRing(id, slot, target)}
          onEquipCosmetic={(id, slot, target) => engineRef.current?.equipCosmetic(id, slot, target)}
          onUseConsumable={(t) => engineRef.current?.useConsumable(t)}
          onBuyWeapon={(id, target) => engineRef.current?.buyWeapon(id, target)}
          onBuyRing={(id, target) => engineRef.current?.buyRing(id, target)}
          onBuyCosmetic={(id, target) => engineRef.current?.buyCosmetic(id, target)}
          onBuyConsumable={(t) => engineRef.current?.buyConsumable(t)}
          onAcceptContract={(id) => engineRef.current?.acceptContract(id)}
          onClaimContract={(id) => engineRef.current?.claimContract(id)}
          onRestartRun={() => {
            if (appMode === 'playing_test') {
              handleStartTestArea();
            } else {
              setOpenModal('none');
              setActiveDialogue(null);
              engineRef.current?.setDialogueActive(false);
              engineRef.current?.startNewRun(p1Class, p2Class, runMinutes);
            }
          }}
          onBackToTitle={handleReturnToMenu}
        />
      )}
    </main>
  );
}
