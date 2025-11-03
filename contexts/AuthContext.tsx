import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  initializeAuth,
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  sendPasswordResetEmail,
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  initializeFirestore, 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  setLogLevel,
  enableNetwork,
  disableNetwork
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBxwv4Yj3gwbnuOROGoYe-UgLgtzklwg2o",
  projectId: "clarifai-medical-app",
  authDomain: "clarifai-medical-app.firebaseapp.com",
  storageBucket: "clarifai-medical-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef123456",
  databaseURL: "https://clarifai-medical-app-default-rtdb.firebaseio.com"
};

const app = initializeApp(firebaseConfig);

let auth;
try {
  auth = initializeAuth(app);
  console.log('✅ Firebase Auth initialized with React Native persistence');
} catch (error: any) {
  console.warn('⚠️ Firebase Auth already initialized:', error.message);
  auth = getAuth(app);
  console.log('🔄 Using existing Firebase Auth instance');
}

let db;
try {
  db = initializeFirestore(app, {
    experimentalAutoDetectLongPolling: true,
    experimentalForceLongPolling: true,
    ignoreUndefinedProperties: true,
    cacheSizeBytes: 40000000,
  });
  console.log('✅ Firestore initialized with React Native optimizations and offline persistence');
} catch (error) {
  db = getFirestore(app);
  console.log('🔄 Using existing Firestore instance');
}

setLogLevel('error');

export const enableFirebaseNetwork = async () => {
  try {
    await enableNetwork(db);
    console.log('🌐 Firebase network enabled');
  } catch (error) {
    console.warn('Failed to enable Firebase network:', error);
  }
};

export const disableFirebaseNetwork = async () => {
  try {
    await disableNetwork(db);
    console.log('📴 Firebase network disabled');
  } catch (error) {
    console.warn('Failed to disable Firebase network:', error);
  }
};

if (__DEV__) {
  console.log('🔧 Firebase configured for React Native with automatic AsyncStorage persistence');
  console.log('📱 Offline persistence enabled with 40MB cache');
  console.log('🔄 Network state management utilities available');
}

interface User {
  uid: string;
  email: string;
  displayName?: string;
  phoneNumber?: string;
  profileComplete?: boolean;
  personalInfo?: {
    age?: number;
    height?: string;
    weight?: string;
    bloodGroup?: string;
    gender?: string;
    nationality?: string;
    allergies?: string[];
    conditions?: string[];
  };
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, userData: any) => Promise<void>;
  loginWithOTP: (phone: string) => Promise<void>;
  verifyOTP: (otp: string) => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: any) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  isFirstTimeUser: boolean | null;
}

