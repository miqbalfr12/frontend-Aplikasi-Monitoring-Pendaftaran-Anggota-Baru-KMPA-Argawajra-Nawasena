import {useState} from "react";
import {useNavigate, Link} from "react-router-dom";
import toast from "react-hot-toast";
import api from "../utils/api";

export default function Register() {
 const [fullName, setFullName] = useState("");
 const [email, setEmail] = useState("");
 const [password, setPassword] = useState("");
 const [error, setError] = useState("");
 const navigate = useNavigate();

 const handleRegister = async (e) => {
  e.preventDefault();
  try {
   await api.post("/auth/register", {email, password, full_name: fullName});
   toast.success("Registrasi berhasil! Silakan login.");
   navigate("/login");
  } catch (err) {
   setError(err.response?.data?.message || "Registrasi gagal");
  }
 };

 return (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
   <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md border border-slate-100">
    <div className="text-center mb-8">
     <img src="/logo_kmpa.png" alt="Logo KMPA AWN" className="w-20 h-20 mx-auto mb-4 object-contain drop-shadow-sm" />
     <h2 className="text-3xl font-extrabold text-emerald-800">
      Daftar Akun Baru
     </h2>
     <p className="text-slate-500 mt-2 text-sm">
      Bergabunglah dengan KMPA Argawajra Nawasena
     </p>
    </div>

    {error && (
     <div className="bg-rose-50 text-rose-600 p-3 rounded-lg mb-6 text-sm font-medium text-center border border-rose-100">
      {error}
     </div>
    )}

    <form
     onSubmit={handleRegister}
     className="space-y-5">
     <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1">
       Nama Lengkap
      </label>
      <input
       type="text"
       value={fullName}
       onChange={(e) => setFullName(e.target.value)}
       className="w-full border-slate-200 border p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
       placeholder="Masukkan nama lengkap Anda"
       required
      />
     </div>
     <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1">
       Email
      </label>
      <input
       type="email"
       value={email}
       onChange={(e) => setEmail(e.target.value)}
       className="w-full border-slate-200 border p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
       placeholder="Masukkan email valid"
       required
      />
     </div>
     <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1">
       Password
      </label>
      <input
       type="password"
       value={password}
       onChange={(e) => setPassword(e.target.value)}
       className="w-full border-slate-200 border p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
       placeholder="Buat password yang kuat"
       required
      />
     </div>
     <button
      type="submit"
      className="w-full bg-emerald-600 text-white p-3 rounded-xl hover:bg-emerald-700 transition-colors font-bold shadow-md shadow-emerald-200">
      Daftar Sekarang
     </button>
    </form>
    <p className="mt-8 text-center text-sm text-slate-600">
     Sudah punya akun?{" "}
     <Link
      to="/login"
      className="text-emerald-600 font-bold hover:underline">
      Masuk di sini
     </Link>
    </p>
   </div>
  </div>
 );
}
