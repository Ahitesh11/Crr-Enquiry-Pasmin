
import { EnquiryData, WorkflowStep, User } from '../types';
import { APP_CONFIG } from '../constants';

export interface MasterData {
  firms: string[];
  parties: string[];
  products: string[];
  salesPersons: string[];
  departments: string[];
}

const DEFAULT_MASTER: MasterData = {
  firms: ["Pmmpl", "Rkl", "Purab", "Refrasynth"],
  parties: ["A", "B", "C"],
  products: ["Pro", "Lite", "Plus"],
  salesPersons: ["Ahitesh", "Rohit", "Sumit"],
  departments: ["Sales", "Production", "Accounts", "Management"]
};

export const fetchUsers = async (): Promise<any[]> => {
  if (!APP_CONFIG.APPS_SCRIPT_URL) return [];
  try {
    const response = await fetch(`${APP_CONFIG.APPS_SCRIPT_URL}?action=readUsers`, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-cache'
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const result = await response.json();
    return result.users || [];
  } catch (error) {
    console.error("Users fetch failed:", error);
    return [];
  }
};

export const fetchMasterData = async (): Promise<MasterData> => {
  if (!APP_CONFIG.APPS_SCRIPT_URL || APP_CONFIG.APPS_SCRIPT_URL.includes("YOUR_SCRIPT_URL")) {
    console.warn("Using local fallback master data - Script URL not configured.");
    return DEFAULT_MASTER;
  }
  try {
    const response = await fetch(`${APP_CONFIG.APPS_SCRIPT_URL}?action=readMaster`, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-cache'
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const data = await response.json();
    return data.error ? DEFAULT_MASTER : data;
  } catch (error) {
    console.error("Master data fetch failed:", error);
    return DEFAULT_MASTER;
  }
};

export const fetchEnquiries = async (): Promise<EnquiryData[]> => {
  if (!APP_CONFIG.APPS_SCRIPT_URL || APP_CONFIG.APPS_SCRIPT_URL.includes("YOUR_SCRIPT_URL")) {
    return [];
  }
  try {
    const response = await fetch(`${APP_CONFIG.APPS_SCRIPT_URL}?action=read`, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-cache'
    });
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
    const result = await response.json();
    if (result.error) {
       console.error("Apps Script Error:", result.error);
       return [];
    }
    return (result.data || []) as EnquiryData[];
  } catch (error) {
    console.error("Enquiry fetch failed:", error);
    return [];
  }
};

export const submitNewEnquiryBatch = async (commonData: any, products: { productName: string, qty: string }[]): Promise<boolean> => {
  if (!APP_CONFIG.APPS_SCRIPT_URL) return false;
  try {
    const response = await fetch(APP_CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      mode: 'no-cors',
      body: JSON.stringify({ 
        action: "create_batch", 
        commonData, 
        products 
      })
    });
    return true; 
  } catch (error) {
    console.error("Batch submission failed:", error);
    return false;
  }
};

export const updateEnquiryStep = async (id: string, step: WorkflowStep, updateData: any): Promise<boolean> => {
  if (!APP_CONFIG.APPS_SCRIPT_URL) return false;
  try {
    const response = await fetch(APP_CONFIG.APPS_SCRIPT_URL, {
      method: "POST",
      body: JSON.stringify({ 
        action: "update", 
        id, 
        step, 
        actualTime: new Date().toLocaleString(),
        ...updateData 
      })
    });
    return response.ok;
  } catch (error) {
    console.error("Update failed:", error);
    return false;
  }
};
