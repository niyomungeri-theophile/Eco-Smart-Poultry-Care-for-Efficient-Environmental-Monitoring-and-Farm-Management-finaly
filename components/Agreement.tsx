
import React, { useState } from 'react';

export const Agreement: React.FC = () => {
  const [formData, setFormData] = useState({
    buyerName: '',
    buyerOccupation: '',
    buyerPhone: '',
    buyerEmail: '',
    buyerAddress: '',
    systemPrice: '',
    paymentMethod: 'Cash',
    depositPaid: '',
    remainingBalance: '',
    supportMonths: '12'
  });

  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownloadPDF = () => {
    const element = document.getElementById('agreement-document');
    if (!element) return;

    setIsDownloading(true);

    const opt = {
      margin: [5, 5, 5, 5],
      filename: `Agreement_Tungchicks_${formData.buyerName.replace(/\s+/g, '_') || 'Client'}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2.5, 
        useCORS: true,
        letterRendering: true,
        backgroundColor: '#ffffff'
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // @ts-ignore
    html2pdf().set(opt).from(element).save().then(() => {
      setIsDownloading(false);
    }).catch((err: any) => {
      console.error('PDF Generation Error:', err);
      setIsDownloading(false);
      window.print();
    });
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-700 pb-24 font-sans print:m-0 print:p-0">
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page { margin: 0.5cm; size: A4; }
          body { background: white !important; color: black !important; }
          .print-document-container { 
            margin: 0 !important; 
            padding: 20px !important; 
            box-shadow: none !important; 
            border: none !important;
            width: 100% !important;
          }
          .no-print { display: none !important; }
        }
        #agreement-document input::placeholder { color: #64748b !important; opacity: 1; }
      `}} />

      {/* Control Banner */}
      <div className="no-print bg-[#0f172a] p-8 rounded-[2rem] shadow-2xl border border-slate-800 flex flex-col md:flex-row justify-between items-center">
        <div className="space-y-1 text-center md:text-left">
          <h1 className="text-2xl font-black text-white tracking-tighter uppercase">Agreement Hub</h1>
          <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">Official Tungchicks Ltd Provisioning</p>
        </div>
        <button 
          onClick={handleDownloadPDF}
          disabled={isDownloading}
          className={`${isDownloading ? 'bg-slate-700 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-500 active:scale-95'} text-white px-6 py-3.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-xl flex items-center space-x-3 group`}
        >
          {isDownloading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <svg className="w-4 h-4 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
          )}
          <span>{isDownloading ? 'Processing...' : 'Download One-Page PDF'}</span>
        </button>
      </div>

      {/* One-Page Document Structure */}
      <div id="agreement-document" className="print-document-container bg-white text-slate-900 p-8 md:p-12 rounded-[2rem] shadow-2xl border border-slate-100 transition-all">
        {/* Header */}
        <div className="text-center space-y-2 mb-8 border-b-2 border-slate-900 pb-4">
          <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">SYSTEM SALES AND USAGE AGREEMENT</h2>
          <p className="text-[10px] font-bold text-slate-500">Eco-Smart Poultry Care with IoT Monitoring and Management</p>
        </div>

        <div className="grid grid-cols-2 gap-8">
          {/* Seller */}
          <section className="space-y-3">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-emerald-600 border-l-4 border-emerald-500 pl-3">Seller Details</h3>
            <div className="space-y-1.5 text-[11px] font-medium text-slate-800">
              <p className="font-black text-slate-900 text-sm">Tungchicks Ltd</p>
              <p className="font-bold text-slate-700 text-xs">CEO Eng. Theophile NIYOMWUNGERI</p>
              <div className="space-y-0.5 mt-1">
                <p><span className="text-slate-400 uppercase text-[8px] font-bold">Contact:</span> +250 785 133 511</p>
                <p><span className="text-slate-400 uppercase text-[8px] font-bold">Email:</span> niyomungeritheophile02@gmail.com</p>
                <p><span className="text-slate-400 uppercase text-[8px] font-bold">Location:</span> Nyarugenge, Kigali, Rwanda</p>
              </div>
            </div>
          </section>

          {/* Buyer */}
          <section className="space-y-3">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-blue-600 border-l-4 border-blue-500 pl-3">Buyer Details</h3>
            <div className="space-y-2">
              <input 
                type="text" placeholder="Full Legal Name" 
                className="w-full border-b border-slate-200 py-1 outline-none font-bold text-xs placeholder:text-slate-400 bg-transparent text-slate-900"
                value={formData.buyerName} onChange={(e) => setFormData({...formData, buyerName: e.target.value})}
              />
              <div className="grid grid-cols-2 gap-4">
                <input 
                  type="text" placeholder="Phone" 
                  className="w-full border-b border-slate-200 py-1 outline-none font-bold text-[10px] placeholder:text-slate-400 bg-transparent text-slate-900"
                  value={formData.buyerPhone} onChange={(e) => setFormData({...formData, buyerPhone: e.target.value})}
                />
                <input 
                  type="email" placeholder="Email" 
                  className="w-full border-b border-slate-200 py-1 outline-none font-bold text-[10px] placeholder:text-slate-400 bg-transparent text-slate-900"
                  value={formData.buyerEmail} onChange={(e) => setFormData({...formData, buyerEmail: e.target.value})}
                />
              </div>
              <input 
                type="text" placeholder="Buyer Business Location" 
                className="w-full border-b border-slate-200 py-1 outline-none font-bold text-[10px] placeholder:text-slate-400 bg-transparent text-slate-900"
                value={formData.buyerAddress} onChange={(e) => setFormData({...formData, buyerAddress: e.target.value})}
              />
            </div>
          </section>
        </div>

        {/* Specifications & Pricing Combined */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-7 space-y-3">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-500 border-l-4 border-slate-300 pl-3">System Specifications</h3>
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 text-[10px] leading-relaxed text-slate-700 font-medium">
              IoT-Based Poultry Automation Suite providing real-time tracking of CO2, NH3, CH4, Temperature, and Humidity. Automated ventilation and thermal control circuits included for industrial precision.
            </div>
          </div>
          <div className="md:col-span-5 space-y-3">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-amber-600 border-l-4 border-amber-500 pl-3">Financial Registry</h3>
            <div className="space-y-3">
              <div className="relative">
                <span className="absolute left-0 bottom-1.5 text-slate-400 font-black text-[8px] uppercase">RWF</span>
                <input 
                  type="text" placeholder="Total Price" 
                  className="w-full border-b border-slate-200 py-1 pl-10 outline-none font-black text-sm placeholder:text-slate-400 bg-transparent text-slate-900"
                  value={formData.systemPrice} onChange={(e) => setFormData({...formData, systemPrice: e.target.value})}
                />
              </div>
              <div className="flex gap-2 no-print">
                {['Cash', 'Installments'].map(m => (
                  <button 
                    key={m} onClick={() => setFormData({...formData, paymentMethod: m})}
                    className={`flex-1 py-1 rounded-md text-[8px] font-black uppercase border transition-all ${
                      formData.paymentMethod === m ? 'bg-amber-600 text-white border-amber-600' : 'bg-white text-slate-400 border-slate-100'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input 
                  type="text" placeholder="Deposit" 
                  className="border-b border-slate-200 text-[9px] font-bold py-1 outline-none"
                  value={formData.depositPaid} onChange={(e) => setFormData({...formData, depositPaid: e.target.value})}
                />
                <input 
                  type="text" placeholder="Balance" 
                  className="border-b border-slate-200 text-[9px] font-bold py-1 outline-none"
                  value={formData.remainingBalance} onChange={(e) => setFormData({...formData, remainingBalance: e.target.value})}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Legal Terms */}
        <div className="mt-8 grid grid-cols-2 gap-8 border-t border-slate-100 pt-6">
          <div className="space-y-2">
            <h4 className="text-[9px] font-black uppercase text-slate-500">Legal Obligations</h4>
            <ul className="text-[9px] space-y-1.5 text-slate-600 font-medium list-disc pl-3">
              <li>System used exclusively for biological monitoring.</li>
              <li>Title remains with Tungchicks Ltd until balance is cleared.</li>
              <li>Buyer responsible for hardware safety at site.</li>
            </ul>
          </div>
          <div className="space-y-2">
            <h4 className="text-[9px] font-black uppercase text-slate-500">Service Agreement</h4>
            <ul className="text-[9px] space-y-1.5 text-slate-600 font-medium list-disc pl-3">
              <li>24/7 Web-Hub accessibility provided by Tungchicks Ltd.</li>
              <li>Technical support active for <input type="text" className="w-6 border-b border-slate-300 text-center font-black outline-none" value={formData.supportMonths} onChange={e => setFormData({...formData, supportMonths: e.target.value})}/> months.</li>
              <li>Includes one-time operator induction training.</li>
            </ul>
          </div>
        </div>

        {/* Signatures */}
        <div className="mt-16 grid grid-cols-2 gap-20 pt-8 border-t-2 border-slate-900 border-dashed">
          <div className="text-center space-y-4">
            <div className="h-10 flex items-center justify-center font-serif italic text-lg text-slate-400 opacity-60">
              Eng. T. NIYOMWUNGERI
            </div>
            <div className="pt-3 border-t border-slate-200">
              <p className="font-black text-slate-900 text-[10px]">Eng. Theophile NIYOMWUNGERI</p>
              <p className="text-[7px] font-bold text-slate-500 uppercase tracking-widest">CEO, Tungchicks Ltd</p>
            </div>
          </div>
          <div className="text-center space-y-4">
            <div className="h-10 flex items-center justify-center">
              {formData.buyerName && (
                <span className="font-serif italic text-lg text-blue-600/40">{formData.buyerName}</span>
              )}
            </div>
            <div className="pt-3 border-t border-slate-200">
              <p className="font-black text-slate-900 text-[10px]">{formData.buyerName || '................................'}</p>
              <p className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">Buyer Signature</p>
            </div>
          </div>
        </div>

        {/* Compact Footer */}
        <div className="mt-10 pt-4 border-t border-slate-50 text-center">
          <p className="text-[7px] font-black text-slate-300 uppercase tracking-[0.4em]">Eco-Smart Official Sales Provisioning — v1.6 [TUNGCHICKS LTD]</p>
        </div>
      </div>
    </div>
  );
};