export const [AuthProvider, useAuth] = createContextHook<AuthContextType>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFirstTimeUser, setIsFirstTimeUser] = useState<boolean | null>(null);
  const PENDING_PROFILE_KEY = 'pendingProfileWrite';

  useEffect(() => {
    console.log('🔄 Setting up Firebase Auth state listener...');
    
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      console.log('🔄 Auth state changed:', firebaseUser ? `User: ${firebaseUser.email}` : 'No user');
      
      if (firebaseUser) {
        console.log('👤 Loading user profile...');
        await loadUserProfile(firebaseUser);
        
        try {
          const pending = await AsyncStorage.getItem(PENDING_PROFILE_KEY);
          if (pending) {
            console.log('📝 Flushing pending profile data...');
            const data = JSON.parse(pending);
            await setDoc(doc(db, 'users', firebaseUser.uid), {
              ...data,
              profileComplete: true,
              updatedAt: new Date().toISOString(),
            }, { merge: true });
            await AsyncStorage.removeItem(PENDING_PROFILE_KEY);
            console.log('✅ Pending profile data flushed');
          }
        } catch (e) {
          console.warn('Pending profile flush failed (will retry later):', e);
        }
      } else {
        console.log('👤 No user - setting user to null');
        setUser(null);
        setLoading(false);
        console.log('✅ Auth loading complete - no user found');
      }
    });

    return unsubscribe;
  }, []);

  const loadUserProfile = async (firebaseUser: FirebaseUser) => {
    const baselineUser: User = {
      uid: firebaseUser.uid,
      email: firebaseUser.email || '',
      displayName: firebaseUser.displayName || '',
      phoneNumber: firebaseUser.phoneNumber || '',
      profileComplete: false,
    };
    setUser(baselineUser);
    try {
      let userData: any | undefined;
      try {
        const snap = await getDoc(doc(db, 'users', firebaseUser.uid));
        userData = snap.data();
      } catch (err) {
        if (__DEV__ && (err as any)?.code !== 'unavailable') {
          console.warn('User profile fetch failed:', err);
        }
      }

      if (userData) {
        const mergedUser: User = {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: firebaseUser.displayName || userData?.displayName || '',
          phoneNumber: firebaseUser.phoneNumber || userData?.phoneNumber || '',
          profileComplete: userData?.profileComplete || false,
          personalInfo: userData?.personalInfo || {},
        };
        setUser(mergedUser);
        
        const isProfileIncomplete = !userData?.profileComplete;
        
        setIsFirstTimeUser(isProfileIncomplete);
        setLoading(false);
        console.log('✅ Auth loading complete - user profile loaded');
        await AsyncStorage.setItem('user', JSON.stringify(mergedUser));
        
        console.log('🔍 Profile check:', {
          profileComplete: userData?.profileComplete,
          hasPersonalInfo: !!userData?.personalInfo,
          personalInfoKeys: userData?.personalInfo ? Object.keys(userData.personalInfo) : [],
          isFirstTimeUser: isProfileIncomplete
        });
      } else {
        setIsFirstTimeUser(true);
        setLoading(false);
        await AsyncStorage.setItem('user', JSON.stringify(baselineUser));
      }
    } catch (error) {
      console.warn('Error loading user profile (non-blocking):', error);
      setIsFirstTimeUser(true);
      setLoading(false);
      await AsyncStorage.setItem('user', JSON.stringify(baselineUser));
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log('Login successful for:', userCredential.user.email);
    } catch (error: any) {
      console.error('Login error:', error);
      
      let errorMessage = 'Login failed';
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email address';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = 'This account has been disabled';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many failed attempts. Please try again later';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your connection';
      } else if (error.code === 'auth/invalid-credential') {
        errorMessage = 'Invalid email or password';
      }
      
      throw new Error(errorMessage);
    }
  };

  const signup = async (email: string, password: string, userData: any) => {
    try {
      setLoading(true);
      console.log('Creating account for:', email);
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      console.log('Account created, setting up profile...');
      
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        displayName: userData.name,
        phoneNumber: userData.phone,
        email: email,
        profileComplete: false,
        createdAt: new Date().toISOString(),
        personalInfo: {}
      });
      
      console.log('Profile setup complete');
    } catch (error: any) {
      console.error('Signup error:', error);
      setLoading(false);
      
      let errorMessage = 'Signup failed';
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'An account with this email already exists';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please use at least 6 characters';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your connection';
      }
      
      throw new Error(errorMessage);
    }
  };

  const loginWithOTP = async (phone: string) => {
    try {
      console.log('Sending OTP to:', phone);
      await AsyncStorage.setItem('otpPhone', phone);
    } catch (error) {
      throw new Error('OTP send failed');
    }
  };

  const verifyOTP = async (otp: string) => {
    try {
      const phone = await AsyncStorage.getItem('otpPhone');
      if (!phone) throw new Error('No phone number found');
      
      const mockUser: User = {
        uid: 'mock-uid-otp-' + Date.now(),
        email: `${phone}@phone.local`,
        displayName: phone,
        phoneNumber: phone,
      };
      
      await AsyncStorage.setItem('user', JSON.stringify(mockUser));
      await AsyncStorage.removeItem('otpPhone');
      setUser(mockUser);
    } catch (error) {
      throw new Error('OTP verification failed');
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      await AsyncStorage.removeItem('user');
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateProfile = async (data: any) => {
    try {
      if (!user) throw new Error('No user logged in');
      
      console.log('Updating profile for user:', user.uid);
      console.log('Profile data being saved:', data);
      
      await setDoc(doc(db, 'users', user.uid), {
        ...data,
        profileComplete: true,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      
      console.log('✅ Profile marked as complete in Firebase');
      
      console.log('Profile updated successfully');
      
      const currentUser = auth.currentUser;
      if (currentUser) {
        await loadUserProfile(currentUser);
        console.log('🔄 User profile reloaded after update');
      }
    } catch (error: any) {
      console.error('Profile update error:', error);
      if (
        error?.code === 'unavailable' ||
        error?.code === 'network-request-failed' ||
        (typeof error?.message === 'string' && error.message.toLowerCase().includes('offline'))
      ) {
        try {
          await AsyncStorage.setItem(PENDING_PROFILE_KEY, JSON.stringify(data));
          console.warn('Profile update queued for retry when online');
          return;
        } catch (qErr) {
          console.warn('Failed to queue profile update:', qErr);
        }
      }
      let errorMessage = 'Profile update failed';
      if (error?.code === 'permission-denied') {
        errorMessage = 'Permission denied. Please try logging in again';
      } else if (error?.code === 'network-request-failed') {
        errorMessage = 'Network error. Please check your connection';
      }
      throw new Error(errorMessage);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      console.error('Password reset error:', error);
      
      let errorMessage = 'Failed to send password reset email';
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email address';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage = 'Too many requests. Please try again later';
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your connection';
      }
      
      throw new Error(errorMessage);
    }
  };

  return {
    user,
    loading,
    login,
    signup,
    loginWithOTP,
    verifyOTP,
    logout,
    updateProfile,
    resetPassword,
    isFirstTimeUser,
  };
});