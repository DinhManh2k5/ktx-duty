import { useState } from "react";
import toast from "react-hot-toast";
import { Home, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { createRoom, joinRoom } from "../services/room";

export default function JoinOrCreateRoom() {
  const { userData, logout, refreshUserData } = useAuth();
  const [mode, setMode] = useState("join");
  const [roomCode, setRoomCode] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const code = roomCode.trim().toUpperCase();
    if (!code) return;
    if (!userData) {
      toast.error("Đang tải hồ sơ người dùng, vui lòng đợi rồi thử lại.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "create") {
        await createRoom(code, userData);
        toast.success(`Đã tạo phòng ${code}, bạn là Admin!`);
      } else {
        await joinRoom(code, userData);
        toast.success(`Đã tham gia phòng ${code}!`);
      }
      await refreshUserData();
    } catch (err) {
      toast.error(err.message || "Đã xảy ra lỗi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-primary-600 flex items-center justify-center mb-3">
            <Home className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold text-center">
            Bạn chưa thuộc phòng nào
          </h1>
          <p className="text-gray-500 text-sm mt-1 text-center">
            Tạo phòng mới hoặc tham gia bằng mã phòng
          </p>
        </div>

        <div className="flex bg-gray-100 dark:bg-gray-800 rounded-xl p-1 mb-5">
          <button
            onClick={() => setMode("join")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium ${mode === "join" ? "bg-white dark:bg-gray-700 shadow" : "text-gray-500"}`}
          >
            Tham gia phòng
          </button>
          <button
            onClick={() => setMode("create")}
            className={`flex-1 py-2 rounded-lg text-sm font-medium ${mode === "create" ? "bg-white dark:bg-gray-700 shadow" : "text-gray-500"}`}
          >
            Tạo phòng mới
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required
            placeholder="Mã phòng, vd: KTXA101"
            value={roomCode}
            onChange={(e) => setRoomCode(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500 uppercase"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-medium disabled:opacity-60"
          >
            {loading
              ? "Đang xử lý..."
              : mode === "create"
                ? "Tạo phòng"
                : "Tham gia"}
          </button>
        </form>

        <button
          onClick={logout}
          className="w-full mt-4 py-2.5 rounded-xl text-sm font-medium text-red-600 flex items-center justify-center gap-2 hover:bg-red-50 dark:hover:bg-red-500/10"
        >
          <LogOut size={16} /> Đăng xuất
        </button>
      </div>
    </div>
  );
}
