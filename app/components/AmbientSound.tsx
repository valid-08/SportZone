"use client";
import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

// Global audio reference that persists across component re-mounts
let globalAudio: HTMLAudioElement | null = null;

export default function AmbientSound() {
  const [muted, setMuted] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);

  useEffect(() => {
    // Create audio only once globally
    if (!globalAudio) {
      globalAudio = new Audio('/crowd.mp3');
      globalAudio.loop = true;
      globalAudio.volume = 0.2;
    }

    // Sync muted state with actual audio state
    if (globalAudio && !globalAudio.paused) {
      setMuted(false);
      setHasInteracted(true);
    }

    // No cleanup — we want the audio to persist
  }, []);

  const toggleSound = () => {
    if (!globalAudio) return;
    
    if (muted) {
      globalAudio.currentTime = 0;
      globalAudio.play().catch(() => {});
      setMuted(false);
    } else {
      globalAudio.pause();
      setMuted(true);
    }
    setHasInteracted(true);
  };

  return (
    <button
      onClick={toggleSound}
      title={muted ? "Turn on stadium sounds 🔊" : "Mute stadium sounds 🔇"}
      style={{
        position: 'fixed', bottom: '1.5rem', right: '1.5rem', zIndex: 1000,
        width: '52px', height: '52px', borderRadius: '50%',
        background: muted ? 'rgba(255,255,255,0.08)' : 'rgba(0,255,136,0.15)',
        border: muted ? '1px solid var(--border-color)' : '2px solid var(--primary)',
        color: muted ? 'var(--text-muted)' : 'var(--primary)',
        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
        backdropFilter: 'blur(10px)',
        boxShadow: muted ? '0 4px 20px rgba(0,0,0,0.3)' : '0 4px 25px rgba(0,255,136,0.4)',
        transition: 'all 0.3s ease',
        animation: !hasInteracted ? 'pulse 2s ease-in-out infinite' : 'none'
      }}
    >
      {muted ? <VolumeX size={22} /> : <Volume2 size={22} />}
    </button>
  );
}
