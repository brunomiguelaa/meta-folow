import React, { useState, useEffect, useRef } from 'react';
import HeaderTV from './components/HeaderTV';
import Screen1Overview from './components/Screen1Overview';
import Screen2Segments from './components/Screen2Segments';
import FooterTV from './components/FooterTV';
import LoginModal from './components/LoginModal';
import AdminPanel from './components/AdminPanel';
import KeepAwakeTV from './components/KeepAwakeTV';
import {
  INITIAL_DASHBOARD_DATA,
  subscribeToDashboardData,
  subscribeToAuthChanges,
  loginDemoAdmin
} from './services/firebase';
import { computeDashboardMetrics } from './utils/metrics';

export default function App() {
  const [dashboardData, setDashboardData] = useState(INITIAL_DASHBOARD_DATA);
  const [activeScreen, setActiveScreen] = useState(0); // 0 = Visão Geral, 1 = Por Categoria
  const [isPaused, setIsPaused] = useState(false);
  const [progressPercent, setProgressPercent] = useState(0);

  // Estado de Autenticação e Navegação Admin
  const [user, setUser] = useState(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);

  // Guarda último timestamp de recarregamento forçado para sincronizar TVs remotas
  const lastForceReloadRef = useRef(null);

  // 1. Subscrição em Tempo Real (Firestore ou Modo Demo Local)
  const useLocalDemo = Boolean(user?.isDemo);

  useEffect(() => {
    const unsubscribe = subscribeToDashboardData(
      (liveData) => {
        if (
          liveData?.forceReloadTimestamp &&
          lastForceReloadRef.current !== null &&
          liveData.forceReloadTimestamp !== lastForceReloadRef.current &&
          !isAdminView
        ) {
          window.location.reload();
          return;
        }
        if (liveData?.forceReloadTimestamp) {
          lastForceReloadRef.current = liveData.forceReloadTimestamp;
        }
        setDashboardData(liveData);
      },
      { useLocalDemo }
    );

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [isAdminView, useLocalDemo]);

  // 2. Subscrição de Autenticação Firebase Auth / Demo
  useEffect(() => {
    const unsubscribeAuth = subscribeToAuthChanges((authUser) => {
      setUser(authUser);
    });
    return () => {
      if (unsubscribeAuth) unsubscribeAuth();
    };
  }, []);

  // 3. Carrossel Automático entre Tela 1 e Tela 2
  const transitionSeconds = Math.max(5, Number(dashboardData?.transitionSeconds) || 20);

  useEffect(() => {
    if (isPaused || isAdminView || isLoginModalOpen) {
      return;
    }

    const stepMs = 100;
    const totalMs = transitionSeconds * 1000;
    const increment = (stepMs / totalMs) * 100;

    const timer = setInterval(() => {
      setProgressPercent((prev) => {
        if (prev + increment >= 100) {
          setActiveScreen((current) => (current === 0 ? 1 : 0));
          return 0;
        }
        return prev + increment;
      });
    }, stepMs);

    return () => clearInterval(timer);
  }, [isPaused, isAdminView, isLoginModalOpen, transitionSeconds]);

  const handleSelectScreen = (screenIndex) => {
    setActiveScreen(screenIndex);
    setProgressPercent(0);
  };

  const handleTogglePause = () => {
    setIsPaused((prev) => !prev);
  };

  const handleLockClick = () => {
    if (user) {
      setIsAdminView(true);
    } else {
      setIsLoginModalOpen(true);
    }
  };

  const handleQuickDemoAdmin = () => {
    const demoUser = user?.isDemo ? user : loginDemoAdmin();
    setUser(demoUser);
    setIsLoginModalOpen(false);
    setIsAdminView(true);
  };

  const metrics = computeDashboardMetrics(dashboardData);

  // Modo Painel Administrativo
  if (isAdminView && user) {
    return (
      <AdminPanel
        dashboardData={dashboardData}
        user={user}
        onExitToTV={() => setIsAdminView(false)}
        onLogoutSuccess={() => {
          setUser(null);
          setIsAdminView(false);
        }}
      />
    );
  }

  // Modo Exibição Smart TV (Adaptativo sem barras de rolagem em telas grandes)
  return (
    <div
      onClick={handleTogglePause}
      className="h-screen w-screen overflow-hidden bg-slate-50 text-slate-800 flex flex-col justify-between cursor-pointer"
      title={
        isPaused
          ? 'Rotação pausada. Clique em qualquer lugar da tela para retomar.'
          : 'Clique em qualquer lugar da tela para pausar a rotação automática.'
      }
    >
      {/* Sistema Anti-Descanso 24h para Fire TV Stick / Smart TVs */}
      <KeepAwakeTV />

      {/* Cabeçalho Fixo com Marca MetaFolow */}
      <HeaderTV
        title={dashboardData?.campaignTitle}
        activeScreen={activeScreen}
        onSelectScreen={handleSelectScreen}
        isPaused={isPaused}
        onTogglePause={handleTogglePause}
        progressPercent={progressPercent}
        transitionSeconds={transitionSeconds}
        isDemoMode={Boolean(user?.isDemo)}
      />

      {/* Área Central Dinâmica (Carrossel Automático Tela 1 / Tela 2) */}
      <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {activeScreen === 0 ? (
          <Screen1Overview totals={metrics.totals} labels={metrics.labels} />
        ) : (
          <Screen2Segments categories={metrics.categories} labels={metrics.labels} />
        )}
      </main>

      {/* Rodapé Discreto com Acesso Demo Admin e Cadeado */}
      <FooterTV
        organizationName={metrics.labels.organizationName}
        updatedAt={dashboardData?.updatedAt}
        isDemoMode={Boolean(user?.isDemo)}
        onLockClick={handleLockClick}
        onDemoAdminClick={handleQuickDemoAdmin}
      />

      {/* Modal de Login Administrativo */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={(loggedUser) => {
          setUser(loggedUser);
          setIsLoginModalOpen(false);
          setIsAdminView(true);
        }}
        onEnterDemo={handleQuickDemoAdmin}
      />
    </div>
  );
}
