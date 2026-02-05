import React from 'react';
import { WorkflowStep, User } from '../types';
import { STEPS_CONFIG } from '../constants';

interface SidebarProps {
  currentStep: WorkflowStep;
  onStepChange: (step: WorkflowStep) => void;
  user: User | null;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentStep, onStepChange, user, onLogout }) => {
  const visibleSteps = STEPS_CONFIG.filter(step => user?.permissions[step.id]);
  const [isCollapsed, setIsCollapsed] = React.useState(false);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex ${isCollapsed ? 'w-20' : 'w-72'} bg-gradient-to-b from-white via-orange-50 to-amber-50 h-screen fixed left-0 top-0 flex-col border-r border-orange-100 shadow-2xl shadow-orange-200/30 z-50 transition-all duration-500`}>
        {/* Header with Collapse Button */}
        <div className="p-6 border-b border-orange-100 relative">
          <div className="flex items-center gap-3">
            <div className="relative group">
              <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-amber-500 rounded-xl blur-md opacity-60 group-hover:opacity-80 transition-opacity"></div>
              <div className="relative w-12 h-12 bg-gradient-to-r from-orange-500 to-amber-500 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-500/40 group-hover:scale-105 transition-transform">
                E
              </div>
            </div>
            {!isCollapsed && (
              <div className="flex-1 overflow-hidden transition-all duration-300">
                <h1 className="text-2xl font-black bg-gradient-to-r from-orange-700 to-amber-700 bg-clip-text text-transparent leading-tight">
                  FMS
                </h1>
                <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest mt-0.5"></p>
              </div>
            )}
          </div>
          
          {/* Collapse Toggle Button */}
          <button 
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="absolute -right-3 top-1/2 transform -translate-y-1/2 w-6 h-12 bg-gradient-to-r from-orange-500 to-amber-500 rounded-r-lg flex items-center justify-center text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110"
          >
            <svg 
              className={`w-4 h-4 transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`} 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
        </div>

        {/* Navigation with Hover Effects - Medium Size */}
        <div className="flex-1 p-4 space-y-1 mt-2 overflow-y-auto">
          {visibleSteps.map((step) => {
            const isActive = currentStep === step.id;
            return (
              <button
                key={step.id}
                onClick={() => onStepChange(step.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden ${
                  isActive 
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-300/50' 
                    : 'hover:bg-gradient-to-r hover:from-orange-50 hover:to-amber-50 text-gray-700 hover:text-orange-700'
                }`}
              >
                {/* Animated Background */}
                {isActive && (
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-amber-400 animate-pulse-slow"></div>
                )}
                
                {/* Icon Container - Medium */}
                <div className={`relative z-10 w-9 h-9 rounded-lg flex items-center justify-center transition-all duration-300 ${
                  isActive 
                    ? 'bg-white/20' 
                    : 'bg-gradient-to-r from-orange-100 to-amber-100 group-hover:bg-gradient-to-r group-hover:from-orange-200 group-hover:to-amber-200'
                }`}>
                  <span 
                    className={`text-lg transition-transform duration-300 ${
                      isActive 
                        ? 'text-white scale-110' 
                        : 'text-gray-600 group-hover:text-orange-600 group-hover:scale-110'
                    }`}
                    dangerouslySetInnerHTML={{ __html: step.icon }}
                  ></span>
                </div>
                
                {/* Label with Sliding Animation - Medium */}
                {!isCollapsed && (
                  <div className="relative z-10 overflow-hidden">
                    <span className={`text-sm font-semibold tracking-tight transition-all duration-300 block ${
                      isActive ? 'text-white' : 'group-hover:text-orange-700'
                    }`}>
                      {step.label}
                    </span>
                  </div>
                )}
                
                {/* Active Indicator with Animation */}
                {isActive && !isCollapsed && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div className="w-2 h-2 bg-white rounded-full animate-ping"></div>
                  </div>
                )}
                
                {/* Hover Effect Line */}
                {!isActive && (
                  <div className="absolute left-0 top-1/2 w-1 h-0 bg-gradient-to-b from-orange-400 to-amber-400 rounded-r-full transition-all duration-300 group-hover:h-8 -translate-y-1/2"></div>
                )}
              </button>
            );
          })}
        </div>

        {/* User Info & Status - Animated */}
        <div className={`p-5 border-t border-orange-100 bg-white/80 backdrop-blur-sm space-y-4 transition-all duration-300 ${
          isCollapsed ? 'opacity-0 h-0 p-0 border-0 overflow-hidden' : 'opacity-100'
        }`}>
          {/* User Profile with Expandable Details */}
          <div className="relative group">
            <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-100 hover:border-orange-300 transition-all duration-300 cursor-pointer">
              {/* Animated Avatar */}
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-amber-400 rounded-lg blur opacity-30 group-hover:opacity-50 transition-opacity duration-300"></div>
                <div className="relative w-10 h-10 bg-gradient-to-r from-orange-500 to-amber-500 rounded-lg flex items-center justify-center text-white font-bold text-sm shadow-md group-hover:scale-105 transition-transform">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
              </div>
              
              {/* User Info with Fade Animation */}
              <div className="flex-1 overflow-hidden min-w-0">
                <p className="text-sm font-bold text-gray-900 truncate animate-fade-in">{user?.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></div>
                  <p className="text-xs text-gray-600 font-medium uppercase truncate">
                    {user?.firmAccess === 'All' ? 'System Admin' : user?.firmAccess}
                  </p>
                </div>
              </div>
              
              {/* Logout Button with Tooltip */}
              <button 
                onClick={onLogout}
                className="p-2 text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all duration-300 group/btn relative"
                title="Logout"
              >
                <svg className="w-4 h-4 group-hover/btn:rotate-12 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            </div>
            
            {/* Extended User Info on Hover */}
            <div className="absolute bottom-full left-0 right-0 mb-2 bg-white border border-orange-200 rounded-xl shadow-2xl shadow-orange-200/50 p-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-50">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500">Role</span>
                  <span className="text-xs font-bold text-orange-700">{user?.firmAccess}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500">Session</span>
                  <span className="text-xs font-bold text-emerald-600">Active</span>
                </div>
              </div>
            </div>
          </div>

          {/* Version Info with Glow Effect */}
          <div className="text-center relative">
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500/10 to-amber-500/10 blur-sm rounded-full"></div>
            <p className="text-[9px] text-gray-400 font-medium uppercase tracking-wider relative z-10">
              v2.1.4 • 
            </p>
          </div>
        </div>

        {/* Decorative Elements with Animation */}
        <div className="absolute top-20 -right-2 w-1 h-20 bg-gradient-to-b from-orange-300 to-amber-300 rounded-l-full animate-float"></div>
        <div className="absolute bottom-40 -right-2 w-1 h-12 bg-gradient-to-b from-amber-300 to-orange-300 rounded-l-full animate-float delay-1000"></div>
        
        {/* Gradient Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-orange-500/5 to-transparent pointer-events-none opacity-0 hover:opacity-100 transition-opacity duration-500"></div>
      </aside>

      {/* Mobile Bottom Navigation - Enhanced & Medium Size */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-orange-100 flex justify-around items-center p-2 z-50 shadow-2xl shadow-orange-200/50">
        {visibleSteps.slice(0, 4).map((step) => {
          const isActive = currentStep === step.id;
          return (
            <button
              key={step.id}
              onClick={() => onStepChange(step.id)}
              className={`flex flex-col items-center p-2 min-w-[65px] rounded-xl transition-all duration-300 relative group ${
                isActive 
                  ? 'text-orange-600 bg-gradient-to-b from-orange-50 to-amber-50' 
                  : 'text-gray-500 hover:text-orange-600'
              }`}
            >
              {/* Active Indicator with Animation */}
              {isActive && (
                <>
                  <div className="absolute -top-1.5 left-1/2 transform -translate-x-1/2 w-7 h-1.5 bg-gradient-to-r from-orange-500 to-amber-500 rounded-b-full animate-pulse"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-50/50 to-amber-50/50 rounded-xl animate-pulse-slow"></div>
                </>
              )}
              
              {/* Icon with Bounce Animation - Medium */}
              <div className={`relative mb-1 transition-all duration-300 ${
                isActive 
                  ? 'scale-110' 
                  : 'group-hover:scale-110 group-hover:rotate-12'
              }`}>
                <span 
                  className="text-xl"
                  dangerouslySetInnerHTML={{ __html: step.icon }}
                ></span>
              </div>
              
              {/* Label with Slide Animation - Medium */}
              <span className={`text-[9px] font-bold uppercase tracking-tighter whitespace-nowrap transition-all duration-300 ${
                isActive 
                  ? 'text-orange-700 font-black scale-105' 
                  : 'text-gray-600 group-hover:text-orange-700'
              }`}>
                {step.label}
              </span>
            </button>
          );
        })}
        
        {/* Mobile More Menu - Medium */}
        {visibleSteps.length > 4 && (
          <div className="relative group">
            <button className="flex flex-col items-center p-2 min-w-[65px] rounded-xl text-gray-500 hover:text-orange-600 transition-all duration-300">
              <div className="relative p-1.5 mb-1 rounded-lg bg-gradient-to-br from-gray-100 to-white group-hover:from-orange-50 group-hover:to-amber-50 transition-all duration-300">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                </svg>
              </div>
              <span className="text-[9px] font-bold uppercase tracking-tighter">More</span>
            </button>
            
            {/* Dropdown Menu */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-white border border-orange-200 rounded-xl shadow-2xl shadow-orange-200/50 p-2 min-w-[130px] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
              {visibleSteps.slice(4).map((step) => (
                <button
                  key={step.id}
                  onClick={() => onStepChange(step.id)}
                  className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-orange-50 transition-colors"
                >
                  <span className="text-base" dangerouslySetInnerHTML={{ __html: step.icon }}></span>
                  <span className="text-sm font-medium text-gray-700">{step.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        
        {/* Mobile Logout Button - Medium */}
        <button
          onClick={onLogout}
          className="flex flex-col items-center p-2 min-w-[65px] rounded-xl text-gray-500 hover:text-rose-500 transition-all duration-300 group"
        >
          <div className="relative p-1.5 mb-1 rounded-lg bg-gradient-to-br from-gray-100 to-white group-hover:from-rose-50 group-hover:to-rose-100 transition-all duration-300 group-hover:rotate-12">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </div>
          <span className="text-[9px] font-bold uppercase tracking-tighter text-gray-600 group-hover:text-rose-600">
            Exit
          </span>
        </button>
      </nav>
    </>
  );
};

export default Sidebar;