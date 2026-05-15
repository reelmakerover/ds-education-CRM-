import React, { useEffect, useState } from 'react';
import { FiPlus, FiTrash2, FiX, FiSave, FiUpload, FiDownload, FiFilter } from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const EMPTY = { question: '', optionA: '', optionB: '', optionC: '', optionD: '', correctAnswer: 'A', course: '', subject: '', difficulty: 'medium', marks: 1 };

export default function AdminQuestions() {
  const [questions, setQuestions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [filterCourse, setFilterCourse] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const fetch = async () => {
    const params = {};
    if (filterCourse) params.course = filterCourse;
    if (filterSubject) params.subject = filterSubject;
    const [q, c, s] = await Promise.all([api.get('/exams/questions', { params }), api.get('/courses'), api.get('/courses/subjects')]);
    setQuestions(q.data); setCourses(c.data); setSubjects(s.data);
  };
  useEffect(() => { fetch(); }, [filterCourse, filterSubject]);

  const filteredSubjects = filterCourse ? subjects.filter(s => s.course?.id === filterCourse || s.course === filterCourse) : subjects;
  const modalSubjects = form.course ? subjects.filter(s => s.course?.id === form.course || s.course === form.course) : subjects;

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.post('/exams/questions', form);
      toast.success('Question added');
      fetch(); setModal(false); setForm(EMPTY);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    await api.delete(`/exams/questions/${id}`);
    toast.success('Question deleted');
    fetch();
  };

  const handleImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImporting(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const { data } = await api.post('/exams/questions/import', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setImportResult(data);
      toast.success(`Imported ${data.imported} questions`);
      fetch();
    } catch (err) { toast.error(err.response?.data?.message || 'Import failed'); }
    finally { setImporting(false); e.target.value = ''; }
  };

  const downloadTemplate = () => {
    const header = 'Question,Option A,Option B,Option C,Option D,Correct Answer,Course,Subject,Difficulty\n';
    const sample = 'Which concept states assets = liabilities + capital?,Assets,Capital,Liabilities,Equity,A,CA Foundation,Accounting,medium\n';
    const blob = new Blob([header + sample], { type: 'text/csv' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = 'DS_Questions_Template.csv'; a.click();
  };

  const inp = (f) => ({ value: form[f] ?? '', onChange: e => setForm(p => ({ ...p, [f]: e.target.value })) });
  const diffColor = { easy: 'bg-emerald-100 text-emerald-700', medium: 'bg-yellow-100 text-yellow-700', hard: 'bg-rose-100 text-rose-700' };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Question Bank</h1>
          <p className="text-slate-500 text-sm">{questions.length} questions in database</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={downloadTemplate} className="btn-secondary py-2 px-4 text-sm"><FiDownload size={14}/> Template</button>
          <label className={`btn-secondary py-2 px-4 text-sm cursor-pointer ${importing ? 'opacity-50' : ''}`}>
            <FiUpload size={14}/> {importing ? 'Importing...' : 'Import Excel'}
            <input type="file" accept=".xlsx,.xls,.csv" onChange={handleImport} className="hidden" disabled={importing} />
          </label>
          <button onClick={() => setModal(true)} className="btn-primary py-2 px-4 text-sm"><FiPlus /> Add Question</button>
        </div>
      </div>

      {/* Import Result */}
      {importResult && (
        <div className="card p-4 border-l-4 border-emerald-500 bg-emerald-50">
          <div className="flex items-start justify-between">
            <div>
              <div className="font-semibold text-emerald-800">Import Complete</div>
              <div className="text-sm text-emerald-700">✓ {importResult.imported} imported successfully out of {importResult.total} total</div>
              {importResult.errors.length > 0 && (
                <div className="mt-2 text-xs text-rose-600 space-y-1">
                  {importResult.errors.slice(0, 3).map((e, i) => <div key={i}>{e}</div>)}
                </div>
              )}
            </div>
            <button onClick={() => setImportResult(null)} className="text-emerald-600 hover:text-emerald-800"><FiX size={16}/></button>
          </div>
        </div>
      )}

      {/* Excel Format Guide */}
      <div className="card p-4 bg-blue-50 border border-blue-200">
        <div className="font-semibold text-blue-900 text-sm mb-2">📊 Excel Import Format</div>
        <div className="grid grid-cols-3 md:grid-cols-9 gap-1">
          {['Question','Option A','Option B','Option C','Option D','Correct Answer','Course','Subject','Difficulty'].map(h => (
            <div key={h} className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded font-mono text-center">{h}</div>
          ))}
        </div>
        <p className="text-blue-700 text-xs mt-2">Correct Answer: A/B/C/D · Course & Subject must match exactly · Difficulty: easy/medium/hard</p>
      </div>

      {/* Filters */}
      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <FiFilter className="text-slate-400" />
        <select value={filterCourse} onChange={e => { setFilterCourse(e.target.value); setFilterSubject(''); }} className="input py-2 w-auto min-w-40">
          <option value="">All Courses</option>
          {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select value={filterSubject} onChange={e => setFilterSubject(e.target.value)} className="input py-2 w-auto min-w-40">
          <option value="">All Subjects</option>
          {filteredSubjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {/* Questions Table */}
      <div className="card overflow-hidden">
        <table className="data-table">
          <thead><tr><th>#</th><th>Question</th><th>Options</th><th>Answer</th><th>Course / Subject</th><th>Difficulty</th><th></th></tr></thead>
          <tbody>
            {questions.map((q, i) => (
              <tr key={q.id}>
                <td className="text-slate-400 text-xs">{i + 1}</td>
                <td className="max-w-xs"><div className="truncate text-sm font-medium text-slate-800">{q.question}</div></td>
                <td className="text-xs text-slate-500 max-w-xs">
                  <div>A: {q.optionA}</div><div>B: {q.optionB}</div>
                </td>
                <td><span className="badge bg-emerald-100 text-emerald-700">{q.correctAnswer}</span></td>
                <td>
                  <div className="text-xs">{q.course?.name || '—'}</div>
                  <div className="text-xs text-slate-400">{q.subject?.name || '—'}</div>
                </td>
                <td><span className={`badge text-xs ${diffColor[q.difficulty]}`}>{q.difficulty}</span></td>
                <td><button onClick={() => handleDelete(q.id)} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"><FiTrash2 size={14}/></button></td>
              </tr>
            ))}
            {questions.length === 0 && <tr><td colSpan={7} className="text-center py-10 text-slate-400">No questions found. Add manually or import from Excel.</td></tr>}
          </tbody>
        </table>
      </div>

      {/* Add Question Modal */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 overflow-y-auto py-6 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl my-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="font-semibold text-slate-900">Add New Question</h2>
              <button onClick={() => setModal(false)} className="p-2 hover:bg-slate-100 rounded-lg"><FiX /></button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="col-span-2">
                <label className="label">Question *</label>
                <textarea {...inp('question')} rows={3} className="input resize-none" placeholder="Enter the question text..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                {['A','B','C','D'].map(opt => (
                  <div key={opt}>
                    <label className="label">Option {opt} *</label>
                    <input {...inp(`option${opt}`)} className="input" placeholder={`Option ${opt}`} />
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="label">Correct Answer *</label>
                  <select {...inp('correctAnswer')} className="input">
                    {['A','B','C','D'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Difficulty</label>
                  <select {...inp('difficulty')} className="input">
                    {['easy','medium','hard'].map(d => <option key={d}>{d}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Marks</label>
                  <input type="number" {...inp('marks')} className="input" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Course *</label>
                  <select value={form.course} onChange={e => setForm(p => ({...p, course: e.target.value, subject: ''}))} className="input">
                    <option value="">Select course</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Subject *</label>
                  <select {...inp('subject')} className="input">
                    <option value="">Select subject</option>
                    {modalSubjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t">
              <button onClick={() => setModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="btn-primary">{saving ? 'Saving...' : <><FiSave /> Add Question</>}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
