import createContextHook from '@nkzw/create-context-hook';
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';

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
const auth = getAuth(app);
const db = getFirestore(app);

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
  isFirstTimeUser: boolean;
}

export const [AuthProvider, useAuth] = createContextHook<AuthContextType>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFirstTimeUser, setIsFirstTimeUser] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        await loadUserProfile(firebaseUser);
      } else {
        setUser(null);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const loadUserProfile = async (firebaseUser: FirebaseUser) => {
    try {
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      const userData = userDoc.data();
      
      const user: User = {
        uid: firebaseUser.uid,
        email: firebaseUser.email || '',
        displayName: firebaseUser.displayName || userData?.displayName || '',
        phoneNumber: firebaseUser.phoneNumber || userData?.phoneNumber || '',
        profileComplete: userData?.profileComplete || false,
        personalInfo: userData?.personalInfo || {}
      };
      
      setUser(user);
      setIsFirstTimeUser(!userData?.profileComplete);
      
      // Store in AsyncStorage for offline access
      await AsyncStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.error('Error loading user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      console.log('Login successful for:', userCredential.user.email);
      // User will be set via onAuthStateChanged
    } catch (error: any) {
      console.error('Login error:', error);
      setLoading(false);
      
      // Provide user-friendly error messages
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
      
      // Create user profile in Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        displayName: userData.name,
        phoneNumber: userData.phone,
        email: email,
        profileComplete: false,
        createdAt: new Date().toISOString(),
        personalInfo: {}
      });
      
      console.log('Profile setup complete');
      // User will be set via onAuthStateChanged
    } catch (error: any) {
      console.error('Signup error:', error);
      setLoading(false);
      
      // Provide user-friendly error messages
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
      // Mock OTP sending - replace with Firebase Auth
      console.log('Sending OTP to:', phone);
      await AsyncStorage.setItem('otpPhone', phone);
    } catch (error) {
      throw new Error('OTP send failed');
    }
  };

  const verifyOTP = async (otp: string) => {
    try {
      // Mock OTP verification - replace with Firebase Auth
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
      
      await setDoc(doc(db, 'users', user.uid), {
        ...data,
        profileComplete: true,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      
      console.log('Profile updated successfully');
      
      // Reload user profile
      const currentUser = auth.currentUser;
      if (currentUser) {
        await loadUserProfile(currentUser);
      }
    } catch (error: any) {
      console.error('Profile update error:', error);
      
      let errorMessage = 'Profile update failed';
      if (error.code === 'permission-denied') {
        errorMessage = 'Permission denied. Please try logging in again';
      } else if (error.code === 'network-request-failed') {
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
    isFirstTimeUser,
  };
});