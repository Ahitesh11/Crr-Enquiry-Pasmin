import React, { useState, useEffect } from 'react';
import { WorkflowStep, EnquiryData } from '../types';
import { MasterData } from '../services/sheetService';

interface EnquiryFormProps {
  isOpen: boolean;
  onClose: () => void;
  selectedEnquiry: EnquiryData | null;
  masterData: MasterData;
  onSubmit: (commonData: any, products: { productName: string, qty: string }[]) => Promise<void>;
}

const EnquiryForm: React.FC<EnquiryFormProps> = ({ isOpen, onClose, selectedEnquiry, masterData, onSubmit }) => {
  const [formProducts, setFormProducts] = useState([{ productName: '', qty: '' }]);
  const [needsPriceFromMgmt, setNeedsPriceFromMgmt] = useState<string>('');

  useEffect(() => {
    if (isOpen && !selectedEnquiry) {
      setFormProducts([{ productName: '', qty: '' }]);
      setNeedsPriceFromMgmt('');
    }
  }, [isOpen, selectedEnquiry]);

  if (!isOpen) return null;

  const addProductRow = () => {
    setFormProducts([...formProducts, { productName: '', qty: '' }]);
  };

  const updateProductRow = (index: number, field: 'productName' | 'qty', value: string) => {
    const updated = [...formProducts];
    updated[index][field] = value;
    setFormProducts(updated);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const commonData = Object.fromEntries(formData.entries());
    await onSubmit(commonData, formProducts);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900/30 to-orange-900/20 backdrop-blur-sm" onClick={onClose}></div>
      <div className="relative w-full max-w-2xl bg-gradient-to-br from-white to-orange-50/90 border-2 border-orange-100 p-8 rounded-2xl shadow-2xl shadow-orange-200/50 overflow-y-auto max-h-[95vh] animate-in zoom-in-95 duration-200">
        
        <div className="text-center mb-8 border-b border-orange-100 pb-6">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 mb-4 shadow-lg shadow-orange-300/50">
            <span className="text-white font-black text-2xl">E</span>
          </div>
          <h2 className="text-2xl font-black bg-gradient-to-r from-orange-700 to-amber-700 bg-clip-text text-transparent uppercase tracking-tighter">
            {selectedEnquiry ? 'Update' : 'New Crr Enquiry Form'}
          </h2>
          {selectedEnquiry && (
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mt-2">
              {selectedEnquiry.enquiryNumber} • CURRENT STAGE: {selectedEnquiry.currentStep.replace(/_/g, ' ')}
            </p>
          )}
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {!selectedEnquiry ? (
            <div className="space-y-6 text-sm text-gray-700">
              {/* All fields with original options but enhanced styling */}
              <div className="grid grid-cols-[180px_1fr] items-center gap-4">
                <label className="font-bold text-xs uppercase tracking-wider text-gray-600">Firm Name:</label>
                <select name="firmName" className="w-full p-3 border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl outline-none focus:ring-4 focus:ring-orange-100 transition-all duration-200 bg-white" required>
                  <option value="">Select Firm</option>
                  {masterData.firms.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-[180px_1fr] items-center gap-4">
                <label className="font-bold text-xs uppercase tracking-wider text-gray-600">Part Name:</label>
                <select name="partyNames" className="w-full p-3 border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl outline-none focus:ring-4 focus:ring-orange-100 transition-all duration-200 bg-white" required>
                  <option value="">Select Party</option>
                  {masterData.parties.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-[180px_1fr] items-center gap-4">
                <label className="font-bold text-xs uppercase tracking-wider text-gray-600">Department:</label>
                <select name="department" className="w-full p-3 border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl outline-none focus:ring-4 focus:ring-orange-100 transition-all duration-200 bg-white" required>
                  <option value="">Select Department</option>
                  {masterData.departments.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-[180px_1fr] items-center gap-4">
                <label className="font-bold text-xs uppercase tracking-wider text-gray-600">Sales Person:</label>
                <select name="salesPerson" className="w-full p-3 border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl outline-none focus:ring-4 focus:ring-orange-100 transition-all duration-200 bg-white" required>
                  <option value="">Select Sales Person</option>
                  {masterData.salesPersons.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-[180px_1fr] items-center gap-4">
                <label className="font-bold text-xs uppercase tracking-wider text-gray-600">Required Date:</label>
                <input name="whenRequired" type="date" className="w-full p-3 border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl outline-none focus:ring-4 focus:ring-orange-100 transition-all duration-200 bg-white" required />
              </div>

              <div className="grid grid-cols-[180px_1fr] items-center gap-4">
                <label className="font-bold text-xs uppercase tracking-wider text-gray-600">Order Parallel?</label>
                <select name="orderReceivedParallel" className="w-full p-3 border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl outline-none focus:ring-4 focus:ring-orange-100 transition-all duration-200 bg-white">
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>

              <div className="grid grid-cols-[180px_1fr] items-center gap-4">
                <label className="font-bold text-xs uppercase tracking-wider text-gray-600">Need Mgmt Price?</label>
                <select 
                  name="priceFromMgmtNeeded" 
                  value={needsPriceFromMgmt}
                  onChange={(e) => setNeedsPriceFromMgmt(e.target.value)}
                  className="w-full p-3 border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl outline-none focus:ring-4 focus:ring-orange-100 transition-all duration-200 bg-white"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>

              {needsPriceFromMgmt === 'Yes' && (
                <div className="p-5 bg-gradient-to-r from-orange-50/50 to-amber-50/50 rounded-xl space-y-4 border-2 border-orange-200">
                  <div className="grid grid-cols-[180px_1fr] items-center gap-4">
                    <label className="font-bold text-xs text-orange-700 uppercase">Last Order Date:</label>
                    <input name="lastOrderDate" type="date" className="w-full p-3 border-2 border-orange-200 rounded-xl bg-white focus:border-orange-500 outline-none" />
                  </div>
                  <div className="grid grid-cols-[180px_1fr] items-center gap-4">
                    <label className="font-bold text-xs text-orange-700 uppercase">Last Order Price:</label>
                    <input name="lastOrderPrice" type="number" step="0.01" className="w-full p-3 border-2 border-orange-200 rounded-xl bg-white focus:border-orange-500 outline-none" placeholder="0.00" />
                  </div>
                </div>
              )}

              <div className="mt-6 border-2 border-orange-100 rounded-xl p-6 bg-gradient-to-r from-orange-50/30 to-amber-50/30">
                <div className="flex justify-between items-center mb-6">
                   <div className="flex items-center gap-2">
                     <div className="w-2 h-5 bg-gradient-to-b from-orange-500 to-amber-500 rounded-full"></div>
                     <h4 className="text-[10px] font-black uppercase text-gray-600 tracking-widest">Product Details Batch</h4>
                   </div>
                   <button type="button" onClick={addProductRow} className="px-4 py-2 bg-gradient-to-r from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 text-orange-700 rounded-xl text-[10px] font-bold uppercase tracking-wider border border-orange-200 transition-all duration-200 hover:scale-105">+ Add Row</button>
                </div>
                {formProducts.map((p, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-orange-100/50 last:border-0 last:mb-0 last:pb-0">
                    <div>
                      <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">Product</label>
                      <select 
                        value={p.productName} 
                        onChange={(e) => updateProductRow(idx, 'productName', e.target.value)}
                        className="w-full p-3 border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl outline-none focus:ring-4 focus:ring-orange-100 transition-all duration-200 bg-white" 
                        required
                      >
                        <option value="">Select Product</option>
                        {masterData.products.map(pr => <option key={pr} value={pr}>{pr}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-gray-500 uppercase mb-1 block">Quantity</label>
                      <input 
                        type="number" 
                        value={p.qty} 
                        onChange={(e) => updateProductRow(idx, 'qty', e.target.value)}
                        className="w-full p-3 border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl outline-none focus:ring-4 focus:ring-orange-100 transition-all duration-200 bg-white" 
                        required 
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="p-5 bg-gradient-to-r from-orange-50/50 to-amber-50/50 rounded-xl border border-orange-100 grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[9px] font-bold text-gray-500 uppercase">Enquiry / Product</div>
                  <div className="text-sm font-black text-orange-700">{selectedEnquiry.enquiryNumber}</div>
                  <div className="text-[10px] font-bold text-gray-600">{selectedEnquiry.productName} ({selectedEnquiry.qty})</div>
                </div>
                <div>
                  <div className="text-[9px] font-bold text-gray-500 uppercase text-right">Party</div>
                  <div className="text-sm font-bold text-gray-800 text-right">{selectedEnquiry.partyNames}</div>
                </div>
              </div>

              {/* GIVE RATES STEP - Keeping exact same options */}
              {selectedEnquiry.currentStep === WorkflowStep.GIVE_RATES && (
                <div className="space-y-4 p-6 bg-gradient-to-r from-amber-50/50 to-orange-50/50 border-2 border-amber-200 rounded-2xl">
                  <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                    <label className="font-bold text-xs uppercase tracking-wider text-amber-800">Status 1:</label>
                    <select name="status1" className="w-full p-3 border-2 border-amber-100 hover:border-amber-300 focus:border-amber-500 rounded-xl outline-none focus:ring-4 focus:ring-amber-100 transition-all duration-200 bg-white" required>
                      <option value="">Select</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                    <label className="font-bold text-xs uppercase tracking-wider text-amber-800">Rate Mgmt:</label>
                    <input name="rateMgmt" placeholder="Approved Price" className="w-full p-3 border-2 border-amber-100 hover:border-amber-300 focus:border-amber-500 rounded-xl outline-none focus:ring-4 focus:ring-amber-100 transition-all duration-200 bg-white" />
                  </div>
                  <div className="grid grid-cols-[140px_1fr] items-start gap-4">
                    <label className="font-bold text-xs uppercase tracking-wider text-amber-800 pt-2">Remarks Mgmt:</label>
                    <textarea name="remarksMgmt" rows={3} placeholder="Mgmt instructions..." className="w-full p-3 border-2 border-amber-100 hover:border-amber-300 focus:border-amber-500 rounded-xl outline-none focus:ring-4 focus:ring-amber-100 transition-all duration-200 bg-white text-sm" />
                  </div>
                </div>
              )}

              {/* SEND OFFER STEP - Keeping exact same options */}
              {selectedEnquiry.currentStep === WorkflowStep.SEND_OFFER && (
                <div className="space-y-4 p-6 bg-gradient-to-r from-orange-50/50 to-amber-50/50 border-2 border-orange-200 rounded-2xl">
                  <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                    <label className="font-bold text-xs uppercase tracking-wider text-orange-800">Status 2:</label>
                    <select name="status2" className="w-full p-3 border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl outline-none focus:ring-4 focus:ring-orange-100 transition-all duration-200 bg-white" required>
                      <option value="">Select</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </div>
              )}

              {/* GET ORDER STEP - Keeping exact same options */}
              {selectedEnquiry.currentStep === WorkflowStep.GET_ORDER && (
                <div className="space-y-4 p-6 bg-gradient-to-r from-emerald-50/50 to-green-50/50 border-2 border-emerald-200 rounded-2xl">
                  <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                    <label className="font-bold text-xs uppercase tracking-wider text-emerald-800">Status 3:</label>
                    <select name="status3" className="w-full p-3 border-2 border-emerald-100 hover:border-emerald-300 focus:border-emerald-500 rounded-xl outline-none focus:ring-4 focus:ring-emerald-100 transition-all duration-200 bg-white" required>
                      <option value="">Select</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </div>
              )}

              {/* NOT RECEIVED STEP - Keeping exact same options */}
              {selectedEnquiry.currentStep === WorkflowStep.ORDER_NOT_RECEIVED && (
                <div className="space-y-4 p-6 bg-gradient-to-r from-rose-50/50 to-pink-50/50 border-2 border-rose-200 rounded-2xl">
                  <div className="grid grid-cols-[140px_1fr] items-center gap-4">
                    <label className="font-bold text-xs uppercase tracking-wider text-rose-800">Status 4:</label>
                    <select name="status4" className="w-full p-3 border-2 border-rose-100 hover:border-rose-300 focus:border-rose-500 rounded-xl outline-none focus:ring-4 focus:ring-rose-100 transition-all duration-200 bg-white" required>
                      <option value="">Select</option>
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}
          
          <div className="flex justify-center pt-8 border-t border-orange-100">
            <button type="submit" className="relative overflow-hidden group bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white px-14 py-3.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 shadow-lg shadow-orange-200 hover:shadow-xl hover:shadow-orange-300 active:scale-95">
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
              <span className="relative flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Confirm & Save Update
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EnquiryForm;