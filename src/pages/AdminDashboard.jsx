import {useState, useEffect} from "react";
import {useNavigate} from "react-router-dom";
import toast from "react-hot-toast";
import api, {API_BASE_URL} from "../utils/api";

export default function AdminDashboard() {
 const [members, setMembers] = useState([]);
 const [submissions, setSubmissions] = useState([]);
 const [stages, setStages] = useState([]);
 const [tasks, setTasks] = useState([]);

 const [activeTab, setActiveTab] = useState("dashboard");
 const [isReorderingStages, setIsReorderingStages] = useState(false);
 const [draggedStageIdx, setDraggedStageIdx] = useState(null);
 const [isReorderingTasks, setIsReorderingTasks] = useState(false);
 const [draggedTaskIdx, setDraggedTaskIdx] = useState(null);

 const [stageForm, setStageForm] = useState({
  id: null,
  name: "",
  order_num: "",
  description: "",
 });
 const [taskForm, setTaskForm] = useState({
  id: null,
  stage_id: "",
  title: "",
  description: "",
 });
 const [taskFile, setTaskFile] = useState(null);

 const [editingMemberStage, setEditingMemberStage] = useState(null);
 const [memberStageForm, setMemberStageForm] = useState({
  stage_id: "",
  status: "ONGOING",
  notes: "",
 });

 const [viewingMember, setViewingMember] = useState(null);
 const [validationModal, setValidationModal] = useState({
  isOpen: false,
  subId: null,
  status: "",
  notes: "",
 });
 const [searchMember, setSearchMember] = useState("");

 const navigate = useNavigate();

 useEffect(() => {
  fetchData();
 }, []);


 // --- Drag and Drop for Stages ---
 const handleStageDragStart = (e, index) => {
  setDraggedStageIdx(index);
  e.dataTransfer.effectAllowed = "move";
 };
 const handleStageDragEnter = (e, index) => {
  if (draggedStageIdx === null || draggedStageIdx === index) return;
  const newStages = [...stages];
  const draggedItem = newStages[draggedStageIdx];
  newStages.splice(draggedStageIdx, 1);
  newStages.splice(index, 0, draggedItem);
  setDraggedStageIdx(index);
  setStages(newStages);
 };
 const handleSaveStageOrder = async () => {
  try {
   const items = stages.map((s, idx) => ({ id: s.id, order_num: idx + 1 }));
   await api.put("/admin/stages/reorder", { items });
   toast.success("Urutan tahapan berhasil disimpan");
   setIsReorderingStages(false);
   fetchData();
  } catch (err) {
   toast.error("Gagal menyimpan urutan tahapan");
  }
 };

 // --- Drag and Drop for Tasks ---
 const handleTaskDragStart = (e, index) => {
  setDraggedTaskIdx(index);
  e.dataTransfer.effectAllowed = "move";
 };
 const handleTaskDragEnter = (e, index) => {
  if (draggedTaskIdx === null || draggedTaskIdx === index) return;
  const newTasks = [...tasks];
  const draggedItem = newTasks[draggedTaskIdx];
  newTasks.splice(draggedTaskIdx, 1);
  newTasks.splice(index, 0, draggedItem);
  setDraggedTaskIdx(index);
  setTasks(newTasks);
 };
 const handleSaveTaskOrder = async () => {
  try {
   const items = tasks.map((t, idx) => ({ id: t.id, order_num: idx + 1 }));
   await api.put("/admin/tasks/reorder", { items });
   toast.success("Urutan tugas berhasil disimpan");
   setIsReorderingTasks(false);
   fetchData();
  } catch (err) {
   toast.error("Gagal menyimpan urutan tugas");
  }
 };

 const fetchData = async () => {
  try {
   const [membersRes, subsRes, stagesRes, tasksRes] = await Promise.all([
    api.get("/admin/members"),
    api.get("/admin/submissions"),
    api.get("/admin/stages"),
    api.get("/admin/tasks"),
   ]);
   setMembers(membersRes.data);
   setSubmissions(subsRes.data);
   setStages(stagesRes.data);
   setTasks(tasksRes.data);
  } catch (err) {
   if (err.response?.status === 401 || err.response?.status === 403)
    navigate("/login");
  }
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

 const openValidationModal = (subId, status) => {
  setValidationModal({isOpen: true, subId, status, notes: ""});
 };

 const submitValidation = async () => {
  try {
   await api.put(`/admin/submissions/${validationModal.subId}`, {
    status: validationModal.status,
    admin_notes: validationModal.notes,
   });
   toast.success("Validasi tugas berhasil disimpan");
   setValidationModal({isOpen: false, subId: null, status: "", notes: ""});
   fetchData();
  } catch (err) {
   toast.error("Gagal menyimpan validasi");
  }
 };

 const handleCreateOrUpdateStage = async (e) => {
  e.preventDefault();
  try {
   if (stageForm.id) {
    await api.put(`/admin/stages/${stageForm.id}`, stageForm);
    toast.success("Tahapan berhasil diupdate");
   } else {
    await api.post("/admin/stages", stageForm);
    toast.success("Tahapan berhasil dibuat");
   }
   setStageForm({id: null, name: "", order_num: "", description: ""});
   fetchData();
  } catch (err) {
   toast.error("Terjadi kesalahan saat menyimpan tahapan");
  }
 };

 const handleDeleteStage = async (id) => {
  if (!window.confirm("Apakah Anda yakin ingin menghapus tahapan ini?")) return;
  try {
   await api.delete(`/admin/stages/${id}`);
   toast.success("Tahapan berhasil dihapus");
   fetchData();
  } catch (err) {
   toast.error("Gagal menghapus tahapan");
  }
 };

 const handleCreateOrUpdateTask = async (e) => {
  e.preventDefault();
  try {
   const formData = new FormData();
   formData.append("stage_id", taskForm.stage_id);
   formData.append("title", taskForm.title);
   formData.append("description", taskForm.description);
   if (taskFile) formData.append("file", taskFile);

   if (taskForm.id) {
    await api.put(`/admin/tasks/${taskForm.id}`, formData, {
     headers: {"Content-Type": "multipart/form-data"},
    });
    toast.success("Tugas berhasil diupdate");
   } else {
    await api.post("/admin/tasks", formData, {
     headers: {"Content-Type": "multipart/form-data"},
    });
    toast.success("Tugas berhasil dibuat");
   }
   setTaskForm({id: null, stage_id: "", title: "", description: ""});
   setTaskFile(null);
   const fileInput = document.getElementById("taskFileInput");
   if (fileInput) fileInput.value = "";
   fetchData();
  } catch (err) {
   toast.error("Terjadi kesalahan saat menyimpan tugas");
  }
 };

 const handleDeleteTask = async (id) => {
  if (!window.confirm("Apakah Anda yakin ingin menghapus tugas ini?")) return;
  try {
   await api.delete(`/admin/tasks/${id}`);
   toast.success("Tugas berhasil dihapus");
   fetchData();
  } catch (err) {
   toast.error("Gagal menghapus tugas");
  }
 };

 const handleEditStage = (s) => {
  setStageForm({
   id: s.id,
   name: s.name,
   order_num: s.order_num,
   description: s.description || "",
  });
  setActiveTab("tahapan");
 };

 const handleEditTask = (t) => {
  setTaskForm({
   id: t.id,
   stage_id: t.stage_id,
   title: t.title,
   description: t.description || "",
  });
  setTaskFile(null);
  setActiveTab("tugas");
 };

 const cancelEditStage = () =>
  setStageForm({id: null, name: "", order_num: "", description: ""});
 const cancelEditTask = () => {
  setTaskForm({id: null, stage_id: "", title: "", description: ""});
  setTaskFile(null);
 };

 const openUpdateStage = (member) => {
  setEditingMemberStage(member.id);
  setMemberStageForm({stage_id: "", status: "ONGOING", notes: ""});
 };

 const openEditSpecificStage = (member, userStage) => {
  setEditingMemberStage(member.id);
  setMemberStageForm({
   stage_id: userStage.stage_id,
   status: userStage.status,
   notes: userStage.notes || "",
  });
  const modalContent = document.getElementById("modal-scroll-area");
  if (modalContent) modalContent.scrollTo({top: 0, behavior: "smooth"});
 };

 const submitUpdateStage = async (memberId) => {
  if (!memberStageForm.stage_id)
   return toast.error("Pilih tahapan terlebih dahulu");
  try {
   await api.post("/admin/members/stage", {
    user_id: memberId,
    ...memberStageForm,
   });
   toast.success("Tahapan anggota berhasil diupdate");
   setEditingMemberStage(null);
   fetchData();
  } catch (err) {
   toast.error("Gagal update tahapan");
  }
 };

 const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  navigate("/login");
 };

 const pendingValidations = submissions.filter(
  (s) => s.status === "PENDING",
 ).length;

 return (
  <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
   {/* Sidebar Admin */}
   <aside className="w-64 bg-emerald-800 text-white flex flex-col shadow-xl z-20 shrink-0 hidden md:flex">
    <div className="p-6 flex items-center gap-3 border-b border-emerald-700/50">
     <img
      src="/logo_kmpa.png"
      alt="Logo"
      className="w-10 h-10 object-contain bg-white rounded-full p-1"
     />
     <h1 className="font-extrabold text-lg tracking-wide">Admin KMPA</h1>
    </div>
    <div className="flex-1 py-4 px-3 space-y-1">
     <p className="px-3 text-[10px] font-bold text-emerald-300 uppercase tracking-wider mb-2">
      Menu Navigasi
     </p>
     <button
      onClick={() => setActiveTab("dashboard")}
      className={`w-full flex justify-between items-center px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${activeTab === "dashboard" ? "bg-emerald-600 text-white shadow-sm" : "text-emerald-100 hover:bg-emerald-700"}`}>
      Dashboard
     </button>
     <button
      onClick={() => setActiveTab("validasi")}
      className={`w-full flex justify-between items-center px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${activeTab === "validasi" ? "bg-emerald-600 text-white shadow-sm" : "text-emerald-100 hover:bg-emerald-700"}`}>
      Validasi Tugas
      {pendingValidations > 0 && (
       <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full">
        {pendingValidations}
       </span>
      )}
     </button>
     <button
      onClick={() => setActiveTab("pendaftar")}
      className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${activeTab === "pendaftar" ? "bg-emerald-600 text-white shadow-sm" : "text-emerald-100 hover:bg-emerald-700"}`}>
      Data Pendaftar
     </button>
     <button
      onClick={() => setActiveTab("tahapan")}
      className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${activeTab === "tahapan" ? "bg-emerald-600 text-white shadow-sm" : "text-emerald-100 hover:bg-emerald-700"}`}>
      Tahapan Kaderisasi
     </button>
     <button
      onClick={() => setActiveTab("tugas")}
      className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${activeTab === "tugas" ? "bg-emerald-600 text-white shadow-sm" : "text-emerald-100 hover:bg-emerald-700"}`}>
      Manajemen Tugas
     </button>
    </div>
    <div className="p-4 border-t border-emerald-700/50">
     <button
      onClick={logout}
      className="w-full bg-white text-emerald-800 px-4 py-2.5 rounded-lg hover:bg-gray-400 transition-colors font-bold text-sm shadow-sm">
      Logout
     </button>
    </div>
   </aside>

   {/* Main Content Area */}
   <main className="flex-1 flex flex-col overflow-hidden">
    {/* Mobile Navbar */}
    <div className="sticky top-0 z-10 md:hidden flex flex-col w-full">
     <nav className="bg-white p-4 px-6 flex justify-between items-center shadow-sm">
     <div className="flex items-center gap-3">
      <img
       src="/logo_kmpa.png"
       alt="Logo"
       className="w-8 h-8 object-contain bg-slate-100 rounded-full p-1"
      />
      <h1 className="font-bold text-lg tracking-wide">Admin KMPA</h1>
     </div>
     <button
      onClick={logout}
      className="bg-white text-emerald-800 px-4 py-2 rounded-lg hover:bg-gray-400 transition-colors font-medium text-sm shadow-sm">
      Logout
     </button>
    </nav>

    {/* Mobile Tab Nav */}
    <div className="bg-white p-2 flex overflow-x-auto gap-2 shadow-sm md:hidden border-b border-slate-100 shrink-0">
     <button
      onClick={() => setActiveTab("dashboard")}
      className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold ${activeTab === "dashboard" ? "bg-emerald-100 text-emerald-700" : "bg-slate-50 text-slate-600"}`}>
      Dashboard
     </button>
     <button
      onClick={() => setActiveTab("validasi")}
      className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold ${activeTab === "validasi" ? "bg-emerald-100 text-emerald-700" : "bg-slate-50 text-slate-600"}`}>
      Validasi
     </button>
     <button
      onClick={() => setActiveTab("pendaftar")}
      className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold ${activeTab === "pendaftar" ? "bg-emerald-100 text-emerald-700" : "bg-slate-50 text-slate-600"}`}>
      Pendaftar
     </button>
     <button
      onClick={() => setActiveTab("tahapan")}
      className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold ${activeTab === "tahapan" ? "bg-emerald-100 text-emerald-700" : "bg-slate-50 text-slate-600"}`}>
      Tahapan
     </button>
     <button
      onClick={() => setActiveTab("tugas")}
      className={`whitespace-nowrap px-4 py-2 rounded-lg text-xs font-bold ${activeTab === "tugas" ? "bg-emerald-100 text-emerald-700" : "bg-slate-50 text-slate-600"}`}>
      Tugas
     </button>
    </div>

    </div>
    
    {/* Scrollable Content */}
    <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
     <div className="max-w-7xl mx-auto space-y-8">
                  {/* TAB DASHBOARD (Validasi) */}
      {activeTab === "dashboard" && (
       <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
         <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-between text-center min-h-[160px]">
          <div>
           <span className="text-4xl font-black text-slate-800">
            {members.length}
           </span>
           <span className="block text-xs font-bold text-slate-500 uppercase mt-2">
            Total Pendaftar
           </span>
          </div>
          <button onClick={() => setActiveTab('pendaftar')} className="w-full mt-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors">
            Lihat Pendaftar
          </button>
         </div>
         <div className="bg-emerald-50 p-5 rounded-2xl shadow-sm border border-emerald-200 flex flex-col items-center justify-between text-center min-h-[160px]">
          <div>
           <span className="text-4xl font-black text-emerald-600">
            {pendingValidations}
           </span>
           <span className="block text-xs font-bold text-emerald-800 uppercase mt-2">
            Menunggu Validasi
           </span>
          </div>
          <button onClick={() => setActiveTab('validasi')} className="w-full mt-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-colors shadow-sm">
            Buka List Validasi
          </button>
         </div>
         <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-between text-center min-h-[160px]">
          <div>
           <span className="text-4xl font-black text-slate-800">
            {stages.length}
           </span>
           <span className="block text-xs font-bold text-slate-500 uppercase mt-2">
            Total Tahapan
           </span>
          </div>
          <button onClick={() => setActiveTab('tahapan')} className="w-full mt-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors">
            Lihat Tahapan
          </button>
         </div>
         <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 flex flex-col items-center justify-between text-center min-h-[160px]">
          <div>
           <span className="text-4xl font-black text-slate-800">
            {tasks.length}
           </span>
           <span className="block text-xs font-bold text-slate-500 uppercase mt-2">
            Total Tugas
           </span>
          </div>
          <button onClick={() => setActiveTab('tugas')} className="w-full mt-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors">
            Lihat Tugas
          </button>
         </div>
        </div>

        {/* PENDING Validations on Dashboard */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
         <h2 className="text-xl font-extrabold mb-6 text-slate-800 flex items-center gap-2">
          <svg
           className="w-6 h-6 text-amber-500"
           fill="none"
           stroke="currentColor"
           viewBox="0 0 24 24">
           <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
          </svg>
          Validasi Tugas Masuk (Menunggu)
         </h2>
         <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full bg-white text-sm">
           <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
             <th className="py-4 px-5 text-left font-bold text-slate-700 uppercase text-xs tracking-wider">
              Pengirim
             </th>
             <th className="py-4 px-5 text-left font-bold text-slate-700 uppercase text-xs tracking-wider">
              Tugas
             </th>
             <th className="py-4 px-5 text-left font-bold text-slate-700 uppercase text-xs tracking-wider">
              File
             </th>
             <th className="py-4 px-5 text-left font-bold text-slate-700 uppercase text-xs tracking-wider">
              Status
             </th>
             <th className="py-4 px-5 text-center font-bold text-slate-700 uppercase text-xs tracking-wider">
              Aksi
             </th>
            </tr>
           </thead>
           <tbody className="divide-y divide-slate-100">
            {submissions.filter(sub => sub.status === "PENDING").length === 0 ? (
             <tr>
              <td
               colSpan="5"
               className="text-center py-8 text-slate-500 italic bg-slate-50/50">
               Tidak ada tugas yang menunggu validasi saat ini.
              </td>
             </tr>
            ) : (
             submissions.filter(sub => sub.status === "PENDING").map((sub) => {
              const userName =
               sub.User?.Biodatum?.full_name ||
               sub.User?.Biodata?.full_name ||
               sub.User?.email ||
               "Unknown";
              return (
               <tr
                key={sub.id}
                className="hover:bg-slate-50/80 transition-colors">
                <td className="py-4 px-5">
                 <p className="font-bold text-slate-800">{userName}</p>
                 <p className="text-xs text-slate-500">{sub.User?.email}</p>
                </td>
                <td className="py-4 px-5">
                 <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  {sub.Task?.Stage?.name}
                 </span>
                 <p className="font-medium text-slate-700">{sub.Task?.title}</p>
                </td>
                <td className="py-4 px-5">
                 <a
                  href={`${API_BASE_URL}${sub.file_url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-emerald-600 hover:text-emerald-700 font-bold bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors border border-emerald-100 text-xs">
                  Lihat File
                 </a>
                </td>
                <td className="py-4 px-5">
                 <span
                  className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide border ${sub.status === "APPROVED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : sub.status === "REJECTED" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                  {sub.status}
                 </span>
                </td>
                <td className="py-4 px-5 text-center">
                                   <div className="flex justify-center gap-2">
                   {sub.status !== "APPROVED" && (
                    <button
                     onClick={() => openValidationModal(sub.id, "APPROVED")}
                     className="bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors shadow-sm">
                     Approve
                    </button>
                   )}
                   {sub.status !== "REJECTED" && (
                    <button
                     onClick={() => openValidationModal(sub.id, "REJECTED")}
                     className="bg-rose-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-rose-600 transition-colors shadow-sm">
                     Reject
                    </button>
                   )}
                  </div>
                </td>
               </tr>
              );
             })
            )}
           </tbody>
          </table>
         </div>
        </div>
       </div>
      )}

      {/* TAB VALIDASI TUGAS */}
      {activeTab === "validasi" && (
       <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
         <h2 className="text-xl font-extrabold mb-6 text-slate-800 flex items-center gap-2">
          <svg
           className="w-6 h-6 text-emerald-500"
           fill="none"
           stroke="currentColor"
           viewBox="0 0 24 24">
           <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
          </svg>
          Semua Riwayat Validasi
         </h2>
         <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="min-w-full bg-white text-sm">
           <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
             <th className="py-4 px-5 text-left font-bold text-slate-700 uppercase text-xs tracking-wider">
              Pengirim
             </th>
             <th className="py-4 px-5 text-left font-bold text-slate-700 uppercase text-xs tracking-wider">
              Tugas
             </th>
             <th className="py-4 px-5 text-left font-bold text-slate-700 uppercase text-xs tracking-wider">
              File
             </th>
             <th className="py-4 px-5 text-left font-bold text-slate-700 uppercase text-xs tracking-wider">
              Status
             </th>
             <th className="py-4 px-5 text-center font-bold text-slate-700 uppercase text-xs tracking-wider">
              Aksi
             </th>
            </tr>
           </thead>
           <tbody className="divide-y divide-slate-100">
            {submissions.length === 0 ? (
             <tr>
              <td
               colSpan="5"
               className="text-center py-8 text-slate-500 italic bg-slate-50/50">
               Belum ada riwayat tugas yang dikumpulkan.
              </td>
             </tr>
            ) : (
             submissions.map((sub) => {
              const userName =
               sub.User?.Biodatum?.full_name ||
               sub.User?.Biodata?.full_name ||
               sub.User?.email ||
               "Unknown";
              return (
               <tr
                key={sub.id}
                className="hover:bg-slate-50/80 transition-colors">
                <td className="py-4 px-5">
                 <p className="font-bold text-slate-800">{userName}</p>
                 <p className="text-xs text-slate-500">{sub.User?.email}</p>
                </td>
                <td className="py-4 px-5">
                 <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  {sub.Task?.Stage?.name}
                 </span>
                 <p className="font-medium text-slate-700">{sub.Task?.title}</p>
                </td>
                <td className="py-4 px-5">
                 <a
                  href={`${API_BASE_URL}${sub.file_url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-emerald-600 hover:text-emerald-700 font-bold bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors border border-emerald-100 text-xs">
                  Lihat File
                 </a>
                </td>
                <td className="py-4 px-5">
                 <span
                  className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide border ${sub.status === "APPROVED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : sub.status === "REJECTED" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                  {sub.status}
                 </span>
                </td>
                <td className="py-4 px-5 text-center">
                                   <div className="flex justify-center gap-2">
                   {sub.status !== "APPROVED" && (
                    <button
                     onClick={() => openValidationModal(sub.id, "APPROVED")}
                     className="bg-emerald-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-emerald-600 transition-colors shadow-sm">
                     Approve
                    </button>
                   )}
                   {sub.status !== "REJECTED" && (
                    <button
                     onClick={() => openValidationModal(sub.id, "REJECTED")}
                     className="bg-rose-500 text-white px-3 py-1.5 rounded-lg text-xs font-bold hover:bg-rose-600 transition-colors shadow-sm">
                     Reject
                    </button>
                   )}
                  </div>
                </td>
               </tr>
              );
             })
            )}
           </tbody>
          </table>
         </div>
        </div>
       </div>
      )}

      {/* TAB DATA PENDAFTAR */}
      {activeTab === "pendaftar" && (
       <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
         <h2 className="text-xl font-extrabold text-slate-800 flex items-center gap-2">
          <svg
           className="w-6 h-6 text-emerald-500"
           fill="none"
           stroke="currentColor"
           viewBox="0 0 24 24">
           <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path>
          </svg>
          Daftar Pendaftar (Calon Anggota)
         </h2>
         <div className="relative w-full sm:w-auto">
          <input
           type="text"
           placeholder="Cari nama atau email..."
           value={searchMember}
           onChange={(e) => setSearchMember(e.target.value)}
           className="w-full sm:w-64 border border-slate-200 p-2.5 pl-9 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none transition-all shadow-sm"
          />
          <svg
           className="w-4 h-4 text-slate-400 absolute left-3 top-3.5"
           fill="none"
           stroke="currentColor"
           viewBox="0 0 24 24">
           <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
         </div>
        </div>
        <div className="overflow-x-auto rounded-xl border border-slate-200">
         <table className="min-w-full bg-white text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
           <tr>
            <th className="py-4 px-5 text-left font-bold text-slate-700 uppercase text-xs tracking-wider">
             Calon Anggota
            </th>
            <th className="py-4 px-5 text-left font-bold text-slate-700 uppercase text-xs tracking-wider">
             Riwayat Tahapan Terakhir
            </th>
            <th className="py-4 px-5 text-center font-bold text-slate-700 uppercase text-xs tracking-wider">
             Aksi
            </th>
           </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
           {members.filter((m) => {
            const query = searchMember.toLowerCase();
            const name = (
             m.Biodatum?.full_name ||
             m.Biodata?.full_name ||
             ""
            ).toLowerCase();
            const email = (m.email || "").toLowerCase();
            return name.includes(query) || email.includes(query);
           }).length === 0 ? (
            <tr>
             <td
              colSpan="3"
              className="text-center py-8 text-slate-500 italic bg-slate-50/50">
              Belum ada pendaftar yang cocok
             </td>
            </tr>
           ) : (
            members
             .filter((m) => {
              const query = searchMember.toLowerCase();
              const name = (
               m.Biodatum?.full_name ||
               m.Biodata?.full_name ||
               ""
              ).toLowerCase();
              const email = (m.email || "").toLowerCase();
              return name.includes(query) || email.includes(query);
             })
             .map((member) => {
              const biodata = member.Biodatum || member.Biodata || {};
              return (
               <tr
                key={member.id}
                className="hover:bg-slate-50/80 transition-colors align-top">
                <td className="py-4 px-5">
                 <p className="font-bold text-slate-800 text-base">
                  {biodata.full_name || "Tanpa Nama"}
                 </p>
                 <p className="text-xs text-slate-500 font-medium mt-1">
                  {member.email}
                 </p>
                </td>
                <td className="py-4 px-5">
                 {member.UserStages && member.UserStages.length > 0 ? (
                  (() => {
                   const latestStage = [...member.UserStages].sort(
                    (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt),
                   )[0];
                   return (
                    <div>
                     <span
                      className={`px-2.5 py-1 rounded-md font-bold shadow-sm inline-block text-xs border ${latestStage.status === "PASSED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : latestStage.status === "FAILED" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                      {latestStage.Stage?.name} ({latestStage.status})
                     </span>
                     <div className="text-[10px] text-slate-400 mt-1.5 flex items-start gap-1">
                      <svg
                       className="w-3 h-3 mt-0.5"
                       fill="none"
                       stroke="currentColor"
                       viewBox="0 0 24 24">
                       <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                      {formatTime(latestStage.createdAt, latestStage.updatedAt)}
                     </div>
                    </div>
                   );
                  })()
                 ) : (
                  <span className="text-slate-400 italic text-sm bg-slate-50 px-3 py-1.5 rounded-md border border-dashed border-slate-200">
                   Belum ada tahapan
                  </span>
                 )}
                </td>
                <td className="py-4 px-5 text-center">
                 <button
                  onClick={() => setViewingMember(member)}
                  className="text-emerald-700 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold transition-colors border border-emerald-200 px-4 py-2 rounded-lg shadow-sm">
                  Detail Lengkap
                 </button>
                </td>
               </tr>
              );
             })
           )}
          </tbody>
         </table>
        </div>
       </div>
      )}

      {/* TAB TAHAPAN */}
      {activeTab === "tahapan" && (
       <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col">
        <h2 className="text-xl font-extrabold mb-6 text-slate-800 flex items-center gap-2">
         <svg
          className="w-6 h-6 text-emerald-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
           strokeLinecap="round"
           strokeLinejoin="round"
           strokeWidth="2"
           d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path>
         </svg>
         {stageForm.id ? "Edit Tahapan Kaderisasi" : "Buat Tahapan Kaderisasi"}
        </h2>
        <form
         onSubmit={handleCreateOrUpdateStage}
         className="space-y-4 mb-8 bg-slate-50 p-5 rounded-xl border border-slate-100">
         <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
           Nama Tahapan
          </label>
          <input
           type="text"
           value={stageForm.name}
           onChange={(e) => setStageForm({...stageForm, name: e.target.value})}
           className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
           placeholder="Misal: Pradik"
           required
          />
         </div>
         <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
           Deskripsi Singkat
          </label>
          <textarea
           value={stageForm.description}
           onChange={(e) =>
            setStageForm({...stageForm, description: e.target.value})
           }
           className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm min-h-[80px]"
           placeholder="Penjelasan tentang tahap ini..."></textarea>
         </div>
         <div className="grid grid-cols-2 gap-4 items-end">
          <div>
           <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
            Urutan
           </label>
           <input
            type="number"
            value={stageForm.order_num}
            onChange={(e) =>
             setStageForm({...stageForm, order_num: e.target.value})
            }
            className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
            placeholder="1"
            required
           />
          </div>
          <div className="flex gap-2">
           <button
            type="submit"
            className="bg-emerald-600 text-white px-4 py-2.5 rounded-lg hover:bg-emerald-700 w-full font-bold shadow-sm transition-colors text-sm">
            {stageForm.id ? "Simpan" : "Tambah"}
           </button>
           {stageForm.id && (
            <button
             type="button"
             onClick={cancelEditStage}
             className="bg-slate-200 text-slate-700 px-4 py-2.5 rounded-lg hover:bg-slate-300 font-bold transition-colors text-sm">
             Batal
            </button>
           )}
          </div>
         </div>
        </form>

        <div className="flex justify-between items-center border-b-2 border-slate-100 pb-2 mb-4 mt-auto">
         <h3 className="font-bold text-slate-800">
          Daftar Tahapan Saat Ini
         </h3>
         {isReorderingStages ? (
          <div className="flex gap-2">
           <button onClick={handleSaveStageOrder} className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-emerald-700 transition-colors">Simpan Urutan</button>
           <button onClick={() => { setIsReorderingStages(false); fetchData(); }} className="text-xs bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-bold hover:bg-slate-300 transition-colors">Batal</button>
          </div>
         ) : (
          <button onClick={() => setIsReorderingStages(true)} className="text-xs bg-amber-500 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-amber-600 transition-colors">Edit Urutan</button>
         )}
        </div>
        <div className="overflow-y-auto pr-2 custom-scrollbar">
         <ul className="space-y-3">
          {stages.length === 0 ? (
           <li className="text-center py-6 text-slate-500 italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
            Belum ada tahapan
           </li>
          ) : (
           stages.map((s, idx) => (
            <li
             key={s.id}
             draggable={isReorderingStages}
             onDragStart={(e) => handleStageDragStart(e, idx)}
             onDragEnter={(e) => handleStageDragEnter(e, idx)}
             onDragOver={(e) => e.preventDefault()}
             className={`bg-white p-4 rounded-xl border shadow-sm transition-colors flex justify-between items-start group ${isReorderingStages ? 'border-amber-300 cursor-grab hover:bg-amber-50' : 'border-slate-200 hover:border-emerald-300'}`}>
             <div>
              <span className="font-extrabold text-slate-800 text-lg flex items-center gap-2">
               <span className="bg-slate-100 text-slate-600 w-6 h-6 rounded-md flex items-center justify-center text-xs">
                {s.order_num}
               </span>
               {s.name}
              </span>
              {s.description && (
               <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                {s.description}
               </p>
              )}
             </div>
             <div className="flex gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
              <button
               onClick={() => handleEditStage(s)}
               className="text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
               Edit
              </button>
              <button
               onClick={() => handleDeleteStage(s.id)}
               className="text-rose-600 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors">
               Hapus
              </button>
             </div>
            </li>
           ))
          )}
         </ul>
        </div>
       </div>
      )}

      {/* TAB TUGAS */}
      {activeTab === "tugas" && (
       <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col">
        <h2 className="text-xl font-extrabold mb-6 text-slate-800 flex items-center gap-2">
         <svg
          className="w-6 h-6 text-emerald-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24">
          <path
           strokeLinecap="round"
           strokeLinejoin="round"
           strokeWidth="2"
           d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
         </svg>
         {taskForm.id ? "Edit Tugas" : "Buat Tugas"}
        </h2>
        <form
         onSubmit={handleCreateOrUpdateTask}
         className="space-y-4 mb-8 bg-slate-50 p-5 rounded-xl border border-slate-100">
         <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
           Untuk Tahapan
          </label>
          <select
           value={taskForm.stage_id}
           onChange={(e) =>
            setTaskForm({...taskForm, stage_id: e.target.value})
           }
           className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm bg-white"
           required>
           <option value="">-- Pilih Tahapan --</option>
           {stages.map((s) => (
            <option
             key={s.id}
             value={s.id}>
             {s.name}
            </option>
           ))}
          </select>
         </div>
         <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
           Judul Tugas
          </label>
          <input
           type="text"
           value={taskForm.title}
           onChange={(e) => setTaskForm({...taskForm, title: e.target.value})}
           className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
           placeholder="Misal: Upload KTP"
           required
          />
         </div>
         <div>
          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
           Deskripsi Tugas
          </label>
          <textarea
           value={taskForm.description}
           onChange={(e) =>
            setTaskForm({...taskForm, description: e.target.value})
           }
           className="w-full border border-slate-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none text-sm min-h-[80px]"
           placeholder="Instruksi pengerjaan tugas..."></textarea>
         </div>
         <div className="bg-white p-3 rounded-lg border border-slate-200">
          <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
           Lampiran Admin (Opsional)
          </label>
          <input
           id="taskFileInput"
           type="file"
           onChange={(e) => setTaskFile(e.target.files[0])}
           className="w-full text-sm text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
          />
          <p className="text-[10px] text-slate-500 mt-2">
           Gunakan jika Anda ingin membagikan format form atau template dokumen.
          </p>
         </div>
         <div className="flex gap-2 pt-2">
          <button
           type="submit"
           className="bg-emerald-600 text-white px-4 py-2.5 rounded-lg hover:bg-emerald-700 w-full font-bold shadow-sm transition-colors text-sm">
           {taskForm.id ? "Simpan Tugas" : "Buat Tugas"}
          </button>
          {taskForm.id && (
           <button
            type="button"
            onClick={cancelEditTask}
            className="bg-slate-200 text-slate-700 px-4 py-2.5 rounded-lg hover:bg-slate-300 font-bold transition-colors text-sm w-1/3">
            Batal
           </button>
          )}
         </div>
        </form>

        <div className="flex justify-between items-center border-b-2 border-slate-100 pb-2 mb-4 mt-auto">
         <h3 className="font-bold text-slate-800">
          Daftar Tugas per Tahapan
         </h3>
         {isReorderingTasks ? (
          <div className="flex gap-2">
           <button onClick={handleSaveTaskOrder} className="text-xs bg-emerald-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-emerald-700 transition-colors">Simpan Urutan</button>
           <button onClick={() => { setIsReorderingTasks(false); fetchData(); }} className="text-xs bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-bold hover:bg-slate-300 transition-colors">Batal</button>
          </div>
         ) : (
          <button onClick={() => setIsReorderingTasks(true)} className="text-xs bg-amber-500 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-amber-600 transition-colors">Edit Urutan</button>
         )}
        </div>
        <div className="overflow-y-auto pr-2 custom-scrollbar">
         <ul className="space-y-3">
          {tasks.length === 0 ? (
           <li className="text-center py-6 text-slate-500 italic bg-slate-50 rounded-xl border border-dashed border-slate-200">
            Belum ada tugas
           </li>
          ) : (
           tasks.map((t, idx) => (
            <li
             key={t.id}
             draggable={isReorderingTasks}
             onDragStart={(e) => handleTaskDragStart(e, idx)}
             onDragEnter={(e) => handleTaskDragEnter(e, idx)}
             onDragOver={(e) => e.preventDefault()}
             className={`bg-white p-4 rounded-xl border shadow-sm transition-colors flex justify-between items-start group ${isReorderingTasks ? 'border-amber-300 cursor-grab hover:bg-amber-50' : 'border-slate-200 hover:border-emerald-300'}`}>
             <div className="w-full pr-4">
              <span className="bg-slate-800 text-white text-[10px] px-2 py-1 rounded-md font-bold uppercase mb-2 inline-block tracking-wider shadow-sm">
               {t.Stage?.name || "Unknown"}
              </span>
              <h4 className="font-bold text-slate-800 text-base">{t.title}</h4>
              {t.description && (
               <p className="text-xs text-slate-500 mt-1.5 leading-relaxed line-clamp-2">
                {t.description}
               </p>
              )}
              {t.attachment_url && (
               <div className="mt-2">
                <a
                 href={`${API_BASE_URL}${t.attachment_url}`}
                 target="_blank"
                 rel="noreferrer"
                 className="text-[10px] text-emerald-700 font-bold bg-emerald-50 hover:bg-emerald-100 px-2 py-1 rounded-md border border-emerald-200 inline-flex items-center gap-1 transition-colors">
                 Lihat Lampiran
                </a>
               </div>
              )}
             </div>
             <div className="flex flex-col sm:flex-row gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 shrink-0">
              <button
               onClick={() => handleEditTask(t)}
               className="text-emerald-600 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors h-fit">
               Edit
              </button>
              <button
               onClick={() => handleDeleteTask(t.id)}
               className="text-rose-600 bg-rose-50 hover:bg-rose-100 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors h-fit">
               Hapus
              </button>
             </div>
            </li>
           ))
          )}
         </ul>
        </div>
       </div>
      )}
     </div>
    </div>
   </main>

   {/* MODAL VIEW MEMBER */}
   {viewingMember && (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
     <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-fade-in">
      <div className="bg-emerald-800 p-5 flex justify-between items-center text-white">
       <h3 className="font-bold text-lg">Detail Calon Anggota</h3>
       <button
        onClick={() => {
         setViewingMember(null);
         setEditingMemberStage(null);
        }}
        className="hover:bg-emerald-700 p-1 rounded-lg transition-colors">
        <svg
         className="w-6 h-6"
         fill="none"
         stroke="currentColor"
         viewBox="0 0 24 24">
         <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M6 18L18 6M6 6l12 12"></path>
        </svg>
       </button>
      </div>

      <div
       id="modal-scroll-area"
       className="p-6 overflow-y-auto custom-scrollbar flex-1">
       <div className="grid grid-cols-2 gap-4 mb-8 bg-slate-50 p-4 rounded-xl border border-slate-200">
        <div>
         <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">
          Nama Lengkap
         </p>
         <p className="font-medium text-slate-800">
          {viewingMember.Biodatum?.full_name ||
           viewingMember.Biodata?.full_name ||
           "-"}
         </p>
        </div>
        <div>
         <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">
          NIM
         </p>
         <p className="font-medium text-slate-800">
          {viewingMember.Biodatum?.nim || viewingMember.Biodata?.nim || "-"}
         </p>
        </div>
        <div>
         <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">
          Email
         </p>
         <p className="font-medium text-slate-800">{viewingMember.email}</p>
        </div>
        <div>
         <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">
          No. HP
         </p>
         <p className="font-medium text-slate-800">
          {viewingMember.Biodatum?.phone_number ||
           viewingMember.Biodata?.phone_number ||
           "-"}
         </p>
        </div>
        <div className="col-span-2">
         <p className="text-xs text-slate-500 font-bold uppercase tracking-wide">
          Alamat
         </p>
         <p className="font-medium text-slate-800">
          {viewingMember.Biodatum?.address ||
           viewingMember.Biodata?.address ||
           "-"}
         </p>
        </div>
       </div>

       <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
         <h4 className="font-bold text-slate-800 text-lg border-b-2 border-emerald-500 pb-1">
          Riwayat Tahapan
         </h4>
         {!editingMemberStage && (
          <button
           onClick={() => openUpdateStage(viewingMember)}
           className="text-emerald-700 bg-emerald-50 hover:bg-emerald-100 text-xs font-bold transition-colors border border-emerald-200 px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-sm">
           Update Tahapan
          </button>
         )}
        </div>

        {editingMemberStage === viewingMember.id && (
         <div className="bg-white p-4 rounded-xl border border-emerald-300 shadow-md mb-4 bg-emerald-50/30">
          <h5 className="text-xs font-bold text-emerald-800 uppercase mb-3">
           Form Update Tahapan
          </h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
           <div>
            <label className="text-[10px] font-bold text-slate-600 uppercase">
             Tahapan
            </label>
            <select
             value={memberStageForm.stage_id}
             onChange={(e) =>
              setMemberStageForm({...memberStageForm, stage_id: e.target.value})
             }
             className="border border-slate-300 p-2 w-full text-sm rounded-lg bg-white focus:ring-2 focus:ring-emerald-500 outline-none mt-1">
             <option value="">-- Pilih --</option>
             {stages.map((s) => (
              <option
               key={s.id}
               value={s.id}>
               {s.name}
              </option>
             ))}
            </select>
           </div>
           <div>
            <label className="text-[10px] font-bold text-slate-600 uppercase">
             Status
            </label>
            <select
             value={memberStageForm.status}
             onChange={(e) =>
              setMemberStageForm({...memberStageForm, status: e.target.value})
             }
             className="border border-slate-300 p-2 w-full text-sm rounded-lg bg-white focus:ring-2 focus:ring-emerald-500 outline-none mt-1">
             <option value="ONGOING">ONGOING</option>
             <option value="PASSED">PASSED</option>
             <option value="FAILED">FAILED</option>
            </select>
           </div>
           <div className="sm:col-span-2">
            <label className="text-[10px] font-bold text-slate-600 uppercase">
             Catatan
            </label>
            <input
             type="text"
             placeholder="Opsional..."
             value={memberStageForm.notes}
             onChange={(e) =>
              setMemberStageForm({...memberStageForm, notes: e.target.value})
             }
             className="border border-slate-300 p-2 w-full text-sm rounded-lg bg-white focus:ring-2 focus:ring-emerald-500 outline-none mt-1"
            />
           </div>
          </div>
          <div className="flex gap-2 mt-3 pt-3 border-t border-emerald-100">
           <button
            onClick={async () => {
             await submitUpdateStage(viewingMember.id);
             const updated = (await api.get("/admin/members")).data.find(
              (m) => m.id === viewingMember.id,
             );
             setViewingMember(updated);
            }}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-xs font-bold hover:bg-emerald-700 shadow-sm transition-colors">
            Simpan Data
           </button>
           <button
            onClick={() => setEditingMemberStage(null)}
            className="bg-slate-200 text-slate-700 px-4 py-2 rounded-lg text-xs font-bold hover:bg-slate-300 transition-colors">
            Batal
           </button>
          </div>
         </div>
        )}

        {viewingMember.UserStages && viewingMember.UserStages.length > 0 ? (
         <div className="space-y-3">
          {viewingMember.UserStages.map((us) => {
           const stageSubs = submissions.filter(
            (sub) =>
             sub.user_id === viewingMember.id &&
             sub.Task?.stage_id === us.stage_id,
           );
           return (
            <div
             key={us.id}
             className="bg-white border border-slate-200 p-3 rounded-xl flex flex-col">
             <div className="flex justify-between items-start">
              <div>
               <p className="font-bold text-slate-800">{us.Stage?.name}</p>
               {us.notes && (
                <p className="text-xs text-slate-500 mt-1 bg-slate-50 inline-block px-2 py-1 rounded border border-slate-100">
                 Catatan: {us.notes}
                </p>
               )}
               <div className="text-[10px] text-slate-400 mt-2 flex items-start gap-1">
                {formatTime(us.createdAt, us.updatedAt)}
               </div>
              </div>
              <div className="flex items-center gap-2">
               <span
                className={`px-2.5 py-1 rounded-md font-bold shadow-sm text-xs border ${us.status === "PASSED" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : us.status === "FAILED" ? "bg-rose-50 text-rose-700 border-rose-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
                {us.status}
               </span>
               <button
                onClick={() => openEditSpecificStage(viewingMember, us)}
                className="text-slate-400 hover:text-emerald-600 transition-colors bg-slate-50 hover:bg-emerald-50 p-1.5 rounded-md border border-slate-100 hover:border-emerald-200 shadow-sm"
                title="Edit Status Tahapan">
                Edit
               </button>
              </div>
             </div>

             {stageSubs.length > 0 && (
              <div className="mt-3 border-t border-slate-100 pt-3">
               <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                Tugas yang Dikumpulkan
               </p>
               <div className="space-y-2">
                {stageSubs.map((sub) => (
                 <div
                  key={sub.id}
                  className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg flex justify-between items-center">
                  <div>
                   <p className="text-xs font-bold text-slate-700">
                    {sub.Task?.title}
                   </p>
                   <a
                    href={`${API_BASE_URL}${sub.file_url}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] text-emerald-600 hover:underline mt-1 inline-block font-semibold">
                    Lihat File
                   </a>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                   <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${sub.status === "APPROVED" ? "bg-emerald-100 text-emerald-700 border-emerald-200" : sub.status === "REJECTED" ? "bg-rose-100 text-rose-700 border-rose-200" : "bg-amber-100 text-amber-700 border-amber-200"}`}>
                    {sub.status}
                   </span>
                   <div className="flex gap-1 mt-0.5">
                    {sub.status !== "APPROVED" && (
                     <button
                      onClick={() => openValidationModal(sub.id, "APPROVED")}
                      className="text-[9px] bg-emerald-500 hover:bg-emerald-600 text-white px-2 py-1 rounded shadow-sm font-bold transition-colors">
                      Approve
                     </button>
                    )}
                    {sub.status !== "REJECTED" && (
                     <button
                      onClick={() => openValidationModal(sub.id, "REJECTED")}
                      className="text-[9px] bg-rose-500 hover:bg-rose-600 text-white px-2 py-1 rounded shadow-sm font-bold transition-colors">
                      Reject
                     </button>
                    )}
                   </div>
                  </div>
                 </div>
                ))}
               </div>
              </div>
             )}
            </div>
           );
          })}
         </div>
        ) : (
         <p className="text-slate-400 italic text-sm text-center py-4">
          Belum ada riwayat tahapan.
         </p>
        )}
       </div>
      </div>
     </div>
    </div>
   )}

   {/* MODAL VALIDASI TUGAS */}
   {validationModal.isOpen && (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
     <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fade-in">
      <div
       className={`p-5 text-white flex justify-between items-center ${validationModal.status === "APPROVED" ? "bg-emerald-600" : "bg-rose-600"}`}>
       <h3 className="font-bold text-lg">
        {validationModal.status === "APPROVED"
         ? "Approve Tugas"
         : "Reject Tugas"}
       </h3>
       <button
        onClick={() =>
         setValidationModal({isOpen: false, subId: null, status: "", notes: ""})
        }
        className="hover:bg-white/20 p-1 rounded-lg transition-colors">
        <svg
         className="w-6 h-6"
         fill="none"
         stroke="currentColor"
         viewBox="0 0 24 24">
         <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
          d="M6 18L18 6M6 6l12 12"></path>
        </svg>
       </button>
      </div>
      <div className="p-6">
       <label className="block text-sm font-bold text-slate-700 mb-2">
        Catatan untuk Pendaftar (Opsional)
       </label>
       <textarea
        value={validationModal.notes}
        onChange={(e) =>
         setValidationModal({...validationModal, notes: e.target.value})
        }
        className="w-full border border-slate-300 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none min-h-[100px] text-sm custom-scrollbar"
        placeholder="Berikan saran perbaikan atau alasan penolakan..."></textarea>
       <div className="flex gap-3 mt-6">
        <button
         onClick={submitValidation}
         className={`flex-1 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-colors ${validationModal.status === "APPROVED" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"}`}>
         Konfirmasi {validationModal.status}
        </button>
        <button
         onClick={() =>
          setValidationModal({
           isOpen: false,
           subId: null,
           status: "",
           notes: "",
          })
         }
         className="flex-1 bg-slate-100 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors">
         Batal
        </button>
       </div>
      </div>
     </div>
    </div>
   )}
  </div>
 );
}
