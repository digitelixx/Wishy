import type { WizardTextLayer } from './autoAnalyzeTemplate';

const DB_NAME = 'wishy_admin_wizard_db';
const STORE_NAME = 'drafts';
const DRAFT_KEY = 'active_session';
const OPEN_FLAG_KEY = 'wishy_wizard_open';

export interface SavedPlacementSnapshot {
  id: string;
  title: string;
  section: string;
  superCategoryId: string;
  categoryId: string;
  layers: WizardTextLayer[];
  refBlob?: Blob | null;
  refMime?: string;
  refName?: string;
}

export interface SavedGuideSnapshot {
  id: string;
  axis: 'h' | 'v';
  pos: number;
}

export interface WizardDraftSnapshot {
  step: 1 | 2 | 3;
  designCode: string;
  title: string;
  fileName: string;
  refBlob: Blob | null;
  refMime: string;
  customBgName: string;
  bgBlob: Blob | null;
  bgMime: string;
  natW: number;
  natH: number;
  layers: WizardTextLayer[];
  placements: SavedPlacementSnapshot[];
  activePlacementId: string;
  guides: SavedGuideSnapshot[];
  tier: 'free' | 'premium';
  priceDollars: string;
  showRuler: boolean;
  collapsedPlacementIds?: Record<string, boolean>;
  savedAt: number;
}

export function isWizardOpenFlagSet(): boolean {
  try {
    return window.localStorage.getItem(OPEN_FLAG_KEY) === '1';
  } catch {
    return false;
  }
}

export function setWizardOpenFlag(open: boolean): void {
  try {
    if (open) {
      window.localStorage.setItem(OPEN_FLAG_KEY, '1');
    } else {
      window.localStorage.removeItem(OPEN_FLAG_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function saveWizardDraft(snapshot: WizardDraftSnapshot): Promise<void> {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(snapshot, DRAFT_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function loadWizardDraft(): Promise<WizardDraftSnapshot | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(DRAFT_KEY);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as WizardDraftSnapshot | undefined) ?? null);
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function clearWizardDraft(): Promise<void> {
  const db = await openDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(DRAFT_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}
