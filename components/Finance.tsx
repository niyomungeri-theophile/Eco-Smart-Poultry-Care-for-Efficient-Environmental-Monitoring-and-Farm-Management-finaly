
import React, { useState, useEffect, useMemo } from 'react';
import { ref, onValue, push, update } from 'firebase/database';
import { db } from '../services/firebase';
import { Transaction } from '../types';
import { Language, translations } from '../services/translations';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell 
} from 'recharts';

export const Finance: React.FC<{ language: Language; isDarkMode: boolean }> = ({ language, isDarkMode }) => {
  const t = translations[language] || translations['en'];
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterMode, setFilterMode] = useState<'all' | 'week' | 'month'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  const [form, setForm] = useState({ 
    type: 'income' as 'income' | 'expense', 
    category: 'Egg Sales', 
    otherDetail: '',
    amount: '' 
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCSVExporting, setIsCSVExporting] = useState(false);

  const DB_PATH = 'ecoSmartPoultry/transactions';

  const setRange = (mode: 'all' | 'week' | 'month') => {
    const now = new Date();
    const end = now.toISOString().split('T')[0];
    let start = '';
    
    if (mode === 'week') {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      start = d.toISOString().split('T')[0];
    } else if (mode === 'month') {
      const d = new Date();
      d.setDate(d.getDate() - 30);
      start = d.toISOString().split('T')[0];
    } else {
      if (transactions.length > 0) {
        const sorted = [...transactions].sort((a, b) => a.timestamp - b.timestamp);
        start = new Date(sorted[0].timestamp).toISOString().split('T')[0];
      } else {
        start = end;
      }
    }
    setStartDate(start);
    setEndDate(end);
    setFilterMode(mode);
  };

  useEffect(() => {
    setLoading(true);
    const unsub = onValue(ref(db, DB_PATH), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const list = Object.entries(data).map(([id, val]: [string, any]) => ({
          id, ...val, amount: Number(val.amount) || 0
        }));
        const sorted = list.sort((a, b) => b.timestamp - a.timestamp);
        setTransactions(sorted);
        
        if (!startDate) {
          const now = new Date();
          setEndDate(now.toISOString().split('T')[0]);
          if (sorted.length > 0) {
            setStartDate(new Date(sorted[sorted.length - 1].timestamp).toISOString().split('T')[0]);
          }
        }
      } else {
        setTransactions([]);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const filteredTransactions = useMemo(() => {
    if (!startDate || !endDate) return transactions;
    const s = new Date(startDate).setHours(0,0,0,0);
    const e = new Date(endDate).setHours(23,59,59,999);
    return transactions.filter(tr => tr.timestamp >= s && tr.timestamp <= e);
  }, [transactions, startDate, endDate]);

  const stats = useMemo(() => {
    const income = filteredTransactions.filter(tr => tr.type === 'income').reduce((acc, tr) => acc + tr.amount, 0);
    const expense = filteredTransactions.filter(tr => tr.type === 'expense').reduce((acc, tr) => acc + tr.amount, 0);
    return { income, expense, profit: income - expense };
  }, [filteredTransactions]);

  const pieData = useMemo(() => {
    const categories: Record<string, number> = {};
    filteredTransactions.filter(tr => tr.type === 'expense').forEach(tr => {
      categories[tr.category] = (categories[tr.category] || 0) + tr.amount;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [filteredTransactions]);

  const barData = [
    { name: t.totalIncome, amount: stats.income },
    { name: t.totalExpense, amount: stats.expense }
  ];

  const PIE_COLORS = ['#6366f1', '#f43f5e', '#fbbf24', '#10b981', '#8b5cf6'];

  const handleSave = async () => {
    if (!form.amount || isNaN(parseFloat(form.amount))) return;
    setIsProcessing(true);
    try {
      const payload = {
        type: form.type,
        category: form.category === t.other ? `${t.other}: ${form.otherDetail}` : form.category,
        amount: parseFloat(form.amount),
        date: new Date().toLocaleDateString('en-GB'),
        timestamp: Date.now()
      };
      if (editingId) {
        await update(ref(db, `${DB_PATH}/${editingId}`), payload);
        setEditingId(null);
      } else {
        await push(ref(db, DB_PATH), payload);
      }
      setForm({ type: 'income', category: 'Egg Sales', otherDetail: '', amount: '' });
    } catch (err) { alert(t.sysError); }
    finally { setIsProcessing(false); }
  };

  const handleExportCSV = () => {
    setIsCSVExporting(true);
    const headers = ["Date", "Category", "Type", "Amount (RWF)"];
    const rows = filteredTransactions.map(tr => [
      tr.date,
      `"${tr.category}"`,
      tr.type.toUpperCase(),
      tr.amount
    ]);
    
    // Summary rows added to CSV
    const summaryRows = [
      ["", "", "", ""],
      ["SUMMARY REPORT", "", "", ""],
      ["Total Income", "", "", stats.income],
      ["Total Expenses", "", "", stats.expense],
      ["Net Profit", "", "", stats.profit],
    ];

    const csvContent = "\uFEFF" 
      + headers.join(",") + "\n"
      + rows.map(e => e.join(",")).join("\n") + "\n"
      + summaryRows.map(e => e.join(",")).join("\n");
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Poultry_Financial_Report_${new Date().toLocaleDateString('en-GB').replace(/\//g, '-')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setIsCSVExporting(false);
  };

  const cardClass = isDarkMode ? 'bg-[#0f172a] border-slate-800' : 'bg-white border-slate-100 shadow-sm';
  const inputClass = isDarkMode ? 'bg-[#1e293b] border-slate-700 text-white' : 'bg-slate-50 border-slate-200 text-slate-900';

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
      <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Scanning Database...</p>
    </div>
  );

  return (
    <div className={`space-y-8 animate-in fade-in duration-700 pb-16 font-sans ${isDarkMode ? 'text-slate-100' : 'text-slate-900'}`}>
      
      {/* 1. Header with Controls */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 border-b border-slate-800/10 pb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight uppercase italic drop-shadow-sm">{t.financialDashboard}</h1>
          <div className="flex items-center space-x-6 mt-4">
             <button onClick={() => setRange('all')} className={`text-[11px] font-black uppercase tracking-[0.2em] transition-all pb-1 ${filterMode === 'all' ? 'text-indigo-500 border-b-2 border-indigo-500' : 'text-slate-500 hover:text-slate-300'}`}>ALL TIME</button>
             <button onClick={() => setRange('week')} className={`text-[11px] font-black uppercase tracking-[0.2em] transition-all pb-1 ${filterMode === 'week' ? 'text-indigo-500 border-b-2 border-indigo-500' : 'text-slate-500 hover:text-slate-300'}`}>{t.thisWeek}</button>
             <button onClick={() => setRange('month')} className={`text-[11px] font-black uppercase tracking-[0.2em] transition-all pb-1 ${filterMode === 'month' ? 'text-indigo-500 border-b-2 border-indigo-500' : 'text-slate-500 hover:text-slate-300'}`}>{t.thisMonth}</button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
           {/* Date Range Box */}
           <div className={`flex items-center px-6 py-4 rounded-[1.5rem] border transition-all ${isDarkMode ? 'bg-[#0f172a] border-slate-800 shadow-xl' : 'bg-white border-slate-200'}`}>
              <div className="flex flex-col min-w-[100px]">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">FROM</span>
                <input type="date" className="bg-transparent text-sm font-black outline-none cursor-pointer" value={startDate} onChange={e => { setStartDate(e.target.value); setFilterMode('all'); }} />
              </div>
              <div className="mx-6 text-slate-600 font-black text-xs italic">TO</div>
              <div className="flex flex-col min-w-[100px]">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">TO</span>
                <input type="date" className="bg-transparent text-sm font-black outline-none cursor-pointer" value={endDate} onChange={e => { setEndDate(e.target.value); setFilterMode('all'); }} />
              </div>
           </div>

           {/* Export Control */}
           <button 
             onClick={handleExportCSV} 
             disabled={isCSVExporting}
             className={`px-8 py-4.5 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all active:scale-95 flex items-center space-x-3 shadow-2xl ${isDarkMode ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-900/40' : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100'}`}
           >
             {isCSVExporting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>}
             <span>{isCSVExporting ? 'PROCESSING...' : 'DOWNLOAD EXCEL (CSV)'}</span>
           </button>
        </div>
      </div>

      {/* 2. Main Stats Section */}
      <div className="space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className={`p-10 rounded-[2.5rem] relative overflow-hidden shadow-2xl transition-all hover:scale-105 ${isDarkMode ? 'bg-emerald-600' : 'bg-emerald-500'} text-white`}>
             <p className="text-[11px] font-black uppercase tracking-widest mb-3 opacity-80">{t.totalIncome}</p>
             <h2 className="text-5xl font-black tracking-tighter">{stats.income.toLocaleString()} <span className="text-sm opacity-60 ml-1">RWF</span></h2>
             <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
          </div>
          <div className={`p-10 rounded-[2.5rem] relative overflow-hidden shadow-2xl transition-all hover:scale-105 ${isDarkMode ? 'bg-rose-600' : 'bg-rose-500'} text-white`}>
             <p className="text-[11px] font-black uppercase tracking-widest mb-3 opacity-80">{t.totalExpense}</p>
             <h2 className="text-5xl font-black tracking-tighter">{stats.expense.toLocaleString()} <span className="text-sm opacity-60 ml-1">RWF</span></h2>
             <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white/10 rounded-full blur-3xl"></div>
          </div>
          <div className={`p-10 rounded-[2.5rem] border-4 transition-all hover:scale-105 ${stats.profit >= 0 ? 'border-indigo-500/30' : 'border-rose-500/30'} ${isDarkMode ? 'bg-[#0f172a]' : 'bg-slate-50'}`}>
             <p className="text-[11px] font-black text-slate-500 uppercase tracking-widest mb-3">{t.netProfit}</p>
             <h2 className={`text-5xl font-black tracking-tighter ${stats.profit >= 0 ? 'text-indigo-500' : 'text-rose-500'}`}>
               {stats.profit.toLocaleString()} <span className="text-sm opacity-60 ml-1">RWF</span>
             </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className={`p-10 rounded-[3rem] border transition-all ${cardClass}`}>
            <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-500 italic mb-10">{t.expenseBreakdown}</h3>
            <div className="h-[300px] w-full">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={pieData} cx="50%" cy="50%" innerRadius={75} outerRadius={110} paddingAngle={10} dataKey="value" stroke="none">
                      {pieData.map((_, index) => <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '1.5rem', border: 'none', fontWeight: '900', fontSize: '11px', boxShadow: '0 25px 50px rgba(0,0,0,0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-[10px] font-black text-slate-400 uppercase tracking-widest italic">{t.noEntries}</div>
              )}
            </div>
          </div>

          <div className={`p-10 rounded-[3rem] border transition-all ${cardClass}`}>
            <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-500 italic mb-10">{t.profitVsLoss}</h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} barGap={0}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#1e293b' : '#f1f5f9'} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#64748b'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900, fill: '#64748b'}} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '1.5rem', border: 'none', fontWeight: '900', fontSize: '11px' }} />
                  <Bar dataKey="amount" radius={[15, 15, 0, 0]} barSize={50}>
                     {barData.map((entry, index) => <Cell key={index} fill={entry.name === t.totalIncome ? '#10b981' : '#f43f5e'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* History Table */}
        <div className={`p-10 rounded-[3rem] border transition-all overflow-hidden ${cardClass}`}>
           <h3 className="text-2xl font-black mb-8 tracking-tighter uppercase italic drop-shadow-sm">{t.historyLog}</h3>
           <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[10px] font-black uppercase text-slate-400 border-b border-slate-800/10">
                    <th className="px-6 py-6 tracking-widest">DATE</th>
                    <th className="px-6 py-6 tracking-widest">{t.categoryLabel}</th>
                    <th className="px-6 py-6 tracking-widest">{t.typeLabel}</th>
                    <th className="px-6 py-6 text-right tracking-widest">{t.amountRwf}</th>
                  </tr>
                </thead>
                <tbody className="text-[13px] font-bold">
                  {filteredTransactions.map((tr_row) => (
                    <tr key={tr_row.id} className="border-b border-slate-800/5 hover:bg-slate-50/5 transition-colors">
                      <td className="px-6 py-6 text-slate-500">{tr_row.date}</td>
                      <td className="px-6 py-6 uppercase tracking-tight">{tr_row.category}</td>
                      <td className="px-6 py-6">
                         <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${tr_row.type === 'income' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-500 border border-rose-500/20'}`}>
                           {tr_row.type}
                         </span>
                      </td>
                      <td className={`px-6 py-6 text-right font-black text-base ${tr_row.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {tr_row.type === 'income' ? '+' : '-'}{tr_row.amount.toLocaleString()} <span className="text-[9px] opacity-60">RWF</span>
                      </td>
                    </tr>
                  ))}
                  {filteredTransactions.length === 0 && (
                    <tr><td colSpan={4} className="py-24 text-center text-[11px] font-black uppercase text-slate-500 tracking-[0.4em] italic">{t.noEntries}</td></tr>
                  )}
                </tbody>
              </table>
           </div>
        </div>
      </div>

      {/* 3. Form Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-10 border-t border-slate-800/10">
        <div className={`lg:col-span-4 p-10 rounded-[3rem] border shadow-2xl transition-all ${cardClass} h-fit`}>
           <h3 className="text-2xl font-black mb-10 tracking-tighter uppercase italic">{t.addTransaction}</h3>
           <div className="space-y-8">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.typeLabel}</label>
                <select className={`w-full p-5 rounded-2xl border font-black text-sm outline-none transition-all focus:ring-4 focus:ring-indigo-500/10 ${inputClass}`} value={form.type} onChange={e => setForm({...form, type: e.target.value as any})}>
                  <option value="income">{t.incomePlus}</option>
                  <option value="expense">{t.expenseMinus}</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.categoryLabel}</label>
                <select className={`w-full p-5 rounded-2xl border font-black text-sm outline-none transition-all focus:ring-4 focus:ring-indigo-500/10 ${inputClass}`} value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  {form.type === 'income' ? (
                    <><option>Egg Sales</option><option>Bird Sales</option><option>Manure Sales</option></>
                  ) : (
                    <><option>Feed Purchase</option><option>Medication</option><option>Energy Bill</option><option>Maintenance</option></>
                  )}
                  <option>{t.other}</option>
                </select>
              </div>
              {form.category === t.other && (
                <input type="text" placeholder={t.detail + "..."} className={`w-full p-5 rounded-2xl border font-black text-sm outline-none transition-all ${inputClass}`} value={form.otherDetail} onChange={e => setForm({...form, otherDetail: e.target.value})} />
              )}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.amountRwf}</label>
                <input type="number" placeholder="0.0" className={`w-full p-5 rounded-2xl border font-black text-base outline-none transition-all ${inputClass}`} value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} />
              </div>
              <button onClick={handleSave} disabled={isProcessing} className="w-full py-6 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-[12px] uppercase tracking-[0.3em] rounded-2xl shadow-2xl shadow-indigo-500/20 transition-all active:scale-95">
                {isProcessing ? 'PROCESSING...' : (editingId ? t.updateRecord : t.addRecord)}
              </button>
           </div>
        </div>

        <div className="lg:col-span-8 flex flex-col justify-center items-center text-center p-16 border-4 border-dashed border-slate-800/10 rounded-[4rem]">
           <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500 mb-8 border border-emerald-500/20 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
           </div>
           <h4 className="text-3xl font-black uppercase italic tracking-tighter drop-shadow-sm mb-4">{language === 'rw' ? 'Ibarura ry\'inyungu n\'igihombo' : 'Enterprise Audit Hub'}</h4>
           <p className="max-w-xl text-slate-500 text-sm font-bold leading-relaxed uppercase tracking-widest opacity-60 italic">
             {language === 'rw' 
               ? 'Ushobora gusohora amakuru yawe muri Excel kugira ngo uyisesengure neza cyangwa uyabike mu buryo bwizewe. Raporo isohoka irimo incamake y\'imari yawe yose.' 
               : 'Download your financial history in professional CSV format for deep analytical audits. The exported Excel file includes a comprehensive financial summary.'}
           </p>
        </div>
      </div>
    </div>
  );
};
