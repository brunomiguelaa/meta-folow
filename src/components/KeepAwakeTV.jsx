import React, { useEffect, useRef } from 'react';

// Vídeo WebM mínimo válido em Base64 (usado como fallback caso o navegador bloqueie captureStream)
const TINY_WEBM_BASE64 =
  'data:video/webm;base64,GkXfo0AgQoaBAUL3gQFC8oEEQvOBCEKCQAR3ZWJtQoeBAkKFgQIYU4BnQI0VSalmQCgq17FAAw9CQE2AQAZ3aGFtbXlXQUAGd2hhbW15RIlACECPQAAAAAAAFlSua0AxrkAu14EBY8WBAZyBACK1nEADdW5khkAFVl9WUDglhohAA1ZQOIOBAeBABrCBCLqBCB9DtnVAIueBAKNAHIEAAIAwAQCdASoIAAgAAUAmJaQAA3AA/vz0AAA=';

/**
 * Componente invisível de prevenção de descanso de tela (Anti-Sleep / Always-On 24h)
 * Projetado especificamente para Amazon Fire TV Stick (Amazon Silk Browser), Android TV e Smart TVs:
 * 1. API Nativa Screen Wake Lock (`navigator.wakeLock.request('screen')`)
 * 2. Vídeo HTML5 real com frames dinâmicos gerados continuamente via Canvas (`captureStream`) + fallback WebM em loop
 * 3. Oscilador de Áudio inaudível (Web Audio API com ganho quase zero) para manter a sessão de mídia ativa no Fire OS
 */
export default function KeepAwakeTV() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const wakeLockRef = useRef(null);
  const audioCtxRef = useRef(null);

  useEffect(() => {
    let animationInterval = null;
    let watchdogInterval = null;
    let frameTick = 0;

    // 1. Solicita Screen Wake Lock API nativa (se suportada pelo navegador da TV)
    const requestNativeWakeLock = async () => {
      if ('wakeLock' in navigator && navigator.wakeLock?.request) {
        try {
          if (!wakeLockRef.current || wakeLockRef.current.released) {
            wakeLockRef.current = await navigator.wakeLock.request('screen');
          }
        } catch {
          // Silencioso caso o navegador exija interação ou não permita
        }
      }
    };

    // 2. Inicia Web Audio API inaudível (mantém o MediaSession ativo no Android / Fire OS)
    const ensureSilentAudioRunning = () => {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;

        if (!audioCtxRef.current) {
          const ctx = new AudioContextClass();
          const oscillator = ctx.createOscillator();
          const gainNode = ctx.createGain();

          // Ganho praticamente zero (inaudível na TV, mas suficiente para o Fire OS detectar áudio ativo)
          gainNode.gain.setValueAtTime(0.00001, ctx.currentTime);
          oscillator.frequency.setValueAtTime(1, ctx.currentTime);

          oscillator.connect(gainNode);
          gainNode.connect(ctx.destination);
          oscillator.start();

          audioCtxRef.current = ctx;
        }

        if (audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume().catch(() => {});
        }
      } catch {
        // Ignora caso o navegador bloqueie Web Audio antes do primeiro clique
      }
    };

    // 3. Inicia stream de vídeo real em movimento a partir de um Canvas (ou fallback WebM)
    const startKeepAwakeVideo = async () => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video) return;

      video.muted = true;
      video.playsInline = true;
      video.loop = true;

      // Desenha frames alternados no canvas a cada 500ms para o decodificador de vídeo da TV
      // detectar mudança real de pixels e manter o hardware wake lock ativo
      if (canvas && typeof canvas.captureStream === 'function' && !video.srcObject) {
        try {
          const ctx = canvas.getContext('2d');
          const drawFrame = () => {
            if (!ctx) return;
            frameTick = (frameTick + 1) % 255;
            ctx.fillStyle = `rgb(15, 23, ${42 + (frameTick % 10)})`;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.fillStyle = `rgb(79, 70, ${220 + (frameTick % 20)})`;
            ctx.fillRect(frameTick % 12, frameTick % 12, 4, 4);
          };
          drawFrame();
          animationInterval = setInterval(drawFrame, 500);

          const stream = canvas.captureStream(5);
          video.srcObject = stream;
        } catch {
          video.src = TINY_WEBM_BASE64;
        }
      } else if (!video.src && !video.srcObject) {
        video.src = TINY_WEBM_BASE64;
      }

      try {
        if (video.paused) {
          await video.play();
        }
      } catch {
        // Caso o captureStream falhe no autoplay, tenta com o WebM em base64
        if (video.srcObject) {
          video.srcObject = null;
          video.src = TINY_WEBM_BASE64;
          video.play().catch(() => {});
        }
      }
    };

    // Inicializa todas as camadas de proteção imediatamente
    requestNativeWakeLock();
    startKeepAwakeVideo();
    ensureSilentAudioRunning();

    // Watchdog a cada 15 segundos: garante que o vídeo nunca fique pausado e que o WakeLock esteja ativo
    watchdogInterval = setInterval(() => {
      requestNativeWakeLock();
      ensureSilentAudioRunning();

      const video = videoRef.current;
      if (video && (video.paused || video.ended)) {
        video.play().catch(() => {});
      }
    }, 15000);

    // Qualquer clique, toque ou tecla do controle remoto do Firestick reforça o desbloqueio de mídia
    const handleUserInteraction = () => {
      requestNativeWakeLock();
      startKeepAwakeVideo();
      ensureSilentAudioRunning();
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        requestNativeWakeLock();
        startKeepAwakeVideo();
        ensureSilentAudioRunning();
      }
    };

    document.addEventListener('click', handleUserInteraction, { passive: true });
    document.addEventListener('keydown', handleUserInteraction, { passive: true });
    document.addEventListener('touchstart', handleUserInteraction, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (animationInterval) clearInterval(animationInterval);
      if (watchdogInterval) clearInterval(watchdogInterval);
      document.removeEventListener('click', handleUserInteraction);
      document.removeEventListener('keydown', handleUserInteraction);
      document.removeEventListener('touchstart', handleUserInteraction);
      document.removeEventListener('visibilitychange', handleVisibilityChange);

      if (wakeLockRef.current && !wakeLockRef.current.released) {
        wakeLockRef.current.release().catch(() => {});
      }
    };
  }, []);

  // Importante: no Firestick / Android WebView, o elemento <video> NÃO pode ter `display: none`
  // nem `visibility: hidden`, caso contrário o sistema operacional ignora o player e desliga a tela.
  // Por isso ele fica renderizado na árvore visível com 2x2 pixels e opacidade quase zero.
  return (
    <div
      aria-hidden="true"
      className="fixed bottom-0 left-0 w-[2px] h-[2px] opacity-[0.01] pointer-events-none overflow-hidden z-0"
    >
      <canvas ref={canvasRef} width={16} height={16} />
      <video
        ref={videoRef}
        width={16}
        height={16}
        muted
        loop
        playsInline
        autoPlay
      />
    </div>
  );
}
