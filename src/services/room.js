import {
  doc, getDoc, setDoc, updateDoc, deleteDoc, collection,
  getDocs, runTransaction, serverTimestamp, arrayRemove, arrayUnion,
} from 'firebase/firestore'
import { db } from './firebase'
import { logActivity } from './log'

// Tạo phòng mới -> người tạo trở thành Admin
export async function createRoom(roomCode, userData) {
  const roomRef = doc(db, 'rooms', roomCode)
  const existing = await getDoc(roomRef)
  if (existing.exists()) throw new Error('Mã phòng đã tồn tại, vui lòng chọn mã khác.')

  await setDoc(roomRef, {
    name: roomCode,
    adminUid: userData.uid,
    createdAt: serverTimestamp(),
    dutyOrder: { quetNha: [userData.uid], thayNuoc: [userData.uid] },
  })
  await setDoc(doc(db, 'rooms', roomCode, 'members', userData.uid), {
    fullName: userData.fullName,
    studentId: userData.studentId,
    email: userData.email,
    joinedAt: serverTimestamp(),
  })
  await updateDoc(doc(db, 'users', userData.uid), { roomCode, role: 'admin' })
  await logActivity(roomCode, userData, 'Tạo phòng', `Đã tạo phòng ${roomCode}`)
}

// Tham gia phòng bằng mã
export async function joinRoom(roomCode, userData) {
  const roomRef = doc(db, 'rooms', roomCode)
  const roomSnap = await getDoc(roomRef)
  if (!roomSnap.exists()) throw new Error('Không tìm thấy phòng với mã này.')

  await setDoc(doc(db, 'rooms', roomCode, 'members', userData.uid), {
    fullName: userData.fullName,
    studentId: userData.studentId,
    email: userData.email,
    joinedAt: serverTimestamp(),
  })
  await updateDoc(roomRef, {
    'dutyOrder.quetNha': arrayUnion(userData.uid),
    'dutyOrder.thayNuoc': arrayUnion(userData.uid),
  })
  await updateDoc(doc(db, 'users', userData.uid), { roomCode, role: 'member' })
  await logActivity(roomCode, userData, 'Tham gia phòng', `${userData.fullName} đã tham gia phòng`)
}

export async function getRoom(roomCode) {
  const snap = await getDoc(doc(db, 'rooms', roomCode))
  return snap.exists() ? snap.data() : null
}

export async function getMembers(roomCode) {
  const snap = await getDocs(collection(db, 'rooms', roomCode, 'members'))
  return snap.docs.map((d) => ({ uid: d.id, ...d.data() }))
}

// Admin xóa thành viên: xóa khỏi members + khỏi cả 2 hàng đợi dutyOrder
export async function removeMember(roomCode, targetUid, actorData) {
  await deleteDoc(doc(db, 'rooms', roomCode, 'members', targetUid))
  await updateDoc(doc(db, 'rooms', roomCode), {
    'dutyOrder.quetNha': arrayRemove(targetUid),
    'dutyOrder.thayNuoc': arrayRemove(targetUid),
  })
  await updateDoc(doc(db, 'users', targetUid), { roomCode: null, role: null })
  await logActivity(roomCode, actorData, 'Xóa thành viên', `Đã xóa một thành viên khỏi phòng`)
}

// Admin sắp xếp lại thứ tự trực cho 1 trong 2 công việc
export async function updateDutyOrder(roomCode, task, newOrderUids, actorData) {
  await updateDoc(doc(db, 'rooms', roomCode), {
    [`dutyOrder.${task}`]: newOrderUids,
  })
  const label = task === 'quetNha' ? 'quét nhà' : 'thay nước'
  await logActivity(roomCode, actorData, 'Đổi thứ tự trực', `Đã đổi thứ tự trực ${label}`)
}

// Xoay vòng: lấy người đầu danh sách, đưa xuống cuối -> transaction để tránh xung đột
export async function rotateDuty(roomCode, task) {
  const roomRef = doc(db, 'rooms', roomCode)
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(roomRef)
    if (!snap.exists()) throw new Error('Phòng không tồn tại')
    const order = snap.data().dutyOrder?.[task] || []
    if (order.length === 0) throw new Error('Danh sách trực trống')
    const [first, ...rest] = order
    const newOrder = [...rest, first]
    tx.update(roomRef, { [`dutyOrder.${task}`]: newOrder })
    return { completedUid: first, newOrder }
  })
}
