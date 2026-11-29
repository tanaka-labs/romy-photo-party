import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { loadConfig, saveConfig, URL_FLAGS, type AppConfig } from './config';
import { emptyEdit, formatDate, type EditState, type HeaderText } from './lib/canvas';
import { FALLBACK_THEME, loadThemeLibrary, preloadTheme, registerReadyImage, type AssetRef, type ThemeLibrary } from './lib/themes';
import { faults, listImports, requestPersistence } from './lib/storage';
import { camera, type Capture } from './hooks/useCamera';
import { cancelSpeech, setVoiceEnabled, unlockSpeech } from './hooks/useSpeech';
import { setSoundEnabled, unlockAudio } from './hooks/useAudio';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ThemeScreen } from './components/ThemeScreen';
import { CameraScreen } from './components/CameraScreen';
import { CaptureScreen } from './components/CaptureScreen';
import { DecorationScreen } from './components/DecorationScreen';
import { CompletionScreen } from './components/CompletionScreen';
import { GalleryScreen } from './components/GalleryScreen';
import { ParentSettings } from './components/ParentSettings';
import { ParentGate } from './components/ParentGate';

export type Screen = 'home' | 'theme' | 'ready' | 'capture' | 'decorate' | 'complete' | 'gallery' | 'settings';

export interface SaveState {
  status: 'idle' | 'saving' | 'saved' | 'error';
  id?: string;
  final?: Blob;
  error?: string;
}

