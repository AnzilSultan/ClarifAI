import AsyncStorage from '@react-native-async-storage/async-storage';
import { Report } from '@/types';

export const saveReport = async (reportData: Omit<Report, 'id' | 'createdAt' | 'updatedAt' | 'userId'>): Promise<Report> => {
  try {
    const reports = await getReports();
    const newReport: Report = {
      ...reportData,
      id: Date.now().toString(),
      userId: 'current-user', // Replace with actual user ID
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const updatedReports = [newReport, ...reports];
    await AsyncStorage.setItem('reports', JSON.stringify(updatedReports));
    
    return newReport;
  } catch (error) {
    console.error('Save report error:', error);
    throw new Error('Failed to save report');
  }
};

export const getReports = async (): Promise<Report[]> => {
  try {
    const reportsData = await AsyncStorage.getItem('reports');
    return reportsData ? JSON.parse(reportsData) : [];
  } catch (error) {
    console.error('Get reports error:', error);
    return [];
  }
};

export const getReport = async (id: string): Promise<Report | null> => {
  try {
    const reports = await getReports();
    return reports.find(report => report.id === id) || null;
  } catch (error) {
    console.error('Get report error:', error);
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
    const reports = await getReports();
    const updatedReports = reports.map(report =>
      report.id === id
        ? { ...report, ...updates, updatedAt: new Date().toISOString() }
        : report
    );
    
    await AsyncStorage.setItem('reports', JSON.stringify(updatedReports));
  } catch (error) {
    console.error('Update report error:', error);
    throw new Error('Failed to update report');
  }
};

export const deleteReport = async (id: string): Promise<void> => {
  try {
    const reports = await getReports();
    const updatedReports = reports.filter(report => report.id !== id);
    await AsyncStorage.setItem('reports', JSON.stringify(updatedReports));
  } catch (error) {
    console.error('Delete report error:', error);
    throw new Error('Failed to delete report');
  }
};