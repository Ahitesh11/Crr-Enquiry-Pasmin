import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import StepTable from './components/StepTable';
import EnquiryForm from './components/EnquiryForm';
import LoginPage from './components/LoginPage';
import { WorkflowStep, EnquiryData, User } from './types';
import { fetchEnquiries, updateEnquiryStep, fetchMasterData, MasterData, submitNewEnquiryBatch } from './services/sheetService';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentStep, setCurrentStep] = useState<WorkflowStep>(WorkflowStep.DASHBOARD);
  const [enquiries, setEnquiries] = useState<EnquiryData[]>([]);
  const [masterData, setMasterData] = useState<MasterData>({ firms: [], parties: [], products: [], salesPersons: [], departments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState<EnquiryData | null>(null);
  const [lastSyncTime, setLastSyncTime] = useState<string>('');

  // Check for persistent session
  useEffect(() => {
    const savedUser = localStorage.getItem('fms_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        // Find first allowed step
        const firstStep = Object.keys(parsed.permissions).find(key => parsed.permissions[key as WorkflowStep]) as WorkflowStep;
        if (firstStep) setCurrentStep(firstStep);
      } catch (e) {
        localStorage.removeItem('fms_user');
      }
    }
  }, []);

  const refreshData = useCallback(async (showLoading = true) => {
    if (!user) return;
    if (showLoading) setLoading(true);
    setError(null);
    try {
      const [enquiryList, masters] = await Promise.all([
        fetchEnquiries(),
        fetchMasterData()
      ]);
      setEnquiries(enquiryList);
      setMasterData(masters);
      setLastSyncTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    } catch (err: any) {
      console.error("Connection sync failed:", err);
      setError("Sync Error. Check connectivity.");
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) refreshData();
  }, [user, refreshData]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (user) refreshData(false);
    }, 60000);
    return () => clearInterval(interval);
  }, [refreshData, user]);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem('fms_user', JSON.stringify(u));
    // Set first available step
    const firstStep = Object.keys(u.permissions).find(key => u.permissions[key as WorkflowStep]) as WorkflowStep;
    if (firstStep) setCurrentStep(firstStep);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('fms_user');
  };

  // Firm filtering and tab filtering
  const filteredEnquiries = useMemo(() => {
    if (!user) return [];
    
    // 1. Filter by Firm Access
    let data = enquiries;
    if (user.firmAccess !== 'All') {
      data = enquiries.filter(e => e.firmName?.toLowerCase().trim() === user.firmAccess.toLowerCase().trim());
    }

    if (currentStep === WorkflowStep.DASHBOARD || currentStep === WorkflowStep.RECORDS || currentStep === WorkflowStep.NEW_ENQUIRY) {
      return data;
    }

    // 2. Filter by Step Stage
    return data.filter(e => {
      if (currentStep === WorkflowStep.GIVE_RATES) {
        return e.planned1 && e.planned1 !== '' && (!e.actual1 || e.actual1 === '');
      }
      if (currentStep === WorkflowStep.SEND_OFFER) {
        return e.planned2 && e.planned2 !== '' && (!e.actual2 || e.actual2 === '');
      }
      if (currentStep === WorkflowStep.GET_ORDER) {
        return e.planned3 && e.planned3 !== '' && (!e.actual3 || e.actual3 === '');
      }
      if (currentStep === WorkflowStep.ORDER_NOT_RECEIVED) {
        return (e.status1 === 'No' || e.status2 === 'No' || e.status3 === 'No' || e.status4 === 'No');
      }
      return true;
    });
  }, [enquiries, currentStep, user]);

  const handleAction = (enquiry: EnquiryData) => {
    setSelectedEnquiry(enquiry);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (commonData: any, products: { productName: string, qty: string }[]) => {
    let success = false;
    if (!selectedEnquiry) {
      success = await submitNewEnquiryBatch(commonData, products);
    } else {
      success = await updateEnquiryStep(selectedEnquiry.id, selectedEnquiry.currentStep, commonData);
    }
    
    if (success) { 
      setIsFormOpen(false); 
      setSelectedEnquiry(null); 
      refreshData(); 
    } else {
      alert("Submission failed.");
    }
  };

  if (!user) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // Helper function for step icons
  const getStepIcon = (step: WorkflowStep) => {
    switch (step) {
      case WorkflowStep.GIVE_RATES: return '';
      case WorkflowStep.SEND_OFFER: return '';
      case WorkflowStep.GET_ORDER: return '';
      case WorkflowStep.ORDER_NOT_RECEIVED: return '';
      case WorkflowStep.RECORDS: return '';
      default: return '';
    }
  };

  return (
    <div className="h-screen bg-gradient-to-br from-white via-orange-50 to-amber-50 flex overflow-hidden font-sans">
      <Sidebar 
        currentStep={currentStep} 
        onStepChange={setCurrentStep} 
        user={user} 
        onLogout={handleLogout} 
      />
      
      <main className="flex-1 flex flex-col h-full lg:ml-72 relative">
        <header className="flex-none px-3 sm:px-4 pt-4 sm:pt-6 pb-3 sm:pb-4 border-b border-orange-100 bg-white/80 backdrop-blur-md z-40 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 max-w-7xl mx-auto w-full">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-300/50">
                  <span className="text-white font-black text-sm sm:text-lg">E</span>
                </div>
                <div>
                  <p className="text-[9px] sm:text-[10px] font-bold text-orange-600 uppercase tracking-widest mb-0.5"></p>
                  <h2 className="text-lg sm:text-2xl font-black bg-gradient-to-r from-orange-700 to-amber-700 bg-clip-text text-transparent uppercase tracking-tight">
                    {currentStep.replace(/_/g, ' ')}
                  </h2>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 mt-2 sm:mt-0">
              {user.firmAccess !== 'All' && (
                <span className="text-[9px] sm:text-[10px] font-bold bg-gradient-to-r from-orange-50 to-amber-50 text-orange-700 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full border border-orange-200 uppercase tracking-widest shadow-sm">
                  Access: {user.firmAccess}
                </span>
              )}
              <div className="flex items-center gap-1 sm:gap-2">
                {lastSyncTime && (
                  <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-emerald-50 to-green-50 rounded-full border border-emerald-100">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                    <span className="text-[10px] font-bold text-gray-700">Synced {lastSyncTime}</span>
                  </div>
                )}
                <button 
                  onClick={() => refreshData(true)}
                  disabled={loading}
                  className="px-3 py-2 sm:px-4 sm:py-2.5 bg-gradient-to-r from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 border border-orange-200 rounded-xl text-xs font-bold text-gray-700 uppercase tracking-wider hover:shadow-md transition-all duration-300 hover:scale-[1.02] active:scale-95 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg 
                    className={`w-3 h-3 sm:w-4 sm:h-4 ${loading ? 'animate-spin text-orange-600' : 'text-orange-500'}`} 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span className="hidden sm:inline">{loading ? 'Syncing...' : 'Refresh'}</span>
                  <span className="sm:hidden">{loading ? '...' : '↻'}</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-3 sm:p-4 md:p-8 mb-20 lg:mb-0">
          <div className="max-w-7xl mx-auto w-full space-y-4 sm:space-y-6">
            {error && (
              <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-red-50 to-orange-50 blur-sm"></div>
                <div className="relative p-3 sm:p-4 bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl text-red-700 text-xs font-bold flex items-center gap-2 sm:gap-3">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-to-r from-red-500 to-orange-500 text-white flex items-center justify-center flex-shrink-0">
                    <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-bold text-xs sm:text-sm">{error}</p>
                    <p className="text-[9px] sm:text-[10px] text-red-600 font-medium mt-0.5">Check your connection and try again</p>
                  </div>
                  <button 
                    onClick={() => setError(null)}
                    className="ml-auto p-1 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    <svg className="w-3 h-3 sm:w-4 sm:h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {currentStep === WorkflowStep.DASHBOARD ? (
              <Dashboard data={filteredEnquiries} />
            ) : currentStep === WorkflowStep.NEW_ENQUIRY ? (
              <div className="space-y-4 sm:space-y-6">
                {/* Hero Section for New Enquiry */}
                <div className="relative overflow-hidden rounded-xl sm:rounded-2xl shadow-lg sm:shadow-2xl shadow-orange-200/50">
                  {/* Background Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-600 via-amber-500 to-orange-500"></div>
                  
                  <div className="relative z-10 p-4 sm:p-6 md:p-8">
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 sm:gap-6">
                      <div className="space-y-2 sm:space-y-3">
                        <h3 className="text-lg sm:text-xl md:text-2xl font-black text-white tracking-tight">Register New Enquiry</h3>
                        <p className="text-orange-100 text-xs sm:text-sm font-medium max-w-xl">
                         
                        </p>
                        <div className="flex items-center gap-2 sm:gap-3 pt-1 sm:pt-2">
                          <div className="flex items-center gap-1 sm:gap-2">
                            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white rounded-full animate-pulse"></div>
                            <span className="text-xs font-semibold text-white">Live</span>
                          </div>
                          <div className="w-px h-3 sm:h-4 bg-orange-300/50"></div>
                          <span className="text-xs text-orange-100">Real-time updates</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => { setSelectedEnquiry(null); setIsFormOpen(true); }} 
                        className="group relative overflow-hidden px-4 py-2.5 sm:px-6 sm:py-3 md:px-8 md:py-3.5 bg-white text-orange-700 rounded-lg sm:rounded-xl text-xs sm:text-sm font-black uppercase tracking-widest shadow-lg sm:shadow-2xl transition-all transform hover:-translate-y-0.5 active:scale-95 mt-2 sm:mt-0"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-orange-50 to-amber-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        <span className="relative flex items-center gap-1 sm:gap-2">
                          <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                          </svg>
                          <span className="hidden sm:inline">Create Enquiry</span>
                          <span className="sm:hidden">Create</span>
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Recent Enquiries Section */}
                <div className="bg-white rounded-xl sm:rounded-2xl border border-orange-100 shadow-lg shadow-orange-100/30 p-3 sm:p-4 md:p-6">
                  <div className="flex items-center justify-between mb-4 sm:mb-6">
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-1.5 h-4 sm:w-2 sm:h-6 bg-gradient-to-b from-orange-500 to-amber-500 rounded-full"></div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-gray-900">Recent Enquiries</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Your latest submissions</p>
                      </div>
                    </div>
                    <div className="text-[9px] sm:text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                      {filteredEnquiries.length} Total
                    </div>
                  </div>
                  <StepTable data={filteredEnquiries} onAction={handleAction} currentStep={currentStep} />
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl sm:rounded-2xl border border-orange-100 shadow-lg shadow-orange-100/30 overflow-hidden">
                {/* Step Header */}
                <div className="bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100 p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0">
                    <div className="flex items-center gap-3 sm:gap-4">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-lg sm:rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 flex items-center justify-center shadow-md">
                        <span className="text-white font-black text-sm sm:text-base md:text-lg">
                          {getStepIcon(currentStep)}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-black text-gray-900">{currentStep.replace(/_/g, ' ')}</h3>
                        <p className="text-xs sm:text-sm text-gray-600 mt-0.5">
                          {filteredEnquiries.length} items pending action
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 sm:px-4 sm:py-2 bg-white border border-orange-200 rounded-lg sm:rounded-xl">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500"></div>
                      <span className="text-xs font-bold text-gray-700">Active</span>
                    </div>
                  </div>
                </div>
                
                {/* Step Table */}
                <div className="p-3 sm:p-4 md:p-6">
                  <StepTable data={filteredEnquiries} onAction={handleAction} currentStep={currentStep} />
                </div>

                {/* Footer Stats */}
                {filteredEnquiries.length > 0 && (
                  <div className="border-t border-orange-100 bg-gradient-to-r from-orange-50/30 to-amber-50/30 p-3 sm:p-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500"></div>
                          <span className="text-xs font-bold text-gray-700">Ready for Action</span>
                        </div>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500"></div>
                          <span className="text-xs font-bold text-gray-700">Completed</span>
                        </div>
                      </div>
                      <div className="text-xs font-bold text-gray-500">
                        Updated just now • Auto-refresh in 60s
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Mobile Floating Action Button */}
        <div className="lg:hidden fixed bottom-20 right-4 z-40">
          {currentStep === WorkflowStep.NEW_ENQUIRY && (
            <button 
              onClick={() => { setSelectedEnquiry(null); setIsFormOpen(true); }}
              className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-2xl shadow-orange-500/40 flex items-center justify-center transition-all hover:scale-110 active:scale-95"
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
          )}
        </div>
      </main>

      <EnquiryForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        selectedEnquiry={selectedEnquiry}
        masterData={masterData}
        onSubmit={handleFormSubmit}
      />
      
      <style>{`
        /* Custom scrollbar styling */
        ::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        
        ::-webkit-scrollbar-track {
          background: #ffedd5;
          border-radius: 10px;
        }
        
        ::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #f97316, #fb923c);
          border-radius: 10px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: linear-gradient(to bottom, #ea580c, #f97316);
        }
        
        /* Custom selection styling */
        ::selection {
          background-color: #ffedd5;
          color: #c2410c;
        }
        
        /* Shake animation for error */
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
          20%, 40%, 60%, 80% { transform: translateX(2px); }
        }
        
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }

        /* Mobile responsive table styles */
        @media (max-width: 640px) {
          .table-cell {
            padding: 8px 4px !important;
          }
          
          .table-text {
            font-size: 10px;
          }
          
          .hide-on-mobile {
            display: none;
          }
        }
      `}</style>
    </div>
  );
};

export default App;