import { getAuth, deleteUser, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { getFirestore, collection, query, where, getDocs, doc, deleteDoc } from 'firebase/firestore';

export async function deleteAccountPermanently(): Promise<void> {
  const auth = getAuth();
  const user = auth.currentUser;
  if (!user) throw new Error('No authenticated user');

  const db = getFirestore();
  const uid = user.uid;

  const reportsQ = query(collection(db, 'reports'), where('userId', '==', uid));
  const reportsSnap = await getDocs(reportsQ);
  for (const d of reportsSnap.docs) {
    try { await deleteDoc(doc(db, 'reports', d.id)); } catch (e) { console.warn('Failed to delete report', d.id, e); }
  }

  const chatsCol = collection(db, 'users', uid, 'chats');
  const chatsSnap = await getDocs(chatsCol);
  for (const chatDoc of chatsSnap.docs) {
    const messagesCol = collection(db, 'users', uid, 'chats', chatDoc.id, 'messages');
    const msgsSnap = await getDocs(messagesCol);
    for (const msg of msgsSnap.docs) {
      try { await deleteDoc(doc(db, 'users', uid, 'chats', chatDoc.id, 'messages', msg.id)); } catch (e) { console.warn('Failed to delete message', msg.id, e); }
    }
    try { await deleteDoc(doc(db, 'users', uid, 'chats', chatDoc.id)); } catch (e) { console.warn('Failed to delete chat doc', chatDoc.id, e); }
  }

  try { await deleteDoc(doc(db, 'users', uid, 'settings', 'app')); } catch {}
  const ecCol = collection(db, 'users', uid, 'emergencyContacts');
  const ecSnap = await getDocs(ecCol);
  for (const c of ecSnap.docs) {
    try { await deleteDoc(doc(db, 'users', uid, 'emergencyContacts', c.id)); } catch (e) { console.warn('Failed to delete emergency contact', c.id, e); }
  }

  try { await deleteDoc(doc(db, 'users', uid)); } catch {}

  try {
    await deleteUser(user);
  } catch (err: any) {
    if (err?.code === 'auth/requires-recent-login') {
      throw new Error('REAUTH_REQUIRED');
    }
    throw err;
  }
}
