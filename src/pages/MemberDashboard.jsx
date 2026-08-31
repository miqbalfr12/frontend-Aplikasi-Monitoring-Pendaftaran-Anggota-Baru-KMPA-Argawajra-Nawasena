import {useState, useEffect} from "react";
import {useNavigate} from "react-router-dom";
import toast from "react-hot-toast";
import api, {API_BASE_URL} from "../utils/api";

export default function MemberDashboard() {
 const [profile, setProfile] = useState(null);
 const [stages, setStages] = useState([]);
 const [tasks, setTasks] = useState([]);
 const [submissions, setSubmissions] = useState([]);
 const [file, setFile] = useState(null);
 const [uploadingTask, setUploadingTask] = useState(null);

 const [isEditingProfile, setIsEditingProfile] = useState(false);
 const [profileForm, setProfileForm] = useState({
  full_name: "",
  nim: "",
  phone_number: "",
  address: "",
 });

 const [activeTab, setActiveTab] = useState("dashboard");

 const navigate = useNavigate();

 useEffect(() => {
  fetchData();
 }, []);

 const fetchData = async () => {
  try {
   const [profileRes, tasksRes] = await Promise.all([
    api.get("/member/profile"),
    api.get("/member/tasks"),
   ]);
   setProfile(profileRes.data.biodata);
   setStages(profileRes.data.stages);
   setTasks(tasksRes.data.tasks);
   setSubmissions(tasksRes.data.submissions);

   setProfileForm({
    full_name: profileRes.data.biodata?.full_name || "",
    nim: profileRes.data.biodata?.nim || "",
    phone_number: profileRes.data.biodata?.phone_number || "",
    address: profileRes.data.biodata?.address || "",
   });
  } catch (err) {
   if (err.response?.status === 401 || err.response?.status === 403)
    navigate("/login");
  }
 };

 const handleUpdateProfile = async (e) => {
  e.preventDefault();
  try {
   await api.put("/member/profile", profileForm);
   toast.success("Biodata berhasil diperbarui");
   setIsEditingProfile(false);
   fetchData();
  } catch (err) {
   toast.error("Gagal memperbarui biodata");
  }
 };

 const handleUpload = async (taskId) => {
  if (!file) return toast.error("Pilih file terlebih dahulu");
  const formData = new FormData();
  formData.append("file", file);
  formData.append("task_id", taskId);

  try {
   setUploadingTask(taskId);
   await api.post("/member/tasks/upload", formData, {
    headers: {"Content-Type": "multipart/form-data"},
   });
   toast.success("Tugas berhasil diunggah");
   setFile(null);
   fetchData();
  } catch (err) {
   toast.error("Gagal mengunggah tugas");
  } finally {
   setUploadingTask(null);
  }
 };

 const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  navigate("/login");
 };

 const formatTime = (c, u) => {
  const cD = new Date(c).toLocaleString("id-ID", {
   day: "numeric",
   month: "short",
   year: "numeric",
   hour: "2-digit",
   minute: "2-digit",
  });
  const uD = new Date(u).toLocaleString("id-ID", {
   day: "numeric",
   month: "short",
   year: "numeric",
   hour: "2-digit",
   minute: "2-digit",
  });
  if (cD === uD) return <span>Ditambahkan: {cD}</span>;
  return (
   <div className="flex flex-col">
    <span>Ditambahkan: {cD}</span>
    <span>Diupdate: {uD}</span>
   </div>
  );
 };

 if (!profile)
  return (
   <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 font-medium">
    Memuat data...
   </div>
  );

 // Filter pending tasks for dashboard
 const pendingTasks = tasks.filter((t) => {
  const sub = submissions.find((s) => s.task_id === t.id);
  return !sub || sub.status === "PENDING" || sub.status === "REJECTED";
 });

 return (
  <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
   <aside className="w-64 bg-emerald-800 text-white flex flex-col shadow-xl z-20 shrink-0 hidden md:flex">
    <div className="p-6 flex items-center gap-3 border-b border-emerald-700/50">
     <img
      src="/logo_kmpa.png"
      alt="Logo"
      className="w-10 h-10 object-contain bg-white rounded-full p-1"
     />
     <h1 className="font-extrabold text-lg tracking-wide">KMPA AWN</h1>
    </div>
    <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1 custom-scrollbar">
     <p className="px-3 text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-2">
      Menu Utama
     </p>
     <button
      onClick={() => setActiveTab("dashboard")}
      className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${activeTab === "dashboard" ? "bg-emerald-600 text-white shadow-sm" : "text-emerald-100 hover:bg-emerald-700"}`}>
      Dashboard
     </button>
     <button
      onClick={() => setActiveTab("profile")}
      className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${activeTab === "profile" ? "bg-emerald-600 text-white shadow-sm" : "text-emerald-100 hover:bg-emerald-700"}`}>
      Profil Saya
     </button>

     <div className="mt-6 mb-2">
      <p className="px-3 text-[10px] font-bold text-emerald-300 uppercase tracking-wider">
       Tahapan Saya
      </p>
     </div>
     {stages.length === 0 ? (
      <p className="px-4 py-2 text-xs text-emerald-400 italic">
       Belum ada tahapan
      </p>
     ) : (
      stages.map((s) => (
       <button
        key={s.id}
        onClick={() => setActiveTab("stage_" + s.stage_id)}
        className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${activeTab === "stage_" + s.stage_id ? "bg-emerald-600 text-white shadow-sm" : "text-emerald-100 hover:bg-emerald-700"}`}>
        {s.Stage?.name}
       </button>
      ))
     )}
    </div>
    <div className="p-4 border-t border-emerald-700/50">
     <button
      onClick={logout}
      className="w-full bg-white text-emerald-800 px-4 py-2.5 rounded-lg hover:bg-gray-400 transition-colors font-bold text-sm shadow-sm">
      Logout
     </button>
    </div>
   </aside>

   <main className="flex-1 overflow-y-auto custom-scrollbar flex flex-col relative">
    <div className="sticky top-0 z-10 md:hidden flex flex-col w-full">
     <nav className="bg-white p-4 px-6 flex justify-between items-center shadow-sm">
     <div className="flex items-center gap-3">
      <img
       src="/logo_kmpa.png"
       alt="Logo"
       className="w-8 h-8 object-contain bg-slate-100 rounded-full p-1"
      />
      <h1 className="font-bold text-lg tracking-wide">KMPA AWN</h1>
     </div>
     <button
      onClick={logout}
      className="bg-white text-emerald-800 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors font-medium text-sm shadow-sm">
      Logout
     </button>
    </nav>

    {/* Mobile Tab Nav */}
    <div className="bg-white p-2 flex overflow-x-auto gap-2 shadow-sm border-b border-slate-100 hide-scrollbar">
     <button
      onClick={() => setActiveTab("dashboard")}
      className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold ${activeTab === "dashboard" ? "bg-emerald-100 text-emerald-700" : "bg-slate-50 text-slate-600"}`}>
      Dashboard
     </button>
     <button
      onClick={() => setActiveTab("profile")}
      className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold ${activeTab === "profile" ? "bg-emerald-100 text-emerald-700" : "bg-slate-50 text-slate-600"}`}>
      Profil
     </button>
     {stages.map((s) => (
      <button
       key={s.id}
       onClick={() => setActiveTab("stage_" + s.stage_id)}
       className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold ${activeTab === "stage_" + s.stage_id ? "bg-emerald-100 text-emerald-700" : "bg-slate-50 text-slate-600"}`}>
       {s.Stage?.name}
      </button>
     ))}
    </div>

    </div>

    <div className="p-6 max-w-5xl mx-auto w-full">
     {activeTab === "dashboard" &&
      (() => {
       const approved = submissions.filter(
        (s) => s.status === "APPROVED",
       ).length;
       const rejected = submissions.filter(
        (s) => s.status === "REJECTED",
       ).length;
       const pending = submissions.filter((s) => s.status === "PENDING").length;
       const unsubmitted = tasks.length - submissions.length;

       return (
        <div className="space-y-6">
         <h2 className="text-2xl font-bold text-slate-800">
          Dashboard Statistik
         </h2>

         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center">
           <span className="text-3xl font-black text-slate-800">
            {tasks.length}
           </span>
           <span className="text-[10px] font-bold text-slate-500 uppercase mt-1">
            Total Tugas Anda
           </span>
          </div>
          <div className="bg-emerald-50 p-5 rounded-2xl shadow-sm border border-emerald-100 flex flex-col items-center justify-center text-center">
           <span className="text-3xl font-black text-emerald-600">
            {approved}
           </span>
           <span className="text-[10px] font-bold text-emerald-700 uppercase mt-1">
            Disetujui
           </span>
          </div>
          <div className="bg-amber-50 p-5 rounded-2xl shadow-sm border border-amber-100 flex flex-col items-center justify-center text-center">
           <span className="text-3xl font-black text-amber-600">
            {pending + unsubmitted}
           </span>
           <span className="text-[10px] font-bold text-amber-700 uppercase mt-1">
            Belum / Menunggu
           </span>
          </div>
          <div className="bg-rose-50 p-5 rounded-2xl shadow-sm border border-rose-100 flex flex-col items-center justify-center text-center">
           <span className="text-3xl font-black text-rose-600">{rejected}</span>
           <span className="text-[10px] font-bold text-rose-700 uppercase mt-1">
            Ditolak / Perbaikan
           </span>
          </div>
         </div>

         <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">
           Tugas Menunggu Validasi & Belum Dikerjakan
          </h3>
          {pendingTasks.length === 0 ? (
           <p className="text-slate-500 italic">
            Tidak ada tugas yang menunggu saat ini.
           </p>
          ) : (
           <div className="space-y-4">
            {pendingTasks.map((task) => {
             const submission = submissions.find(
              (sub) => sub.task_id === task.id,
             );
             return (
              <div
               key={task.id}
               className="border border-slate-200 p-4 rounded-xl flex justify-between items-center bg-slate-50">
               <div>
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded uppercase font-bold">
                 {task.Stage?.name}
                </span>
                <h4 className="font-bold text-slate-800 mt-1">{task.title}</h4>
                {submission ? (
                 <p
                  className={`text-xs font-bold mt-2 ${submission.status === "REJECTED" ? "text-rose-600" : "text-amber-600"}`}>
                  Status: {submission.status}
                 </p>
                ) : (
                 <p className="text-xs text-slate-500 mt-2 font-semibold">
                  Belum dikumpulkan
                 </p>
                )}
               </div>
               <button
                onClick={() => setActiveTab("stage_" + task.stage_id)}
                className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-emerald-700 transition-colors">
                Kerjakan
               </button>
              </div>
             );
            })}
           </div>
          )}
         </div>

         {/* RIWAYAT TAHAPAN */}
         <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 mt-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
           <svg
            className="w-5 h-5 text-emerald-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
             strokeLinecap="round"
             strokeLinejoin="round"
             strokeWidth="2"
             d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
           </svg>
           Riwayat Tahapan
          </h3>
          <div className="relative border-l-2 border-slate-100 ml-2 space-y-4">
           {stages.length === 0 ? (
            <p className="text-slate-500 italic pl-6">
             Belum ada riwayat tahapan.
            </p>
           ) : (
            stages.map((s, index) => (
             <div
              key={s.id}
              className="relative pl-6">
              {/* Dot */}
              <span
               className={`absolute -left-[9px] top-4 w-4 h-4 rounded-full border-[3px] border-white ring-1 ${
                s.status === "PASSED"
                 ? "bg-emerald-500 ring-emerald-200"
                 : "bg-slate-300 ring-slate-100"
               }`}></span>

              {/* Card */}
              <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
               <div className="flex justify-between items-start">
                <div>
                 <h4 className="font-bold text-slate-800 text-sm">
                  {s.Stage?.name}
                 </h4>
                 <p className="text-xs text-slate-500 mt-1">
                  {s.Stage?.description || s.Stage?.name}
                 </p>
                 <div className="mt-3 text-[10px] font-medium text-slate-400">
                  {s.createdAt === s.updatedAt ? (
                   <span>
                    Ditambahkan:{" "}
                    {new Date(s.createdAt).toLocaleString("id-ID", {
                     day: "numeric",
                     month: "short",
                     year: "numeric",
                     hour: "2-digit",
                     minute: "2-digit",
                    })}
                   </span>
                  ) : (
                   <div className="flex flex-col gap-0.5">
                    <span>
                     Ditambahkan:{" "}
                     {new Date(s.createdAt).toLocaleString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                     })}
                    </span>
                    <span className="text-emerald-600/80">
                     Diupdate:{" "}
                     {new Date(s.updatedAt).toLocaleString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                     })}
                    </span>
                   </div>
                  )}
                 </div>
                </div>
                <span
                 className={`px-3 py-1 text-[10px] font-bold rounded-full border ${
                  s.status === "PASSED"
                   ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                   : s.status === "ONGOING"
                     ? "bg-amber-50 text-amber-600 border-amber-200"
                     : "bg-slate-50 text-slate-600 border-slate-200"
                 }`}>
                 {s.status}
                </span>
               </div>
              </div>
             </div>
            ))
           )}
          </div>
         </div>
        </div>
       );
      })()}

     {activeTab === "profile" && (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 col-span-1 h-fit">
       <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-slate-800">Biodata Diri</h2>
        {!isEditingProfile && (
         <button
          onClick={() => setIsEditingProfile(true)}
          className="text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-full transition-colors">
          Edit
         </button>
        )}
       </div>

       {isEditingProfile ? (
        <form
         onSubmit={handleUpdateProfile}
         className="space-y-4">
         <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
           Nama Lengkap
          </label>
          <input
           type="text"
           value={profileForm.full_name}
           onChange={(e) =>
            setProfileForm({...profileForm, full_name: e.target.value})
           }
           className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
           placeholder="Masukkan nama..."
           required
          />
         </div>
         <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
           NIM
          </label>
          <input
           type="text"
           value={profileForm.nim}
           onChange={(e) =>
            setProfileForm({...profileForm, nim: e.target.value})
           }
           className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
           placeholder="Nomor Induk Mahasiswa"
          />
         </div>
         <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
           No. HP
          </label>
          <input
           type="text"
           value={profileForm.phone_number}
           onChange={(e) =>
            setProfileForm({...profileForm, phone_number: e.target.value})
           }
           className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500"
           placeholder="08xxxxxxxx"
          />
         </div>
         <div>
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">
           Alamat
          </label>
          <textarea
           value={profileForm.address}
           onChange={(e) =>
            setProfileForm({...profileForm, address: e.target.value})
           }
           className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 min-h-[80px]"
           placeholder="Alamat domisili saat ini"></textarea>
         </div>
         <div className="flex gap-2 pt-2">
          <button
           type="submit"
           className="flex-1 bg-emerald-600 text-white px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm hover:bg-emerald-700 transition-colors">
           Simpan
          </button>
          <button
           type="button"
           onClick={() => setIsEditingProfile(false)}
           className="bg-slate-100 text-slate-600 px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-slate-200 transition-colors">
           Batal
          </button>
         </div>
        </form>
       ) : (
        <div className="space-y-5">
         <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-0.5">
           Nama Lengkap
          </p>
          <p className="font-medium text-slate-800 text-[15px]">
           {profile.full_name || "-"}
          </p>
         </div>
         <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-0.5">
           NIM
          </p>
          <p className="font-medium text-slate-800 text-[15px]">
           {profile.nim || "-"}
          </p>
         </div>
         <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-0.5">
           No. HP
          </p>
          <p className="font-medium text-slate-800 text-[15px]">
           {profile.phone_number || "-"}
          </p>
         </div>
         <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-0.5">
           Alamat
          </p>
          <p className="font-medium text-slate-800 text-[15px] leading-relaxed">
           {profile.address || "-"}
          </p>
         </div>
        </div>
       )}
      </div>
     )}

     {activeTab.startsWith("stage_") &&
      (() => {
       const stageId = activeTab.split("_")[1];
       const stageData = stages.find((s) => s.stage_id == stageId);
       const stageTasks = tasks.filter((t) => t.stage_id == stageId);

       if (!stageData) return null;

       return (
        <div className="space-y-6">
         <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-start mb-4">
           <div>
            <h2 className="text-2xl font-bold text-slate-800">
             {stageData.Stage?.name}
            </h2>
            {stageData.Stage?.description && (
             <p className="text-slate-500 mt-2">
              {stageData.Stage.description}
             </p>
            )}
           </div>
           <span
            className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${stageData.status === "PASSED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : stageData.status === "FAILED" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
            Status Tahapan: {stageData.status}
           </span>
          </div>
          {stageData.notes && (
           <div className="mt-3 bg-amber-50 border-l-4 border-amber-400 p-3 text-sm text-amber-800 rounded-r-lg">
            Catatan Admin: {stageData.notes}
           </div>
          )}
         </div>

         <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
           <svg
            className="w-6 h-6 text-emerald-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
             strokeLinecap="round"
             strokeLinejoin="round"
             strokeWidth="2"
             d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path>
           </svg>{" "}
           Daftar Tugas {stageData.Stage?.name}
          </h3>

          <div className="space-y-5">
           {stageTasks.length === 0 ? (
            <div className="text-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
             <p className="text-slate-600 font-medium text-lg">
              Tidak ada tugas untuk tahapan ini.
             </p>
            </div>
           ) : (
            stageTasks.map((task) => {
             const submission = submissions.find(
              (sub) => sub.task_id === task.id,
             );
             return (
              <div
               key={task.id}
               className="border border-slate-200 p-5 rounded-xl bg-white hover:border-emerald-200 transition-colors shadow-sm">
               <h4 className="text-lg font-bold text-slate-800">
                {task.title}
               </h4>
               <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                {task.description}
               </p>

               {task.attachment_url && (
                <a
                 href={`${API_BASE_URL}${task.attachment_url}`}
                 target="_blank"
                 rel="noreferrer"
                 className="mt-3 text-xs bg-slate-50 text-slate-700 px-3 py-2 rounded-lg inline-flex items-center gap-2 border border-slate-200 font-semibold hover:bg-slate-100 transition-colors">
                 <svg
                  className="w-4 h-4 text-emerald-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24">
                  <path
                   strokeLinecap="round"
                   strokeLinejoin="round"
                   strokeWidth="2"
                   d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path>
                 </svg>
                 Download Format/Template Tugas
                </a>
               )}

               <div className="mt-5 pt-5 border-t border-slate-100">
                {submission && submission.status !== "REJECTED" ? (
                 <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between">
                  <div>
                   <p className="text-xs text-slate-500 font-medium mb-1">
                    Status Pengumpulan
                   </p>
                   <span
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${submission.status === "APPROVED" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : "bg-amber-100 text-amber-700 border-amber-200"}`}>
                    {submission.status}
                   </span>
                  </div>
                  <a
                   href={`${API_BASE_URL}${submission.file_url}`}
                   target="_blank"
                   rel="noreferrer"
                   className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 underline">
                   Lihat File Anda
                  </a>
                 </div>
                ) : (
                 <div>
                  {submission && submission.status === "REJECTED" && (
                   <div className="mb-4 bg-rose-50 border border-rose-100 p-4 rounded-xl text-rose-800">
                    <p className="font-bold flex items-center gap-2">
                     <svg
                      className="w-5 h-5"
                      fill="currentColor"
                      viewBox="0 0 20 20">
                      <path
                       fillRule="evenodd"
                       d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                       clipRule="evenodd"></path>
                     </svg>{" "}
                     Tugas Ditolak (REJECTED)
                    </p>
                    {submission.admin_notes && (
                     <p className="mt-2 text-sm bg-rose-100/50 p-2 rounded-lg">
                      Catatan Admin:{" "}
                      <span className="font-medium">
                       {submission.admin_notes}
                      </span>
                     </p>
                    )}
                    <p className="mt-2 text-sm">
                     Silakan perbaiki dan unggah ulang file di bawah ini.
                    </p>
                   </div>
                  )}
                  <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-200">
                   <input
                    type="file"
                    onChange={(e) => setFile(e.target.files[0])}
                    className="text-sm p-2 w-full text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                   />
                   <button
                    onClick={() => handleUpload(task.id)}
                    disabled={uploadingTask === task.id || !file}
                    className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg hover:bg-emerald-700 text-sm font-bold disabled:opacity-50 w-full sm:w-auto cursor-pointer shadow-sm whitespace-nowrap transition-colors">
                    {uploadingTask === task.id
                     ? "Mengunggah..."
                     : submission
                       ? "Unggah Ulang"
                       : "Kirim Tugas"}
                   </button>
                  </div>
                 </div>
                )}
               </div>
              </div>
             );
            })
           )}
          </div>
         </div>

         {/* RIWAYAT TAHAPAN */}
         <div className="bg-white hidden p-6 rounded-2xl shadow-sm border border-slate-100 mt-6">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
           <svg
            className="w-5 h-5 text-emerald-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
             strokeLinecap="round"
             strokeLinejoin="round"
             strokeWidth="2"
             d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
           </svg>
           Riwayat Tahapan
          </h3>
          <div className="relative border-l-2 border-slate-100 ml-2 space-y-4">
           {stages.length === 0 ? (
            <p className="text-slate-500 italic pl-6">
             Belum ada riwayat tahapan.
            </p>
           ) : (
            stages.map((s, index) => (
             <div
              key={s.id}
              className="relative pl-6">
              {/* Dot */}
              <span
               className={`absolute -left-[9px] top-4 w-4 h-4 rounded-full border-[3px] border-white ring-1 ${
                s.status === "PASSED"
                 ? "bg-emerald-500 ring-emerald-200"
                 : "bg-slate-300 ring-slate-100"
               }`}></span>

              {/* Card */}
              <div className="bg-white border border-slate-100 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
               <div className="flex justify-between items-start">
                <div>
                 <h4 className="font-bold text-slate-800 text-sm">
                  {s.Stage?.name}
                 </h4>
                 <p className="text-xs text-slate-500 mt-1">
                  {s.Stage?.description || s.Stage?.name}
                 </p>
                 <div className="mt-3 text-[10px] font-medium text-slate-400">
                  {s.createdAt === s.updatedAt ? (
                   <span>
                    Ditambahkan:{" "}
                    {new Date(s.createdAt).toLocaleString("id-ID", {
                     day: "numeric",
                     month: "short",
                     year: "numeric",
                     hour: "2-digit",
                     minute: "2-digit",
                    })}
                   </span>
                  ) : (
                   <div className="flex flex-col gap-0.5">
                    <span>
                     Ditambahkan:{" "}
                     {new Date(s.createdAt).toLocaleString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                     })}
                    </span>
                    <span className="text-emerald-600/80">
                     Diupdate:{" "}
                     {new Date(s.updatedAt).toLocaleString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                     })}
                    </span>
                   </div>
                  )}
                 </div>
                </div>
                <span
                 className={`px-3 py-1 text-[10px] font-bold rounded-full border ${
                  s.status === "PASSED"
                   ? "bg-emerald-50 text-emerald-600 border-emerald-200"
                   : s.status === "ONGOING"
                     ? "bg-amber-50 text-amber-600 border-amber-200"
                     : "bg-slate-50 text-slate-600 border-slate-200"
                 }`}>
                 {s.status}
                </span>
               </div>
              </div>
             </div>
            ))
           )}
          </div>
         </div>
        </div>
       );
      })()}
    </div>
   </main>
  </div>
 );
}
