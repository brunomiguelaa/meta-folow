/**
 * ============================================================================
 * CONFIGURAÇÃO DO FIREBASE (ARQUITETURA PLANO GRATUITO SPARK - ZERO CUSTO)
 * ============================================================================
 *
 * - Todos os dados do painel ficam em UM ÚNICO DOCUMENTO: `dashboard/dados_atuais`.
 * - Suporta também Modo Demonstração Local (via botão "Demo Admin" ou quando
 *   as variáveis `.env` não estão configuradas), sincronizando abas em tempo real
 *   via `localStorage` + `BroadcastChannel` sem exigir backend ou credenciais.
 * ============================================================================
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, onSnapshot, setDoc } from 'firebase/firestore';
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from 'firebase/auth';
import { normalizeDashboardData } from '../utils/metrics';

// ============================================================================
// 1. CREDENCIAIS DO FIREBASE VIA VARIÁVEIS DE AMBIENTE (.env)
// ============================================================================
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    !firebaseConfig.apiKey.includes('SUA_API_KEY') &&
    !firebaseConfig.projectId.includes('seu-projeto')
);

let app = null;
let db = null;
let auth = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    db = getFirestore(app);
    auth = getAuth(app);
  } catch (error) {
    console.error('Erro ao inicializar Firebase:', error);
  }
}

// ============================================================================
// 2. MODELOS PRONTOS (PRESETS) & DADOS INICIAIS DE VENDAS
// ============================================================================
export const DASHBOARD_PRESETS = {
  vendas_b2b: {
    name: 'Vendas B2B & SaaS',
    campaignTitle: 'Painel de Metas Comerciais — Q4',
    transitionSeconds: 20,
    labels: {
      organizationName: 'MetaFolow • Comercial Demo',
      primaryMetricLabel: 'Renovações',
      secondaryMetricLabel: 'Novas Vendas',
      totalMetricLabel: 'Total de Vendas',
      unitLabel: 'vendas',
      mainSectionTitle: 'Equipes & Canais de Vendas (Somam no Total Geral)',
      extraSectionTitle: 'Campanhas & Metas à Parte'
    },
    categories: [
      {
        id: 'vendas_enterprise',
        name: 'Vendas Enterprise',
        icon: 'briefcase',
        color: 'indigo',
        includeInTotal: true,
        metricMode: 'dual',
        metaPrimary: 120,
        realizadoPrimary: 108,
        metaSecondary: 45,
        realizadoSecondary: 36
      },
      {
        id: 'vendas_smb',
        name: 'Vendas SMB',
        icon: 'shopping-bag',
        color: 'sky',
        includeInTotal: true,
        metricMode: 'dual',
        metaPrimary: 260,
        realizadoPrimary: 234,
        metaSecondary: 90,
        realizadoSecondary: 72
      },
      {
        id: 'inside_sales',
        name: 'Inside Sales',
        icon: 'zap',
        color: 'teal',
        includeInTotal: true,
        metricMode: 'dual',
        metaPrimary: 180,
        realizadoPrimary: 162,
        metaSecondary: 110,
        realizadoSecondary: 94
      },
      {
        id: 'canal_parceiros',
        name: 'Canal Parceiros',
        icon: 'rocket',
        color: 'emerald',
        includeInTotal: true,
        metricMode: 'dual',
        metaPrimary: 95,
        realizadoPrimary: 95,
        metaSecondary: 55,
        realizadoSecondary: 58
      },
      {
        id: 'upsell_cross_sell',
        name: 'Upsell & Cross-sell',
        icon: 'trending-up',
        color: 'violet',
        includeInTotal: false,
        metricMode: 'single',
        metaPrimary: 0,
        realizadoPrimary: 0,
        metaSecondary: 140,
        realizadoSecondary: 112
      },
      {
        id: 'ecommerce_direto',
        name: 'E-commerce Direto',
        icon: 'globe',
        color: 'cyan',
        includeInTotal: false,
        metricMode: 'single',
        metaPrimary: 0,
        realizadoPrimary: 0,
        metaSecondary: 220,
        realizadoSecondary: 186
      },
      {
        id: 'expansao_regional',
        name: 'Expansão Regional',
        icon: 'trophy',
        color: 'rose',
        includeInTotal: false,
        metricMode: 'single',
        metaPrimary: 0,
        realizadoPrimary: 0,
        metaSecondary: 80,
        realizadoSecondary: 67
      }
    ]
  },
  varejo_ecommerce: {
    name: 'Varejo & E-commerce',
    campaignTitle: 'Campanha de Vendas — Black Season',
    transitionSeconds: 20,
    labels: {
      organizationName: 'MetaFolow • Varejo Demo',
      primaryMetricLabel: 'Recompra',
      secondaryMetricLabel: 'Novos Pedidos',
      totalMetricLabel: 'Total de Pedidos',
      unitLabel: 'pedidos',
      mainSectionTitle: 'Canais de Venda (Somam no Total Geral)',
      extraSectionTitle: 'Campanhas Promocionais (À Parte)'
    },
    categories: [
      {
        id: 'loja_online',
        name: 'Loja Online',
        icon: 'globe',
        color: 'indigo',
        includeInTotal: true,
        metricMode: 'dual',
        metaPrimary: 400,
        realizadoPrimary: 365,
        metaSecondary: 600,
        realizadoSecondary: 520
      },
      {
        id: 'lojas_fisicas',
        name: 'Lojas Físicas',
        icon: 'shopping-bag',
        color: 'sky',
        includeInTotal: true,
        metricMode: 'dual',
        metaPrimary: 300,
        realizadoPrimary: 274,
        metaSecondary: 250,
        realizadoSecondary: 215
      },
      {
        id: 'marketplaces',
        name: 'Marketplaces',
        icon: 'dollar-sign',
        color: 'emerald',
        includeInTotal: true,
        metricMode: 'dual',
        metaPrimary: 220,
        realizadoPrimary: 220,
        metaSecondary: 380,
        realizadoSecondary: 392
      },
      {
        id: 'vendas_whatsapp',
        name: 'Vendas WhatsApp',
        icon: 'zap',
        color: 'teal',
        includeInTotal: true,
        metricMode: 'dual',
        metaPrimary: 150,
        realizadoPrimary: 132,
        metaSecondary: 180,
        realizadoSecondary: 149
      },
      {
        id: 'clube_vip',
        name: 'Clube VIP',
        icon: 'star',
        color: 'violet',
        includeInTotal: false,
        metricMode: 'single',
        metaPrimary: 0,
        realizadoPrimary: 0,
        metaSecondary: 160,
        realizadoSecondary: 138
      },
      {
        id: 'combos_premium',
        name: 'Combos Premium',
        icon: 'award',
        color: 'amber',
        includeInTotal: false,
        metricMode: 'single',
        metaPrimary: 0,
        realizadoPrimary: 0,
        metaSecondary: 90,
        realizadoSecondary: 76
      }
    ]
  },
  operacoes: {
    name: 'OKRs & Operações',
    campaignTitle: 'Painel de OKRs & Entregas — Ciclo Atual',
    transitionSeconds: 20,
    labels: {
      organizationName: 'MetaFolow • Operações Demo',
      primaryMetricLabel: 'Metas Contínuas',
      secondaryMetricLabel: 'Novas Entregas',
      totalMetricLabel: 'Total Consolidado',
      unitLabel: 'entregas',
      mainSectionTitle: 'Squads & Áreas Principais',
      extraSectionTitle: 'Metas Paralelas & Inovação'
    },
    categories: [
      {
        id: 'squad_core',
        name: 'Squad Core',
        icon: 'layers',
        color: 'indigo',
        includeInTotal: true,
        metricMode: 'dual',
        metaPrimary: 50,
        realizadoPrimary: 46,
        metaSecondary: 30,
        realizadoSecondary: 24
      },
      {
        id: 'squad_growth',
        name: 'Squad Growth',
        icon: 'trending-up',
        color: 'emerald',
        includeInTotal: true,
        metricMode: 'dual',
        metaPrimary: 40,
        realizadoPrimary: 38,
        metaSecondary: 35,
        realizadoSecondary: 31
      },
      {
        id: 'suporte_cs',
        name: 'Customer Success',
        icon: 'award',
        color: 'sky',
        includeInTotal: true,
        metricMode: 'dual',
        metaPrimary: 100,
        realizadoPrimary: 92,
        metaSecondary: 25,
        realizadoSecondary: 22
      },
      {
        id: 'lab_inovacao',
        name: 'Lab de Inovação',
        icon: 'rocket',
        color: 'violet',
        includeInTotal: false,
        metricMode: 'single',
        metaPrimary: 0,
        realizadoPrimary: 0,
        metaSecondary: 15,
        realizadoSecondary: 12
      }
    ]
  }
};

export const INITIAL_DASHBOARD_DATA = normalizeDashboardData({
  ...DASHBOARD_PRESETS.vendas_b2b,
  updatedAt: new Date().toISOString(),
  forceReloadTimestamp: null
});

const LOCAL_STORAGE_KEY = 'metafolow_dashboard_dados_atuais_v3';
const LOCAL_AUTH_KEY = 'metafolow_dashboard_auth_user_v3';
const broadcastChannel =
  typeof window !== 'undefined' && 'BroadcastChannel' in window
    ? new BroadcastChannel('metafolow_tv_realtime_sync_v3')
    : null;

const localDataListeners = new Set();

function notifyLocalDataListeners(payload) {
  localDataListeners.forEach((cb) => {
    try {
      cb(payload);
    } catch (err) {
      console.error(err);
    }
  });
}

export function getLocalData() {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_DASHBOARD_DATA));
      return INITIAL_DASHBOARD_DATA;
    }
    return normalizeDashboardData(JSON.parse(raw), INITIAL_DASHBOARD_DATA);
  } catch {
    return INITIAL_DASHBOARD_DATA;
  }
}

// ============================================================================
// 3. SERVIÇO DE TEMPO REAL (`onSnapshot` ou Modo Demo Local)
// ============================================================================
export function subscribeToDashboardData(onDataCallback, { useLocalDemo = false } = {}) {
  const shouldUseLocal = useLocalDemo || !isFirebaseConfigured || !db;

  if (!shouldUseLocal) {
    const docRef = doc(db, 'dashboard', 'dados_atuais');
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          onDataCallback(normalizeDashboardData(snapshot.data(), INITIAL_DASHBOARD_DATA));
        } else {
          onDataCallback(INITIAL_DASHBOARD_DATA);
        }
      },
      (error) => {
        console.error('Erro no onSnapshot do Firestore:', error);
        onDataCallback(getLocalData());
      }
    );
    return unsubscribe;
  }

  // Modo Demonstração Local (sincroniza na mesma aba e entre abas em tempo real)
  onDataCallback(getLocalData());
  localDataListeners.add(onDataCallback);

  const handleStorageChange = (event) => {
    if (event.key === LOCAL_STORAGE_KEY && event.newValue) {
      try {
        onDataCallback(normalizeDashboardData(JSON.parse(event.newValue), INITIAL_DASHBOARD_DATA));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleBroadcast = (event) => {
    if (event.data && event.data.type === 'DASHBOARD_UPDATE') {
      onDataCallback(normalizeDashboardData(event.data.payload, INITIAL_DASHBOARD_DATA));
    }
  };

  window.addEventListener('storage', handleStorageChange);
  if (broadcastChannel) {
    broadcastChannel.addEventListener('message', handleBroadcast);
  }

  return () => {
    localDataListeners.delete(onDataCallback);
    window.removeEventListener('storage', handleStorageChange);
    if (broadcastChannel) {
      broadcastChannel.removeEventListener('message', handleBroadcast);
    }
  };
}

// ============================================================================
// 4. SALVAR DADOS (FIRESTORE OU DEMO LOCAL)
// ============================================================================
export async function saveDashboardData(newData, { isDemo = false } = {}) {
  const payload = normalizeDashboardData(
    {
      ...newData,
      updatedAt: new Date().toISOString()
    },
    INITIAL_DASHBOARD_DATA
  );

  if (!isDemo && isFirebaseConfigured && db) {
    const docRef = doc(db, 'dashboard', 'dados_atuais');
    await setDoc(docRef, payload);
    return payload;
  }

  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
  notifyLocalDataListeners(payload);
  if (broadcastChannel) {
    broadcastChannel.postMessage({
      type: 'DASHBOARD_UPDATE',
      payload
    });
  }
  return payload;
}

// ============================================================================
// 5. FORÇAR RECARREGAMENTO DAS SMART TVs CONECTADAS
// ============================================================================
export async function triggerForceReloadTVs(currentData, { isDemo = false } = {}) {
  const payload = {
    ...currentData,
    forceReloadTimestamp: Date.now(),
    updatedAt: new Date().toISOString()
  };
  return saveDashboardData(payload, { isDemo });
}

// ============================================================================
// 6. AUTENTICAÇÃO ADMINISTRATIVA + MODO DEMO COM 1 CLIQUE
// ============================================================================
export async function loginAdmin(email, password) {
  if (isFirebaseConfigured && auth) {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    localStorage.removeItem(LOCAL_AUTH_KEY);
    return credential.user;
  }

  if (!email || !password) {
    throw new Error('Preencha e-mail e senha.');
  }
  if (password.length < 4) {
    throw new Error('Senha inválida.');
  }
  return loginDemoAdmin(email.trim());
}

export function loginDemoAdmin(email = 'demo@metafolow.app') {
  const demoUser = {
    uid: 'demo-admin-uid',
    email,
    isDemo: true
  };
  localStorage.setItem(LOCAL_AUTH_KEY, JSON.stringify(demoUser));
  return demoUser;
}

export async function logoutAdmin() {
  localStorage.removeItem(LOCAL_AUTH_KEY);
  if (isFirebaseConfigured && auth && auth.currentUser) {
    await firebaseSignOut(auth);
  }
}

export function subscribeToAuthChanges(callback) {
  const getSavedDemoUser = () => {
    try {
      const saved = localStorage.getItem(LOCAL_AUTH_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  };

  if (isFirebaseConfigured && auth) {
    return onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        callback(firebaseUser);
      } else {
        callback(getSavedDemoUser());
      }
    });
  }

  callback(getSavedDemoUser());
  return () => {};
}
