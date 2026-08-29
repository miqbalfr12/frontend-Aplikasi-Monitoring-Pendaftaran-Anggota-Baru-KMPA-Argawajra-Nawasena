import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { API_BASE_URL } from '../utils/api';

export default function MemberDashboard() {
  const [profile, setProfile] = useState(null);
  const [stages, setStages] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [file, setFile] = useState(null);
  const [uploadingTask, setUploadingTask] = useState(null);
  
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ full_name: '', nim: '', phone_number: '', address: '' });

  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [profileRes, tasksRes] = await Promise.all([
        api.get('/member/profile'),
        api.get('/member/tasks')
      ]);
      setProfile(profileRes.data.biodata);
      setStages(profileRes.data.stages);
      setTasks(tasksRes.data.tasks);
      setSubmissions(tasksRes.data.submissions);
      
      setProfileForm({
        full_name: profileRes.data.biodata.full_name || '',
        nim: profileRes.data.biodata.nim || '',
        phone_number: profileRes.data.biodata.phone_number || '',
        address: profileRes.data.biodata.address || ''
      });
    } catch (err) {
      if (err.response?.status === 401 || err.response?.status === 403) navigate('/login');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/member/profile', profileForm);
      toast.success('Biodata berhasil diperbarui');
      setIsEditingProfile(false);
      fetchData();
    } catch (err) {
      toast.error('Gagal memperbarui biodata');
    }
  };

  const handleUpload = async (taskId) => {
    if (!file) return toast.error('Pilih file terlebih dahulu');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('task_id', taskId);

    try {
      setUploadingTask(taskId);
      await api.post('/member/tasks/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Tugas berhasil diunggah');
      setFile(null);
      fetchData();
    } catch (err) {
      toast.error('Gagal mengunggah tugas');
    } finally {
      setUploadingTask(null);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const formatTime = (c, u) => {
    const cD = new Date(c).toLocaleString('id-ID', {day: 'numeric', month: 'short', year:'numeric', hour:'2-digit', minute:'2-digit'});
    const uD = new Date(u).toLocaleString('id-ID', {day: 'numeric', month: 'short', year:'numeric', hour:'2-digit', minute:'2-digit'});
    if(cD === uD) return <span>Ditambahkan: {cD}</span>;
    return (
      <div className="flex flex-col">
        <span>Ditambahkan: {cD}</span>
        <span>Diupdate: {uD}</span>
      </div>
    );
  };

  if (!profile) return <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 font-medium">Memuat data...</div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-12 font-sans text-slate-800">
      <nav className="bg-emerald-800 text-white p-4 px-6 flex justify-between items-center shadow-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-emerald-600 rounded-full flex items-center justify-center font-bold shadow-inner">K</div>
          <h1 className="font-bold text-lg tracking-wide hidden sm:block">Portal Calon Anggota - KMPA AWN</h1>
          <h1 className="font-bold text-lg tracking-wide sm:hidden">KMPA AWN</h1>
        </div>
        <button onClick={logout} className="bg-rose-500/90 px-4 py-2 rounded-lg hover:bg-rose-600 transition-colors font-medium text-sm shadow-sm">Logout</button>
      </nav>

      <div className="max-w-6xl mx-auto p-4 grid grid-cols-1 md:grid-cols-3 gap-8 mt-8">
        
        {/* KOLOM KIRI: BIODATA */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 col-span-1 h-fit">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-slate-800">Biodata Diri</h2>
            {!isEditingProfile && (
              <button onClick={() => setIsEditingProfile(true)} className="text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-full transition-colors">
                Edit
              </button>
            )}
          </div>
          
          {isEditingProfile ? (
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Nama Lengkap</label>
                <input type="text" value={profileForm.full_name} onChange={(e) => setProfileForm({...profileForm, full_name: e.target.value})} className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Masukkan nama..." required />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">NIM</label>
                <input type="text" value={profileForm.nim} onChange={(e) => setProfileForm({...profileForm, nim: e.target.value})} className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Nomor Induk Mahasiswa" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">No. HP</label>
                <input type="text" value={profileForm.phone_number} onChange={(e) => setProfileForm({...profileForm, phone_number: e.target.value})} className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500" placeholder="08xxxxxxxx" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1">Alamat</label>
                <textarea value={profileForm.address} onChange={(e) => setProfileForm({...profileForm, address: e.target.value})} className="w-full border border-slate-200 p-2.5 rounded-lg text-sm outline-none focus:ring-2 focus:ring-emerald-500 min-h-[80px]" placeholder="Alamat domisili saat ini"></textarea>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 bg-emerald-600 text-white px-4 py-2.5 rounded-lg text-sm font-bold shadow-sm hover:bg-emerald-700 transition-colors">Simpan</button>
                <button type="button" onClick={() => setIsEditingProfile(false)} className="bg-slate-100 text-slate-600 px-4 py-2.5 rounded-lg text-sm font-bold hover:bg-slate-200 transition-colors">Batal</button>
              </div>
            </form>
          ) : (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-0.5">Nama Lengkap</p>
                <p className="font-medium text-slate-800 text-[15px]">{profile.full_name || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-0.5">NIM</p>
                <p className="font-medium text-slate-800 text-[15px]">{profile.nim || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-0.5">No. HP</p>
                <p className="font-medium text-slate-800 text-[15px]">{profile.phone_number || '-'}</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-0.5">Alamat</p>
                <p className="font-medium text-slate-800 text-[15px] leading-relaxed">{profile.address || '-'}</p>
              </div>
            </div>
          )}
        </div>

        {/* KOLOM TENGAH & KANAN: TAHAPAN & TUGAS */}
        <div className="col-span-1 md:col-span-2 space-y-8">
          
          {/* Riwayat Tahapan */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
              <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg> Riwayat Tahapan
            </h2>
            {stages.length === 0 ? (
              <div className="text-center p-6 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                <p className="text-slate-500 font-medium">Anda belum dimasukkan ke dalam tahapan apapun.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {stages.map((s, idx) => (
                  <div key={s.id} className="relative flex items-start gap-4">
                    <div className="flex flex-col items-center mt-1">
                      <div className={`w-3 h-3 rounded-full ${idx === 0 ? 'bg-emerald-500 ring-4 ring-emerald-100' : 'bg-slate-300'}`}></div>
                      {idx !== stages.length - 1 && <div className="w-0.5 h-full bg-slate-200 mt-2 mb-[-8px]"></div>}
                    </div>
                    <div className="flex-1 bg-white border border-slate-100 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="font-bold text-lg text-slate-800 block">{s.Stage?.name || 'Tahapan'}</span>
                          {s.Stage?.description && <p className="text-sm text-slate-500 mt-1">{s.Stage.description}</p>}
                          {s.notes && <div className="mt-3 bg-amber-50 border-l-4 border-amber-400 p-2 text-sm text-amber-800 rounded-r-lg">Catatan: {s.notes}</div>}
                          <div className="text-[10px] text-slate-400 mt-2 flex items-start gap-1">
                            <svg className="w-3 h-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                            {formatTime(s.createdAt, s.updatedAt)}
                          </div>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide border ${s.status === 'PASSED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : s.status === 'FAILED' ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                          {s.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Daftar Tugas */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h2 className="text-xl font-bold mb-6 text-slate-800 flex items-center gap-2">
              <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"></path></svg> Daftar Tugas
            </h2>
            <div className="space-y-5">
              {tasks.length === 0 ? (
                <div className="text-center p-8 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <p className="text-slate-600 font-medium text-lg">Tidak ada tugas saat ini.</p>
                  <p className="text-sm text-slate-500 mt-2">Tugas baru akan muncul setelah Admin memasukkan Anda ke dalam Tahapan tertentu.</p>
                </div>
              ) : tasks.map(task => {
                const submission = submissions.find(sub => sub.task_id === task.id);
                return (
                  <div key={task.id} className="border border-slate-200 p-5 rounded-xl bg-white hover:border-emerald-200 transition-colors shadow-sm">
                    <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2.5 py-1 rounded-full font-bold uppercase mb-3 inline-block tracking-wider">Tahap: {task.Stage?.name || 'Umum'}</span>
                    <h3 className="text-lg font-bold text-slate-800">{task.title}</h3>
                    <p className="text-sm text-slate-600 mt-2 leading-relaxed">{task.description}</p>
                    
                    {task.attachment_url && (
                      <a href={`${API_BASE_URL}${task.attachment_url}`} target="_blank" rel="noreferrer" className="mt-3 text-xs bg-slate-50 text-slate-700 px-3 py-2 rounded-lg inline-flex items-center gap-2 border border-slate-200 font-semibold hover:bg-slate-100 transition-colors">
                        <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                        Download Format/Template Tugas
                      </a>
                    )}
                    
                    <div className="mt-5 pt-5 border-t border-slate-100">
                      {submission && submission.status !== 'REJECTED' ? (
                        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-center justify-between">
                          <div>
                            <p className="text-xs text-slate-500 font-medium mb-1">Status Pengumpulan</p>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold border ${submission.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-700 border-emerald-200' : 'bg-amber-100 text-amber-700 border-amber-200'}`}>{submission.status}</span>
                          </div>
                          <a href={`${API_BASE_URL}${submission.file_url}`} target="_blank" rel="noreferrer" className="text-sm font-semibold text-emerald-600 hover:text-emerald-700 underline">Lihat File</a>
                        </div>
                      ) : (
                        <div>
                          {submission && submission.status === 'REJECTED' && (
                            <div className="mb-4 bg-rose-50 border border-rose-100 p-4 rounded-xl text-rose-800">
                              <p className="font-bold flex items-center gap-2"><svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"></path></svg> Tugas Ditolak (REJECTED)</p>
                              {submission.admin_notes && <p className="mt-2 text-sm bg-rose-100/50 p-2 rounded-lg">Catatan Admin: <span className="font-medium">{submission.admin_notes}</span></p>}
                              <p className="mt-2 text-sm">Silakan perbaiki dan unggah ulang file di bawah ini.</p>
                            </div>
                          )}
                          <div className="flex flex-col sm:flex-row items-center gap-3 bg-slate-50 p-2 rounded-xl border border-slate-200">
                            <input type="file" onChange={(e) => setFile(e.target.files[0])} className="text-sm p-2 w-full text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer" />
                            <button 
                              onClick={() => handleUpload(task.id)} 
                              disabled={uploadingTask === task.id || !file}
                              className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg hover:bg-emerald-700 text-sm font-bold disabled:opacity-50 w-full sm:w-auto cursor-pointer shadow-sm whitespace-nowrap transition-colors">
                              {uploadingTask === task.id ? 'Mengunggah...' : (submission ? 'Unggah Ulang' : 'Kirim Tugas')}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
