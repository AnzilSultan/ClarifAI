import { getFirestore, collection, addDoc, query, where, getDocs, doc, getDoc, updateDoc, deleteDoc, orderBy, Timestamp, setDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { Report } from '@/types';

export const saveReport = async (reportData: Omit<Report, 'id' | 'createdAt' | 'updatedAt' | 'userId'>): Promise<Report> => {
  try {
    console.log('💾 Saving report to Firebase...');
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User not authenticated');
    }
    
    const db = getFirestore();
    const reportsRef = collection(db, 'reports');

    const newReportData = {
      ...reportData,
      userId: user.uid,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
    
    console.log('👤 User ID:', user.uid);
    console.log('📄 Report title:', reportData.title);
    console.log('📦 Report data to save:', JSON.stringify(newReportData, null, 2));
    
    const docRef = doc(reportsRef);
    console.log('🆔 Pre-generated report ID:', docRef.id);
    console.log('🔥 setDoc (fire-and-forget) ...');
    setDoc(docRef, newReportData).then(() => {
      console.log('✅ Report persisted (online or cached) with ID:', docRef.id);
    }).catch((e) => {
      console.warn('⚠️ setDoc failed (will rely on UI local state)', e);
    });

    const newReport: Report = {
      ...newReportData,
      id: docRef.id,
      createdAt: newReportData.createdAt.toDate().toISOString(),
      updatedAt: newReportData.updatedAt.toDate().toISOString(),
    };
    console.log('📤 Returning report immediately (offline-first):', JSON.stringify(newReport, null, 2));
    return newReport;
  } catch (error) {
    console.error('❌ Save report error:', error);
    throw new Error('Failed to save report');
  }
};

export const getReports = async (): Promise<Report[]> => {
  try {
    console.log('📚 Getting reports from Firebase...');
    const auth = getAuth();
    const user = auth.currentUser;
    
    if (!user) {
      console.log('❌ User not authenticated');
      return [];
    }
    
    const db = getFirestore();
    const reportsRef = collection(db, 'reports');
    const q = query(
      reportsRef, 
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    
    console.log('👤 Getting reports for user:', user.uid);
    const querySnapshot = await getDocs(q);
    
    const reports: Report[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      reports.push({
        id: doc.id,
        ...data,
        createdAt: data.createdAt.toDate().toISOString(),
        updatedAt: data.updatedAt.toDate().toISOString(),
      } as Report);
    });
    
    console.log('✅ Found', reports.length, 'reports');
    return reports;
  } catch (error) {
    console.error('❌ Get reports error:', error);
    return [];
  }
};

export const getReport = async (id: string): Promise<Report | null> => {
  try {
    console.log('📄 Getting single report from Firebase:', id);
    const auth = getAuth();
    const user = auth.currentUser;
    
    if (!user) {
      console.log('❌ User not authenticated');
      return null;
    }
    
    const db = getFirestore();
    const reportRef = doc(db, 'reports', id);
    const reportSnap = await getDoc(reportRef);
    
    if (!reportSnap.exists()) {
      console.log('❌ Report not found:', id);
      return null;
    }
    
    const data = reportSnap.data();
    
    // Check if report belongs to current user
    if (data.userId !== user.uid) {
      console.log('❌ Report does not belong to current user');
      return null;
    }
    
    const report: Report = {
      id: reportSnap.id,
      ...data,
      createdAt: data.createdAt.toDate().toISOString(),
      updatedAt: data.updatedAt.toDate().toISOString(),
    } as Report;
    
    console.log('✅ Found report:', report.title);
    return report;
  } catch (error) {
    console.error('❌ Get report error:', error);
    return null;
  }
};

export const getRecentReports = async (): Promise<Report[]> => {
  try {
    const reports = await getReports();
    return reports.slice(0, 5); // Return last 5 reports
  } catch (error) {
    console.error('Get recent reports error:', error);
    return [];
  }
};

export const updateReport = async (id: string, updates: Partial<Report>): Promise<void> => {
  try {
    console.log('📝 Updating report in Firebase:', id);
    const auth = getAuth();
    const user = auth.currentUser;
    
    if (!user) {
      throw new Error('User not authenticated');
    }
    
    const db = getFirestore();
    const reportRef = doc(db, 'reports', id);
    
    // First check if report exists and belongs to user
    const reportSnap = await getDoc(reportRef);
    if (!reportSnap.exists()) {
      throw new Error('Report not found');
    }
    
    const data = reportSnap.data();
    if (data.userId !== user.uid) {
      throw new Error('Report does not belong to current user');
    }
    
    // Update the report
    const updateData = {
      ...updates,
      updatedAt: Timestamp.now(),
    };
    
    await updateDoc(reportRef, updateData);
    console.log('✅ Report updated successfully');
  } catch (error) {
    console.error('❌ Update report error:', error);
    throw new Error('Failed to update report');
  }
};

export const deleteReport = async (id: string): Promise<void> => {
  try {
    console.log('🗑️ Deleting report from Firebase:', id);
    const auth = getAuth();
    const user = auth.currentUser;
    
    if (!user) {
      throw new Error('User not authenticated');
    }
    
    const db = getFirestore();
    const reportRef = doc(db, 'reports', id);
    
    // First check if report exists and belongs to user
    const reportSnap = await getDoc(reportRef);
    if (!reportSnap.exists()) {
      throw new Error('Report not found');
    }
    
    const data = reportSnap.data();
    if (data.userId !== user.uid) {
      throw new Error('Report does not belong to current user');
    }
    
    // Delete the report
    await deleteDoc(reportRef);
    console.log('✅ Report deleted successfully');
  } catch (error) {
    console.error('❌ Delete report error:', error);
    throw new Error('Failed to delete report');
  }
};