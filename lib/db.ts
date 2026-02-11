export interface PaymentSlip {
  id: string;
  companyName: string;
  companyAddress: string;
  companyPhone: string;
  companyEmail: string;
  companyLogo?: string; // base64 encoded logo
  employeeName: string;
  employeeId: string;
  jobTitle: string;
  department: string;
  payPeriodStart: string;
  payPeriodEnd: string;
  basicSalary: number;
  housingAllowance: number;
  transportAllowance: number;
  otherAllowance: number;
  overtime: number;
  grossPay: number;
  tax: number;
  pension: number;
  insurance: number;
  otherDeductions: number;
  netPay: number;
  paymentDate: string;
  paymentMethod: string;
  currency: "USD" | "NGN"; // Currency selection
  createdAt: string;
  updatedAt: string;
}

const DB_NAME = "PaymentSlipDB";
const STORE_NAME = "paymentSlips";
const DB_VERSION = 1;

let db: IDBDatabase | null = null;

export async function initDB(): Promise<IDBDatabase> {
  if (db) return db;

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const objectStore = database.createObjectStore(STORE_NAME, {
          keyPath: "id",
        });
        objectStore.createIndex("createdAt", "createdAt", { unique: false });
      }
    };
  });
}

export async function savePaymentSlip(
  slip: PaymentSlip
): Promise<PaymentSlip> {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readwrite");
    const objectStore = transaction.objectStore(STORE_NAME);

    const now = new Date().toISOString();
    const slipToSave = {
      ...slip,
      updatedAt: now,
      createdAt: slip.createdAt || now,
    };

    const request = slip.id ? objectStore.put(slipToSave) : objectStore.add(slipToSave);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(slipToSave);
  });
}

export async function getPaymentSlip(id: string): Promise<PaymentSlip | null> {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readonly");
    const objectStore = transaction.objectStore(STORE_NAME);
    const request = objectStore.get(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result || null);
  });
}

export async function getAllPaymentSlips(): Promise<PaymentSlip[]> {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readonly");
    const objectStore = transaction.objectStore(STORE_NAME);
    const index = objectStore.index("createdAt");
    const request = index.getAll();

    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const results = request.result as PaymentSlip[];
      resolve(results.reverse()); // newest first
    };
  });
}

export async function deletePaymentSlip(id: string): Promise<void> {
  const database = await initDB();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction([STORE_NAME], "readwrite");
    const objectStore = transaction.objectStore(STORE_NAME);
    const request = objectStore.delete(id);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}
