import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from './firebase'

export async function logActivity(roomCode, actorData, action, detail) {
  await addDoc(collection(db, 'rooms', roomCode, 'activity_logs'), {
    actorUid: actorData.uid,
    actorName: actorData.fullName,
    action,
    detail,
    timestamp: serverTimestamp(),
  })
}
