export type Language = 'te' | 'hi' | 'en';

export type TabId = 'dashboard' | 'sales' | 'customers' | 'inventory' | 'reports';

export type PaymentMode = 'Cash' | 'UPI' | 'Udhaar';

export type InventoryCategory =
  | 'pulses'
  | 'oils'
  | 'daily'
  | 'spices'
  | 'beverages'
  | 'other';

export interface InventoryItem {
  id: string;
  name: string;
  nameTe?: string;
  nameHi?: string;
  nameEn?: string;
  category: InventoryCategory;
  qty: number;
  unit: string;
  price: number;
  lowStockThreshold: number;
  updatedAt: string;
}

export interface SaleRecord {
  id: string;
  time: string;
  date: string;
  timestamp: number;
  itemsTe: string;
  itemsHi?: string;
  itemsEn: string;
  inventoryItemId?: string;
  productName: string;
  quantitySold: number;
  unit: string;
  unitPrice: number;
  stockDeducted: boolean;
  mode: PaymentMode;
  amount: number;
  customerId?: string;
  customerName?: string;
}

export interface CustomerHistoryEntry {
  id: string;
  date: string;
  type: 'debt' | 'payment';
  amount: number;
  desc: string;
  mode?: PaymentMode;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  due: number;
  daysOverdue: number;
  history: CustomerHistoryEntry[];
}

export type VoiceIntentType = 'sale' | 'balance_query' | 'stock_query' | 'repayment';

export interface ParsedVoiceSale {
  intent: 'sale';
  product: string;
  matchedItemId?: string;
  matchedCustomerId?: string;
  qtyNumeric: number;
  unit: string;
  unitPrice: number;
  qtyDisplay: string;
  amount: number;
  mode: PaymentMode;
}

export interface ParsedVoiceBalanceQuery {
  intent: 'balance_query';
  matchedCustomer?: Customer;
  queryName: string;
}

export interface ParsedVoiceStockQuery {
  intent: 'stock_query';
  matchedItem?: InventoryItem;
  lowStockOnly: boolean;
  queryName: string;
}

export interface ParsedVoiceRepayment {
  intent: 'repayment';
  matchedCustomer?: Customer;
  amount: number;
  mode: PaymentMode;
}

export type ParsedVoiceCommand =
  | ParsedVoiceSale
  | ParsedVoiceBalanceQuery
  | ParsedVoiceStockQuery
  | ParsedVoiceRepayment;

export interface ToastMessage {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}
