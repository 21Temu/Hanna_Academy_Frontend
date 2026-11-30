import { useState, useEffect, useMemo } from 'react';
import { Search, FileText, ChevronRight, Play, ExternalLink, Download, GraduationCap, X } from 'lucide-react';
import api from '../../api/client';
import JitsiRoom from '../../components/JitsiRoom';
import { handleDownloadFile, handleOpenFile } from '../../utils/downloadFile';

export default function StudentCourses() {
  const [myCourses, setMyCourses] = useState<any[]>([]);
  const [allCourses, setAllCourses] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'my-courses' | 'discover'>('my-courses');
  
  // Modals
  const [selectedMaterials, setSelectedMaterials] = useState<any>(null);
  const [activeRoom, setActiveRoom] = useState<string | null>(null);

  const fetchData = async () => {
    const [my, all] = await Promise.all([api.get('/my-courses/'), api.get('/all-courses/')]);
    setMyCourses(my.data); setAllCourses(all.data);
  };
  useEffect(() => { fetchData(); }, []);

  const availableCourses = useMemo(() => {
    const ids = new Set(myCourses.map(c => c.id));
    return allCourses.filter(c => !ids.has(c.id) && c.title.toLowerCase().includes(search.toLowerCase()));
  }, [allCourses, myCourses, search]);

  const handleEnroll = async (id: number) => {
    await api.post(`/courses/${id}/enroll/`);
    fetchData(); setActiveTab('my-courses');
  };

  if (activeRoom) {
    return <JitsiRoom roomName={activeRoom} displayName={localStorage.getItem('display_name') || 'Student'} onClose={() => setActiveRoom(null)} />;
  }

  return (
    <div className="max-w-6xl mx-auto animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
        <div className="inline-flex rounded-2xl border bg-white p-1.5 shadow-sm">
          <button onClick={() => setActiveTab('my-courses')} className={`rounded-xl px-5 py-2.5 text-xs font-bold ${activeTab === 'my-courses' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>My Courses</button>
          <button onClick={() => setActiveTab('discover')} className={`rounded-xl px-5 py-2.5 text-xs font-bold ${activeTab === 'discover' ? 'bg-blue-600 text-white' : 'text-slate-600'}`}>Discover</button>
        </div>
        {activeTab === 'discover' && (
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="w-full rounded-2xl border py-2.5 pl-10 pr-4 text-sm outline-none" />
          </div>
        )}
      </div>

      {activeTab === 'my-courses' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {myCourses.map(course => (
            <article key={course.id} className="rounded-3xl border bg-white p-5 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl"><GraduationCap size={20}/></div>
                  {course.is_live && <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full animate-pulse">LIVE</span>}
                </div>
                <h3 className="font-extrabold text-slate-900">{course.title}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{course.description}</p>
              </div>
              <div className="mt-4 pt-4 border-t">
                <button onClick={() => setSelectedMaterials(course)} className="w-full flex justify-between items-center bg-slate-50 p-2.5 rounded-xl text-xs font-bold hover:bg-blue-50 text-slate-700">
                  <span className="flex gap-2 items-center"><FileText size={14}/> Materials ({course.materials?.length || 0})</span>
                  <ChevronRight size={14}/>
                </button>
                {course.is_live && (
                  <button onClick={() => setActiveRoom(course.jitsi_room_name)} className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 text-white p-2.5 rounded-xl text-xs font-bold flex justify-center gap-2 transition-colors">
                    <Play size={14}/> Join Live Class
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {availableCourses.map(course => (
            <article key={course.id} className="rounded-3xl border bg-white p-6 shadow-sm">
              <h3 className="font-extrabold text-slate-900">{course.title}</h3>
              <p className="text-xs text-slate-500 mt-1 mb-6">{course.description}</p>
              <button onClick={() => handleEnroll(course.id)} className="w-full bg-blue-600 text-white py-2.5 rounded-xl text-xs font-bold">Enroll Now</button>
            </article>
          ))}
        </div>
      )}

      {/* MATERIALS MODAL */}
      {selectedMaterials && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg">Materials: {selectedMaterials.title}</h3>
              <button onClick={() => setSelectedMaterials(null)} className="p-1.5 bg-slate-100 rounded-full"><X size={18}/></button>
            </div>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
              {selectedMaterials.materials?.length === 0 ? <p className="text-center text-slate-500 py-4">No materials yet.</p> : selectedMaterials.materials?.map((m: any) => (
                <div key={m.id} className="flex justify-between items-center bg-slate-50 p-3 rounded-xl border">
                  <span className="text-xs font-bold truncate pr-2">{m.title}</span>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => handleOpenFile(m.file)} className="flex items-center gap-1 text-[10px] font-bold text-slate-600 bg-white border border-slate-200 px-2 py-1.5 rounded-lg hover:bg-slate-100"><ExternalLink size={12}/> Open</button>
                    <button onClick={() => handleDownloadFile(m.file, m.title)} className="flex items-center gap-1 text-[10px] font-bold text-white bg-blue-600 px-2 py-1.5 rounded-lg hover:bg-blue-700"><Download size={12}/> Save</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}