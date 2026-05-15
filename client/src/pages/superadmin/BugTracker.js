import React, { useState, useEffect } from 'react';
import { FiCheckCircle, FiClock, FiAlertCircle } from 'react-icons/fi';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function BugTracker() {
  const [bugs, setBugs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBug, setSelectedBug] = useState(null);
  const [solution, setSolution] = useState('');

  useEffect(() => {
    fetchBugs();
  }, []);

  const fetchBugs = () => {
    api.get('/bugs')
      .then(r => setBugs(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const handleUpdate = async (status) => {
    try {
      await api.put(`/bugs/${selectedBug.id}`, { status, solution });
      toast.success('Bug report updated');
      fetchBugs();
      if (status === 'resolved') setSelectedBug(null);
      else setSelectedBug({ ...selectedBug, status, solution });
    } catch (err) {
      toast.error('Failed to update bug report');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this bug report?')) return;
    try {
      await api.delete(`/bugs/${id}`);
      toast.success('Deleted');
      fetchBugs();
      if (selectedBug?.id === id) setSelectedBug(null);
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6">
      {/* Bug List */}
      <div className="w-1/3 bg-white rounded-2xl shadow-card overflow-hidden flex flex-col">
        <div className="p-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-800">Reported Issues</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {bugs.map(bug => (
            <button key={bug.id} onClick={() => { setSelectedBug(bug); setSolution(bug.solution || ''); }}
              className={`w-full text-left p-4 border-b border-slate-50 transition-colors ${selectedBug?.id === bug.id ? 'bg-primary-50 border-l-4 border-l-primary-500' : 'hover:bg-slate-50 border-l-4 border-l-transparent'}`}>
              <div className="flex items-center justify-between mb-1">
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                  bug.status === 'resolved' ? 'bg-emerald-100 text-emerald-700' : 
                  bug.status === 'in-progress' ? 'bg-blue-100 text-blue-700' : 'bg-rose-100 text-rose-700'
                }`}>
                  {bug.status.toUpperCase()}
                </span>
                <span className="text-[10px] text-slate-400">{new Date(bug.createdAt).toLocaleDateString()}</span>
              </div>
              <h3 className="font-medium text-slate-800 truncate">{bug.title}</h3>
              <p className="text-xs text-slate-500 truncate mt-1">{bug.source} - {bug.reportedBy?.name || 'User'}</p>
            </button>
          ))}
          {bugs.length === 0 && <div className="p-8 text-center text-slate-400">No bugs reported</div>}
        </div>
      </div>

      {/* Bug Details */}
      <div className="flex-1 bg-white rounded-2xl shadow-card p-6 flex flex-col">
        {selectedBug ? (
          <>
            <div className="flex items-start justify-between mb-6">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 mb-2">{selectedBug.title}</h1>
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <span className="flex items-center gap-1"><FiAlertCircle /> Source: {selectedBug.source}</span>
                  <span className="flex items-center gap-1"><FiClock /> Reported: {new Date(selectedBug.createdAt).toLocaleString()}</span>
                </div>
              </div>
              <button onClick={() => handleDelete(selectedBug.id)} className="text-sm text-rose-500 hover:underline">Delete</button>
            </div>

            <div className="bg-slate-50 rounded-xl p-4 mb-6 whitespace-pre-wrap text-slate-700 text-sm border border-slate-100">
              {selectedBug.description}
            </div>

            <div className="flex-1 flex flex-col">
              <label className="block text-sm font-semibold text-slate-700 mb-2">Solution / Notes</label>
              <textarea 
                value={solution} 
                onChange={e => setSolution(e.target.value)}
                className="input flex-1 resize-none w-full mb-4" 
                placeholder="Write the solution or steps taken to fix this..."
              />
              
              <div className="flex justify-end gap-3 mt-auto">
                {selectedBug.status !== 'in-progress' && (
                  <button onClick={() => handleUpdate('in-progress')} className="btn-secondary">Mark In-Progress</button>
                )}
                <button onClick={() => handleUpdate('resolved')} className="btn-primary flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 border-none">
                  <FiCheckCircle /> Resolve & Save
                </button>
                {selectedBug.status === 'in-progress' && (
                  <button onClick={() => handleUpdate('in-progress')} className="btn-secondary">Save Notes</button>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-400 flex-col gap-4">
            <FiAlertCircle size={48} className="opacity-20" />
            <p>Select a bug report to view details and provide a solution.</p>
          </div>
        )}
      </div>
    </div>
  );
}
