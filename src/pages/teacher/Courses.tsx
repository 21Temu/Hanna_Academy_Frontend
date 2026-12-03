import { useState, useEffect } from 'react';
import { Plus, X, Loader2, BookMarked, Circle, CheckCircle, Users, Upload, Video, FileText, ExternalLink, Download } from 'lucide-react';
import api from '../../api/client';
import JitsiRoom from '../../components/JitsiRoom';
import { handleDownloadFile, handleOpenFile } from '../../utils/downloadFile';

export default function TeacherCourses() {
  const [courses, setCourses] = useState<any[]>([]);
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [newCourse, setNewCourse] = useState({ title: '', description: '' });
  const [isCreatingCourse, setIsCreatingCourse] = useState(false);

  // Modals for Course Actions
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [students, setStudents] = useState<any[]>([]);
  const [isStudentsModalOpen, setIsStudentsModalOpen] = useState(false);
  const [selectedMaterials, setSelectedMaterials] = useState<any>(null);
  const [uploadingCourseId, setUploadingCourseId] = useState<number | null>(null);

  // Message Modal State
  const [messageModal, setMessageModal] = useState<{ title: string; message: string } | null>(null);

  // Jitsi State
  const [activeRoom, setActiveRoom] = useState<string | null>(null);

  const fetchCourses = () => api.get('/my-courses/').then(res => setCourses(res.data));
  useEffect(() => { fetchCourses(); }, []);

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingCourse(true);
    try {
      await api.post('/create-course/', newCourse);
      setIsCourseModalOpen(false);
      setNewCourse({ title: '', description: '' });
      fetchCourses();
    } catch {
      setMessageModal({ title: 'Error', message: 'Failed to create course.' });
    } finally {
      setIsCreatingCourse(false);
    }
  };

  const toggleLive = async (id: number) => {
    await api.patch(`/courses/${id}/toggle-live/`);
    fetchCourses();
  };

  const startClass = (course: any) => {
    if (!course.is_live) {
      setMessageModal({ title: 'Notice', message: 'Please toggle the course to LIVE first!' });
      return;
    }
    setActiveRoom(course.jitsi_room_name);
  };

  const viewStudents = async (course: any) => {
    setSelectedCourse(course);
    setIsStudentsModalOpen(true);
    const res = await api.get(`/courses/${course.id}/students/`);
    setStudents(res.data);
  };

  const uploadMaterial = async (e: React.ChangeEvent<HTMLInputElement>, course: any) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name);
    formData.append('course', course.id.toString());

    setUploadingCourseId(course.id);
    try {
      await api.post('/upload-material/', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setMessageModal({ title: 'Success', message: 'File uploaded!' });
      await fetchCourses();
    } catch {
      setMessageModal({ title: 'Error', message: 'Upload failed.' });
    } finally {
      setUploadingCourseId(null);
      e.target.value = '';
    }
  };

  if (activeRoom) {
    return <JitsiRoom roomName={activeRoom} displayName={localStorage.getItem('display_name') || 'Teacher'} onClose={() => setActiveRoom(null)} />;
  }

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-300">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-black text-slate-900">My Courses</h1>
        <button onClick={() => setIsCourseModalOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-xs font-bold flex gap-2 shadow-lg transition-all">
          <Plus size={16}/> Create Course
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(c => (
          <div key={c.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
            <div className="bg-slate-900 p-6 text-white relative">
              <button onClick={() => toggleLive(c.id)} className={`absolute top-4 right-4 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ${c.is_live ? 'bg-rose-500/20 text-rose-200' : 'bg-white/10 text-slate-300'}`}>
                {c.is_live ? <Circle className="h-2 w-2 fill-current animate-pulse" /> : <CheckCircle className="h-3 w-3" />}
                {c.is_live ? 'LIVE' : 'OFFLINE'}
              </button>
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 mb-4"><BookMarked className="h-5 w-5" /></div>
              <h3 className="font-bold text-lg line-clamp-1">{c.title}</h3>
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <p className="text-xs text-slate-500 line-clamp-2 mb-4">{c.description || 'No description.'}</p>

              <div className="space-y-2">
                {/* START LIVE CLASS BUTTON */}
                <button onClick={() => startClass(c)} className="w-full bg-rose-50 hover:bg-rose-100 text-rose-700 py-2.5 rounded-xl font-bold text-xs flex justify-center items-center gap-2 transition-colors border border-rose-100">
                  <Video size={14}/> Start Live Class
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => viewStudents(c)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-xl font-bold text-xs flex justify-center items-center gap-1 transition-colors">
                    <Users size={14}/> Students
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMaterials(c)}
                    className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 py-2.5 rounded-xl font-bold text-xs flex justify-center items-center gap-1 transition-colors"
                  >
                    <FileText size={14}/> Materials ({c.materials?.length || 0})
                  </button>
                  <label className="col-span-2 w-full bg-blue-50 hover:bg-blue-100 text-blue-700 py-2.5 rounded-xl font-bold text-xs flex justify-center items-center gap-1 cursor-pointer transition-colors">
                    {uploadingCourseId === c.id ? <Loader2 size={14} className="animate-spin"/> : <Upload size={14}/>} Upload Material
                    <input type="file" className="hidden" disabled={uploadingCourseId !== null} onChange={(e) => { void uploadMaterial(e, c); }} />
                  </label>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* CREATE COURSE MODAL */}
      {isCourseModalOpen && (
        <Modal title="Create New Course" onClose={() => setIsCourseModalOpen(false)}>
          <form onSubmit={handleCreateCourse} className="space-y-4">
            <input type="text" placeholder="Course Title" required value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} className="w-full border p-3 rounded-xl" />
            <textarea placeholder="Description" value={newCourse.description} onChange={e => setNewCourse({...newCourse, description: e.target.value})} className="w-full border p-3 rounded-xl h-24 resize-none" />
            <button type="submit" disabled={isCreatingCourse} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold flex justify-center gap-2">
              {isCreatingCourse ? <><Loader2 className="animate-spin" size={16}/> Creating...</> : 'Create Course'}
            </button>
          </form>
        </Modal>
      )}

      {/* VIEW STUDENTS MODAL */}
      {isStudentsModalOpen && (
        <Modal title={`Students: ${selectedCourse?.title}`} onClose={() => setIsStudentsModalOpen(false)}>
          {students.length === 0 ? <p className="text-center text-slate-500 py-6">No students enrolled.</p> : (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
              {students.map((enr, i) => (
                <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div>
                    <p className="font-bold text-sm text-slate-900">{enr.student_details?.display_name}</p>
                    <p className="text-xs text-slate-500">{enr.student_details?.email || 'No email'}</p>
                  </div>
                  <span className="text-[10px] font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded-full">STUDENT</span>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}

      {selectedMaterials && (
        <Modal
          title={`Materials: ${selectedMaterials.title}`}
          onClose={() => setSelectedMaterials(null)}
        >
          {!selectedMaterials.materials?.length ? (
            <p className="py-6 text-center text-sm text-slate-500">
              No materials uploaded for this course yet.
            </p>
          ) : (
            <div className="max-h-[60vh] space-y-3 overflow-y-auto">
              {selectedMaterials.materials.map((material: any) => (
                <div
                  key={material.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="rounded-lg bg-blue-100 p-2 text-blue-700"><FileText size={16} /></span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-800">{material.title}</p>
                      <p className="text-[11px] text-slate-400">
                        Uploaded {new Date(material.uploaded_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleOpenFile(material.file)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-[10px] font-bold text-slate-600 hover:bg-slate-100"
                    >
                      <ExternalLink size={12} /> Open
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDownloadFile(material.file, material.title)}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-2 text-[10px] font-bold text-white hover:bg-blue-700"
                    >
                      <Download size={12} /> Save
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}

      {/* MESSAGE MODAL */}
      {messageModal && (
        <Modal title={messageModal.title} onClose={() => setMessageModal(null)}>
          <p className="text-slate-600 mb-6">{messageModal.message}</p>
          <button onClick={() => setMessageModal(null)} className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold">
            OK
          </button>
        </Modal>
      )}
    </div>
  );
}

function Modal({ title, children, onClose }: any) {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in zoom-in-95">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black text-slate-900">{title}</h2>
          <button onClick={onClose} className="p-1.5 bg-slate-100 rounded-full text-slate-500 hover:text-slate-900"><X size={18}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}