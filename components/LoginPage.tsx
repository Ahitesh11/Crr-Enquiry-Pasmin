import React, { useState } from 'react';
import { fetchUsers } from '../services/sheetService';
import { User, WorkflowStep } from '../types';

interface LoginPageProps {
  onLogin: (user: User) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const usersData = await fetchUsers();
      const foundUser = usersData.find(u => 
        u.username.toString().toLowerCase() === username.toLowerCase() && 
        u.password.toString() === password
      );

      if (foundUser) {
        const user: User = {
          username: foundUser.username,
          name: foundUser.name,
          firmAccess: foundUser.firmName,
          permissions: {
            [WorkflowStep.DASHBOARD]: foundUser.dashboard === 'Yes',
            [WorkflowStep.NEW_ENQUIRY]: foundUser.newEnquiry === 'Yes',
            [WorkflowStep.GIVE_RATES]: foundUser.giveRates === 'Yes',
            [WorkflowStep.SEND_OFFER]: foundUser.sandOffer === 'Yes',
            [WorkflowStep.GET_ORDER]: foundUser.getOrder === 'Yes',
            [WorkflowStep.ORDER_NOT_RECEIVED]: foundUser.notReceived === 'Yes',
            [WorkflowStep.RECORDS]: foundUser.records === 'Yes',
          }
        };
        onLogin(user);
      } else {
        setError('Invalid username or password.');
      }
    } catch (err) {
      setError('Connection error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-white via-orange-50 to-amber-50 p-4 md:p-6 relative overflow-hidden">
      {/* Background elements - Orange theme */}
      <div className="absolute top-10 -right-20 w-80 h-80 bg-gradient-to-r from-orange-400/20 to-amber-300/20 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-gradient-to-r from-amber-400/20 to-orange-300/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
      
      {/* Geometric patterns */}
      <div className="absolute top-1/4 left-10 w-24 h-24 border-4 border-orange-300/30 rounded-3xl rotate-12"></div>
      <div className="absolute bottom-1/4 right-10 w-16 h-16 border-2 border-amber-400/30 rounded-full"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-white/95 backdrop-blur-xl border border-orange-100 p-8 md:p-10 rounded-3xl shadow-2xl shadow-orange-200/50 space-y-8 hover:shadow-orange-300/60 transition-shadow duration-300">
          
          {/* Header Section */}
          <div className="text-center space-y-3">
            <div className="relative inline-flex">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl blur-md opacity-70 animate-pulse"></div>
              <div className="relative w-20 h-20 bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl flex items-center justify-center text-white text-4xl font-black mb-4 shadow-xl shadow-orange-500/30">
                <span className="drop-shadow-lg">E</span>
              </div>
            </div>
            <h1 className="text-2xl md:text-3xl font-black bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent tracking-tight">
              Crr Enquiry App
            </h1>
            <p className="text-gray-500 text-xs font-semibold uppercase tracking-widest">
         
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"></div>
                <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                  Username
                </label>
              </div>
              <div className="relative">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-white border-2 border-orange-100 rounded-xl px-4 py-3.5 text-gray-900 focus:border-orange-400 focus:ring-4 focus:ring-orange-100 outline-none transition-all duration-200 placeholder:text-gray-400 hover:border-orange-200"
                  placeholder="Enter your username"
                  required
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full"></div>
                <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider">
                  Password
                </label>
              </div>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border-2 border-orange-100 rounded-xl px-4 py-3.5 text-gray-900 focus:border-orange-400 focus:ring-4 focus:ring-orange-100 outline-none transition-all duration-200 placeholder:text-gray-400 hover:border-orange-200"
                  placeholder="Enter your password"
                  required
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-red-50 to-orange-50 blur-sm"></div>
                <div className="relative p-3 bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-xl text-red-600 text-[11px] font-semibold text-center uppercase tracking-wider animate-shake">
                  <div className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    {error}
                  </div>
                </div>
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="relative w-full group overflow-hidden rounded-xl transition-all duration-300 active:scale-[0.98] disabled:opacity-50"
            >
              {/* Button background with gradient */}
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 group-hover:from-orange-600 group-hover:via-amber-600 group-hover:to-orange-600 transition-all duration-300"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              
              {/* Button content */}
              <div className="relative px-6 py-4 flex items-center justify-center gap-3">
                {loading ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span className="text-white font-bold uppercase tracking-widest text-sm">
                      Submitting...
                    </span>
                  </>
                ) : (
                  <>
                    <span className="text-white font-bold uppercase tracking-widest text-sm">
                      Submit
                    </span>
                    <svg className="w-5 h-5 text-white transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </>
                )}
              </div>
            </button>
          </form>

          {/* Footer */}
          <div className="text-center pt-4 border-t border-orange-50">
            <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wide">
              <span className="inline-flex items-center gap-1">
                <svg className="w-3 h-3 text-orange-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M12.395 2.553a1 1 0 00-1.45-.385c-.345.23-.614.558-.822.88-.214.33-.403.713-.57 1.116-.334.804-.614 1.768-.84 2.734a31.365 31.365 0 00-.613 3.58 2.64 2.64 0 01-.945-1.067c-.328-.68-.398-1.534-.398-2.654A1 1 0 005.05 6.05 6.981 6.981 0 003 11a7 7 0 1011.95-4.95c-.592-.591-.98-.985-1.348-1.467-.363-.476-.724-1.063-1.207-2.03zM12.12 15.12A3 3 0 017 13s.879.5 2.5.5c0-1 .5-4 1.25-4.5.5 1 .786 1.293 1.371 1.879A2.99 2.99 0 0113 13a2.99 2.99 0 01-.879 2.121z" clipRule="evenodd" />
                </svg>
                {/* Secured by Google Cloud */}
              </span>
              <span className="mx-2"></span>
              <span></span>
            </p>
          </div>
        </div>

        {/* Additional decorative elements */}
        <div className="absolute -top-6 -right-6 w-12 h-12 bg-gradient-to-br from-orange-400/30 to-amber-400/30 rounded-xl rotate-12 blur-sm"></div>
        <div className="absolute -bottom-6 -left-6 w-12 h-12 bg-gradient-to-tr from-amber-400/30 to-orange-400/30 rounded-xl -rotate-12 blur-sm"></div>
      </div>
    </div>
  );
};

export default LoginPage;