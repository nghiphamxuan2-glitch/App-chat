import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: any, operationType: OperationType, path: string | null) {
  const errMsg = error instanceof Error ? error.message : String(error);
  const errCode = error && typeof error === 'object' && 'code' in error ? (error as any).code : '';
  
  const errInfo: FirestoreErrorInfo = {
    error: errMsg,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };

  console.error('Firestore Error event: ', JSON.stringify(errInfo));

  // ONLY throw fatal exception if it is a security rule violation (permission-denied).
  // Otherwise, if the network is disconnected or offline, let the app operate in offline cached mode.
  if (
    errCode === 'permission-denied' ||
    errMsg.toLowerCase().includes('permission') || 
    errMsg.toLowerCase().includes('insufficient')
  ) {
    throw new Error(JSON.stringify(errInfo));
  } else {
    // Log as warning and proceed with offline mode gracefully 
    console.warn(`Firestore is in offline/cache mode: ${errMsg}`);
  }
}

/**
 * Sanitizes data for Firestore by removing undefined values and handling non-serializable objects.
 * Firestore does not support undefined or nested arrays.
 */
export function sanitizeData(data: any): any {
  if (data === null || data === undefined) return null;
  
  // Strip functions and symbols immediately
  if (typeof data === 'function') return null;
  if (typeof data === 'symbol') return null;
  
  // Detect React JSX/Element nodes safely (which use Symbol($$typeof))
  if (data && typeof data === 'object' && ('$$typeof' in data || data.constructor?.name === 'FiberNode' || data._owner)) {
    return null;
  }

  if (Array.isArray(data)) {
    const list: any[] = [];
    for (const item of data) {
      if (item === undefined || item === null) continue;
      const typeOfItem = typeof item;
      if (typeOfItem === 'function' || typeOfItem === 'symbol') continue;
      if (item && typeOfItem === 'object' && ('$$typeof' in item || item._owner)) continue;
      
      const sanitized = sanitizeData(item);
      if (sanitized !== undefined && sanitized !== null) {
        // Firestore does not support nested arrays. If we encounter one, stringify it.
        if (Array.isArray(sanitized)) {
          list.push(JSON.stringify(sanitized));
        } else {
          list.push(sanitized);
        }
      }
    }
    return list;
  }
  
  if (typeof data === 'object') {
    // Check if it's a native Date object
    if (data instanceof Date) return data.toISOString();

    const sanitized: any = {};
    for (const key in data) {
      if (Object.prototype.hasOwnProperty.call(data, key)) {
        const value = data[key];
        if (value !== undefined && value !== null) {
          const typeOfVal = typeof value;
          if (typeOfVal === 'function' || typeOfVal === 'symbol') continue;
          if (value && typeOfVal === 'object' && ('$$typeof' in value || value._owner)) continue;
          
          const sanitizedVal = sanitizeData(value);
          if (sanitizedVal !== undefined && sanitizedVal !== null) {
            sanitized[key] = sanitizedVal;
          }
        }
      }
    }
    return sanitized;
  }
  
  return data;
}
