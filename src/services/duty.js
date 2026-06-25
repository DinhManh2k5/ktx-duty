import { addDoc, collection, doc, getDoc, setDoc, serverTimestamp, increment } from 'firebase/firestore'
import { db } from './firebase'
import { rotateDuty } from './room'
import { logActivity } from './log'

const TASK_LABEL = { quetNha: 'Quét nhà', thayNuoc: 'Thay nước' }
const TASK_COUNT_FIELD = { quetNha: 'quetNhaCount', thayNuoc: 'thayNuocCount' }

// Xác nhận hoàn thành công việc: xoay vòng thứ tự, lưu lịch sử, cập nhật thống kê, ghi log
export async function confirmDuty({ roomCode, task, members, actorData }) {
  const { completedUid } = await rotateDuty(roomCode, task)
  const completedMember = members.find((m) => m.uid === completedUid)
  const completedName = completedMember?.fullName || 'Không rõ'

  await addDoc(collection(db, 'rooms', roomCode, 'history'), {
    task,
    assignedUid: completedUid,
    assignedName: completedName,
    confirmedByUid: actorData.uid,
    confirmedByName: actorData.fullName,
    timestamp: serverTimestamp(),
  })

  const statsRef = doc(db, 'rooms', roomCode, 'stats', completedUid)
  const statsSnap = await getDoc(statsRef)
  if (statsSnap.exists()) {
    await setDoc(
      statsRef,
      { [TASK_COUNT_FIELD[task]]: increment(1), lastDutyDate: serverTimestamp() },
      { merge: true }
    )
  } else {
    await setDoc(statsRef, {
      quetNhaCount: task === 'quetNha' ? 1 : 0,
      thayNuocCount: task === 'thayNuoc' ? 1 : 0,
      lastDutyDate: serverTimestamp(),
    })
  }

  await logActivity(
    roomCode,
    actorData,
    `Xác nhận ${TASK_LABEL[task]}`,
    `${actorData.fullName} xác nhận ${completedName} đã hoàn thành ${TASK_LABEL[task].toLowerCase()}`
  )

  return completedName
}