export default function App() {
  const [config, setConfigState] = useState<AppConfig>(loadConfig);
  const [library, setLibrary] = useState<ThemeLibrary | null>(null);
  const [screen, setScreen] = useState<Screen>('home');
  const [themeId, setThemeId] = useState<string>(config.defaultTheme);
  const [captures, setCaptures] = useState<Capture[]>([]);
  const [edit, setEdit] = useState<EditState | null>(null);
  const [save, setSave] = useState<SaveState>({ status: 'idle' });
  const [imports, setImports] = useState<AssetRef[]>([]);
  const [gate, setGate] = useState<null | Screen>(null);
  const [returnTo, setReturnTo] = useState<Screen>('home');
  const sessionCount = useRef(0);

  useEffect(() => {
    camera.simulate = URL_FLAGS.simcam;
    // test hooks, only in simulated-camera mode
    if (URL_FLAGS.simcam) (window as unknown as { __romy: unknown }).__romy = { camera, faults };
    void loadThemeLibrary().then(setLibrary);
    void requestPersistence();
  }, []);

  useEffect(() => {
    setSoundEnabled(config.soundOn);
    setVoiceEnabled(config.voiceOn);
  }, [config.soundOn, config.voiceOn]);

  const refreshImports = useCallback(async () => {
    try {
      const list = await listImports();
      setImports((old) => {
        old.forEach((o) => URL.revokeObjectURL(o.src));
        return list.map((a) => {
          const src = URL.createObjectURL(a.blob);
          const img = new Image();
          img.onload = () => registerReadyImage(src, img);
          img.src = src;
          return { id: `import/${a.id}`, src, kind: a.kind ?? 'sticker' };
        });
      });
    } catch {
      /* storage unavailable: no imports */
    }
  }, []);
  useEffect(() => void refreshImports(), [refreshImports]);

  const setConfig = (c: AppConfig) => {
    setConfigState(c);
    saveConfig(c);
  };

  const themes = library?.themes ?? [FALLBACK_THEME];
  const theme = themes.find((t) => t.id === themeId) ?? themes[0];

  useEffect(() => {
    void preloadTheme(theme);
  }, [theme]);

  const header: HeaderText = useMemo(
    () => ({ title: `${config.birthdayName} • ${config.age} ans`, subtitle: 'Joyeux anniversaire !', date: formatDate(new Date(), config.locale) }),
    // re-evaluated per screen change so the date stays current over a long party
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.birthdayName, config.age, config.locale, screen],
  );

  /** Releases everything belonging to the current session (photos, timers, speech). */
  const clearSession = useCallback(() => {
    cancelSpeech();
    setCaptures((old) => {
      old.forEach((c) => {
        if ('close' in c.bitmap) (c.bitmap as ImageBitmap).close();
        else (c.bitmap as HTMLCanvasElement).width = 0;
      });
      return [];
    });
    setEdit(null);
    setSave({ status: 'idle' });
  }, []);

  const goHome = useCallback(() => {
    camera.stop();
    clearSession();
    setScreen('home');
  }, [clearSession]);

  const start = () => {
    unlockAudio();
    unlockSpeech();
    void camera.start(); // asks for permission from this tap
    setScreen('theme');
  };

  const chooseTheme = (id: string) => {
    setThemeId(id);
    if (edit) setScreen('decorate');
    else {
      void camera.start();
      setScreen('ready');
    }
  };

  const onCaptured = (caps: Capture[]) => {
    camera.stop(); // release the camera while decorating
    setCaptures(caps);
    setEdit((e) => (e ? { ...e, items: [], strokes: [] } : emptyEdit(theme)));
    setSave({ status: 'idle' });
    sessionCount.current++;
    setScreen('decorate');
  };

  const retake = () => {
    setCaptures((old) => {
      old.forEach((c) => 'close' in c.bitmap && (c.bitmap as ImageBitmap).close());
      return [];
    });
    void camera.start();
    setScreen('ready');
  };

  const openProtected = (target: Screen, from: Screen) => {
    setReturnTo(from);
    if (target === 'gallery' && !config.galleryLocked) setScreen('gallery');
    else setGate(target);
  };

  // Stop camera + speech if the whole page is closed.
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') cancelSpeech();
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', () => camera.stop());
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);

  return (
    <div className="app" data-screen={screen}>
      {screen === 'home' && <WelcomeScreen config={config} themes={themes} onStart={start} onParent={() => openProtected('settings', 'home')} onGallery={() => openProtected('gallery', 'home')} />}
      {screen === 'theme' && <ThemeScreen themes={themes} selected={themeId} onChoose={chooseTheme} onBack={edit ? () => setScreen('decorate') : goHome} />}
      {screen === 'ready' && <CameraScreen config={config} onStart={() => setScreen('capture')} onBack={goHome} />}
      {screen === 'capture' && <CaptureScreen config={config} theme={theme} onDone={onCaptured} onExit={goHome} />}
      {screen === 'decorate' && edit && (
        <DecorationScreen
          config={config}
          theme={theme}
          themes={themes}
          general={library?.general ?? []}
          imports={imports.filter((a) => a.kind !== 'frame')}
          importFrames={imports.filter((a) => a.kind === 'frame')}
          captures={captures}
          edit={edit}
          header={header}
          onChange={setEdit}
          onTheme={setThemeId}
          onRetake={retake}
          onFinish={() => setScreen('complete')}
        />
      )}
      {screen === 'complete' && edit && (
        <CompletionScreen
          config={config}
          theme={theme}
          captures={captures}
          edit={edit}
          header={header}
          save={save}
          setSave={setSave}
          onBackToEdit={() => setScreen('decorate')}
          onNew={goHome}
          onGallery={() => openProtected('gallery', 'complete')}
        />
      )}
      {screen === 'gallery' && <GalleryScreen themes={themes} onBack={() => setScreen(returnTo === 'complete' && !edit ? 'home' : returnTo)} />}
      {screen === 'settings' && (
        <ParentSettings
          config={config}
          setConfig={setConfig}
          imports={imports}
          onImportsChanged={refreshImports}
          onGallery={() => {
            setReturnTo('settings');
            setScreen('gallery');
          }}
          onBack={() => setScreen('home')}
        />
      )}
      {gate && (
        <ParentGate
          onCancel={() => setGate(null)}
          onPass={() => {
            setScreen(gate);
            setGate(null);
          }}
        />
      )}
    </div>
  );
}
