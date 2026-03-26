import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Save, Activity, Package, Users, Settings, AlertTriangle, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';

const TABLES = [
  { id: 'employees', label: 'Employees', icon: <Users size={22} />, color: '#3b82f6' },
  { id: 'onroll', label: 'Onroll', icon: <Activity size={22} />, color: '#10b981' },
  { id: 'product_details', label: 'Products', icon: <Package size={22} />, color: '#f59e0b' },
  { id: 'incident_details', label: 'Incidents', icon: <AlertTriangle size={22} />, color: '#ef4444' },
  { id: 'issue_skills', label: 'Skills', icon: <Settings size={22} />, color: '#8b5cf6' }
];

export default function AdminDashboard() {
  const [activeTable, setActiveTable] = useState('employees');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ visible: false, type: '', message: '' });
  
  const [stats, setStats] = useState({
    employees: 0, onroll: 0, product_details: 0, incident_details: 0, issue_skills: 0
  });

  const fetchTableData = async (tableName) => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:8001/api/admin/${tableName}`);
      const json = await res.json();
      setData(json);
      setStats(prev => ({ ...prev, [tableName]: json.length }));
    } catch (e) {
      showToast('error', 'Telemetry disconnected.');
    }
    setLoading(false);
  };
  
  useEffect(() => {
    TABLES.forEach(async (t) => {
      try {
        const res = await fetch(`http://localhost:8001/api/admin/${t.id}`);
        const json = await res.json();
        setStats(prev => ({ ...prev, [t.id]: json.length }));
      } catch(e) {}
    });
  }, []);

  useEffect(() => {
    fetchTableData(activeTable);
  }, [activeTable]);

  const showToast = (type, message) => {
    setToast({ visible: true, type, message });
    setTimeout(() => setToast({ visible: false, type: '', message: '' }), 3000);
  };

  const handleCellChange = (rowIndex, colKey, newValue) => {
    const updatedData = [...data];
    updatedData[rowIndex][colKey] = newValue;
    setData(updatedData);
  };

  const handleAddRow = () => {
    if (data.length === 0) return;
    const newRow = Object.keys(data[0]).reduce((acc, key) => { acc[key] = ''; return acc; }, {});
    setData([newRow, ...data]);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`http://localhost:8001/api/admin/${activeTable}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        showToast('success', 'Database saved cleanly!');
      } else {
        showToast('error', 'Commit rejected.');
      }
    } catch (e) {
      showToast('error', 'Network failure.');
    }
    setSaving(false);
  };

  return (
    <div className="min-h-screen relative p-6 md:p-12 overflow-x-hidden" style={{ background: '#f0f4f8', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Abstract Background Shapes mapping to the exact reference */}
      <div className="absolute top-[-5%] left-[-5%] w-[600px] h-[600px] rounded-full bg-blue-300/30 blur-[120px] -z-10 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[800px] h-[800px] rounded-full bg-indigo-300/20 blur-[150px] -z-10 pointer-events-none"></div>

      <div className="max-w-[1400px] mx-auto">
        {/* Header */}
        <header className="flex justify-between items-end mb-16">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
            <h1 className="text-4xl md:text-[2.5rem] font-bold text-slate-900 mb-3 tracking-tight">System Admin Console</h1>
            <p className="text-lg text-slate-500 font-medium">Manage and view <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600 font-bold">Centrica</span> routing tables.</p>
          </motion.div>
        </header>

        {/* Stats Grid matching "stat-card glass" from UserPage */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
          {TABLES.map((stat, i) => (
            <motion.div
              key={stat.id}
              onClick={() => setActiveTable(stat.id)}
              className={`p-6 flex items-center gap-5 rounded-[24px] cursor-pointer transition-all duration-300 border ${
                activeTable === stat.id 
                  ? 'bg-white/80 backdrop-blur-xl border-blue-200 shadow-[0_12px_40px_rgba(59,130,246,0.15)] scale-[1.02]' 
                  : 'bg-white/40 backdrop-blur-md border-white/60 shadow-lg shadow-black/[0.02] hover:bg-white/60 hover:shadow-xl'
              }`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <div 
                className="w-[52px] h-[52px] rounded-2xl flex items-center justify-center bg-white/60 shadow-sm border border-white"
                style={{ color: stat.color }}
              >
                {stat.icon}
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.15em] mb-1">{stat.label}</span>
                <span className="text-[1.75rem] font-extrabold text-slate-800 leading-none">{stats[stat.id] || 0}</span>
                <span className="text-[10px] text-blue-500 font-bold mt-1 tracking-wider uppercase">Active Data Cells</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main Glass Section mirroring "user-section glass full-width" */}
        <motion.section
          className="bg-white/50 backdrop-blur-2xl rounded-[32px] border border-white/80 shadow-[0_8px_32px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          {/* Glass Header matching "section-header" */}
          <div className="px-8 py-7 flex flex-wrap gap-4 items-center justify-between border-b border-slate-200/50 bg-white/30">
            <div className="flex items-center gap-3">
               <Database className="text-blue-500" size={24} />
               <h2 className="text-xl md:text-2xl font-bold text-slate-800 capitalize tracking-tight">{activeTable.replace(/_/g, ' ')} Telemetry</h2>
            </div>
            <div className="flex gap-3">
               <button 
                 onClick={handleAddRow}
                 className="px-6 py-2.5 bg-white/80 border border-slate-200 hover:border-blue-300 hover:bg-white text-slate-700 hover:text-blue-600 rounded-xl font-bold text-sm transition-all shadow-sm flex items-center shadow-black/[0.02] active:scale-95"
               >
                 Insert New Record
               </button>
               <button 
                 onClick={handleSave}
                 disabled={saving}
                 className="px-6 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_8px_20px_rgba(37,99,235,0.25)] hover:shadow-[0_10px_25px_rgba(37,99,235,0.35)] disabled:opacity-50 disabled:shadow-none rounded-xl font-bold text-sm transition-all active:scale-95 flex items-center"
               >
                 {saving ? <RefreshCw className="animate-spin mr-2" size={16} /> : <Save className="mr-2" size={16} />}
                 Sync Database
               </button>
            </div>
          </div>

          {/* Table Container wrapping matching "activity-table" */}
          <div className="p-8 overflow-x-auto custom-scrollbar min-h-[400px]">
            {loading ? (
               <div className="flex items-center justify-center h-[300px]">
                 <RefreshCw className="animate-spin text-blue-500 opacity-80" size={32} />
               </div>
            ) : data.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-[300px] text-slate-400">
                 <div className="w-16 h-16 rounded-3xl bg-white shadow-sm flex items-center justify-center mb-5 border border-slate-100">
                    <Database size={28} className="text-slate-300" />
                 </div>
                 <p className="font-semibold text-lg text-slate-500 tracking-tight">No telemetry actively recorded.</p>
               </div>
            ) : (
               <table className="w-full text-left border-collapse">
                 <thead>
                   <tr>
                     {Object.keys(data[0]).map((key) => (
                       <th key={key} className="px-5 py-4 text-[11px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-200/60 whitespace-nowrap">
                         {key.replace(/_/g, ' ')}
                       </th>
                     ))}
                   </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-100/60">
                   {data.map((row, rowIndex) => (
                     <tr key={rowIndex} className="hover:bg-white/60 transition-colors">
                       {Object.entries(row).map(([colKey, val]) => (
                         <td key={colKey} className="px-3 py-3 align-middle">
                           <input 
                             type="text"
                             value={val !== null ? val : ''}
                             onChange={(e) => handleCellChange(rowIndex, colKey, e.target.value)}
                             className="w-full min-w-[120px] bg-transparent border border-transparent px-3 py-2 text-sm font-medium text-slate-700 focus:bg-white focus:border-blue-300 focus:ring-4 focus:ring-blue-100 focus:shadow-sm rounded-xl outline-none transition-all placeholder:text-slate-300"
                             placeholder="Empty"
                           />
                         </td>
                       ))}
                     </tr>
                   ))}
                 </tbody>
               </table>
            )}
          </div>
        </motion.section>

        {/* Sleek Minimalist Toast */}
        <AnimatePresence>
          {toast.visible && (
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className={`fixed bottom-8 right-10 z-50 flex items-center px-6 py-4 rounded-2xl shadow-[0_15px_40px_rgba(0,0,0,0.15)] backdrop-blur-xl border ${toast.type === 'success' ? 'bg-emerald-50/95 border-emerald-200 text-emerald-800' : 'bg-red-50/95 border-red-200 text-red-800'}`}
            >
              {toast.type === 'success' ? <CheckCircle2 className="mr-3 text-emerald-500" size={20} /> : <AlertCircle className="mr-3 text-red-500" size={20} />}
              <span className="font-semibold text-[15px] tracking-tight">{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { height: 10px; width: 10px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(148, 163, 184, 0.4); border-radius: 20px; border: 2px solid #f8fafc; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(100, 116, 139, 0.6); }
      `}} />
    </div>
  );
}
