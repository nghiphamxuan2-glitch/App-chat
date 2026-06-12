import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, signInWithPopup, signOut, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc, getDocFromServer } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { getSelectedModel } from '../geminiService';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  isGuest: boolean;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string) => Promise<void>;
  signInAsGuest: () => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isGuest, setIsGuest] = useState(() => {
    return localStorage.getItem('aetheria_is_guest') === 'true';
  });
  const [loading, setLoading] = useState(true);

  // CRITICAL CONSTRAINT: Test connection on boot
  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
        console.log("Firebase connection successful");
      } catch (error) {
        if (error instanceof Error && error.message.includes('the client is offline')) {
          console.error("Please check your Firebase configuration or internet connection.");
        }
        // This might fail due to permissions, which is expected for 'test/connection' if not allowed
        // But the constraint asks to call it.
      }
    }
    testConnection();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setLoading(false); 
      
      if (currentUser) {
        const userPath = `users/${currentUser.uid}`;
        try {
          const userRef = doc(db, 'users', currentUser.uid);
          let userSnap;
          try {
            userSnap = await getDoc(userRef);
          } catch (e: any) {
            console.error("Failed to fetch user:", e);
            if (e?.message?.includes('offline') || e?.message?.includes('network-request-failed')) {
              toast.error("Kết nối mạng bị gián đoạn. Đang hiển thị dữ liệu ngoại tuyến.");
              return;
            }
            handleFirestoreError(e, OperationType.GET, userPath);
            return;
          }
          
          if (userSnap && !userSnap.exists()) {
            const initialData = {
              uid: currentUser.uid,
              email: currentUser.email || '',
              displayName: currentUser.displayName || '',
              photoURL: currentUser.photoURL || '',
              createdAt: new Date().toISOString(),
              totalTokens: 0,
              settings: {
                theme: 'dark',
                model: getSelectedModel(),
                uiScale: 1
              }
            };
            try {
              await setDoc(userRef, initialData);
            } catch (e: any) {
              if (e?.message?.includes('offline') || e?.message?.includes('network-request-failed')) {
                toast.error("Không thể ghi nhận tài khoản do mất kết nối mạng.");
                return;
              }
              handleFirestoreError(e, OperationType.CREATE, userPath);
            }
          }
        } catch (error) {
          console.error("Error in AuthContext persistence logic:", error);
        }
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Error signing in with Google:", error);
      throw error;
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (error) {
      console.error("Error signing in with email:", error);
      throw error;
    }
  };

  const register = async (email: string, pass: string) => {
    try {
      await createUserWithEmailAndPassword(auth, email, pass);
    } catch (error) {
      console.error("Error registering:", error);
      throw error;
    }
  };

  const signInAsGuest = () => {
    setIsGuest(true);
    localStorage.setItem('aetheria_is_guest', 'true');
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setIsGuest(false);
      localStorage.removeItem('aetheria_is_guest');
    } catch (error) {
      console.error("Error signing out:", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, isGuest, loading, signInWithGoogle, signInWithEmail, register, signInAsGuest, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
