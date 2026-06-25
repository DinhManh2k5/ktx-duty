import { createContext, useContext, useEffect, useState } from 'react'
import { doc, onSnapshot, collection } from 'firebase/firestore'
import { db } from '../services/firebase'
import { useAuth } from './AuthContext'

const RoomContext = createContext(null)

export function RoomProvider({ children }) {
  const { userData } = useAuth()
  const [room, setRoom] = useState(null)
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!userData?.roomCode) {
      setRoom(null)
      setMembers([])
      setLoading(false)
      return
    }
    setLoading(true)
    const unsubRoom = onSnapshot(doc(db, 'rooms', userData.roomCode), (snap) => {
      setRoom(snap.exists() ? { id: snap.id, ...snap.data() } : null)
      setLoading(false)
    })
    const unsubMembers = onSnapshot(
      collection(db, 'rooms', userData.roomCode, 'members'),
      (snap) => setMembers(snap.docs.map((d) => ({ uid: d.id, ...d.data() })))
    )
    return () => {
      unsubRoom()
      unsubMembers()
    }
  }, [userData?.roomCode])

  function memberName(uid) {
    return members.find((m) => m.uid === uid)?.fullName || 'Không rõ'
  }

  return (
    <RoomContext.Provider value={{ room, members, loading, memberName }}>
      {children}
    </RoomContext.Provider>
  )
}

export function useRoom() {
  return useContext(RoomContext)
}
