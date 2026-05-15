import React, { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave, FiEye, FiImage } from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const EMPTY = { title: '', content: '', category: 'Education', author: 'Admin', isPublished: true, tags: '' };

export default function AdminBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const fetchBlogs = () => api.get('/blogs').then(r => setBlogs(r.data));
  useEffect(() => { fetchBlogs(); }, []);

  const openEdit = (b) => {
    setForm({ ...b, tags: Array.isArray(b.tags) ? b.tags.join(', ') : b.tags || '' });
    setEditing(b);
    setPreview(b.image ? (b.image.startsWith('http') ? b.image : `http://localhost:5000${b.image}`) : null);
    setSelectedFile(null);
    setModal(true);
  };

  const openAdd = () => {
    setForm(EMPTY);
    setEditing(null);
    setPreview(null);
    setSelectedFile(null);
    setModal(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const formData = new FormData();
      Object.keys(form).forEach(key => {
        formData.append(key, form[key]);
      });
      if (selectedFile) {
        formData.append('image', selectedFile);
      }

      if (editing) {
        await api.put(`/blogs/${editing.id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      } else {
        await api.post('/blogs', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      toast.success(editing ? 'Blog updated' : 'Blog published');
      fetchBlogs();
      setModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error saving blog');
    } finally {
      setSaving(false);
    }
  };

  const getImgUrl = (url) => {
    if (!url) return null;
    if (url.startsWith('http')) return url;
    return url;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Blog Management</h1>
          <p className="text-slate-500 text-sm">{blogs.length} articles published</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          <FiPlus /> New Article
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map(b => (
          <div key={b.id} className="card overflow-hidden group border-slate-100 border">
            <div className="h-40 bg-slate-100 relative overflow-hidden">
              {b.image ? (
                <img src={getImgUrl(b.image)} alt={b.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400"><FiImage size={32} /></div>
              )}
              <div className="absolute top-2 right-2 flex gap-1">
                <button onClick={() => openEdit(b)} className="p-1.5 bg-white shadow-sm rounded-lg text-primary-600 hover:bg-primary-50"><FiEdit2 size={14} /></button>
                <button onClick={async () => { if (!window.confirm('Delete?')) return; await api.delete(`/blogs/${b.id}`); toast.success('Deleted'); fetchBlogs(); }} className="p-1.5 bg-white shadow-sm rounded-lg text-rose-500 hover:bg-rose-50"><FiTrash2 size={14} /></button>
              </div>
            </div>
            <div className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-primary-600 uppercase tracking-wider">{b.category}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${b.isPublished ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                  {b.isPublished ? 'Published' : 'Draft'}
                </span>
              </div>
              <h3 className="font-bold text-slate-900 mb-2 line-clamp-2">{b.title}</h3>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold">{b.author?.[0]}</div>
                  <span className="text-xs text-slate-500">{b.author}</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-slate-400">
                  <FiEye size={12} /> {b.views}
                </div>
              </div>
            </div>
          </div>
        ))}
        {blogs.length === 0 && <div className="col-span-3 card text-center py-20 text-slate-400">No articles found. Start writing!</div>}
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4 py-10 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="font-semibold text-slate-900">{editing ? 'Edit' : 'Create'} Article</h2>
              <button onClick={() => setModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><FiX /></button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <label className="label">Cover Image</label>
                <div className="flex items-center gap-4">
                  <div className="w-32 h-20 rounded-xl bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden relative group">
                    {preview ? <img src={preview} alt="Preview" className="w-full h-full object-cover" /> : <FiImage className="text-slate-300" />}
                    <label htmlFor="blog-image" className="absolute inset-0 bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer text-[10px] font-bold">CHANGE</label>
                  </div>
                  <input type="file" id="blog-image" className="hidden" accept="image/*" onChange={handleFileChange} />
                  <div className="text-xs text-slate-500">
                    <p>Recommend size: 1200x630px</p>
                    <p>Max file size: 5MB</p>
                  </div>
                </div>
              </div>

              <div>
                <label className="label">Title *</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="input" placeholder="Enter article title..." />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Category</label>
                  <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input">
                    <option>Education</option>
                    <option>Exam Tips</option>
                    <option>Career</option>
                    <option>Success Stories</option>
                    <option>Notifications</option>
                  </select>
                </div>
                <div>
                  <label className="label">Author</label>
                  <input value={form.author} onChange={e => setForm({ ...form, author: e.target.value })} className="input" />
                </div>
              </div>

              <div>
                <label className="label">Content (HTML/Text) *</label>
                <textarea value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} rows={10} className="input font-mono text-sm" placeholder="Write your content here..." />
              </div>

              <div>
                <label className="label">Tags (comma separated)</label>
                <input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} className="input" placeholder="e.g. accounting, tips, 2024" />
              </div>

              <div className="flex items-center gap-2 py-2">
                <input type="checkbox" id="isPublished" checked={form.isPublished} onChange={e => setForm({ ...form, isPublished: e.target.checked })} className="w-4 h-4 text-primary-600 rounded" />
                <label htmlFor="isPublished" className="text-sm text-slate-700 font-medium">Publish this article immediately</label>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t">
              <button onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary">
                {saving ? 'Saving...' : <><FiSave /> {editing ? 'Update' : 'Publish'}</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
