import React from 'react';
import { EnquiryData, WorkflowStep } from '../types';

interface StepTableProps {
  data: EnquiryData[];
  onAction: (enquiry: EnquiryData) => void;
  currentStep: WorkflowStep;
}

const formatDateStr = (date: any) => {
  if (!date || date === '-' || date === '') return '';
  if (typeof date !== 'string') return '';
  // Check if it's already yyyy-mm-dd
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date;
  
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return date;
    return d.toISOString().split('T')[0];
  } catch {
    return date;
  }
};

const StepTable: React.FC<StepTableProps> = ({ data, onAction, currentStep }) => {
  const isRecordsView = currentStep === WorkflowStep.RECORDS;
  const isNewEnquiryView = currentStep === WorkflowStep.NEW_ENQUIRY;
  const isGetOrderView = currentStep === WorkflowStep.GET_ORDER;
  const isNotReceivedView = currentStep === WorkflowStep.ORDER_NOT_RECEIVED;

  const getHeaders = () => {
    // Base Columns
    const base = [
      "Timestamp", "Firm Name", "Party Names", "Product Name", 
      "Qty", "Department", "When Required", "Sales Person", 
      "Parallel Order", "Need Mgmt Price", 
      "Last Order Date", "Last Order Price"
    ];

    if (isNewEnquiryView) {
      return [...base, "Status"];
    }

    if (isGetOrderView) {
      return [...base, "Status", "Status 1", "Rate Mgmt", "Remarks Mgmt", "Status 2", "Planned 3"];
    }

    if (isNotReceivedView) {
      return [...base, "Status", "Status 1", "Rate Mgmt", "Remarks Mgmt", "Status 2", "Status 3", "Planned 4"];
    }

    if (isRecordsView) {
      return [
        ...base, "Status",
        "Planned 1", "Actual 1", "Delay 1", "Status 1", "Rate Mgmt", "Remarks Mgmt",
        "Planned 2", "Actual 2", "Delay 2", "Status 2",
        "Planned 3", "Actual 3", "Delay 3", "Status 3",
        "Planned 4", "Actual 4", "Delay 4", "Status 4"
      ];
    }

    // Default for Give Rates / Send Offer
    return [...base, "Status"];
  };

  const headers = getHeaders();
  const hideAction = isNewEnquiryView;

  const renderVal = (val: any) => {
    if (val === undefined || val === null || val === '-') return '';
    return String(val);
  };

  const getStatusColor = (status: string) => {
    if (!status) return 'bg-gray-100 text-gray-600';
    const statusStr = status.toLowerCase();
    if (statusStr === 'yes' || statusStr === 'completed') return 'bg-emerald-100 text-emerald-700';
    if (statusStr === 'no' || statusStr === 'pending') return 'bg-amber-100 text-amber-700';
    return 'bg-gray-100 text-gray-600';
  };

  // Determine table width based on view
  const getTableWidth = () => {
    if (isRecordsView) return 'min-w-[3200px] sm:min-w-full';
    if (isNewEnquiryView) return 'min-w-[1400px] sm:min-w-full';
    if (isGetOrderView) return 'min-w-[1800px] sm:min-w-full';
    if (isNotReceivedView) return 'min-w-[1900px] sm:min-w-full';
    return 'min-w-[1500px] sm:min-w-full';
  };

  // Check if column should be hidden on mobile
  const shouldHideOnMobile = (header: string) => {
    const mobileVisibleColumns = [
      "Enquiry #", "Firm Name", "Product Name", "Qty", "Status", 
      "Timestamp", "When Required"
    ];
    return !mobileVisibleColumns.includes(header);
  };

  return (
    <div className="bg-white border border-orange-100 rounded-xl sm:rounded-2xl overflow-hidden shadow-lg shadow-orange-100/30 flex flex-col">
      {/* Table Header */}
      <div className="bg-gradient-to-r from-orange-50 to-amber-50 border-b border-orange-100 p-3 sm:p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-1.5 h-4 sm:w-2 sm:h-6 bg-gradient-to-b from-orange-500 to-amber-500 rounded-full"></div>
            <div>
              <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-gray-900">
                {currentStep === WorkflowStep.RECORDS ? 'All Records' : 
                 currentStep === WorkflowStep.NEW_ENQUIRY ? 'Recent Enquiries' :
                 currentStep.replace(/_/g, ' ')} 
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                {data.length} records • 
              </p>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500"></div>
              <span className="text-[10px] font-bold text-gray-600">Active</span>
            </div>
            <div className="w-px h-4 bg-orange-200"></div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              <span className="text-[10px] font-bold text-gray-600">Completed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto">
        <table className={`w-full text-left text-xs border-collapse ${getTableWidth()}`}>
          <thead className="sticky top-0 z-20">
            <tr className="bg-gradient-to-r from-orange-50/80 to-amber-50/80 backdrop-blur-sm border-b border-orange-100">
              <th className="px-3 py-2 sm:px-4 sm:py-3 font-bold text-gray-700 uppercase tracking-wider sticky left-0 bg-gradient-to-r from-orange-50/90 to-amber-50/90 backdrop-blur-sm z-30 border-r border-orange-200">
                <div className="flex items-center gap-1 sm:gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500"></div>
                  <span className="hidden sm:inline">Enquiry #</span>
                  <span className="sm:hidden">#</span>
                </div>
              </th>
              {headers.filter(h => h !== "Enquiry Number").map((h, i) => (
                <th 
                  key={i} 
                  className={`px-2 py-2 sm:px-3 sm:py-3 font-bold text-gray-700 uppercase tracking-wider ${shouldHideOnMobile(h) ? 'hidden sm:table-cell' : ''}`}
                >
                  <div className="flex items-center gap-1 sm:gap-2">
                    <div className="w-1 h-1 rounded-full bg-orange-300 hidden sm:block"></div>
                    <span className="truncate max-w-[80px] sm:max-w-none">{h}</span>
                  </div>
                </th>
              ))}
              {!hideAction && (
                <th className="px-3 py-2 sm:px-4 sm:py-3 font-bold text-gray-700 uppercase tracking-wider text-right sticky right-0 bg-gradient-to-r from-orange-50/90 to-amber-50/90 backdrop-blur-sm z-30 border-l border-orange-200">
                  <div className="flex items-center justify-end gap-1 sm:gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500"></div>
                    <span className="hidden sm:inline">Action</span>
                    <span className="sm:hidden">Act</span>
                  </div>
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-orange-50/50">
            {data.length === 0 ? (
              <tr>
                <td colSpan={headers.length + (hideAction ? 0 : 1)} className="px-4 py-8 sm:py-16 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-r from-orange-100 to-amber-100 flex items-center justify-center mb-3 sm:mb-4">
                      <svg className="w-6 h-6 sm:w-8 sm:h-8 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <p className="text-gray-500 font-medium">No records found</p>
                    <p className="text-xs text-gray-400 mt-1">Try adjusting your filters or create a new enquiry</p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id} className="hover:bg-gradient-to-r hover:from-orange-50/30 hover:to-amber-50/30 transition-all duration-200 group">
                  {/* Enquiry Number Column */}
                  <td className="px-3 py-2 sm:px-4 sm:py-3 font-bold text-orange-700 sticky left-0 bg-white group-hover:bg-gradient-to-r group-hover:from-orange-50/50 group-hover:to-amber-50/50 z-10 border-r border-orange-100">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500"></div>
                      <span className="truncate max-w-[60px] sm:max-w-none">{renderVal(item.enquiryNumber)}</span>
                    </div>
                  </td>
                  
                  {/* Columns 1-13 with mobile visibility */}
                  <td className={`px-2 py-2 sm:px-3 sm:py-3 text-gray-500 font-medium tabular-nums whitespace-nowrap ${shouldHideOnMobile("Timestamp") ? 'hidden sm:table-cell' : ''}`}>
                    {formatDateStr(item.timestamp)}
                  </td>
                  <td className={`px-2 py-2 sm:px-3 sm:py-3 font-bold text-gray-800 truncate max-w-[100px] sm:max-w-[150px] group-hover:max-w-none group-hover:whitespace-normal ${shouldHideOnMobile("Firm Name") ? '' : ''}`}>
                    {renderVal(item.firmName)}
                  </td>
                  <td className={`px-2 py-2 sm:px-3 sm:py-3 text-gray-600 truncate max-w-[100px] sm:max-w-[150px] group-hover:max-w-none group-hover:whitespace-normal ${shouldHideOnMobile("Party Names") ? 'hidden sm:table-cell' : ''}`}>
                    {renderVal(item.partyNames)}
                  </td>
                  <td className={`px-2 py-2 sm:px-3 sm:py-3 font-semibold text-gray-700 truncate max-w-[100px] sm:max-w-[150px] group-hover:max-w-none group-hover:whitespace-normal ${shouldHideOnMobile("Product Name") ? '' : ''}`}>
                    {renderVal(item.productName)}
                  </td>
                  <td className={`px-2 py-2 sm:px-3 sm:py-3 font-bold text-gray-700 ${shouldHideOnMobile("Qty") ? '' : ''}`}>
                    {renderVal(item.qty)}
                  </td>
                  <td className={`px-2 py-2 sm:px-3 sm:py-3 font-bold text-gray-500 ${shouldHideOnMobile("Department") ? 'hidden sm:table-cell' : ''}`}>
                    {renderVal(item.department)}
                  </td>
                  <td className={`px-2 py-2 sm:px-3 sm:py-3 font-medium text-gray-500 tabular-nums whitespace-nowrap ${shouldHideOnMobile("When Required") ? '' : ''}`}>
                    {formatDateStr(item.whenRequired)}
                  </td>
                  <td className={`px-2 py-2 sm:px-3 sm:py-3 font-bold text-gray-700 ${shouldHideOnMobile("Sales Person") ? 'hidden sm:table-cell' : ''}`}>
                    {renderVal(item.salesPerson)}
                  </td>
                  <td className={`px-2 py-2 sm:px-3 sm:py-3 ${shouldHideOnMobile("Parallel Order") ? 'hidden sm:table-cell' : ''}`}>
                    <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${getStatusColor(item.orderReceivedParallel)}`}>
                      {renderVal(item.orderReceivedParallel) || 'N/A'}
                    </span>
                  </td>
                  <td className={`px-2 py-2 sm:px-3 sm:py-3 ${shouldHideOnMobile("Need Mgmt Price") ? 'hidden sm:table-cell' : ''}`}>
                    <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${getStatusColor(item.priceFromMgmtNeeded)}`}>
                      {renderVal(item.priceFromMgmtNeeded) || 'No'}
                    </span>
                  </td>
                  <td className={`px-2 py-2 sm:px-3 sm:py-3 font-medium text-gray-400 tabular-nums whitespace-nowrap ${shouldHideOnMobile("Last Order Date") ? 'hidden sm:table-cell' : ''}`}>
                    {formatDateStr(item.lastOrderDate)}
                  </td>
                  <td className={`px-2 py-2 sm:px-3 sm:py-3 font-bold text-gray-800 tabular-nums ${shouldHideOnMobile("Last Order Price") ? 'hidden sm:table-cell' : ''}`}>
                    {item.lastOrderPrice ? `₹${item.lastOrderPrice}` : ''}
                  </td>
                  
                  {/* Column 14: Status */}
                  <td className="px-2 py-2 sm:px-3 sm:py-3">
                    <span className="px-1.5 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold bg-gradient-to-r from-orange-100 to-amber-100 text-orange-700 border border-orange-200">
                      {renderVal(item.status) || renderVal(item.currentStep?.replace(/_/g, ' ')) || 'Active'}
                    </span>
                  </td>

                  {/* Get Order Logic (15-19) */}
                  {isGetOrderView && (
                    <>
                      <td className={`px-2 py-2 sm:px-3 sm:py-3 ${shouldHideOnMobile("Status 1") ? 'hidden sm:table-cell' : ''}`}>
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${getStatusColor(item.status1)}`}>
                          {renderVal(item.status1) || 'Pending'}
                        </span>
                      </td>
                      <td className={`px-2 py-2 sm:px-3 sm:py-3 font-bold text-emerald-600 ${shouldHideOnMobile("Rate Mgmt") ? 'hidden sm:table-cell' : ''}`}>
                        {renderVal(item.rateMgmt)}
                      </td>
                      <td className={`px-2 py-2 sm:px-3 sm:py-3 italic text-gray-400 truncate max-w-[100px] sm:max-w-[200px] group-hover:max-w-none group-hover:whitespace-normal ${shouldHideOnMobile("Remarks Mgmt") ? 'hidden sm:table-cell' : ''}`}>
                        {renderVal(item.remarksMgmt)}
                      </td>
                      <td className={`px-2 py-2 sm:px-3 sm:py-3 ${shouldHideOnMobile("Status 2") ? 'hidden sm:table-cell' : ''}`}>
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${getStatusColor(item.status2)}`}>
                          {renderVal(item.status2) || 'Pending'}
                        </span>
                      </td>
                      <td className={`px-2 py-2 sm:px-3 sm:py-3 font-medium text-gray-500 tabular-nums whitespace-nowrap ${shouldHideOnMobile("Planned 3") ? 'hidden sm:table-cell' : ''}`}>
                        {formatDateStr(item.planned3)}
                      </td>
                    </>
                  )}

                  {/* Not Received Logic (15-20) */}
                  {isNotReceivedView && (
                    <>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${getStatusColor(item.status1)}`}>
                          {renderVal(item.status1) || 'Pending'}
                        </span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="font-bold text-emerald-600">{renderVal(item.rateMgmt)}</span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="italic text-gray-400 truncate max-w-[100px] sm:max-w-[200px] group-hover:max-w-none group-hover:whitespace-normal">
                          {renderVal(item.remarksMgmt)}
                        </span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${getStatusColor(item.status2)}`}>
                          {renderVal(item.status2) || 'Pending'}
                        </span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${getStatusColor(item.status3)}`}>
                          {renderVal(item.status3) || 'Pending'}
                        </span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="font-medium text-gray-500 tabular-nums whitespace-nowrap">
                          {formatDateStr(item.planned4)}
                        </span>
                      </td>
                    </>
                  )}

                  {/* Records View Logic (15-32) - Hidden on mobile */}
                  {isRecordsView && (
                    <>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="tabular-nums whitespace-nowrap">{formatDateStr(item.planned1)}</span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="tabular-nums whitespace-nowrap">{formatDateStr(item.actual1)}</span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${renderVal(item.delay1) ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                          {renderVal(item.delay1) || 'On Time'}
                        </span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${getStatusColor(item.status1)}`}>
                          {renderVal(item.status1) || 'N/A'}
                        </span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="font-bold text-emerald-600">{renderVal(item.rateMgmt)}</span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="italic text-gray-400 truncate max-w-[100px] sm:max-w-[200px] group-hover:max-w-none group-hover:whitespace-normal">
                          {renderVal(item.remarksMgmt)}
                        </span>
                      </td>

                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="tabular-nums whitespace-nowrap">{formatDateStr(item.planned2)}</span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="tabular-nums whitespace-nowrap">{formatDateStr(item.actual2)}</span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${renderVal(item.delay2) ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                          {renderVal(item.delay2) || 'On Time'}
                        </span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${getStatusColor(item.status2)}`}>
                          {renderVal(item.status2) || 'N/A'}
                        </span>
                      </td>

                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="tabular-nums whitespace-nowrap">{formatDateStr(item.planned3)}</span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="tabular-nums whitespace-nowrap">{formatDateStr(item.actual3)}</span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${renderVal(item.delay3) ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                          {renderVal(item.delay3) || 'On Time'}
                        </span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${getStatusColor(item.status3)}`}>
                          {renderVal(item.status3) || 'N/A'}
                        </span>
                      </td>

                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="tabular-nums whitespace-nowrap">{formatDateStr(item.planned4)}</span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className="tabular-nums whitespace-nowrap">{formatDateStr(item.actual4)}</span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${renderVal(item.delay4) ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                          {renderVal(item.delay4) || 'On Time'}
                        </span>
                      </td>
                      <td className="px-2 py-2 sm:px-3 sm:py-3 hidden sm:table-cell">
                        <span className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[9px] sm:text-[10px] font-bold ${getStatusColor(item.status4)}`}>
                          {renderVal(item.status4) || 'N/A'}
                        </span>
                      </td>
                    </>
                  )}

                  {/* Action Button */}
                  {!hideAction && (
                    <td className="px-3 py-2 sm:px-4 sm:py-3 text-right sticky right-0 bg-white group-hover:bg-gradient-to-r group-hover:from-orange-50/50 group-hover:to-amber-50/50 z-10 border-l border-orange-100">
                      <button 
                        onClick={() => onAction(item)} 
                        className="group/btn relative overflow-hidden px-2 py-1.5 sm:px-4 sm:py-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-bold hover:from-orange-600 hover:to-amber-600 rounded-lg sm:rounded-xl shadow-md transition-all duration-300 hover:shadow-lg hover:scale-105 active:scale-95"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-700"></div>
                        <span className="relative flex items-center gap-1 sm:gap-2 text-[10px] sm:text-xs">
                          <svg className="w-2.5 h-2.5 sm:w-3 sm:h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          <span className="hidden sm:inline">Update</span>
                          <span className="sm:hidden">Upd</span>
                        </span>
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer */}
      <div className="px-3 py-2 sm:px-4 sm:py-3 bg-gradient-to-r from-orange-50 to-amber-50 border-t border-orange-100 flex justify-between items-center">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1 sm:gap-2">
            <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 animate-pulse"></div>
            <span className="text-[9px] sm:text-[10px] font-bold text-gray-700 uppercase tracking-wider">
              {data.length} Records
            </span>
          </div>
          <div className="w-px h-3 sm:h-4 bg-orange-200 hidden sm:block"></div>
          <span className="text-[9px] sm:text-[10px] text-gray-500 hidden sm:block">
            Showing {data.length} of {data.length} entries
          </span>
        </div>
        <div className="text-[9px] sm:text-[10px] font-bold text-gray-500 uppercase tracking-wider">
          <span className="hidden sm:inline">Scroll → to view all columns</span>
          <span className="sm:hidden">Swipe →</span>
        </div>
      </div>
    </div>
  );
};

export default StepTable;