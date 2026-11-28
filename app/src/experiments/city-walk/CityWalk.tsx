import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import './CityWalk.css';
import { Game } from './game/Game.js';
import { TouchControls } from './TouchControls.js';

const KEYS: [string, string][] = [
  ['W A S D', 'Walk, or drive and steer'],
  ['Mouse', 'Look around'],
  ['Shift', 'Sprint'],
  ['Space', 'Jump, or handbrake when driving'],
  ['C', 'Crouch (hold)'],
  ['E', 'Get in or out of a vehicle'],
  ['Wheel', 'Zoom the camera'],
  ['N', 'Day or night'],
  ['Esc', 'Pause'],
];

const touchDevice = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches;

export default function CityWalk() {
  const container = useRef<HTMLDivElement>(null);
  const [game, setGame] = useState<Game | null>(null);
  const [playing, setPlaying] = useState(false);
  const [night, setNight] = useState(false);
  const [prompt, setPrompt] = useState('');

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const instance = new Game(element);
    instance.input.onToggleNight = () => {
      instance.setNight(!instance.night);
      setNight(instance.night);
    };
    instance.onPrompt = setPrompt;
    instance.start();
    setGame(instance);

    const onLockChange = () => setPlaying(document.pointerLockElement === instance.canvas);
    document.addEventListener('pointerlockchange', onLockChange);
    return () => {
      document.removeEventListener('pointerlockchange', onLockChange);
      if (document.pointerLockElement === instance.canvas) document.exitPointerLock();
      instance.dispose();
    };
  }, []);

  useEffect(() => {
    document.title = 'City Walk - AI Playground';
    return () => {
      document.title = 'AI Playground';
    };
  }, []);

  const play = () => {
    if (touchDevice) setPlaying(true);
    else game?.canvas.requestPointerLock()?.catch(() => undefined);
  };

  const toggleNight = () => {
    game?.input.onToggleNight();
  };

  return (
    <div className="game" ref={container}>
      {game && touchDevice && playing && <TouchControls input={game.input} />}
      {playing && prompt && <div className="game__prompt">{touchDevice ? prompt.replace(/^E\s+/, '') : prompt}</div>}
      <div className="game__hud">
        <Link className="game__chip" to="/">
          AI Playground
        </Link>
        <span className="game__spacer" />
        <button type="button" className="game__chip" onClick={toggleNight}>
          {night ? 'Day' : 'Night'}
        </button>
      </div>
      {!playing && (
        <div className="game__panel">
          <div className="game__card">
            <h1>City Walk</h1>
            <p>
              Explore the city on foot, or walk up to any parked car, truck or bus and drive it away. Traffic stops when
              you get in its way, and the plaza next to the park has a crate climb and a low tunnel to crouch through.
            </p>
            {!touchDevice && (
              <dl className="game__keys">
                {KEYS.map(([key, action]) => (
                  <div key={key} style={{ display: 'contents' }}>
                    <dt>{key}</dt>
                    <dd>{action}</dd>
                  </div>
                ))}
              </dl>
            )}
            {touchDevice && <p>Drag the left pad to walk or drive and anywhere else to look around. Tap Use beside a vehicle to get in.</p>}
            <button type="button" className="game__play" onClick={play} disabled={!game}>
              {game ? 'Play' : 'Loading'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
