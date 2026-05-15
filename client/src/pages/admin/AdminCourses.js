import React, { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave, FiBookOpen } from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const EMPTY_COURSE = { name: '', code: '', description: '', duration: '', fees: '', category: 'Commerce' };
const EMPTY_SUBJECT = { name: '', code: '', course: '', description: '' };

export default function AdminCourses() {
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [tab, setTab] = useState('courses');
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY_COURSE);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetch = async () => {
    const [c, s] = await Promise.all([api.get('/courses'), api.get('/courses/subjects')]);
    setCourses(c.data); setSubjects(s.data);
  };
  useEffect(() => { fetch(); }, []);

  const openAdd = () => { setForm(tab === 'courses' ? EMPTY_COURSE : EMPTY_SUBJECT); setEditing(null); setModal('form'); };
  const openEdit = (item) => { setForm({ ...item, course: item.course?.id || item.course || '' }); setEditing(item); setModal('form'); };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (tab === 'courses') {
        editing ? await api.put(`/courses/${editing.id}`, form) : await api.post('/courses', form);
      } else {
        editing ? await api.put(`/courses/subjects/${editing.id}`, form) : await api.post('/courses/subjects', form);
      }
      toast.success(editing ? 'Updated!' : 'Created!');
      fetch(); setModal(null);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id, type) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      type === 'course' ? await api.delete(`/courses/${id}`) : await api.delete(`/courses/subjects/${id}`);
      toast.success('Deleted'); fetch();
    } catch { toast.error('Delete failed'); }
  };

  const inp = (field) => ({
    value: form[field] ?? '',
    onChange: e => setForm(p => ({ ...p, [field]: e.target.value }))
  });

  const courseFields = [
    { label: 'Course Name *', field: 'name', type: 'text' },
    { label: 'Course Code *', field: 'code', type: 'text' },
    { label: 'Duration', field: 'duration', type: 'text', placeholder: 'e.g. 1 Year' },
    { label: 'Fees (₹)', field: 'fees', type: 'number' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Courses & Subjects</h1>
          <p className="text-slate-500 text-sm">{courses.length} courses · {subjects.length} subjects</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><FiPlus /> Add {tab === 'courses' ? 'Course' : 'Subject'}</button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        {['courses', 'subjects'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-medium capitalize border-b-2 transition-all -mb-px ${
              tab === t ? 'border-primary-600 text-primary-700' : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}>
            {t}
          </button>
        ))}
      </div>

      {/* Courses Grid */}
      {tab === 'courses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map(c => (
            <div key={c.id} className="card p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center">
                  <FiBookOpen className="text-primary-600" />
                </div>
                <span className="badge bg-slate-100 text-slate-600 text-xs">{c.code}</span>
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">{c.name}</h3>
              <p className="text-slate-500 text-sm mb-3">{c.description || 'No description'}</p>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">{c.subjects?.length || 0} subjects · {c.duration || '—'}</span>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(c)} className="p-1.5 text-primary-600 hover:bg-primary-50 rounded-lg"><FiEdit2 size={14} /></button>
                  <button onClick={() => handleDelete(c.id, 'course')} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"><FiTrash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
          {courses.length === 0 && (
            <div className="col-span-3 text-center py-12 text-slate-400 card">No courses yet. Add your first course!</div>
          )}
        </div>
      )}

      {/* Subjects Table */}
      {tab === 'subjects' && (
        <div className="card overflow-hidden">
          <table className="data-table">
            <thead><tr><th>Subject</th><th>Code</th><th>Course</th><th>Actions</th></tr></thead>
            <tbody>
              {subjects.map(s => (
                <tr key={s.id}>
                  <td className="font-medium text-slate-900">{s.name}</td>
                  <td><span className="badge bg-slate-100 text-slate-600">{s.code}</span></td>
                  <td>{s.course?.name || '—'}</td>
                  <td>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(s)} className="p-1.5 text-primary-600 hover:bg-primary-50 rounded-lg"><FiEdit2 size={14} /></button>
                      <button onClick={() => handleDelete(s.id, 'subject')} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"><FiTrash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {subjects.length === 0 && <tr><td colSpan={4} className="text-center py-8 text-slate-400">No subjects yet</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modal === 'form' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="font-semibold text-slate-900">{editing ? 'Edit' : 'Add'} {tab === 'courses' ? 'Course' : 'Subject'}</h2>
              <button onClick={() => setModal(null)} className="p-2 hover:bg-slate-100 rounded-lg"><FiX /></button>
            </div>
            <div className="p-6 space-y-4">
              {tab === 'courses' ? (
                <>
                  {courseFields.map(f => (
                    <div key={f.field}>
                      <label className="label">{f.label}</label>
                      <input type={f.type} placeholder={f.placeholder} {...inp(f.field)} className="input" />
                    </div>
                  ))}
                  <div>
                    <label className="label">Category</label>
                    <select {...inp('category')} className="input">
                      {['School', 'Commerce', 'Professional', 'Competitive'].map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">Description</label>
                    <textarea {...inp('description')} rows={2} className="input resize-none" />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className="label">Subject Name *</label>
                    <input type="text" {...inp('name')} className="input" />
                  </div>
                  <div>
                    <label className="label">Subject Code *</label>
                    <input type="text" {...inp('code')} className="input" />
                  </div>
                  <div>
                    <label className="label">Course *</label>
                    <select {...inp('course')} className="input">
                      <option value="">Select course</option>
                      {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </>
              )}
            </div>
            <div className="flex justify-end gap-3 p-6 border-t">
              <button onClick={() => setModal(null)} className="btn-secondary">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : <><FiSave /> Save</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
