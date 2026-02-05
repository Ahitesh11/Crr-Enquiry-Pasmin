
export enum WorkflowStep {
  DASHBOARD = 'DASHBOARD',
  RECORDS = 'RECORDS',
  NEW_ENQUIRY = 'NEW_ENQUIRY',
  GIVE_RATES = 'GIVE_RATES',
  SEND_OFFER = 'SEND_OFFER',
  GET_ORDER = 'GET_ORDER',
  ORDER_NOT_RECEIVED = 'ORDER_NOT_RECEIVED'
}

export interface User {
  username: string;
  name: string;
  firmAccess: string; // "All" or a specific firm name like "Pmmpl"
  permissions: {
    [key in WorkflowStep]: boolean;
  };
}

export interface EnquiryData {
  id: string; 
  timestamp: string;
  enquiryNumber: string;
  firmName: string;
  partyNames: string;
  productName: string;
  qty: string;
  department: string;
  whenRequired: string;
  salesPerson: string;
  orderReceivedParallel: string;
  priceFromMgmtNeeded: string;
  lastOrderDate: string;
  lastOrderPrice: string;
  
  // Workflow fields tracking
  planned1: string;
  actual1: string;
  delay1: string;
  status1: string;
  rateMgmt: string;
  remarksMgmt: string;

  planned2: string;
  actual2: string;
  delay2: string;
  status2: string;

  planned3: string;
  actual3: string;
  delay3: string;
  status3: string;

  planned4: string;
  actual4: string;
  delay4: string;
  status4: string;

  currentStep: WorkflowStep;
  status: string; // Final status column
}
