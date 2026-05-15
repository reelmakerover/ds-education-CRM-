// AdminResults.js
import React, { useEffect, useState } from 'react';
import { FiBarChart2, FiAward, FiFilter } from 'react-icons/fi';
import api from '../../utils/api';

export default function AdminResults() {
  const [results, setResults] = useState([]);
  const [exams, setExams] = useState([]);
  const [filterExam, setFilterExam] = useState('');
  const [view, setView] = useState('list'); // list | leaderboard

  useEffect(() => {
    api.get('/exams').then(r => setExams(r.data));
  }, []);

  useEffect(() => {
    const params = {};
    if (filterExam) params.exam = filterExam;
    api.get(view === 'leaderboard' ? '/results/leaderboard' : '/results', { params }).then(r => setResults(r.data));
  }, [filterExam, view]);

  const gradeColor = { 'A+': 'bg-emerald-100 text-emerald-700', A: 'bg-teal-100 text-teal-700', 'B+': 'bg-blue-100 text-blue-700', B: 'bg-primary-100 text-primary-700', C: 'bg-yellow-100 text-yellow-700', F: 'bg-rose-100 text-rose-700' };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900">Exam Results</h1>
        <p className="text-slate-500 text-sm">{results.length} results recorded</p>
      </div>
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex rounded-xl border border-slate-200 overflow-hidden">
          {['list','leaderboard'].map(v => (
            <button key={v} onClick={() => setView(v)} className={`px-4 py-2 text-sm font-medium capitalize transition-all ${view === v ? 'bg-primary-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
              {v === 'list' ? <><FiBarChart2 className="inline mr-1.5" />All Results</> : <><FiAward className="inline mr-1.5" />Leaderboard</>}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 text-slate-500"><FiFilter size={14}/></div>
        <select value={filterExam} onChange={e => setFilterExam(e.target.value)} className="input py-2 w-auto min-w-48">
          <option value="">All Exams</option>
          {exams.map(e => <option key={e.id} value={e.id}>{e.title}</option>)}
        </select>
      </div>

      <div className="card overflow-hidden">
        <table className="data-table">
          <thead>
            <tr>
              {view === 'leaderboard' && <th>Rank</th>}
              <th>Student</th>
              <th>Exam</th>
              <th>Score</th>
              <th>Grade</th>
              <th>Status</th>
              <th>Submitted</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={r.id}>
                {view === 'leaderboard' && (
                  <td>
                    <span className={`font-bold text-lg ${i === 0 ? 'text-gold-500' : i === 1 ? 'text-slate-400' : i === 2 ? 'text-orange-500' : 'text-slate-500'}`}>
                      #{r.rank || i + 1}
                    </span>
                  </td>
                )}
                <td>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-600 text-white flex items-center justify-center text-sm font-bold">{r.student?.name?.[0]}</div>
                    <div>
                      <div className="font-medium text-sm text-slate-900">{r.student?.name}</div>
                      <div className="text-xs text-slate-400">{r.student?.enrollmentNo}</div>
                    </div>
                  </div>
                </td>
                <td><div className="text-sm">{r.exam?.title || r.subject?.name}</div></td>
                <td>
                  <div className="text-sm font-semibold">{r.marksObtained} / {r.totalMarks}</div>
                  <div className="text-xs text-slate-400">{r.percentage?.toFixed(1)}%</div>
                </td>
                <td><span className={`badge text-xs ${gradeColor[r.grade] || 'bg-slate-100 text-slate-600'}`}>{r.grade}</span></td>
                <td><span className={`badge text-xs ${r.status === 'pass' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>{r.status}</span></td>
                <td className="text-xs text-slate-500">{new Date(r.submittedAt).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
            {results.length === 0 && <tr><td colSpan={7} className="text-center py-10 text-slate-400">No results yet</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}
