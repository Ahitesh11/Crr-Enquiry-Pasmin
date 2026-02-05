import React, { useMemo, useState } from 'react';
import { EnquiryData, WorkflowStep } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  AreaChart, Area, PieChart, Pie, Legend
} from 'recharts';

interface DashboardProps {
  data: EnquiryData[];
}

const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const [selectedSalesPerson, setSelectedSalesPerson] = useState<string>('All');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [trendView, setTrendView] = useState<'week' | 'month'>('month');

  // Filter Logic
  const filteredData = useMemo(() => {
    return data.filter(item => {
      const matchSales = selectedSalesPerson === 'All' || item.salesPerson === selectedSalesPerson;
      
      let matchDate = true;
      if (item.timestamp) {
        const itemDate = new Date(item.timestamp).getTime();
        if (startDate) matchDate = matchDate && itemDate >= new Date(startDate).getTime();
        if (endDate) matchDate = matchDate && itemDate <= new Date(endDate).getTime();
      }
      
      return matchSales && matchDate;
    });
  }, [data, selectedSalesPerson, startDate, endDate]);

  const salesPeople = useMemo(() => {
    const names = new Set(data.map(d => d.salesPerson).filter(Boolean));
    return ['All', ...Array.from(names)];
  }, [data]);

  const stats = useMemo(() => {
    const total = filteredData.length;
    const closed = filteredData.filter(d => d.actual3 && d.actual3 !== '').length;
    const pending = total - closed;
    const conversionRate = total > 0 ? ((closed / total) * 100).toFixed(1) : 0;

    // Pipeline Pending Counts
    const pipelineStages = [
      { name: 'Give Rates', value: filteredData.filter(e => !e.actual1 || e.actual1 === '').length, color: '#f97316' },
      { name: 'Send Offer', value: filteredData.filter(e => e.actual1 && (!e.actual2 || e.actual2 === '')).length, color: '#fb923c' },
      { name: 'Get Order', value: filteredData.filter(e => e.actual2 && (!e.actual3 || e.actual3 === '')).length, color: '#fbbf24' }
    ];

    // Executive Performance
    const salesCounts = filteredData.reduce((acc, curr) => {
      const name = curr.salesPerson || 'Unassigned';
      acc[name] = (acc[name] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const salesPerformance = Object.entries(salesCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => (b.value as number) - (a.value as number))
      .slice(0, 5);

    // Trend Logic
    const trendCounts = filteredData.reduce((acc, curr) => {
      const date = new Date(curr.timestamp);
      if (isNaN(date.getTime())) return acc;
      
      let key = '';
      if (trendView === 'month') {
        key = date.toISOString().substring(0, 7); // yyyy-mm
      } else {
        const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
        const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
        const weekNum = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
        key = `W${weekNum}-${date.getFullYear()}`;
      }
      
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const trendData = Object.entries(trendCounts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(-12);

    // Additional metrics
    const winRateByStage = [
      { name: 'Initial Contact', value: filteredData.filter(e => e.actual1 && e.actual1 !== '').length, fill: '#fdba74' },
      { name: 'Proposal Sent', value: filteredData.filter(e => e.actual2 && e.actual2 !== '').length, fill: '#fb923c' },
      { name: 'Order Won', value: filteredData.filter(e => e.actual3 && e.actual3 !== '').length, fill: '#ea580c' }
    ];

    return { 
      total, 
      closed, 
      pending, 
      conversionRate, 
      salesPerformance, 
      trendData, 
      pipelineStages,
      winRateByStage 
    };
  }, [filteredData, trendView]);

  const Card = ({ title, value, color, icon, trend, subtitle }: any) => (
    <div className="bg-white p-5 rounded-2xl border border-orange-100 shadow-lg shadow-orange-100/50 hover:shadow-xl hover:shadow-orange-200/50 transition-all duration-300 group hover:border-orange-200 relative overflow-hidden">
      {/* Background gradient effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white to-orange-50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      <div className="relative z-10 flex items-center justify-between">
        <div className="space-y-1">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest flex items-center gap-1">
            <div className={`w-1.5 h-1.5 rounded-full ${color.replace('text-', 'bg-')}`}></div>
            {title}
          </p>
          <h3 className="text-2xl font-black text-gray-900 group-hover:text-orange-700 transition-colors">{value}</h3>
          {subtitle && (
            <p className="text-[9px] font-medium text-gray-400 uppercase tracking-wider">{subtitle}</p>
          )}
          {trend && (
            <div className={`inline-flex items-center gap-1 mt-1 px-2 py-1 rounded-full text-[8px] font-bold ${trend > 0 ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'}`}>
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {trend > 0 ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
                )}
              </svg>
              {Math.abs(trend)}%
            </div>
          )}
        </div>
        <div className={`w-12 h-12 rounded-xl ${color.replace('text-', 'bg-')} bg-opacity-10 flex items-center justify-center text-xl transition-all duration-300 group-hover:scale-110 group-hover:rotate-3`}>
          <span className={color} dangerouslySetInnerHTML={{ __html: icon }} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header with Title */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black bg-gradient-to-r from-orange-700 to-amber-700 bg-clip-text text-transparent">
            Dashboard
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Real-time analytics for your enquiry
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border border-orange-100">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-bold text-gray-700">Live Data</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-gradient-to-r from-white to-orange-50 p-5 rounded-2xl border border-orange-100 shadow-lg shadow-orange-100/30">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-2 flex-1 min-w-[200px]">
            <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider ml-1 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500"></div>
              Sales Executive
            </label>
            <select 
              value={selectedSalesPerson}
              onChange={(e) => setSelectedSalesPerson(e.target.value)}
              className="w-full bg-white border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl px-4 py-3 text-sm font-semibold text-gray-900 focus:ring-4 focus:ring-orange-100 outline-none transition-all duration-200"
            >
              {salesPeople.map(name => (
                <option key={name} value={name} className="font-semibold">{name}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[200px] flex gap-4">
            <div className="space-y-2 flex-1">
              <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider ml-1">Start Date</label>
              <input 
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-white border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl px-4 py-3 text-sm font-semibold text-gray-900 focus:ring-4 focus:ring-orange-100 outline-none transition-all duration-200"
              />
            </div>

            <div className="space-y-2 flex-1">
              <label className="text-[11px] font-bold text-gray-700 uppercase tracking-wider ml-1">End Date</label>
              <input 
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-white border-2 border-orange-100 hover:border-orange-300 focus:border-orange-500 rounded-xl px-4 py-3 text-sm font-semibold text-gray-900 focus:ring-4 focus:ring-orange-100 outline-none transition-all duration-200"
              />
            </div>
          </div>

          <div className="flex items-end gap-3">
            <button 
              onClick={() => { setSelectedSalesPerson('All'); setStartDate(''); setEndDate(''); }}
              className="px-5 py-3 bg-gradient-to-r from-orange-50 to-amber-50 hover:from-orange-100 hover:to-amber-100 text-gray-700 rounded-xl text-xs font-bold uppercase tracking-widest border border-orange-200 transition-all duration-300 hover:scale-[1.02] active:scale-95 flex items-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card 
          title="Total Enquiries" 
          value={stats.total} 
          color="text-orange-500" 
          trend={12.5}
          subtitle="Last 30 days"
          icon='<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>' 
        />
        <Card 
          title="Orders Won" 
          value={stats.closed} 
          color="text-emerald-500"
          trend={8.3}
          subtitle="Converted"
          icon='<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>' 
        />
        <Card 
          title="In Progress" 
          value={stats.pending} 
          color="text-amber-500"
          trend={-4.2}
          subtitle="Active pipeline"
          icon='<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>' 
        />
        <Card 
          title="Conversion Rate" 
          value={`${stats.conversionRate}%`} 
          color="text-rose-500"
          subtitle="Win ratio"
          icon='<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>' 
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pipeline Pending Chart */}
        <div className="bg-white p-6 rounded-2xl border border-orange-100 shadow-lg shadow-orange-100/30 h-[380px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-black uppercase text-gray-900 tracking-[0.2em]">Pipeline Health</h3>
              <p className="text-xs text-gray-500 mt-1">Pending enquiries by workflow stage</p>
            </div>
            <span className="text-[10px] bg-gradient-to-r from-orange-50 to-amber-50 text-orange-700 px-3 py-1.5 rounded-full font-bold border border-orange-200 uppercase tracking-widest">
              Active Stages
            </span>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.pipelineStages} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fee7c9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 11, fill: '#6b7280', fontWeight: 700 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#9ca3af' }}
                />
                <Tooltip 
                  cursor={{ fill: '#ffedd5' }} 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: '1px solid #fed7aa',
                    boxShadow: '0 10px 25px -5px rgba(249, 115, 22, 0.1)',
                    fontSize: '11px', 
                    fontWeight: 'bold',
                    background: 'white'
                  }}
                  formatter={(value) => [value, 'Pending']}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]} barSize={45}>
                  {stats.pipelineStages.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={entry.color}
                      className="hover:opacity-80 transition-opacity"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Growth Trend Chart */}
        <div className="bg-white p-6 rounded-2xl border border-orange-100 shadow-lg shadow-orange-100/30 h-[380px] flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-black uppercase text-gray-900 tracking-[0.2em]">Enquiry Volume Trend</h3>
              <p className="text-xs text-gray-500 mt-1">New enquiries over time</p>
            </div>
            <div className="flex bg-gradient-to-r from-orange-50 to-amber-50 p-1 rounded-lg border border-orange-200">
              <button 
                onClick={() => setTrendView('week')} 
                className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all ${
                  trendView === 'week' 
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md' 
                    : 'text-gray-600 hover:text-orange-700'
                }`}
              >
                Weekly
              </button>
              <button 
                onClick={() => setTrendView('month')} 
                className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all ${
                  trendView === 'month' 
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-md' 
                    : 'text-gray-600 hover:text-orange-700'
                }`}
              >
                Monthly
              </button>
            </div>
          </div>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.trendData}>
                <defs>
                  <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#fee7c9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#6b7280', fontWeight: 700 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#9ca3af' }}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '12px', 
                    border: '1px solid #fed7aa',
                    boxShadow: '0 10px 25px -5px rgba(249, 115, 22, 0.1)',
                    fontSize: '11px', 
                    fontWeight: 'bold',
                    background: 'white'
                  }}
                  formatter={(value) => [value, 'Enquiries']}
                />
                <Area 
                  type="monotone" 
                  dataKey="value" 
                  stroke="#f97316" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorTrend)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Performers */}
      <div className="bg-white p-6 rounded-2xl border border-orange-100 shadow-lg shadow-orange-100/30">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-sm font-black uppercase text-gray-900 tracking-[0.2em]">Executive Performance</h3>
            <p className="text-xs text-gray-500 mt-1">Top performers by enquiry count</p>
          </div>
          <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
            This Month
          </div>
        </div>
        
        {stats.salesPerformance.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {stats.salesPerformance.map((item, idx) => {
              const percentage = (item.value / stats.total) * 100;
              return (
                <div key={idx} className="group relative">
                  <div className="bg-gradient-to-br from-white to-orange-50 p-4 rounded-xl border border-orange-100 hover:border-orange-300 transition-all duration-300 hover:shadow-lg hover:shadow-orange-100/50">
                    {/* Rank badge */}
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full flex items-center justify-center text-white text-[10px] font-black shadow-md">
                      #{idx + 1}
                    </div>
                    
                    {/* Avatar */}
                    <div className="relative mb-3">
                      <div className="absolute inset-0 bg-gradient-to-r from-orange-400 to-amber-400 rounded-full blur opacity-30 group-hover:opacity-50 transition-opacity"></div>
                      <div className="relative w-12 h-12 bg-gradient-to-r from-orange-500 to-amber-500 rounded-full flex items-center justify-center text-white font-black text-lg shadow-lg">
                        {item.name[0]?.toUpperCase()}
                      </div>
                    </div>
                    
                    {/* Name and stats */}
                    <p className="text-xs font-bold text-gray-900 truncate mb-1">{item.name}</p>
                    <p className="text-lg font-black text-gray-900">{item.value} <span className="text-[10px] text-gray-500 font-medium">leads</span></p>
                    
                    {/* Progress bar */}
                    <div className="mt-3">
                      <div className="flex justify-between text-[9px] font-bold text-gray-500 mb-1">
                        <span>Progress</span>
                        <span>{percentage.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-orange-100 mb-4">
              <svg className="w-8 h-8 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <p className="text-gray-500 font-medium">No performance data for the selected filters.</p>
            <p className="text-sm text-gray-400 mt-1">Try adjusting your filters to see results</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;