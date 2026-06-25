import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { RoomProvider } from "../context/RoomContext";
import Loading from "./Loading";
import JoinOrCreateRoom from "../pages/JoinOrCreateRoom";
import RepairProfile from "./RepairProfile";

export default function ProtectedRoute({ children }) {
  const { currentUser, userData, loading, userDataLoading } = useAuth();

  if (loading || userDataLoading) return <Loading full />;
  if (!currentUser) return <Navigate to="/login" replace />;

  // Đã đăng nhập nhưng không có document Firestore -> tạo lại hồ sơ
  if (!userData) return <RepairProfile />;

  // Có hồ sơ nhưng chưa có phòng
  if (!userData.roomCode) return <JoinOrCreateRoom />;

  return <RoomProvider>{children}</RoomProvider>;
}
