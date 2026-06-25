import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { UserCircle, LogOut } from "lucide-react";
import toast from "react-hot-toast";

// Hiển thị khi user đã đăng nhập nhưng document Firestore chưa tồn tại
// (thường do đăng ký lần đầu trước khi rules được deploy)
export default function RepairProfile() {
  const { currentUser, completeGoogleProfile, logout, refreshUserData } =
    useAuth();
  const [fullName, setFullName] = useState(currentUser?.displayName || "");
  const [studentId, setStudentId] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!fullName.trim() || !studentId.trim()) {
      toast.error("Vui lòng điền đầy đủ thông tin.");
      return;
    }
    setLoading(true);
    try {
      await completeGoogleProfile({
        uid: currentUser.uid,
        fullName: fullName.trim(),
        studentId: studentId.trim(),
        email: currentUser.email,
        photoURL: currentUser.photoURL || "",
      });
      await refreshUserData();
      toast.success("Đã khôi phục hồ sơ thành công!");
    } catch (err) {
      toast.error("Lỗi: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center mb-3">
            <UserCircle className="text-amber-600" size={24} />
          </div>
          <h1 className="text-xl font-bold text-center">Hoàn tất hồ sơ</h1>
          <p className="text-gray-500 text-sm mt-1 text-center">
            Tài khoản của bạn cần bổ sung thông tin để tiếp tục.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-gray-500 mb-1 block">
              Email (không thể đổi)
            </label>
            <input
              disabled
              value={currentUser?.email || ""}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-400 text-sm"
            />
          </div>
          <input
            required
            placeholder="Họ và tên"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <input
            required
            placeholder="Mã sinh viên"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-medium disabled:opacity-60"
          >
            {loading ? "Đang lưu..." : "Xác nhận & Tiếp tục"}
          </button>
        </form>

        <button
          onClick={logout}
          className="w-full mt-3 py-2.5 rounded-xl text-sm font-medium text-red-600 flex items-center justify-center gap-2 hover:bg-red-50 dark:hover:bg-red-500/10"
        >
          <LogOut size={16} /> Đăng xuất
        </button>
      </div>
    </div>
  );
}
