import React from 'react';
import {
  AlertTriangle, Battery, Boxes, CalendarDays, Camera, Car, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CircleDollarSign, CircuitBoard,
  CloudDownload, Cpu, CreditCard, Database, FileSearch, Info, KeyRound, Layers3, Library, LockKeyhole, MessageSquarePlus, Minus, PackageCheck, Pencil, Printer,
  Plus, Radio, ReceiptText, ScanBarcode, Search, Send, ShieldCheck, ShoppingCart, Sparkles, Store, Tag, Trash2, UserRound, Users, WalletCards, Wrench, X,
} from 'lucide-react';
import './smart.css';

const API_URL = 'http://localhost:3233';

type ApiResponse<T = unknown> = { success: boolean; data?: T; error?: { message?: string } };
type ComponentRule = {
  id?: string;
  kind: string;
  required: boolean;
  included: boolean;
  replaceable: boolean;
  integrated: boolean;
  suggested: boolean;
  sortOrder: number;
  componentProductId: string | null;
  componentProduct?: Product | null;
  catalogComponentId?: string | null;
  componentName?: string | null;
  componentCategory?: string | null;
};
type Compatibility = { id?: string; brand: string; model: string; version: string; yearStart: string; yearEnd: string };
type FactoryCode = { manufacturer: string; code: string };
type Product = {
  id: string;
  name: string;
  sku: string | null;
  barcode: string | null;
  imageData: string | null;
  manufacturer: string | null;
  type: 'PRODUCT' | 'SERVICE';
  category: string;
  description: string | null;
  moreInfo: string | null;
  unit: string;
  costPrice: number;
  salePrice: number;
  stock: number;
  minimumStock: number;
  frequency: string | null;
  emergencyBladeIncluded: boolean | null;
  buttonFunctions: string | null;
  factoryCodes: string | null;
  transponderId: string | null;
  transponderPcf: string | null;
  transponderReference: string | null;
  requiresGeneration: boolean;
  universalBrand: string | null;
  active: boolean;
  componentRules: ComponentRule[];
  compatibilities: Array<{ id?: string; brand: string; model: string; version: string | null; yearStart: number | null; yearEnd: number | null }>;
  generationFiles: Array<{ id: string; generationFileId: string; sortOrder: number; generationFile: GenerationFile }>;
  sourceCatalogId: string | null;
};

type GeneralCatalogProduct = {
  id: string;
  name: string;
  sku: string | null;
  imageData: string | null;
  manufacturer: string | null;
  type: 'PRODUCT';
  category: string;
  description: string | null;
  moreInfo: string | null;
  unit: string;
  suggestedSalePrice: number;
  frequency: string | null;
  emergencyBladeIncluded: boolean | null;
  buttonFunctions: string | null;
  factoryCodes: string | null;
  transponderId: string | null;
  transponderPcf: string | null;
  transponderReference: string | null;
  requiresGeneration: boolean;
  universalBrand: string | null;
  active: boolean;
  sourceProductId: string | null;
  componentRules: Array<Omit<ComponentRule, 'componentProductId' | 'componentProduct'> & { componentProductId?: string | null; catalogComponentId?: string | null; componentName?: string | null; componentCategory?: string | null }>;
  compatibilities: Array<{ brand: string; model: string; version: string | null; yearStart: number | null; yearEnd: number | null }>;
  generationFiles?: Array<Omit<GenerationFile, 'id' | 'active'>>;
  addedToStore?: boolean;
  localProductId?: string | null;
};
type Customer = { id: string; name: string; phone: string | null };
type Sale = {
  id: string;
  subtotal?: number;
  discount?: number;
  total: number;
  paymentMethod: string;
  status?: string;
  createdAt: string;
  customer: Customer | null;
  items: Array<{
    id: string;
    productName: string;
    quantity: number;
    originalUnitPrice?: number;
    unitPrice: number;
    total?: number;
    priceOverridden: boolean;
    generationFileName?: string | null;
    generationPlatform?: string | null;
    components?: Array<{ id: string; kind: string; productName: string; quantity: number }>;
  }>;
};
type ProductData = { items: Product[]; summary: { total: number; products: number; services: number; inactive: number; intelligent: number } };
type GenerationFile = {
  id: string;
  platform: string;
  customPlatform: string | null;
  optionName: string;
  vehicleBrand: string;
  vehicleModel: string;
  version: string | null;
  yearStart: number | null;
  yearEnd: number | null;
  frequency: string | null;
  notes: string | null;
  active: boolean;
};

type TopSellingProduct = Product & { soldQuantity: number };
type TechnicalRecord = {
  id: string;
  source: 'BASE' | 'LOCAL';
  vehicleBrand: string;
  vehicleModel: string;
  version: string | null;
  yearStart: number | null;
  yearEnd: number | null;
  systemName: string | null;
  blade: string | null;
  transponder: string | null;
  battery: string | null;
  frequency: string | null;
  lishiTool: string | null;
  generationFile: string | null;
  passwordRequirement: string | null;
  notes: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
};
type TechnicalSuggestion = {
  id: string;
  kind: 'CORRECTION' | 'ADD';
  message: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'RESOLVED';
  adminNote: string | null;
  createdAt: string;
  company: { id: string; name: string };
  technicalRecord: TechnicalRecord | null;
};
type SalesSummary = { totalSales: number; totalItems: number; totalRevenue: number; averageTicket: number };
type SalesData = { items: Sale[]; summary: SalesSummary };
type AdminOverview = { companies: number; users: number; baseRecords: number; pendingSuggestions: number; generationFiles: number; products: number; generalCatalog?: number };
type DemoDiagnosticCheck = { key: string; label: string; ok: boolean; detail: string };
type DemoDiagnostic = { checkedAt: string; ok: boolean; checks: DemoDiagnosticCheck[] };
type DemoPrepareResult = { companyName: string; baseProducts: number; imported: number; restocked: number; sampleSaleCreated: boolean; warnings: string[] };
type ReferenceCatalogData = { brands: string[]; models: Record<string, string[]>; frequencies: string[]; total: number };
type CartComponent = { kind: string; productId: string; productName: string; quantity: number; salePrice: number; included: boolean };
type CartLine = { key: string; product: Product; quantity: number; unitPrice: number; originalUnitPrice: number; components: CartComponent[]; generationFile: GenerationFile | null };

type ToastFn = (message: string, type?: 'success' | 'error') => void;

const CATEGORY_LABELS: Record<string, string> = {
  GENERAL: 'Produto comum',
  AUTOMOTIVE_COMMON: 'Chave automotiva comum',
  TRANSPONDER_KEY: 'Chave com transponder',
  REMOTE_KEY: 'Chave com telecomando',
  FLIP_KEY: 'Chave canivete',
  PROXIMITY_KEY: 'Chave presença / cartão',
  UNIVERSAL_KEY: 'Chave universal',
  UNIVERSAL_PROXIMITY_KEY: 'Chave presença universal',
  RESIDENTIAL_KEY: 'Chave residencial',
  REMOTE_CONTROL: 'Controle remoto',
  BLADE: 'Lâmina',
  TRANSPONDER: 'Transponder',
  BATTERY: 'Bateria',
  LOGO: 'Logotipo',
  SHELL: 'Carcaça',
  REMOTE_MODULE: 'Telecomando',
  OTHER_COMPONENT: 'Outro componente',
};

const COMPONENT_LABELS: Record<string, string> = {
  BLADE: 'Lâmina',
  TRANSPONDER: 'Transponder',
  BATTERY: 'Bateria',
  LOGO: 'Logotipo',
  REMOTE_MODULE: 'Telecomando',
  SHELL: 'Carcaça',
  OTHER_COMPONENT: 'Outro componente',
};

const COMPONENT_ICONS: Record<string, React.ElementType> = {
  BLADE: KeyRound,
  TRANSPONDER: CircuitBoard,
  BATTERY: Battery,
  LOGO: Sparkles,
  REMOTE_MODULE: WalletCards,
  SHELL: Layers3,
  OTHER_COMPONENT: Boxes,
};

const KEY_CATEGORIES = new Set(['AUTOMOTIVE_COMMON', 'TRANSPONDER_KEY', 'REMOTE_KEY', 'FLIP_KEY', 'PROXIMITY_KEY', 'UNIVERSAL_KEY', 'UNIVERSAL_PROXIMITY_KEY', 'RESIDENTIAL_KEY']);
const CIRCUIT_CATEGORIES = new Set(['REMOTE_KEY', 'FLIP_KEY', 'PROXIMITY_KEY', 'UNIVERSAL_KEY', 'UNIVERSAL_PROXIMITY_KEY', 'REMOTE_CONTROL']);
const TRANSPONDER_CATEGORIES = new Set(['TRANSPONDER', 'TRANSPONDER_KEY', 'REMOTE_KEY', 'FLIP_KEY', 'PROXIMITY_KEY', 'UNIVERSAL_KEY']);
const COMPONENT_CATEGORIES = new Set(['BLADE', 'TRANSPONDER', 'BATTERY', 'LOGO', 'SHELL', 'REMOTE_MODULE', 'OTHER_COMPONENT']);
const VEHICLE_COMPONENT_CATEGORIES = new Set(['BLADE', 'LOGO', 'SHELL', 'REMOTE_MODULE', 'OTHER_COMPONENT']);

function compatibilityScore(parent: { compatibilities?: Array<{ brand: string; model: string }> }, candidate: { compatibilities?: Array<{ brand: string; model: string }> }) {
  const parentItems = parent.compatibilities ?? [];
  const candidateItems = candidate.compatibilities ?? [];
  if (!parentItems.length || !candidateItems.length) return 0;
  let score = 0;
  for (const left of parentItems) for (const right of candidateItems) {
    const sameBrand = left.brand.trim().toLowerCase() === right.brand.trim().toLowerCase();
    const sameModel = left.model.trim().toLowerCase() === right.model.trim().toLowerCase();
    if (sameBrand && sameModel) score = Math.max(score, 3);
    else if (sameBrand) score = Math.max(score, 1);
  }
  return score;
}

const BUTTON_OPTIONS = ['Travar', 'Destravar', 'Porta-malas', 'Pânico', 'Partida remota', 'Porta lateral', 'Vidros', 'Start'];
const UNIVERSAL_BRANDS = ['Keydiy', 'VVDI', 'Aikey', 'Autel'];

const FREQUENCY_OPTIONS = [
  '315 MHz', '433 MHz', '433,92 MHz', '434 MHz', '868 MHz', '902 MHz',
];

const VEHICLE_CATALOG: Record<string, string[]> = {
  'Audi': ['A1', 'A3', 'A4', 'A5', 'A6', 'Q3', 'Q5', 'Q7', 'TT'],
  'BMW': ['Série 1', 'Série 3', 'Série 5', 'X1', 'X3', 'X5', 'X6', 'Z4'],
  'BMW Motorrad': ['F 750 GS', 'F 800 GS', 'F 850 GS', 'G 310 GS', 'G 310 R', 'R 1200 GS', 'R 1250 GS', 'S 1000 RR'],
  'BYD': ['Dolphin', 'Dolphin Mini', 'King', 'Seal', 'Song Plus', 'Tan', 'Yuan Plus'],
  'Caoa Chery': ['Arrizo 5', 'Arrizo 6', 'Tiggo 2', 'Tiggo 3X', 'Tiggo 5X', 'Tiggo 7', 'Tiggo 8'],
  'Chevrolet': ['Agile', 'Astra', 'Blazer', 'Celta', 'Classic', 'Cobalt', 'Corsa', 'Cruze', 'Equinox', 'Joy', 'Meriva', 'Montana', 'Onix', 'Prisma', 'S10', 'Spin', 'Tracker', 'Trailblazer', 'Vectra', 'Zafira'],
  'Citroën': ['Aircross', 'C3', 'C3 Aircross', 'C4 Cactus', 'C4 Lounge', 'Jumpy', 'Xsara Picasso'],
  'Dodge': ['Durango', 'Journey', 'Ram'],
  'Ducati': ['Diavel', 'Monster', 'Multistrada', 'Panigale', 'Scrambler'],
  'Fiat': ['Argo', 'Bravo', 'Cronos', 'Doblo', 'Ducato', 'Fastback', 'Fiorino', 'Freemont', 'Grand Siena', 'Idea', 'Linea', 'Mobi', 'Palio', 'Pulse', 'Punto', 'Siena', 'Strada', 'Toro', 'Uno'],
  'Ford': ['Bronco Sport', 'Courier', 'EcoSport', 'Edge', 'Escort', 'Fiesta', 'Focus', 'Fusion', 'Ka', 'Maverick', 'Mondeo', 'Mustang', 'Ranger', 'Transit'],
  'GWM': ['Haval H6', 'Haval H6 GT', 'Ora 03', 'Tank 300'],
  'Honda': ['Accord', 'City', 'Civic', 'CR-V', 'Fit', 'HR-V', 'WR-V'],
  'Honda Motos': ['Biz', 'CB 300F', 'CB 500F', 'CB 650R', 'CG 125', 'CG 150', 'CG 160', 'Elite 125', 'PCX', 'Pop 100', 'Pop 110i', 'XRE 190', 'XRE 300'],
  'Hyundai': ['Azera', 'Creta', 'Elantra', 'HB20', 'HB20S', 'i30', 'ix35', 'Santa Fe', 'Sonata', 'Tucson', 'Veracruz'],
  'JAC': ['J2', 'J3', 'J5', 'J6', 'T40', 'T50', 'T60', 'T80'],
  'Jeep': ['Cherokee', 'Commander', 'Compass', 'Grand Cherokee', 'Renegade', 'Wrangler'],
  'Kawasaki': ['Ninja 300', 'Ninja 400', 'Ninja 650', 'Versys 300', 'Versys 650', 'Z300', 'Z400', 'Z650', 'Z900'],
  'Kia': ['Bongo', 'Carnival', 'Cerato', 'Mohave', 'Picanto', 'Sorento', 'Soul', 'Sportage'],
  'Land Rover': ['Defender', 'Discovery', 'Discovery Sport', 'Evoque', 'Freelander', 'Range Rover', 'Velar'],
  'Mercedes-Benz': ['Classe A', 'Classe B', 'Classe C', 'Classe E', 'CLA', 'GLA', 'GLC', 'GLE', 'Sprinter'],
  'Mitsubishi': ['ASX', 'Eclipse Cross', 'L200', 'Lancer', 'Outlander', 'Pajero', 'Pajero Sport', 'Triton'],
  'Nissan': ['Frontier', 'Kicks', 'Livina', 'March', 'Pathfinder', 'Sentra', 'Tiida', 'Versa', 'X-Trail'],
  'Peugeot': ['2008', '206', '207', '208', '3008', '307', '308', '408', 'Partner'],
  'Porsche': ['718', '911', 'Cayenne', 'Macan', 'Panamera', 'Taycan'],
  'RAM': ['1500', '2500', '3500', 'Rampage'],
  'Renault': ['Captur', 'Clio', 'Duster', 'Fluence', 'Kangoo', 'Kardian', 'Kwid', 'Logan', 'Master', 'Megane', 'Oroch', 'Sandero', 'Scenic', 'Symbol'],
  'Royal Enfield': ['Classic 350', 'Continental GT', 'Himalayan', 'Interceptor 650', 'Meteor 350'],
  'Subaru': ['Forester', 'Impreza', 'Legacy', 'Outback', 'XV'],
  'Suzuki': ['Grand Vitara', 'Jimny', 'S-Cross', 'Swift', 'Vitara'],
  'Suzuki Motos': ['Bandit 650', 'Burgman', 'GSX-R 750', 'GSX-S 750', 'Hayabusa', 'V-Strom 650'],
  'Toyota': ['Bandeirante', 'Camry', 'Corolla', 'Corolla Cross', 'Etios', 'Fielder', 'Hilux', 'Prius', 'RAV4', 'SW4', 'Yaris'],
  'Triumph': ['Bonneville', 'Scrambler', 'Speed Triple', 'Street Triple', 'Tiger 800', 'Tiger 900'],
  'Volkswagen': ['Amarok', 'Bora', 'CrossFox', 'Fox', 'Fusca', 'Gol', 'Golf', 'Jetta', 'Nivus', 'Parati', 'Passat', 'Polo', 'Saveiro', 'SpaceFox', 'T-Cross', 'Taos', 'Tiguan', 'Up', 'Virtus', 'Voyage'],
  'Volvo': ['C30', 'S40', 'S60', 'S90', 'V40', 'XC40', 'XC60', 'XC90'],
  'Yamaha': ['Crosser 150', 'Factor 125', 'Factor 150', 'Fazer 150', 'Fazer 250', 'Lander 250', 'MT-03', 'MT-07', 'NMax 160', 'R3', 'XMax 250', 'XTZ 125'],
};

const VEHICLE_BRANDS = Object.keys(VEHICLE_CATALOG).sort((a, b) => a.localeCompare(b, 'pt-BR'));

function vehicleModelsForBrand(brand: string) {
  const key = VEHICLE_BRANDS.find((item) => item.toLowerCase() === brand.trim().toLowerCase());
  return key ? VEHICLE_CATALOG[key] : [];
}

const PRESETS: Record<string, Array<Pick<ComponentRule, 'kind' | 'required' | 'included' | 'replaceable' | 'integrated'>>> = {
  TRANSPONDER_KEY: [
    { kind: 'TRANSPONDER', required: true, included: false, replaceable: true, integrated: false },
  ],
  REMOTE_KEY: [
    { kind: 'REMOTE_MODULE', required: true, included: true, replaceable: true, integrated: false },
    { kind: 'TRANSPONDER', required: true, included: true, replaceable: true, integrated: false },
    { kind: 'BATTERY', required: true, included: false, replaceable: true, integrated: false },
  ],
  FLIP_KEY: [
    { kind: 'BLADE', required: true, included: false, replaceable: true, integrated: false },
    { kind: 'REMOTE_MODULE', required: true, included: true, replaceable: true, integrated: false },
    { kind: 'TRANSPONDER', required: true, included: true, replaceable: true, integrated: false },
    { kind: 'BATTERY', required: true, included: false, replaceable: true, integrated: false },
    { kind: 'LOGO', required: false, included: false, replaceable: true, integrated: false },
  ],
  PROXIMITY_KEY: [
    { kind: 'BLADE', required: true, included: true, replaceable: true, integrated: true },
    { kind: 'BATTERY', required: true, included: false, replaceable: true, integrated: false },
  ],
  UNIVERSAL_PROXIMITY_KEY: [
    { kind: 'BLADE', required: true, included: true, replaceable: true, integrated: true },
    { kind: 'BATTERY', required: true, included: false, replaceable: true, integrated: false },
    { kind: 'LOGO', required: false, included: false, replaceable: true, integrated: false },
  ],
  UNIVERSAL_KEY: [
    { kind: 'BLADE', required: true, included: false, replaceable: true, integrated: false },
    { kind: 'BATTERY', required: true, included: false, replaceable: true, integrated: false },
    { kind: 'TRANSPONDER', required: false, included: false, replaceable: true, integrated: false },
    { kind: 'LOGO', required: false, included: false, replaceable: true, integrated: false },
  ],
};


// TEMPORÁRIO: altere para false ou remova este bloco quando os testes terminarem.
const ENABLE_TEST_FILLER = true;

async function api<T>(path: string, token: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options?.headers ?? {}),
      },
    });
    return await response.json() as ApiResponse<T>;
  } catch {
    return { success: false, error: { message: 'Não foi possível conectar ao GestorKey.' } };
  }
}


function useReferenceCatalog(token: string) {
  const [catalog, setCatalog] = React.useState<ReferenceCatalogData>({ brands: VEHICLE_BRANDS, models: VEHICLE_CATALOG, frequencies: FREQUENCY_OPTIONS, total: 0 });
  const reload = React.useCallback(async () => {
    const result = await api<ReferenceCatalogData>('/reference-catalog', token);
    if (!result.success || !result.data || result.data.total === 0) return;
    const mergedModels: Record<string, string[]> = { ...VEHICLE_CATALOG };
    for (const [brand, models] of Object.entries(result.data.models ?? {})) {
      mergedModels[brand] = [...new Set([...(mergedModels[brand] ?? []), ...models])].sort((a, b) => a.localeCompare(b, 'pt-BR'));
    }
    setCatalog({
      brands: [...new Set([...VEHICLE_BRANDS, ...(result.data.brands ?? [])])].sort((a, b) => a.localeCompare(b, 'pt-BR')),
      models: mergedModels,
      frequencies: [...new Set([...FREQUENCY_OPTIONS, ...(result.data.frequencies ?? [])])],
      total: result.data.total,
    });
  }, [token]);
  React.useEffect(() => { reload(); }, [reload]);
  return { catalog, reload };
}

function referenceModelsForBrand(catalog: ReferenceCatalogData, brand: string) {
  const key = catalog.brands.find((item) => item.toLowerCase() === brand.trim().toLowerCase());
  return key ? catalog.models[key] ?? [] : [];
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}

function formatQuantity(value: number) {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }).format(value || 0);
}

const PAYMENT_LABELS: Record<string, string> = {
  PIX: 'PIX', CASH: 'Dinheiro', CREDIT: 'Cartão de crédito', DEBIT: 'Cartão de débito', OTHER: 'Outro',
};

function shortOrderId(id: string) {
  return id.slice(-6).toUpperCase();
}

function moneyToInput(value: number | null | undefined) {
  if (!value) return '';
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

function onlyDigits(value: string) { return value.replace(/\D/g, ''); }

async function compressProductImage(file: File) {
  if (!file.type.startsWith('image/')) throw new Error('Escolha uma imagem válida.');
  if (file.size > 8 * 1024 * 1024) throw new Error('A imagem original pode ter no máximo 8 MB.');
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem.'));
    reader.readAsDataURL(file);
  });
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const next = new Image();
    next.onload = () => resolve(next);
    next.onerror = () => reject(new Error('Não foi possível processar a imagem.'));
    next.src = source;
  });
  const maxSize = 900;
  const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Não foi possível preparar a imagem.');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82);
}

function DatalistField({ value, options, listId, placeholder, onChange, autoFocus = false }: {
  value: string;
  options: string[];
  listId: string;
  placeholder: string;
  onChange: (value: string) => void;
  autoFocus?: boolean;
}) {
  return <>
    <input autoFocus={autoFocus} list={listId} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder}/>
    <datalist id={listId}>{options.map((option) => <option key={option} value={option}/>)}</datalist>
  </>;
}
function formatMoneyInput(value: string) {
  const digits = onlyDigits(value).slice(0, 11);
  if (!digits) return '';
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(digits) / 100);
}
function parseMoneyInput(value: string) { return value.trim() ? Number(value.replace(/\./g, '').replace(',', '.')) : 0; }
function parseJsonArray<T>(value: string | null): T[] {
  if (!value) return [];
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch { return []; }
}

function productCategoryOptions() {
  return [
    ['GENERAL', 'Produto comum'],
    ['AUTOMOTIVE_COMMON', 'Chave automotiva comum'],
    ['TRANSPONDER_KEY', 'Chave com transponder'],
    ['REMOTE_KEY', 'Chave com telecomando'],
    ['FLIP_KEY', 'Chave canivete'],
    ['PROXIMITY_KEY', 'Chave presença / cartão'],
    ['UNIVERSAL_KEY', 'Chave universal canivete (KD, VVDI, Aikey...)'],
    ['UNIVERSAL_PROXIMITY_KEY', 'Chave presença universal (Keydiy, VVDI, Aikey, Autel)'],
    ['RESIDENTIAL_KEY', 'Chave residencial'],
    ['REMOTE_CONTROL', 'Controle remoto'],
    ['BLADE', 'Componente: lâmina'],
    ['TRANSPONDER', 'Componente: transponder'],
    ['BATTERY', 'Componente: bateria'],
    ['LOGO', 'Componente: logotipo'],
    ['SHELL', 'Componente: carcaça'],
    ['REMOTE_MODULE', 'Componente: telecomando'],
    ['OTHER_COMPONENT', 'Outro componente'],
  ];
}

function createPreset(category: string): ComponentRule[] {
  return (PRESETS[category] ?? []).map((rule, index) => ({
    ...rule,
    suggested: false,
    componentProductId: null,
    sortOrder: index,
  }));
}

function normalizeCategoryRules(category: string, rules: ComponentRule[]) {
  if (!['PROXIMITY_KEY', 'UNIVERSAL_PROXIMITY_KEY'].includes(category) || rules.some((rule) => rule.kind === 'BLADE')) return rules;
  const blade = createPreset(category).find((rule) => rule.kind === 'BLADE');
  return blade ? [blade, ...rules.map((rule, index) => ({ ...rule, sortOrder: index + 1 }))] : rules;
}

function applyEmergencyBladeSetting(category: string, included: boolean | null | undefined, rules: ComponentRule[]) {
  if (!['PROXIMITY_KEY', 'UNIVERSAL_PROXIMITY_KEY'].includes(category)) return rules;
  return rules.map((rule) => rule.kind === 'BLADE'
    ? { ...rule, required: true, integrated: included !== false, included: included !== false, componentProductId: included === false ? rule.componentProductId : null, suggested: included === false ? rule.suggested : false }
    : rule);
}

function Modal({ title, subtitle, children, onClose, wide = false, extraWide = false }: { title: string; subtitle?: string; children: React.ReactNode; onClose: () => void; wide?: boolean; extraWide?: boolean }) {
  React.useEffect(() => {
    const handler = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);
  return <div className="gk-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section className={`gk-modal ${wide ? 'wide' : ''} ${extraWide ? 'extra-wide' : ''}`} role="dialog" aria-modal="true">
      <header className="gk-modal-header"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button type="button" onClick={onClose}><X size={21}/></button></header>
      {children}
    </section>
  </div>;
}

function SearchSelect({ value, options, placeholder, onChange, emptyText = 'Nenhum item encontrado', clearLabel = 'Limpar escolha' }: {
  value: string;
  options: Array<{ id: string; label: string; meta?: string; badge?: string }>;
  placeholder: string;
  onChange: (value: string) => void;
  emptyText?: string;
  clearLabel?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const selected = options.find((option) => option.id === value);
  const filtered = options.filter((option) => `${option.label} ${option.meta ?? ''}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="gk-search-select">
    <button type="button" className="gk-select-trigger" onClick={() => setOpen((current) => !current)}>
      <span>{selected ? <><strong>{selected.label}</strong>{selected.meta && <small>{selected.meta}</small>}</> : <em>{placeholder}</em>}</span><ChevronDown size={17}/>
    </button>
    {open && <div className="gk-select-menu">
      <div className="gk-select-search"><Search size={16}/><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pesquisar..."/></div>
      <div className="gk-select-options">
        {value && <button type="button" className="clear" onClick={() => { onChange(''); setOpen(false); }}><X size={15}/> {clearLabel}</button>}
        {filtered.length === 0 ? <p>{emptyText}</p> : filtered.map((option) => <button type="button" key={option.id} className={option.id === value ? 'selected' : ''} onClick={() => { onChange(option.id); setOpen(false); setSearch(''); }}>
          <span><strong>{option.label}</strong>{option.meta && <small>{option.meta}</small>}</span>{option.badge && <b>{option.badge}</b>}
        </button>)}
      </div>
    </div>}
  </div>;
}

function ButtonFunctionsDialog({ selected, onClose, onSave }: { selected: string[]; onClose: () => void; onSave: (items: string[]) => void }) {
  const [items, setItems] = React.useState(selected);
  return <Modal title="Funções dos botões" subtitle="Selecione o que existe neste modelo. O GestorKey soma automaticamente." onClose={onClose}>
    <div className="gk-modal-body"><div className="gk-button-picker">{BUTTON_OPTIONS.map((option) => {
      const active = items.includes(option);
      return <button type="button" key={option} className={active ? 'active' : ''} onClick={() => setItems((current) => active ? current.filter((item) => item !== option) : [...current, option])}>
        <span>{active ? <Check size={17}/> : <Plus size={17}/>}</span>{option}
      </button>;
    })}</div><div className="gk-selection-summary"><strong>{items.length} {items.length === 1 ? 'botão selecionado' : 'botões selecionados'}</strong><small>Essa quantidade será acrescentada ao nome do produto.</small></div></div>
    <footer className="gk-modal-footer"><button type="button" className="gk-secondary" onClick={onClose}>Cancelar</button><button type="button" className="gk-primary" onClick={() => onSave(items)}>Aplicar</button></footer>
  </Modal>;
}

function CompatibilityEditor({ items, onChange, referenceCatalog, title = 'Veículos compatíveis', subtitle = 'Você pode adicionar mais de um veículo.' }: { items: Compatibility[]; onChange: (items: Compatibility[]) => void; referenceCatalog: ReferenceCatalogData; title?: string; subtitle?: string }) {
  const [expanded, setExpanded] = React.useState<number | null>(items.length ? 0 : null);
  const update = (index: number, field: keyof Compatibility, value: string) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
  const addVehicle = () => {
    const previousBrand = items.length ? items[items.length - 1].brand : '';
    const next = [...items, { brand: previousBrand, model: '', version: '', yearStart: '', yearEnd: '' }];
    onChange(next);
    setExpanded(next.length - 1);
  };
  const removeVehicle = (index: number) => {
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
    setExpanded((current) => current === index ? null : current !== null && current > index ? current - 1 : current);
  };

  return <div className="gk-repeat-block gk-compatibility-editor">
    <div className="gk-section-title"><div><Car size={19}/><span><strong>{title}</strong><small>{subtitle}</small></span></div><button type="button" onClick={addVehicle}><Plus size={16}/> Adicionar veículo</button></div>
    {items.length === 0 ? <div className="gk-inline-empty">Nenhum veículo vinculado. Isso pode ser preenchido depois.</div> : <div className="gk-repeat-list">{items.map((item, index) => {
      const vehicleName = [item.brand.trim(), item.model.trim()].filter(Boolean).join(' ') || 'Novo veículo';
      const years = item.yearStart || item.yearEnd ? `${item.yearStart || '…'}–${item.yearEnd || '…'}` : 'Anos não informados';
      return <React.Fragment key={index}>
        <div className="gk-compat-row gk-compat-desktop">
          <DatalistField value={item.brand} options={referenceCatalog.brands} listId={`compat-brand-${index}`} placeholder="Marca" onChange={(value) => update(index, 'brand', value)}/>
          <DatalistField value={item.model} options={referenceModelsForBrand(referenceCatalog, item.brand)} listId={`compat-model-${index}`} placeholder="Modelo" onChange={(value) => update(index, 'model', value)}/>
          <input value={item.version} onChange={(event) => update(index, 'version', event.target.value)} placeholder="Versão (opcional)"/>
          <input inputMode="numeric" value={item.yearStart} onChange={(event) => update(index, 'yearStart', onlyDigits(event.target.value).slice(0, 4))} placeholder="Ano inicial"/>
          <input inputMode="numeric" value={item.yearEnd} onChange={(event) => update(index, 'yearEnd', onlyDigits(event.target.value).slice(0, 4))} placeholder="Ano final"/>
          <button type="button" onClick={() => removeVehicle(index)}><Trash2 size={17}/></button>
        </div>

        <article className={`gk-compat-card ${expanded === index ? 'open' : ''}`}>
          <div className="gk-compat-card-head">
            <button type="button" className="gk-compat-toggle" onClick={() => setExpanded(expanded === index ? null : index)}>
              <span className="gk-compat-icon"><Car size={17}/></span>
              <span><strong>{vehicleName}</strong><small>{item.version ? `${item.version} · ` : ''}{years}</small></span>
              <ChevronDown size={18}/>
            </button>
            <button type="button" className="gk-compat-remove" aria-label="Remover veículo" onClick={() => removeVehicle(index)}><Trash2 size={16}/></button>
          </div>
          {expanded === index && <div className="gk-compat-card-fields">
            <label><span>Marca</span><DatalistField value={item.brand} options={referenceCatalog.brands} listId={`compat-mobile-brand-${index}`} placeholder="Ex.: Chevrolet" onChange={(value) => update(index, 'brand', value)}/></label>
            <label><span>Modelo</span><DatalistField value={item.model} options={referenceModelsForBrand(referenceCatalog, item.brand)} listId={`compat-mobile-model-${index}`} placeholder="Ex.: Cruze" onChange={(value) => update(index, 'model', value)}/></label>
            <label className="full"><span>Versão (opcional)</span><input value={item.version} onChange={(event) => update(index, 'version', event.target.value)} placeholder="Ex.: LTZ"/></label>
            <label><span>Ano inicial</span><input inputMode="numeric" value={item.yearStart} onChange={(event) => update(index, 'yearStart', onlyDigits(event.target.value).slice(0, 4))} placeholder="2013"/></label>
            <label><span>Ano final</span><input inputMode="numeric" value={item.yearEnd} onChange={(event) => update(index, 'yearEnd', onlyDigits(event.target.value).slice(0, 4))} placeholder="2018"/></label>
          </div>}
        </article>
      </React.Fragment>;
    })}</div>}
  </div>;
}

function FactoryCodesEditor({ items, onChange }: { items: FactoryCode[]; onChange: (items: FactoryCode[]) => void }) {
  const update = (index: number, field: keyof FactoryCode, value: string) => onChange(items.map((item, itemIndex) => itemIndex === index ? { ...item, [field]: value } : item));
  return <div className="gk-repeat-block">
    <div className="gk-section-title"><div><KeyRound size={19}/><span><strong>Códigos equivalentes</strong><small>Ex.: Silca, Gold, Land, Dovale e Jas.</small></span></div><button type="button" onClick={() => onChange([...items, { manufacturer: '', code: '' }])}><Plus size={16}/> Adicionar código</button></div>
    {items.length === 0 ? <div className="gk-inline-empty">Adicione os códigos usados pelos fabricantes quando precisar.</div> : <div className="gk-code-list">{items.map((item, index) => <div key={index}>
      <input value={item.manufacturer} onChange={(event) => update(index, 'manufacturer', event.target.value)} placeholder="Fabricante"/>
      <input value={item.code} onChange={(event) => update(index, 'code', event.target.value.toUpperCase())} placeholder="Código"/>
      <button type="button" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}><Trash2 size={17}/></button>
    </div>)}</div>}
  </div>;
}

function ComponentEditor({ rules, catalog, onChange, hiddenKinds = [] }: { rules: ComponentRule[]; catalog: Product[]; onChange: (rules: ComponentRule[]) => void; hiddenKinds?: string[] }) {
  const update = (index: number, patch: Partial<ComponentRule>) => onChange(rules.map((rule, ruleIndex) => ruleIndex === index ? { ...rule, ...patch } : rule));
  const displayRules = rules.filter((rule) => !hiddenKinds.includes(rule.kind));
  if (!displayRules.length) return null;
  return <div className="gk-repeat-block gk-components-editor">
    <div className="gk-section-title"><div><Layers3 size={19}/><span><strong>Composição inteligente</strong><small>Defina somente o que precisa ser escolhido ou baixado do estoque.</small></span></div><span className="gk-smart-badge"><Sparkles size={14}/> Produto inteligente</span></div>
    <div className="gk-composition-preview"><strong>Resumo do produto</strong><div>{displayRules.map((rule) => {
      const selectedName = catalog.find((item) => item.id === rule.componentProductId)?.name;
      const description = rule.integrated ? 'Integrado' : selectedName || (rule.required ? 'Sugerido na venda' : 'Opcional');
      return <span key={`preview-${rule.kind}`} className={rule.integrated ? 'integrated' : ''}><b>{COMPONENT_LABELS[rule.kind]}</b>{description}</span>;
    })}</div></div>
    <div className="gk-component-table-head"><span>Componente</span><span>Sugestão padrão</span><span>Preço</span><span>Montagem</span></div>
    <div className="gk-component-rule-list">{displayRules.map((rule) => {
      const index = rules.findIndex((item) => item.kind === rule.kind);
      const Icon = COMPONENT_ICONS[rule.kind] ?? Boxes;
      const options = catalog.filter((item) => item.type === 'PRODUCT' && item.active && (item.category === rule.kind || item.category === 'OTHER_COMPONENT')).map((item) => ({ id: item.id, label: item.name, meta: `${formatQuantity(item.stock)} em estoque · ${formatMoney(item.salePrice)}`, badge: item.id === rule.componentProductId ? 'Sugerido' : undefined }));
      return <article key={`${rule.kind}-${index}`}>
        <div className="gk-component-title"><span><Icon size={18}/></span><div><strong>{COMPONENT_LABELS[rule.kind]}</strong><small>{rule.integrated ? 'Já faz parte do produto' : rule.required ? 'Sugerido na venda' : 'Opcional na venda'}</small></div></div>
        <div className="gk-component-choice">{rule.integrated ? <div className="gk-integrated-placeholder"><Check size={16}/><span><strong>Não precisa escolher</strong><small>Este componente já vem montado.</small></span></div> : <SearchSelect value={rule.componentProductId ?? ''} options={options} placeholder="Escolher sugestão padrão" onChange={(componentProductId) => update(index, { componentProductId: componentProductId || null, suggested: Boolean(componentProductId) })} emptyText={`Cadastre primeiro um item na categoria ${COMPONENT_LABELS[rule.kind]}.`}/>}</div>
        <label className={`gk-switch-line ${rule.integrated ? 'disabled' : ''}`}><input type="checkbox" disabled={rule.integrated} checked={rule.included || rule.integrated} onChange={(event) => update(index, { included: event.target.checked })}/><span>Incluso no preço</span></label>
        <label className="gk-switch-line"><input type="checkbox" checked={rule.integrated} onChange={(event) => { const integrated = event.target.checked; update(index, { integrated, included: integrated ? true : rule.included, componentProductId: integrated ? null : rule.componentProductId, suggested: integrated ? false : rule.suggested }); }}/><span>Já integrado</span></label>
      </article>;
    })}</div>
  </div>;
}

function normalizedGenerationBrand(value: string | null | undefined) {
  return String(value ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function generationFileMatchesBrand(file: GenerationFile, universalBrand: string) {
  const expected = normalizedGenerationBrand(universalBrand);
  if (!expected) return true;
  const actual = normalizedGenerationBrand(file.platform === 'OTHER' ? file.customPlatform : file.platform);
  if (expected === 'KEYDIY' || expected === 'KD') return actual === 'KEYDIY';
  return expected === actual;
}

function GenerationFilesPicker({ items, selectedIds, universalBrand, onChange }: { items: GenerationFile[]; selectedIds: string[]; universalBrand: string; onChange: (ids: string[]) => void }) {
  const [search, setSearch] = React.useState('');
  const compatible = items.filter((item) => item.active && generationFileMatchesBrand(item, universalBrand));
  const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible = compatible.filter((item) => {
    const haystack = `${item.optionName} ${item.vehicleBrand} ${item.vehicleModel} ${item.version ?? ''} ${item.yearStart ?? ''} ${item.yearEnd ?? ''} ${item.frequency ?? ''}`.toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
  function toggle(id: string) {
    onChange(selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id]);
  }
  return <div className="gk-generation-picker">
    <div className="gk-section-title"><div><FileSearch size={19}/><span><strong>Arquivos disponíveis para este produto</strong><small>Informações vinculadas ao produto para consulta rápida.</small></span></div><b>{selectedIds.length} selecionado{selectedIds.length === 1 ? '' : 's'}</b></div>
    <div className="gk-search"><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar veículo, ano ou nome do arquivo"/>{search && <button type="button" onClick={() => setSearch('')}><X size={15}/></button>}</div>
    {visible.length === 0 ? <div className="gk-inline-empty">{compatible.length ? 'Nenhum arquivo encontrado nesta busca.' : universalBrand ? `Nenhuma informação de geração ativa cadastrada para ${universalBrand}. Cadastre em “Arquivos de geração”.` : 'Escolha primeiro a marca da chave universal.'}</div> : <div className="gk-generation-picker-list">{visible.map((item) => {
      const selected = selectedIds.includes(item.id);
      return <button type="button" key={item.id} className={selected ? 'selected' : ''} onClick={() => toggle(item.id)}>
        <span className="gk-picker-check">{selected ? <Check size={15}/> : <Plus size={15}/>}</span>
        <span><strong>{item.optionName}</strong><small>{item.vehicleBrand} {item.vehicleModel} · {item.yearStart ?? '—'}–{item.yearEnd ?? '—'}{item.frequency ? ` · ${item.frequency}` : ''}</small></span>
        <b>{generationBrandLabel(item)}</b>
      </button>;
    })}</div>}
  </div>;
}

function rulesFromCatalogTemplate(template: GeneralCatalogProduct, catalog: Product[]) {
  const sourceRules = template.componentRules?.length ? template.componentRules : createPreset(template.category);
  return applyEmergencyBladeSetting(template.category, template.emergencyBladeIncluded, normalizeCategoryRules(template.category, sourceRules.map((rule, index) => ({
    kind: rule.kind,
    required: Boolean(rule.required),
    included: Boolean(rule.included),
    replaceable: rule.replaceable !== false,
    integrated: Boolean(rule.integrated),
    suggested: false,
    sortOrder: Number.isInteger(rule.sortOrder) ? rule.sortOrder : index,
    componentProductId: null,
    catalogComponentId: rule.catalogComponentId ?? null,
    componentName: rule.componentName ?? null,
    componentCategory: rule.componentCategory ?? rule.kind,
  })))).map((rule) => {
    if (rule.integrated) return rule;
    const exactCatalogMatch = rule.catalogComponentId
      ? catalog.find((item) => item.active && item.sourceCatalogId === rule.catalogComponentId)
      : undefined;
    const exactNameMatch = !exactCatalogMatch && rule.componentName
      ? catalog.find((item) => item.active && item.type === 'PRODUCT' && (item.category === rule.kind || item.category === 'OTHER_COMPONENT') && item.name.trim().toLowerCase() === rule.componentName?.trim().toLowerCase())
      : undefined;
    const candidates = catalog
      .filter((item) => item.active && item.type === 'PRODUCT' && (item.category === rule.kind || item.category === 'OTHER_COMPONENT'))
      .sort((a, b) => compatibilityScore(template, b) - compatibilityScore(template, a) || a.name.localeCompare(b.name, 'pt-BR'));
    const suggested = exactCatalogMatch ?? exactNameMatch ?? candidates[0];
    return { ...rule, componentProductId: suggested?.id ?? null, suggested: Boolean(suggested) };
  });
}

function QuickCatalogStockModal({ token, product, onClose, onSaved }: { token: string; product: Product; onClose: () => void; onSaved: () => Promise<void> | void }) {
  const [quantity, setQuantity] = React.useState('1');
  const [saving, setSaving] = React.useState(false);
  const [error, setError] = React.useState('');
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const parsed = Number(quantity.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed <= 0) return setError('Informe uma quantidade maior que zero.');
    setSaving(true); setError('');
    const result = await api(`/stock/${product.id}/adjust`, token, { method: 'POST', body: JSON.stringify({ operation: 'IN', quantity: parsed, reason: 'Entrada rápida durante importação do Catálogo Geral' }) });
    if (!result.success) { setSaving(false); return setError(result.error?.message ?? 'Não foi possível adicionar o estoque.'); }
    await onSaved();
    onClose();
  }
  return <Modal title="Adicionar estoque" subtitle={`${product.name} está cadastrado, mas sem saldo disponível.`} onClose={onClose}>
    <form onSubmit={submit}><div className="gk-modal-body"><div className="gk-form-grid one"><label><span>Quantidade de entrada</span><input autoFocus inputMode="decimal" value={quantity} onChange={(event) => setQuantity(event.target.value.replace(/[^\d,]/g, ''))} placeholder="1"/></label></div>{error && <div className="gk-error"><AlertTriangle size={17}/>{error}</div>}</div><footer className="gk-modal-footer"><button type="button" className="gk-secondary" onClick={onClose}>Cancelar</button><button className="gk-primary" disabled={saving}>{saving ? 'Adicionando...' : 'Adicionar estoque'}</button></footer></form>
  </Modal>;
}


function MobileFold({ title, subtitle, icon: Icon, children }: { title: string; subtitle?: string; icon: React.ComponentType<{ size?: number }>; children: React.ReactNode }) {
  return <details className="gk-mobile-fold">
    <summary><span><Icon size={18}/></span><span><strong>{title}</strong>{subtitle && <small>{subtitle}</small>}</span><ChevronDown size={18}/></summary>
    <div className="gk-mobile-fold-content">{children}</div>
  </details>;
}

function SmartProductForm({ token, product, template, catalog, baseCatalog = [], publishAfterCreate = false, onClose, onSaved }: { token: string; product?: Product | null; template?: GeneralCatalogProduct | null; catalog: Product[]; baseCatalog?: GeneralCatalogProduct[]; publishAfterCreate?: boolean; onClose: () => void; onSaved: (message: string) => void }) {
  const { catalog: referenceCatalog } = useReferenceCatalog(token);
  const seed = product ?? template ?? null;
  const isCatalogTemplate = Boolean(template && !product);
  const initialButtons = parseJsonArray<string>(seed?.buttonFunctions ?? null);
  const initialFactoryCodes = parseJsonArray<FactoryCode>(seed?.factoryCodes ?? null);
  const [form, setForm] = React.useState({
    name: seed?.name?.replace(/\s+-\s+\d+\s*botões?$/i, '') ?? '',
    sku: seed?.sku ?? '',
    barcode: product?.barcode ?? '',
    imageData: seed?.imageData ?? '',
    manufacturer: seed?.manufacturer ?? '',
    type: seed?.type ?? 'PRODUCT',
    category: seed?.category ?? 'GENERAL',
    description: seed?.description ?? '',
    moreInfo: seed?.moreInfo ?? '',
    unit: seed?.unit ?? 'UN',
    costPrice: product ? moneyToInput(product.costPrice) : '',
    salePrice: product ? moneyToInput(product.salePrice) : template ? moneyToInput(template.suggestedSalePrice) : '',
    stock: product ? String(product.stock).replace('.', ',') : '',
    minimumStock: product ? String(product.minimumStock).replace('.', ',') : '',
    frequency: seed?.frequency ?? '',
    emergencyBladeIncluded: seed?.emergencyBladeIncluded === null || seed?.emergencyBladeIncluded === undefined ? '' : seed.emergencyBladeIncluded ? 'yes' : 'no',
    transponderId: seed?.transponderId ?? '',
    transponderPcf: seed?.transponderPcf ?? '',
    transponderReference: seed?.transponderReference ?? '',
    requiresGeneration: seed?.requiresGeneration ?? false,
    universalBrand: seed?.universalBrand ?? '',
    sourceCatalogId: template?.id ?? product?.sourceCatalogId ?? '',
  });
  const [buttons, setButtons] = React.useState(initialButtons);
  const [buttonDialog, setButtonDialog] = React.useState(false);
  const [factoryCodes, setFactoryCodes] = React.useState<FactoryCode[]>(initialFactoryCodes);
  const [generationCatalog, setGenerationCatalog] = React.useState<GenerationFile[]>([]);
  const [selectedGenerationIds, setSelectedGenerationIds] = React.useState<string[]>((product?.generationFiles ?? []).filter((item) => item.generationFile.active).map((item) => item.generationFileId));
  const [compatibilities, setCompatibilities] = React.useState<Compatibility[]>((seed?.compatibilities ?? []).map((item) => ({ brand: item.brand, model: item.model, version: item.version ?? '', yearStart: item.yearStart ? String(item.yearStart) : '', yearEnd: item.yearEnd ? String(item.yearEnd) : '' })));
  const [rules, setRules] = React.useState<ComponentRule[]>(product
    ? applyEmergencyBladeSetting(product.category, product.emergencyBladeIncluded, normalizeCategoryRules(product.category, product.componentRules?.length ? product.componentRules.map((rule) => ({ ...rule, componentProductId: rule.componentProductId ?? rule.componentProduct?.id ?? null })) : createPreset(product.category)))
    : template ? rulesFromCatalogTemplate(template, catalog) : createPreset('GENERAL'));
  const [availableCatalog, setAvailableCatalog] = React.useState<Product[]>(catalog);
  const [dependencyTemplate, setDependencyTemplate] = React.useState<GeneralCatalogProduct | null>(null);
  const [stockTarget, setStockTarget] = React.useState<Product | null>(null);
  React.useEffect(() => { setAvailableCatalog(catalog); }, [catalog]);
  React.useEffect(() => {
    api<{ items: GenerationFile[] }>('/generation-files?status=active', token).then((result) => { if (result.success && result.data) setGenerationCatalog(result.data.items); });
  }, [token]);
  const [error, setError] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const isService = form.type === 'SERVICE';
  const generatedName = buttons.length && !/\b\d+\s*bot/i.test(form.name) ? `${form.name.trim()} - ${buttons.length} botões` : form.name.trim();

  const isPresence = ['PROXIMITY_KEY', 'UNIVERSAL_PROXIMITY_KEY'].includes(form.category);
  const isUniversal = ['UNIVERSAL_KEY', 'UNIVERSAL_PROXIMITY_KEY'].includes(form.category);
  const universalBrandOption = UNIVERSAL_BRANDS.includes(form.universalBrand) ? form.universalBrand : form.universalBrand ? 'OTHER' : '';
  const hiddenComponentKinds = isPresence && !form.emergencyBladeIncluded ? ['BLADE'] : [];
  const catalogDependencies = isCatalogTemplate ? rules.filter((rule) => !rule.integrated && rule.catalogComponentId).map((rule) => {
    const local = rule.componentProductId ? availableCatalog.find((item) => item.id === rule.componentProductId) : availableCatalog.find((item) => item.sourceCatalogId === rule.catalogComponentId);
    const baseItem = baseCatalog.find((item) => item.id === rule.catalogComponentId) ?? null;
    return { rule, local: local ?? null, baseItem };
  }) : [];

  async function reloadAvailableCatalog() {
    const result = await api<ProductData>('/products?status=active&type=PRODUCT', token);
    if (!result.success || !result.data) throw new Error(result.error?.message ?? 'Não foi possível atualizar os componentes da loja.');
    setAvailableCatalog(result.data.items);
    return result.data.items;
  }

  async function selectProductImage(file?: File) {
    if (!file) return;
    try {
      const imageData = await compressProductImage(file);
      setForm((current) => ({ ...current, imageData }));
    } catch (imageError) {
      setError(imageError instanceof Error ? imageError.message : 'Não foi possível preparar a imagem.');
    }
  }

  function changeEmergencyBlade(value: string) {
    setForm((current) => ({ ...current, emergencyBladeIncluded: value }));
    setRules((current) => current.map((rule) => {
      if (rule.kind !== 'BLADE') return rule;
      if (value === 'yes') return { ...rule, required: true, integrated: true, included: true, componentProductId: null, suggested: false };
      if (value === 'no') return { ...rule, required: true, integrated: false, included: false };
      return { ...rule, required: true, integrated: true, included: true, componentProductId: null, suggested: false };
    }));
  }

  function changeCategory(category: string) {
    setForm((current) => ({
      ...current,
      category,
      frequency: CIRCUIT_CATEGORIES.has(category) ? current.frequency : '',
      transponderId: TRANSPONDER_CATEGORIES.has(category) ? current.transponderId : '',
      transponderPcf: TRANSPONDER_CATEGORIES.has(category) ? current.transponderPcf : '',
      transponderReference: TRANSPONDER_CATEGORIES.has(category) ? current.transponderReference : '',
      emergencyBladeIncluded: ['PROXIMITY_KEY', 'UNIVERSAL_PROXIMITY_KEY'].includes(category) ? current.emergencyBladeIncluded : '',
      requiresGeneration: ['UNIVERSAL_KEY', 'UNIVERSAL_PROXIMITY_KEY'].includes(category) ? true : false,
      universalBrand: ['UNIVERSAL_KEY', 'UNIVERSAL_PROXIMITY_KEY'].includes(category) ? current.universalBrand : '',
    }));
    setRules(createPreset(category));
    if (!CIRCUIT_CATEGORIES.has(category)) setButtons([]);
    if (category !== 'RESIDENTIAL_KEY') setFactoryCodes([]);
    if (!['UNIVERSAL_KEY', 'UNIVERSAL_PROXIMITY_KEY'].includes(category)) setSelectedGenerationIds([]);
  }


  function fillTestExample() {
    const category = form.category;
    const base = {
      name: 'Produto de teste',
      sku: `TESTE-${category.slice(0, 8)}`,
      barcode: '',
      imageData: '',
      description: 'Cadastro preenchido automaticamente para testar o fluxo do GestorKey.',
      moreInfo: 'Exemplo temporário. Pode editar ou excluir depois do teste.',
      unit: 'UN',
      costPrice: '10,00',
      salePrice: '25,00',
      stock: '10',
      minimumStock: '2',
      frequency: '',
      emergencyBladeIncluded: '',
      transponderId: '',
      transponderPcf: '',
      transponderReference: '',
      requiresGeneration: false,
      universalBrand: '',
    };
    let example = { ...base };
    let exampleButtons: string[] = [];
    let exampleVehicles: Compatibility[] = [];
    let exampleCodes: FactoryCode[] = [];

    if (form.type === 'SERVICE') {
      example = { ...base, name: 'Programação de chave - teste', sku: 'SERV-PROG-T', costPrice: '0,00', salePrice: '120,00', stock: '', minimumStock: '', unit: 'SV', description: 'Serviço de programação cadastrado automaticamente para teste.' };
    } else {
      switch (category) {
        case 'AUTOMOTIVE_COMMON':
          example = { ...base, name: 'Chave automotiva comum HU66 - teste', sku: 'CH-HU66-T', costPrice: '8,00', salePrice: '35,00', stock: '15', minimumStock: '3' };
          exampleVehicles = [{ brand: 'Volkswagen', model: 'Gol', version: '', yearStart: '2009', yearEnd: '2016' }];
          break;
        case 'TRANSPONDER_KEY':
          example = { ...base, name: 'Chave gaveta com transponder ID46 - teste', sku: 'CH-ID46-T', costPrice: '35,00', salePrice: '130,00', stock: '8', minimumStock: '2', transponderId: 'ID46', transponderPcf: 'PCF7936', transponderReference: 'T19' };
          exampleVehicles = [{ brand: 'Chevrolet', model: 'Cruze', version: '', yearStart: '2013', yearEnd: '2018' }];
          break;
        case 'REMOTE_KEY':
          example = { ...base, name: 'Chave telecomando GM 433 MHz - teste', sku: 'TEL-GM433-T', costPrice: '90,00', salePrice: '280,00', stock: '6', minimumStock: '2', frequency: '433 MHz', transponderId: 'ID46', transponderPcf: 'PCF7936', transponderReference: 'T19' };
          exampleButtons = ['Travar', 'Destravar', 'Porta-malas'];
          exampleVehicles = [{ brand: 'Chevrolet', model: 'Prisma', version: '', yearStart: '2013', yearEnd: '2020' }];
          break;
        case 'FLIP_KEY':
          example = { ...base, name: 'Chave canivete Cruze 433 MHz completa - teste', sku: 'CAN-CRUZE-T', costPrice: '250,00', salePrice: '500,00', stock: '4', minimumStock: '2', frequency: '433 MHz', transponderId: 'ID46', transponderPcf: 'PCF7936', transponderReference: 'T19' };
          exampleButtons = ['Travar', 'Destravar', 'Porta-malas'];
          exampleVehicles = [
            { brand: 'Chevrolet', model: 'Cruze', version: '', yearStart: '2013', yearEnd: '2018' },
            { brand: 'Chevrolet', model: 'Prisma', version: '', yearStart: '2013', yearEnd: '2020' },
          ];
          break;
        case 'PROXIMITY_KEY':
          example = { ...base, name: 'Chave presença Toyota 433 MHz - teste', sku: 'PRES-TOY-T', costPrice: '180,00', salePrice: '480,00', stock: '4', minimumStock: '1', frequency: '433 MHz', emergencyBladeIncluded: 'no', transponderId: 'ID47', transponderPcf: 'PCF7953', transponderReference: 'T33' };
          exampleButtons = ['Travar', 'Destravar', 'Porta-malas'];
          exampleVehicles = [{ brand: 'Toyota', model: 'Corolla', version: '', yearStart: '2015', yearEnd: '2019' }];
          break;
        case 'UNIVERSAL_KEY':
          example = { ...base, name: 'Chave universal VVDI 433 MHz - teste', sku: 'UNI-VVDI-T', costPrice: '75,00', salePrice: '230,00', stock: '10', minimumStock: '3', frequency: '433 MHz', requiresGeneration: true, universalBrand: 'VVDI' };
          exampleButtons = ['Travar', 'Destravar', 'Porta-malas'];
          exampleVehicles = [{ brand: 'Volkswagen', model: 'Gol', version: '', yearStart: '2013', yearEnd: '2018' }];
          break;
        case 'UNIVERSAL_PROXIMITY_KEY':
          example = { ...base, name: 'Chave presença universal Keydiy 433 MHz - teste', sku: 'PRES-KD-T', costPrice: '120,00', salePrice: '360,00', stock: '6', minimumStock: '2', frequency: '433 MHz', emergencyBladeIncluded: 'no', requiresGeneration: true, universalBrand: 'Keydiy' };
          exampleButtons = ['Travar', 'Destravar', 'Porta-malas'];
          exampleVehicles = [{ brand: 'Jeep', model: 'Renegade', version: '', yearStart: '2016', yearEnd: '2021' }];
          break;
        case 'RESIDENTIAL_KEY':
          example = { ...base, name: 'Chave residencial perfil Yale - teste', sku: 'RES-YALE-T', costPrice: '2,50', salePrice: '12,00', stock: '50', minimumStock: '10' };
          exampleCodes = [{ manufacturer: 'Gold', code: 'Y1' }, { manufacturer: 'Silca', code: 'YA1' }];
          break;
        case 'REMOTE_CONTROL':
          example = { ...base, name: 'Controle remoto GM 433 MHz - teste', sku: 'CTRL-GM433-T', costPrice: '70,00', salePrice: '190,00', stock: '8', minimumStock: '2', frequency: '433 MHz' };
          exampleButtons = ['Travar', 'Destravar', 'Porta-malas'];
          break;
        case 'BLADE':
          example = { ...base, name: 'Lâmina HU66 - teste', sku: 'LAM-HU66-T', costPrice: '3,00', salePrice: '18,00', stock: '30', minimumStock: '5', description: 'Lâmina HU66 cadastrada automaticamente para testar a composição das chaves.' };
          break;
        case 'TRANSPONDER':
          example = { ...base, name: 'Transponder ID46 PCF7936 T19 - teste', sku: 'TR-ID46-T', costPrice: '15,00', salePrice: '55,00', stock: '20', minimumStock: '5', transponderId: 'ID46', transponderPcf: 'PCF7936', transponderReference: 'T19' };
          break;
        case 'BATTERY':
          example = { ...base, name: 'Bateria CR2032 - teste', sku: 'BAT-CR2032-T', costPrice: '2,00', salePrice: '10,00', stock: '50', minimumStock: '10' };
          break;
        case 'LOGO':
          example = { ...base, name: 'Logotipo Volkswagen 14 mm - teste', sku: 'LOGO-VW14-T', costPrice: '1,50', salePrice: '8,00', stock: '40', minimumStock: '10' };
          break;
        case 'SHELL':
          example = { ...base, name: 'Carcaça canivete GM 3 botões - teste', sku: 'CARC-GM3-T', costPrice: '18,00', salePrice: '60,00', stock: '15', minimumStock: '4' };
          break;
        case 'REMOTE_MODULE':
          example = { ...base, name: 'Telecomando GM 433 MHz - teste', sku: 'MOD-GM433-T', costPrice: '65,00', salePrice: '180,00', stock: '10', minimumStock: '3', frequency: '433 MHz' };
          exampleButtons = ['Travar', 'Destravar', 'Porta-malas'];
          break;
        case 'OTHER_COMPONENT':
          example = { ...base, name: 'Componente auxiliar - teste', sku: 'COMP-AUX-T', costPrice: '5,00', salePrice: '20,00', stock: '20', minimumStock: '5' };
          break;
        default:
          example = { ...base, name: 'Produto comum - teste', sku: 'PROD-COMUM-T' };
      }
    }

    const suggestedRules = createPreset(category).map((rule) => {
      const suggestedProduct = availableCatalog.find((item) => item.active && item.type === 'PRODUCT' && item.category === rule.kind);
      const emergencyNeedsBlade = ['PROXIMITY_KEY', 'UNIVERSAL_PROXIMITY_KEY'].includes(category) && example.emergencyBladeIncluded === 'no' && rule.kind === 'BLADE';
      return {
        ...rule,
        integrated: emergencyNeedsBlade ? false : rule.integrated,
        included: emergencyNeedsBlade ? false : rule.included,
        componentProductId: emergencyNeedsBlade || !rule.integrated ? suggestedProduct?.id ?? null : null,
        suggested: Boolean((emergencyNeedsBlade || !rule.integrated) && suggestedProduct),
      };
    });

    setForm((current) => ({ ...current, ...example }));
    setButtons(exampleButtons);
    setCompatibilities(exampleVehicles);
    setFactoryCodes(exampleCodes);
    setRules(form.type === 'SERVICE' ? [] : suggestedRules);
    setError('');
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError('');
    const costPrice = parseMoneyInput(form.costPrice);
    const salePrice = parseMoneyInput(form.salePrice);
    const stock = Number(form.stock.replace(',', '.') || 0);
    const minimumStock = Number(form.minimumStock.replace(',', '.') || 0);
    if (form.name.trim().length < 2) return setError('Informe o nome do item.');
    if (!Number.isFinite(costPrice) || !Number.isFinite(salePrice) || costPrice < 0 || salePrice < 0) return setError('Confira os valores de custo e venda.');
    if (!isService && (!Number.isFinite(stock) || !Number.isFinite(minimumStock) || stock < 0 || minimumStock < 0)) return setError('Confira as quantidades de estoque.');
    if (!isService && isPresence && !form.emergencyBladeIncluded) return setError('Informe se a lâmina de emergência já acompanha a chave.');
    if (!isService && isUniversal && (form.universalBrand.trim().length < 2 || (universalBrandOption === 'OTHER' && form.universalBrand === 'Outra'))) return setError('Informe a marca da chave universal.');
    const invalidCompatibility = compatibilities.some((item) => !item.brand.trim() || !item.model.trim());
    if (invalidCompatibility) return setError('Preencha marca e modelo dos veículos adicionados.');
    const invalidCode = factoryCodes.some((item) => !item.manufacturer.trim() || !item.code.trim());
    if (invalidCode) return setError('Preencha fabricante e código em todas as variações.');
    const unresolvedCatalogDependency = isCatalogTemplate && rules.find((rule) => rule.required && !rule.integrated && rule.catalogComponentId && !rule.componentProductId);
    if (unresolvedCatalogDependency) return setError(`Resolva o componente ${COMPONENT_LABELS[unresolvedCatalogDependency.kind] ?? unresolvedCatalogDependency.kind} antes de adicionar esta chave à loja.`);
    setSaving(true);
    const payload = {
      ...form,
      name: form.name.trim(),
      sku: form.sku.trim(),
      barcode: form.barcode.trim(),
      imageData: form.imageData || null,
      description: form.description.trim(),
      moreInfo: form.moreInfo.trim(),
      costPrice,
      salePrice,
      stock: isService ? 0 : stock,
      minimumStock: isService ? 0 : minimumStock,
      emergencyBladeIncluded: form.emergencyBladeIncluded === '' ? null : form.emergencyBladeIncluded === 'yes',
      buttonFunctions: buttons,
      factoryCodes,
      components: isService ? [] : rules,
      compatibilities: isService ? [] : compatibilities.map((item) => ({ ...item, yearStart: item.yearStart || null, yearEnd: item.yearEnd || null })),
      generationFileIds: !isService && form.requiresGeneration ? selectedGenerationIds : [],
    };
    const result = await api<{ item: Product }>(product ? `/products/${product.id}` : '/products', token, { method: product ? 'PUT' : 'POST', body: JSON.stringify(payload) });
    if (!result.success || !result.data) { setError(result.error?.message ?? 'Não foi possível salvar o item.'); setSaving(false); return; }
    if (publishAfterCreate && !product) {
      const published = await api(`/admin/general-catalog/publish/${result.data.item.id}`, token, { method: 'POST' });
      if (!published.success) { setError(`O produto foi salvo no seu ambiente, mas não foi publicado na Base Geral: ${published.error?.message ?? 'erro desconhecido'}`); setSaving(false); return; }
      onSaved('Produto criado na Base Geral e adicionado à Loja Demo para teste.');
      return;
    }
    onSaved(product ? 'Produto atualizado com sucesso.' : isCatalogTemplate ? 'Produto adicionado à sua loja com sucesso.' : 'Produto cadastrado com sucesso.');
  }

  return <>
    <Modal title={product ? 'Editar item' : isCatalogTemplate ? 'Adicionar à minha loja' : publishAfterCreate ? 'Criar produto na Base Geral' : 'Novo produto ou serviço'} subtitle={isCatalogTemplate ? 'As informações da Base GestorKey já vieram preenchidas. Confira preço e estoque antes de salvar.' : publishAfterCreate ? 'O produto será publicado na Base Geral e também ficará na Loja Demo para você testar imediatamente.' : 'Cadastre só o que ajuda o chaveiro a encontrar e vender rápido.'} onClose={onClose} extraWide>
      <form onSubmit={submit}>
        <div className="gk-modal-body gk-product-form">
          <div className="gk-form-grid two">
            <label><span>Tipo *</span><select value={publishAfterCreate ? 'PRODUCT' : form.type} disabled={publishAfterCreate} onChange={(event) => setForm({ ...form, type: event.target.value })}><option value="PRODUCT">Produto</option><option value="SERVICE">Serviço</option></select></label>
            {!isService && <label><span>Categoria *</span><select value={form.category} onChange={(event) => changeCategory(event.target.value)}>{productCategoryOptions().map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>}
          </div>

          {ENABLE_TEST_FILLER && !product && !isCatalogTemplate && <div className="gk-test-helper"><div><Sparkles size={19}/><span><strong>Preenchimento rápido para teste</strong><small>Escolha a categoria acima e o GestorKey completa um exemplo. Este botão é temporário.</small></span></div><button type="button" onClick={fillTestExample}>Preencher exemplo</button></div>}
          {isCatalogTemplate && <div className="gk-catalog-import-banner"><CloudDownload size={20}/><span><strong>Produto trazido do Catálogo Geral</strong><small>Nome, foto, aplicação e composição já vieram de bandeja. Preencha apenas o que pertence à sua loja.{template?.generationFiles?.length ? ` ${template.generationFiles.length} informação(ões) de geração também serão copiadas.` : ''}</small></span></div>}
          {isCatalogTemplate && catalogDependencies.length > 0 && <div className="gk-import-dependencies"><div className="gk-section-title"><div><Layers3 size={19}/><span><strong>Componentes da composição</strong><small>Resolva tudo aqui sem sair do cadastro da chave.</small></span></div></div><div>{catalogDependencies.map(({ rule, local, baseItem }) => {
            const status = local ? (local.stock > 0 ? `${local.stock} em estoque` : 'Cadastrado, sem estoque') : 'Ainda não cadastrado na loja';
            return <article key={`dependency-${rule.kind}`} className={local && local.stock > 0 ? 'ready' : ''}><span className="gk-product-icon">{React.createElement(COMPONENT_ICONS[rule.kind] ?? Boxes, { size: 18 })}</span><div><strong>{rule.componentName || baseItem?.name || COMPONENT_LABELS[rule.kind]}</strong><small>{COMPONENT_LABELS[rule.kind]} · {status}</small></div>{local ? (local.stock > 0 ? <b><Check size={14}/> Pronto</b> : <button type="button" className="gk-secondary" onClick={() => setStockTarget(local)}><Plus size={14}/> Adicionar estoque</button>) : baseItem ? <button type="button" className="gk-primary" onClick={() => setDependencyTemplate(baseItem)}><CloudDownload size={14}/> Adicionar agora</button> : <span className="gk-warning-tag">Escolha abaixo</span>}</article>;
          })}</div></div>}

          <div className="gk-product-identity">
            <div className="gk-product-photo-field">
              <div className="gk-product-photo-preview">{form.imageData ? <img src={form.imageData} alt="Foto do produto"/> : <Camera size={29}/>}</div>
              <label className="gk-photo-button"><Camera size={16}/>{form.imageData ? 'Trocar foto' : 'Adicionar foto'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => selectProductImage(event.target.files?.[0])}/></label>
              {form.imageData && <button type="button" className="gk-remove-photo" onClick={() => setForm((current) => ({ ...current, imageData: '' }))}>Remover</button>}
            </div>
            <div className="gk-product-identity-fields">
              <label><span>Nome *</span><input autoFocus value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder={isService ? 'Ex.: Programação de transponder' : 'Ex.: Canivete VVDI XM38'}/>{buttons.length > 0 && <small>Será salvo como: <strong>{generatedName}</strong></small>}</label>
              <div className="gk-form-grid three">
                <label><span>Marca / fabricante</span><input value={form.manufacturer} onChange={(event) => setForm({ ...form, manufacturer: event.target.value })} placeholder="Ex.: Xhorse, Gold, Original GM"/></label>
                <label><span>Código interno</span><input value={form.sku} onChange={(event) => setForm({ ...form, sku: event.target.value.toUpperCase().replace(/[^A-Z0-9._\/-]/g, '') })} placeholder="SKU ou referência"/></label>
                <label><span>Código de barras</span><div className="gk-input-with-icon"><ScanBarcode size={17}/><input inputMode="numeric" value={form.barcode} onChange={(event) => setForm({ ...form, barcode: event.target.value.replace(/\s/g, '').slice(0, 80) })} placeholder="Leia ou digite o código"/></div></label>
              </div>
            </div>
          </div>

          <div className="gk-form-grid three">
            <label><span>Custo</span><input inputMode="numeric" value={form.costPrice} onChange={(event) => setForm({ ...form, costPrice: formatMoneyInput(event.target.value) })} placeholder="0,00"/></label>
            <label><span>Preço de venda *</span><input inputMode="numeric" value={form.salePrice} onChange={(event) => setForm({ ...form, salePrice: formatMoneyInput(event.target.value) })} placeholder="0,00"/></label>
            <label><span>Unidade</span><select value={isService ? 'SV' : form.unit} disabled={isService} onChange={(event) => setForm({ ...form, unit: event.target.value })}><option value="UN">Unidade</option><option value="PC">Peça</option><option value="PAR">Par</option><option value="KIT">Kit</option><option value="MT">Metro</option><option value="SV">Serviço</option></select></label>
          </div>

          {!isService && <MobileFold title="Estoque e alerta" subtitle="Saldo inicial e estoque mínimo" icon={PackageCheck}><div className="gk-stock-box"><div><PackageCheck size={21}/><span><strong>Controle de estoque</strong><small>O saldo dos componentes também será baixado quando a chave for vendida.</small></span></div><div className="gk-form-grid two"><label><span>{product ? 'Saldo atual' : 'Estoque inicial'}</span><input inputMode="decimal" disabled={Boolean(product)} value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value.replace(/[^\d,]/g, '') })} placeholder="0"/></label><label><span>Estoque mínimo</span><input inputMode="decimal" value={form.minimumStock} onChange={(event) => setForm({ ...form, minimumStock: event.target.value.replace(/[^\d,]/g, '') })} placeholder="0"/></label></div></div></MobileFold>}

          {!isService && (CIRCUIT_CATEGORIES.has(form.category) || TRANSPONDER_CATEGORIES.has(form.category) || isUniversal || isPresence) && <MobileFold title="Informações técnicas" subtitle="Frequência, botões, transponder e geração" icon={CircuitBoard}>
            {!isService && CIRCUIT_CATEGORIES.has(form.category) && <div className="gk-form-grid two">
              <label><span>Frequência</span><DatalistField value={form.frequency} options={referenceCatalog.frequencies} listId="product-frequency-options" placeholder="Ex.: 433 MHz" onChange={(value) => setForm({ ...form, frequency: value.toUpperCase() })}/></label>
              <label><span>Botões do controle</span><button className="gk-field-button" type="button" onClick={() => setButtonDialog(true)}><WalletCards size={17}/>{buttons.length ? `${buttons.length} botões — ${buttons.join(', ')}` : 'Selecionar funções'}</button></label>
            </div>}

            {!isService && TRANSPONDER_CATEGORIES.has(form.category) && <div className="gk-transponder-box"><div className="gk-section-title"><div><CircuitBoard size={19}/><span><strong>Identificação do transponder</strong><small>Somente os três códigos que o chaveiro realmente usa.</small></span></div></div><div className="gk-form-grid three"><label><span>ID</span><input value={form.transponderId} onChange={(event) => setForm({ ...form, transponderId: event.target.value.toUpperCase() })} placeholder="Ex.: ID46"/></label><label><span>PCF</span><input value={form.transponderPcf} onChange={(event) => setForm({ ...form, transponderPcf: event.target.value.toUpperCase() })} placeholder="Ex.: PCF7936"/></label><label><span>Referência</span><input value={form.transponderReference} onChange={(event) => setForm({ ...form, transponderReference: event.target.value.toUpperCase() })} placeholder="Ex.: T19"/></label></div></div>}

            {!isService && isUniversal && <div className="gk-universal-brand-box">
              <label><span>Marca da chave universal *</span><select value={universalBrandOption} onChange={(event) => { setSelectedGenerationIds([]); setForm({ ...form, universalBrand: event.target.value === 'OTHER' ? 'Outra' : event.target.value }); }}><option value="">Selecionar marca</option>{UNIVERSAL_BRANDS.map((brand) => <option key={brand} value={brand}>{brand}</option>)}<option value="OTHER">Outra marca</option></select></label>
              {universalBrandOption === 'OTHER' && <label><span>Nome da outra marca</span><input value={form.universalBrand === 'Outra' ? '' : form.universalBrand} onChange={(event) => { setSelectedGenerationIds([]); setForm({ ...form, universalBrand: event.target.value }); }} placeholder="Digite a marca"/></label>}
            </div>}

            {!isService && isPresence && <div className="gk-form-grid one"><label><span>A lâmina de emergência já acompanha a chave?</span><select value={form.emergencyBladeIncluded} onChange={(event) => changeEmergencyBlade(event.target.value)}><option value="">Selecione para configurar a lâmina</option><option value="yes">Sim, já vem integrada</option><option value="no">Não, precisa escolher uma lâmina</option></select><small>{form.emergencyBladeIncluded === 'no' ? 'A opção de lâmina aparece abaixo para escolher uma sugestão.' : form.emergencyBladeIncluded === 'yes' ? 'A lâmina fica integrada e não aparece na venda.' : 'Essa resposta define se a lâmina será escolhida na composição.'}</small></label></div>}

            {!isService && isUniversal && <>
              <label className="gk-feature-toggle"><input type="checkbox" checked={form.requiresGeneration} onChange={(event) => { const checked = event.target.checked; setForm({ ...form, requiresGeneration: checked }); if (!checked) setSelectedGenerationIds([]); }}/><span><FileSearch size={20}/><strong>Esta chave possui informação de geração</strong><small>Vincule as opções corretas para consulta. Isso não vira produto e não exige escolha na venda.</small></span></label>
              {form.requiresGeneration && <GenerationFilesPicker items={generationCatalog} selectedIds={selectedGenerationIds} universalBrand={form.universalBrand} onChange={setSelectedGenerationIds}/>} 
            </>}
          </MobileFold>}

          {!isService && <MobileFold title="Composição inteligente" subtitle="Lâmina, bateria, transponder e outros componentes" icon={Layers3}><ComponentEditor rules={rules} catalog={availableCatalog.filter((item) => item.id !== product?.id)} onChange={setRules} hiddenKinds={hiddenComponentKinds}/></MobileFold>} 
          {!isService && (KEY_CATEGORIES.has(form.category) || VEHICLE_COMPONENT_CATEGORIES.has(form.category) || form.category === 'RESIDENTIAL_KEY') && <MobileFold title="Aplicações e compatibilidade" subtitle="Veículos e códigos relacionados" icon={Car}>
            {KEY_CATEGORIES.has(form.category) && <CompatibilityEditor items={compatibilities} onChange={setCompatibilities} referenceCatalog={referenceCatalog}/>}
            {VEHICLE_COMPONENT_CATEGORIES.has(form.category) && <CompatibilityEditor items={compatibilities} onChange={setCompatibilities} referenceCatalog={referenceCatalog} title="Aplicações sugeridas" subtitle="Opcional. Ajuda o GestorKey a sugerir este componente para a chave certa."/>}
            {form.category === 'RESIDENTIAL_KEY' && <FactoryCodesEditor items={factoryCodes} onChange={setFactoryCodes}/>}
          </MobileFold>}

          <MobileFold title="Descrição e observações" subtitle="Informações secundárias do produto" icon={Info}><div className="gk-form-grid one"><label><span>Descrição curta</span><textarea maxLength={1000} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Informação visível na busca e na lista."/></label><label><span>Mais informações</span><textarea maxLength={3000} value={form.moreInfo} onChange={(event) => setForm({ ...form, moreInfo: event.target.value })} placeholder="Use este espaço para qualquer detalhe específico que não precise virar um campo."/></label></div></MobileFold>
          {error && <div className="gk-error"><AlertTriangle size={17}/>{error}</div>}
        </div>
        <footer className="gk-modal-footer"><button type="button" className="gk-secondary" onClick={onClose}>Cancelar</button><button className="gk-primary" disabled={saving}>{saving ? 'Salvando...' : product ? 'Salvar alterações' : publishAfterCreate ? 'Criar na base e testar' : 'Cadastrar item'}</button></footer>
      </form>
    </Modal>
    {buttonDialog && <ButtonFunctionsDialog selected={buttons} onClose={() => setButtonDialog(false)} onSave={(items) => { setButtons(items); setButtonDialog(false); }}/>} 
    {dependencyTemplate && <SmartProductForm token={token} template={dependencyTemplate} catalog={availableCatalog} baseCatalog={baseCatalog} onClose={() => setDependencyTemplate(null)} onSaved={async () => {
      try {
        const refreshed = await reloadAvailableCatalog();
        const local = refreshed.find((item) => item.sourceCatalogId === dependencyTemplate.id);
        if (local) setRules((current) => current.map((rule) => rule.catalogComponentId === dependencyTemplate.id ? { ...rule, componentProductId: local.id, suggested: true } : rule));
        setDependencyTemplate(null);
      } catch (refreshError) {
        setError(refreshError instanceof Error ? refreshError.message : 'O componente foi salvo, mas a lista não pôde ser atualizada.');
      }
    }}/>} 
    {stockTarget && <QuickCatalogStockModal token={token} product={stockTarget} onClose={() => setStockTarget(null)} onSaved={async () => { await reloadAvailableCatalog(); }}/>} 
  </>;
}


function GenerationFilesManager({ token, onClose, showToast }: { token: string; onClose: () => void; showToast: ToastFn }) {
  const { catalog: referenceCatalog } = useReferenceCatalog(token);
  const emptyForm = { platform: 'KEYDIY', customPlatform: '', optionName: '', vehicleBrand: '', vehicleModel: '', version: '', yearStart: '', yearEnd: '', frequency: '', notes: '' };
  const [items, setItems] = React.useState<GenerationFile[]>([]);
  const [search, setSearch] = React.useState('');
  const [form, setForm] = React.useState(emptyForm);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [showForm, setShowForm] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [loading, setLoading] = React.useState(true);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ status: 'all' });
    if (search.trim()) params.set('search', search.trim());
    const result = await api<{ items: GenerationFile[] }>(`/generation-files?${params}`, token);
    if (result.success && result.data) setItems(result.data.items);
    else showToast(result.error?.message ?? 'Não foi possível carregar os arquivos.', 'error');
    setLoading(false);
  }, [search, token, showToast]);

  React.useEffect(() => { const timer = window.setTimeout(load, 160); return () => window.clearTimeout(timer); }, [load]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function edit(item: GenerationFile) {
    setEditingId(item.id);
    setForm({
      platform: item.platform,
      customPlatform: item.customPlatform ?? '',
      optionName: item.optionName,
      vehicleBrand: item.vehicleBrand,
      vehicleModel: item.vehicleModel,
      version: item.version ?? '',
      yearStart: item.yearStart ? String(item.yearStart) : '',
      yearEnd: item.yearEnd ? String(item.yearEnd) : '',
      frequency: item.frequency ?? '',
      notes: item.notes ?? '',
    });
    setShowForm(true);
  }

  function fillExample() {
    setForm({ platform: 'VVDI', customPlatform: '', optionName: 'MQB 48 / opção 01 - teste', vehicleBrand: 'Volkswagen', vehicleModel: 'Gol', version: '', yearStart: '2017', yearEnd: '2022', frequency: '433 MHz', notes: 'Exemplo temporário para testar a pesquisa na venda.' });
    setEditingId(null);
    setShowForm(true);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!form.optionName.trim() || !form.vehicleBrand.trim() || !form.vehicleModel.trim()) return showToast('Preencha opção, marca e modelo do veículo.', 'error');
    if (form.platform === 'OTHER' && form.customPlatform.trim().length < 2) return showToast('Informe o nome da outra marca.', 'error');
    setSaving(true);
    const result = await api<{ item: GenerationFile }>(editingId ? `/generation-files/${editingId}` : '/generation-files', token, { method: editingId ? 'PUT' : 'POST', body: JSON.stringify({ ...form, yearStart: form.yearStart || null, yearEnd: form.yearEnd || null }) });
    setSaving(false);
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível salvar o arquivo.', 'error');
    showToast(editingId ? 'Arquivo atualizado.' : 'Arquivo cadastrado.');
    resetForm();
    load();
  }

  async function toggle(item: GenerationFile) {
    const result = await api(`/generation-files/${item.id}/status`, token, { method: 'PATCH', body: JSON.stringify({ active: !item.active }) });
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível alterar o arquivo.', 'error');
    showToast(item.active ? 'Arquivo desativado.' : 'Arquivo reativado.');
    load();
  }

  return <Modal title="Arquivos de geração" subtitle="Base rápida de opções para Keydiy, VVDI, Aikey, Autel ou outra marca." onClose={onClose} extraWide>
    <div className="gk-modal-body gk-generation-manager">
      <div className="gk-generation-manager-toolbar">
        <div className="gk-search large"><Search size={18}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar veículo, arquivo ou marca"/></div>
        <button type="button" className="gk-secondary" onClick={fillExample}><Sparkles size={16}/> Exemplo</button>
        <button type="button" className="gk-primary" onClick={() => { resetForm(); setShowForm(true); }}><Plus size={16}/> Nova informação</button>
      </div>

      {showForm && <form className="gk-generation-form" onSubmit={save}>
        <div className="gk-form-grid three">
          <label><span>Marca da ferramenta *</span><select value={form.platform} onChange={(event) => setForm({ ...form, platform: event.target.value })}><option value="KEYDIY">Keydiy</option><option value="VVDI">VVDI</option><option value="AIKEY">Aikey</option><option value="AUTEL">Autel</option><option value="OTHER">Outra</option></select></label>
          {form.platform === 'OTHER' && <label><span>Outra marca *</span><input value={form.customPlatform} onChange={(event) => setForm({ ...form, customPlatform: event.target.value })} placeholder="Nome da marca"/></label>}
          <label className={form.platform === 'OTHER' ? '' : 'span-two'}><span>Nome da opção / arquivo *</span><input value={form.optionName} onChange={(event) => setForm({ ...form, optionName: event.target.value })} placeholder="Ex.: MQB 48 opção 01"/></label>
        </div>
        <div className="gk-form-grid three">
          <label><span>Marca do veículo *</span><DatalistField value={form.vehicleBrand} options={referenceCatalog.brands} listId="generation-vehicle-brands" placeholder="Volkswagen" onChange={(value) => setForm({ ...form, vehicleBrand: value })}/></label>
          <label><span>Modelo *</span><DatalistField value={form.vehicleModel} options={referenceModelsForBrand(referenceCatalog, form.vehicleBrand)} listId="generation-vehicle-models" placeholder="Gol" onChange={(value) => setForm({ ...form, vehicleModel: value })}/></label>
          <label><span>Versão</span><input value={form.version} onChange={(event) => setForm({ ...form, version: event.target.value })} placeholder="Opcional"/></label>
        </div>
        <div className="gk-form-grid three">
          <label><span>Ano inicial</span><input inputMode="numeric" value={form.yearStart} onChange={(event) => setForm({ ...form, yearStart: onlyDigits(event.target.value).slice(0, 4) })} placeholder="2017"/></label>
          <label><span>Ano final</span><input inputMode="numeric" value={form.yearEnd} onChange={(event) => setForm({ ...form, yearEnd: onlyDigits(event.target.value).slice(0, 4) })} placeholder="2022"/></label>
          <label><span>Frequência</span><DatalistField value={form.frequency} options={referenceCatalog.frequencies} listId="generation-frequency-options" placeholder="433 MHz" onChange={(value) => setForm({ ...form, frequency: value.toUpperCase() })}/></label>
        </div>
        <label><span>Mais informações</span><textarea value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Detalhe curto para diferenciar opções parecidas."/></label>
        <div className="gk-generation-form-actions"><button type="button" className="gk-secondary" onClick={resetForm}>Cancelar</button><button className="gk-primary" disabled={saving}>{saving ? 'Salvando...' : editingId ? 'Salvar alterações' : 'Cadastrar informação'}</button></div>
      </form>}

      {loading ? <div className="gk-inline-empty">Carregando arquivos...</div> : items.length === 0 ? <div className="gk-inline-empty">Nenhuma informação de geração cadastrada. Use “Nova informação” ou o exemplo temporário.</div> : <div className="gk-generation-admin-list">{items.map((item) => <article key={item.id} className={!item.active ? 'inactive' : ''}>
        <span className="gk-product-icon"><FileSearch size={19}/></span>
        <div><strong>{item.optionName}</strong><small>{generationBrandLabel(item)} · {item.vehicleBrand} {item.vehicleModel} · {item.yearStart ?? '—'}–{item.yearEnd ?? '—'}{item.frequency ? ` · ${item.frequency}` : ''}</small></div>
        <span className={item.active ? 'active' : 'inactive'}>{item.active ? 'Ativo' : 'Inativo'}</span>
        <button type="button" onClick={() => edit(item)} title="Editar"><Pencil size={16}/></button>
        <button type="button" className={item.active ? 'danger' : ''} onClick={() => toggle(item)} title={item.active ? 'Desativar' : 'Reativar'}>{item.active ? <X size={16}/> : <Check size={16}/>}</button>
      </article>)}</div>}
    </div>
    <footer className="gk-modal-footer"><button className="gk-secondary" onClick={onClose}>Fechar</button></footer>
  </Modal>;
}

export function GenerationFilesAdminPage({ token, showToast }: { token: string; showToast: ToastFn }) {
  const [managerOpen, setManagerOpen] = React.useState(true);
  return <div className="gk-module-page">
    <div className="gk-page-heading"><div><span>ADMINISTRAÇÃO GESTORKEY</span><h1>Informações de geração</h1><p>Cadastre as opções de Keydiy, VVDI, Aikey, Autel e outras ferramentas sem misturar essa base com os produtos da loja.</p></div><button className="gk-primary" onClick={() => setManagerOpen(true)}><FileSearch size={18}/> Gerenciar informações</button></div>
    <section className="gk-panel gk-admin-generation-intro"><div><Database size={24}/><span><strong>Base técnica de geração</strong><small>Essas informações podem ser vinculadas às chaves da Base Geral e consultadas pelo chaveiro. Elas não são produtos, não têm estoque e não aparecem como item na venda.</small></span></div><button className="gk-secondary" onClick={() => setManagerOpen(true)}>Abrir cadastro</button></section>
    {managerOpen && <GenerationFilesManager token={token} showToast={showToast} onClose={() => setManagerOpen(false)}/>} 
  </div>;
}


export function SmartProductsPage({ token, role, showToast, onDataChanged }: { token: string; role: string; showToast: ToastFn; onDataChanged: () => void }) {
  const [data, setData] = React.useState<ProductData>({ items: [], summary: { total: 0, products: 0, services: 0, inactive: 0, intelligent: 0 } });
  const [allCatalog, setAllCatalog] = React.useState<Product[]>([]);
  const [search, setSearch] = React.useState('');
  const [type, setType] = React.useState('ALL');
  const [status, setStatus] = React.useState('active');
  const [loading, setLoading] = React.useState(true);
  const [modal, setModal] = React.useState<Product | null | undefined>(undefined);
  const [confirm, setConfirm] = React.useState<Product | null>(null);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(50);
  const [working, setWorking] = React.useState(false);
  const [confirmBulk, setConfirmBulk] = React.useState<{ ids: string[]; label: string } | null>(null);
  const canManageItems = ['OWNER', 'ADMIN', 'MANAGER', 'SUPER_ADMIN'].includes(role);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ search, type, status });
    const [result, catalogResult] = await Promise.all([
      api<ProductData>(`/products?${params}`, token),
      api<ProductData>('/products?status=active&type=PRODUCT', token),
    ]);
    if (result.success && result.data) setData(result.data); else showToast(result.error?.message ?? 'Não foi possível carregar os itens.', 'error');
    if (catalogResult.success && catalogResult.data) setAllCatalog(catalogResult.data.items);
    setLoading(false);
  }, [search, type, status, token, showToast]);

  React.useEffect(() => { const timer = window.setTimeout(load, 180); return () => window.clearTimeout(timer); }, [load]);
  React.useEffect(() => { setSelected(new Set()); setPage(1); }, [search, type, status, pageSize]);

  const totalPages = Math.max(1, Math.ceil(data.items.length / pageSize));
  React.useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
  const pageItems = data.items.slice((page - 1) * pageSize, page * pageSize);
  const pageIds = pageItems.map((item) => item.id);
  const pageSelected = pageIds.length > 0 && pageIds.every((id) => selected.has(id));
  const selectedItems = data.items.filter((item) => selected.has(item.id));

  function toggleSelected(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }

  function togglePage() {
    setSelected((current) => {
      const next = new Set(current);
      if (pageSelected) pageIds.forEach((id) => next.delete(id)); else pageIds.forEach((id) => next.add(id));
      return next;
    });
  }

  async function runBulk(action: 'activate' | 'deactivate' | 'delete', ids = [...selected]) {
    if (!ids.length) return;
    setWorking(true);
    const result = await api<{ updated?: number; deleted?: number; archived?: number }>('/products/bulk', token, { method: 'POST', body: JSON.stringify({ ids, action }) });
    setWorking(false);
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível executar a ação.', 'error');
    setSelected(new Set());
    setConfirmBulk(null);
    if (action === 'delete') {
      const deleted = result.data?.deleted ?? 0;
      const archived = result.data?.archived ?? 0;
      showToast(`${deleted} item(ns) excluído(s).${archived ? ` ${archived} item(ns) com histórico ou composição foram apenas desativados.` : ''}`);
    } else {
      showToast(`${result.data?.updated ?? ids.length} item(ns) ${action === 'activate' ? 'reativado(s)' : 'desativado(s)'}.`);
    }
    await load();
    onDataChanged();
  }

  async function changeStatus(product: Product) {
    const result = await api(`/products/${product.id}/status`, token, { method: 'PATCH', body: JSON.stringify({ active: !product.active }) });
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível alterar o item.', 'error');
    setConfirm(null); showToast(product.active ? 'Item desativado.' : 'Item reativado.'); load(); onDataChanged();
  }

  function exportSelected() {
    if (!selectedItems.length) return showToast('Selecione pelo menos um item para exportar.', 'error');
    const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
    const rows = [
      ['Nome', 'Tipo', 'Categoria', 'Marca', 'Código interno', 'Código de barras', 'Preço', 'Estoque', 'Ativo'],
      ...selectedItems.map((item) => [item.name, item.type === 'SERVICE' ? 'Serviço' : 'Produto', CATEGORY_LABELS[item.category] ?? item.category, item.manufacturer ?? '', item.sku ?? '', item.barcode ?? '', item.salePrice.toFixed(2), item.stock, item.active ? 'Sim' : 'Não']),
    ];
    const csv = '\ufeff' + rows.map((row) => row.map(escape).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `gestorkey-produtos-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`${selectedItems.length} item(ns) exportado(s).`);
  }

  return <div className="gk-module-page">
    <div className="gk-page-heading"><div><span>CATÁLOGO DA LOJA</span><h1>Produtos e serviços</h1><p>Cadastre os itens do jeito que o chaveiro procura e vende.</p></div><div className="gk-heading-actions"><button className="gk-primary" onClick={() => setModal(null)}><Plus size={18}/> Novo item</button></div></div>
    <section className="gk-stat-row"><article><span>Produtos ativos</span><strong>{data.summary.products}</strong></article><article><span>Serviços</span><strong>{data.summary.services}</strong></article><article className="accent"><span>Produtos inteligentes</span><strong>{data.summary.intelligent}</strong></article><article><span>Inativos</span><strong>{data.summary.inactive}</strong></article></section>
    <section className="gk-panel">
      <div className="gk-toolbar"><div className="gk-search"><Search size={18}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar item, código, barras ou informação"/>{search && <button onClick={() => setSearch('')}><X size={16}/></button>}</div><select value={type} onChange={(event) => setType(event.target.value)}><option value="ALL">Produtos e serviços</option><option value="PRODUCT">Somente produtos</option><option value="SERVICE">Somente serviços</option></select><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="active">Ativos</option><option value="inactive">Inativos</option><option value="all">Todos</option></select></div>
      {canManageItems && data.items.length > 0 && <div className="gk-catalog-bulkbar gk-store-bulkbar">
        <label className="gk-catalog-select-all"><input type="checkbox" checked={pageSelected} onChange={togglePage}/> Selecionar esta página</label>
        <div className="gk-bulk-selection-links">{data.items.length > pageItems.length && <button type="button" onClick={() => setSelected(new Set(data.items.map((item) => item.id)))}>Selecionar todos os {data.items.length} resultados</button>}{selected.size > 0 && <button type="button" onClick={() => setSelected(new Set())}>Limpar seleção ({selected.size})</button>}</div>
        <div className="gk-bulk-actions"><button className="gk-secondary" disabled={!selected.size || working} onClick={() => runBulk('activate')}><Check size={15}/> Reativar</button><button className="gk-secondary" disabled={!selected.size || working} onClick={() => runBulk('deactivate')}><X size={15}/> Desativar</button><button className="gk-secondary" disabled={!selected.size || working} onClick={exportSelected}><CloudDownload size={15}/> Exportar</button><button className="gk-danger" disabled={!selected.size || working} onClick={() => setConfirmBulk({ ids: [...selected], label: `${selected.size} item(ns)` })}><Trash2 size={15}/> Excluir</button></div>
      </div>}
      {loading ? <div className="gk-loading">Carregando catálogo...</div> : data.items.length === 0 ? <div className="gk-empty"><Boxes size={30}/><h3>{search ? 'Nenhum item encontrado' : 'Seu catálogo começa aqui'}</h3><p>{search ? 'Tente outra busca.' : 'Cadastre produtos, componentes e serviços sem complicação.'}</p>{!search && <button className="gk-primary" onClick={() => setModal(null)}><Plus size={17}/> Novo item</button>}</div> : <div className={`gk-product-list ${canManageItems ? 'bulk-enabled' : ''}`}>{pageItems.map((product) => {
        const smart = product.componentRules?.length > 0;
        return <article key={product.id} className={!product.active ? 'inactive' : ''}>
          {canManageItems && <label className="gk-row-checkbox" title="Selecionar"><input type="checkbox" checked={selected.has(product.id)} onChange={() => toggleSelected(product.id)}/></label>}
          <div className={`gk-product-icon ${smart ? 'smart' : ''} ${product.imageData ? 'has-image' : ''}`}>{product.imageData ? <img src={product.imageData} alt=""/> : smart ? <Sparkles size={20}/> : product.type === 'SERVICE' ? <CircleDollarSign size={20}/> : COMPONENT_CATEGORIES.has(product.category) ? <Layers3 size={20}/> : <KeyRound size={20}/>}</div>
          <div className="gk-product-main"><div><strong>{product.name}</strong>{smart && <span className="gk-smart-badge"><Sparkles size={13}/> Inteligente</span>}</div><small>{CATEGORY_LABELS[product.category] ?? 'Produto'}{product.manufacturer ? ` · ${product.manufacturer}` : ''}{product.sku ? ` · ${product.sku}` : ''}{product.barcode ? ` · ${product.barcode}` : ''}</small>{product.frequency && <em>{product.frequency}</em>}{smart && <div className="gk-product-composition">{product.componentRules.map((rule) => <span key={`${product.id}-${rule.kind}`} className={rule.integrated ? 'integrated' : ''}>{COMPONENT_LABELS[rule.kind]}: {rule.integrated ? 'integrado' : rule.componentProduct?.name || (rule.required ? 'sugerido' : 'opcional')}</span>)}</div>}{product.requiresGeneration && <div className="gk-product-composition"><span><FileSearch size={11}/> Informação de geração: {product.generationFiles?.length ?? 0} opção{product.generationFiles?.length === 1 ? '' : 'ões'} vinculada{product.generationFiles?.length === 1 ? '' : 's'}</span></div>}</div>
          <div className="gk-product-price"><span>Preço</span><strong>{formatMoney(product.salePrice)}</strong></div>
          <div className="gk-product-stock"><span>Estoque</span><strong>{product.type === 'SERVICE' ? '—' : formatQuantity(product.stock)}</strong></div>
          <div className="gk-product-actions"><button title="Editar" onClick={() => setModal(product)}><Pencil size={17}/></button><button className={product.active ? 'danger' : ''} title={product.active ? 'Desativar' : 'Reativar'} onClick={() => setConfirm(product)}>{product.active ? <X size={17}/> : <Check size={17}/>}</button>{canManageItems && <button className="danger" title="Excluir da loja" onClick={() => setConfirmBulk({ ids: [product.id], label: product.name })}><Trash2 size={17}/></button>}</div>
        </article>;
      })}</div>}
      {data.items.length > pageSize && <div className="gk-catalog-pagination"><span>Mostrando {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, data.items.length)} de {data.items.length}</span><div><label>Por página <select value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}><option value={50}>50</option><option value={100}>100</option><option value={200}>200</option></select></label><button disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))}><ChevronLeft size={16}/></button><b>{page}/{totalPages}</b><button disabled={page >= totalPages} onClick={() => setPage((value) => Math.min(totalPages, value + 1))}><ChevronRight size={16}/></button></div></div>}
    </section>
    {modal !== undefined && <SmartProductForm token={token} product={modal} catalog={allCatalog} onClose={() => setModal(undefined)} onSaved={(message) => { setModal(undefined); showToast(message); load(); onDataChanged(); }}/>} 
    {confirm && <Modal title={confirm.active ? 'Desativar item?' : 'Reativar item?'} subtitle={confirm.name} onClose={() => setConfirm(null)}><div className="gk-modal-body"><div className="gk-confirm"><AlertTriangle size={26}/><p>{confirm.active ? 'O item deixa de aparecer nas vendas, mas o histórico e o estoque são preservados.' : 'O item voltará a aparecer normalmente no catálogo.'}</p></div></div><footer className="gk-modal-footer"><button className="gk-secondary" onClick={() => setConfirm(null)}>Cancelar</button><button className={confirm.active ? 'gk-danger' : 'gk-primary'} onClick={() => changeStatus(confirm)}>{confirm.active ? 'Desativar' : 'Reativar'}</button></footer></Modal>}
    {confirmBulk && <Modal title="Excluir da loja?" subtitle={confirmBulk.label} onClose={() => setConfirmBulk(null)}><div className="gk-modal-body"><div className="gk-confirm"><AlertTriangle size={26}/><p>Itens nunca vendidos e que não são usados em composições serão excluídos. Itens com histórico ou dependências serão apenas desativados para preservar os dados da loja.</p></div></div><footer className="gk-modal-footer"><button className="gk-secondary" onClick={() => setConfirmBulk(null)}>Cancelar</button><button className="gk-danger" disabled={working} onClick={() => runBulk('delete', confirmBulk.ids)}>{working ? 'Processando...' : 'Excluir com segurança'}</button></footer></Modal>}
  </div>;
}

export function GeneralCatalogPage({ token, showToast, onDataChanged }: { token: string; showToast: ToastFn; onDataChanged: () => void }) {
  const [items, setItems] = React.useState<GeneralCatalogProduct[]>([]);
  const [allBaseItems, setAllBaseItems] = React.useState<GeneralCatalogProduct[]>([]);
  const [localCatalog, setLocalCatalog] = React.useState<Product[]>([]);
  const [search, setSearch] = React.useState('');
  const [category, setCategory] = React.useState('ALL');
  const [loading, setLoading] = React.useState(true);
  const [template, setTemplate] = React.useState<GeneralCatalogProduct | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ category });
    if (search.trim()) params.set('search', search.trim());
    const [baseResult, allBaseResult, localResult] = await Promise.all([
      api<{ items: GeneralCatalogProduct[] }>(`/general-catalog?${params}`, token),
      api<{ items: GeneralCatalogProduct[] }>('/general-catalog?category=ALL', token),
      api<ProductData>('/products?status=active&type=PRODUCT', token),
    ]);
    if (baseResult.success && baseResult.data) setItems(baseResult.data.items);
    else showToast(baseResult.error?.message ?? 'Não foi possível carregar o Catálogo Geral.', 'error');
    if (allBaseResult.success && allBaseResult.data) setAllBaseItems(allBaseResult.data.items);
    if (localResult.success && localResult.data) setLocalCatalog(localResult.data.items);
    setLoading(false);
  }, [category, search, token, showToast]);

  React.useEffect(() => { const timer = window.setTimeout(load, 180); return () => window.clearTimeout(timer); }, [load]);

  return <div className="gk-module-page">
    <div className="gk-page-heading"><div><span>BASE GESTORKEY</span><h1>Catálogo Geral</h1><p>Encontre o produto pronto, confira os dados e adicione ao estoque sem digitar tudo novamente.</p></div></div>
    <section className="gk-panel gk-general-catalog-panel">
      <div className="gk-toolbar"><div className="gk-search"><Search size={18}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar chave, componente, veículo ou fabricante"/>{search && <button onClick={() => setSearch('')}><X size={16}/></button>}</div><select value={category} onChange={(event) => setCategory(event.target.value)}><option value="ALL">Todas as categorias</option>{productCategoryOptions().filter(([value]) => value !== 'GENERAL').map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></div>
      {loading ? <div className="gk-loading">Carregando produtos da base...</div> : items.length === 0 ? <div className="gk-empty"><Library size={31}/><h3>{search ? 'Nenhum produto encontrado' : 'A Base Geral está pronta para receber produtos'}</h3><p>{search ? 'Tente buscar pelo veículo, nome da chave ou fabricante.' : 'Os produtos publicados por você aparecerão aqui para as lojas.'}</p></div> : <div className="gk-general-catalog-grid">{items.map((item) => {
        const vehicles = item.compatibilities.slice(0, 3);
        return <article key={item.id} className={item.addedToStore ? 'added' : ''}>
          <div className={`gk-general-product-image ${item.imageData ? 'has-image' : ''}`}>{item.imageData ? <img src={item.imageData} alt=""/> : COMPONENT_CATEGORIES.has(item.category) ? <Layers3 size={26}/> : <KeyRound size={26}/>}</div>
          <div className="gk-general-product-content"><div className="gk-general-product-top"><span>{CATEGORY_LABELS[item.category] ?? 'Produto'}</span>{item.addedToStore && <b><Check size={13}/> Já na loja</b>}</div><h3>{item.name}</h3><p>{item.manufacturer || 'Fabricante não informado'}{item.frequency ? ` · ${item.frequency}` : ''}</p>{vehicles.length > 0 && <div className="gk-general-vehicles">{vehicles.map((vehicle, index) => <span key={`${item.id}-${index}`}><Car size={12}/>{vehicle.brand} {vehicle.model}</span>)}{item.compatibilities.length > 3 && <span>+{item.compatibilities.length - 3}</span>}</div>}<div className="gk-general-product-footer"><small>{item.suggestedSalePrice > 0 ? `Preço sugerido ${formatMoney(item.suggestedSalePrice)}` : 'Preço definido pela loja'}</small><button className={item.addedToStore ? 'gk-secondary' : 'gk-primary'} disabled={item.addedToStore} onClick={() => setTemplate(item)}>{item.addedToStore ? <><Check size={16}/> Adicionado</> : <><CloudDownload size={16}/> Adicionar à minha loja</>}</button></div></div>
        </article>;
      })}</div>}
    </section>
    {template && <SmartProductForm token={token} template={template} catalog={localCatalog} baseCatalog={allBaseItems} onClose={() => setTemplate(null)} onSaved={(message) => { setTemplate(null); showToast(message); load(); onDataChanged(); }}/>} 
  </div>;
}

export function GeneralCatalogAdminPage({ token, showToast }: { token: string; showToast: ToastFn }) {
  const [localCatalog, setLocalCatalog] = React.useState<Product[]>([]);
  const [baseItems, setBaseItems] = React.useState<GeneralCatalogProduct[]>([]);
  const [creatingBase, setCreatingBase] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const [status, setStatus] = React.useState('all');
  const [pageSize, setPageSize] = React.useState(50);
  const [page, setPage] = React.useState(1);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [loading, setLoading] = React.useState(true);
  const [working, setWorking] = React.useState(false);
  const [confirmAction, setConfirmAction] = React.useState<{ action: 'delete'; ids: string[] } | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ status });
    if (search.trim()) params.set('search', search.trim());
    const [productsResult, baseResult] = await Promise.all([
      api<ProductData>('/products?status=active&type=PRODUCT', token),
      api<{ items: GeneralCatalogProduct[] }>(`/admin/general-catalog?${params}`, token),
    ]);
    if (productsResult.success && productsResult.data) setLocalCatalog(productsResult.data.items);
    if (baseResult.success && baseResult.data) {
      setBaseItems(baseResult.data.items);
      setSelected((current) => new Set([...current].filter((id) => baseResult.data!.items.some((item) => item.id === id))));
    } else showToast(baseResult.error?.message ?? 'Não foi possível carregar a Base Geral.', 'error');
    setLoading(false);
  }, [search, status, token, showToast]);
  React.useEffect(() => { const timer = window.setTimeout(load, 180); return () => window.clearTimeout(timer); }, [load]);
  React.useEffect(() => { setPage(1); }, [search, status, pageSize]);

  const totalPages = Math.max(1, Math.ceil(baseItems.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pageItems = baseItems.slice((safePage - 1) * pageSize, safePage * pageSize);
  const pageIds = pageItems.map((item) => item.id);
  const selectedCount = selected.size;
  const pageFullySelected = pageIds.length > 0 && pageIds.every((id) => selected.has(id));

  function toggleSelection(id: string) {
    setSelected((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  }
  function togglePage() {
    setSelected((current) => {
      const next = new Set(current);
      if (pageFullySelected) pageIds.forEach((id) => next.delete(id)); else pageIds.forEach((id) => next.add(id));
      return next;
    });
  }
  function selectAllResults() {
    setSelected(new Set(baseItems.map((item) => item.id)));
  }

  async function bulk(action: 'activate' | 'deactivate' | 'delete', ids = [...selected]) {
    if (!ids.length) return showToast('Selecione pelo menos um produto.', 'error');
    if (action === 'delete') return setConfirmAction({ action, ids });
    setWorking(true);
    const result = await api<{ updated: number }>('/admin/general-catalog/bulk', token, { method: 'POST', body: JSON.stringify({ ids, action }) });
    setWorking(false);
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível executar a ação.', 'error');
    showToast(action === 'activate' ? `${result.data?.updated ?? ids.length} produto(s) reativado(s).` : `${result.data?.updated ?? ids.length} produto(s) ocultado(s).`);
    setSelected(new Set());
    load();
  }

  async function confirmDelete() {
    if (!confirmAction) return;
    setWorking(true);
    const result = await api<{ deleted: number; unlinkedStoreProducts: number; updatedCompositions: number }>('/admin/general-catalog/bulk', token, { method: 'POST', body: JSON.stringify({ ids: confirmAction.ids, action: 'delete' }) });
    setWorking(false);
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível excluir da Base Geral.', 'error');
    const data = result.data;
    showToast(`${data?.deleted ?? confirmAction.ids.length} produto(s) excluído(s) somente da base. ${data?.unlinkedStoreProducts ?? 0} item(ns) das lojas permaneceram intactos.`);
    setConfirmAction(null);
    setSelected(new Set());
    load();
  }

  async function toggle(item: GeneralCatalogProduct) {
    setWorking(true);
    const result = await api(`/admin/general-catalog/${item.id}/status`, token, { method: 'PATCH', body: JSON.stringify({ active: !item.active }) });
    setWorking(false);
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível alterar o produto.', 'error');
    showToast(item.active ? 'Produto ocultado do Catálogo Geral.' : 'Produto reativado no Catálogo Geral.');
    load();
  }

  return <div className="gk-module-page">
    <div className="gk-page-heading"><div><span>ADMINISTRAÇÃO GESTORKEY</span><h1>Base Geral de Produtos</h1><p>Aqui aparecem somente os produtos da base central. O estoque da Loja Demo continua separado.</p></div><div className="gk-heading-actions"><button className="gk-primary" onClick={() => setCreatingBase(true)}><Plus size={18}/> Criar produto na base</button></div></div>
    <section className="gk-panel gk-admin-base-only">
      <div className="gk-panel-title"><div><Library size={20}/><span><strong>Produtos da Base Geral</strong><small>{baseItems.filter((item) => item.active).length} visível(is) para os clientes · {baseItems.length} resultado(s) nesta consulta.</small></span></div></div>
      <div className="gk-admin-catalog-controls">
        <div className="gk-search admin"><Search size={17}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar nome, fabricante ou categoria"/>{search && <button onClick={() => setSearch('')}><X size={15}/></button>}</div>
        <label><span>Status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">Todos</option><option value="active">Visíveis</option><option value="inactive">Ocultos</option></select></label>
        <label><span>Por página</span><select value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}><option value={50}>50</option><option value={100}>100</option><option value={200}>200</option></select></label>
      </div>
      <div className="gk-catalog-bulkbar">
        <label className="gk-catalog-select-all"><input type="checkbox" checked={pageFullySelected} onChange={togglePage}/><span>{selectedCount ? `${selectedCount} selecionado(s)` : 'Selecionar esta página'}</span></label>
        <div className="gk-bulk-selection-links">{baseItems.length > pageItems.length && <button type="button" onClick={selectAllResults}>Selecionar todos os {baseItems.length} resultados</button>}{selectedCount > 0 && <button type="button" onClick={() => setSelected(new Set())}>Limpar seleção</button>}</div>
        <div className="gk-bulk-actions"><button className="gk-secondary" disabled={!selectedCount || working} onClick={() => bulk('activate')}><Check size={15}/> Reativar</button><button className="gk-secondary" disabled={!selectedCount || working} onClick={() => bulk('deactivate')}><X size={15}/> Ocultar</button><button className="gk-danger" disabled={!selectedCount || working} onClick={() => bulk('delete')}><Trash2 size={15}/> Excluir da base</button></div>
      </div>
      {loading ? <div className="gk-loading">Carregando Base Geral...</div> : baseItems.length === 0 ? <div className="gk-empty"><Library size={31}/><h3>Nenhum produto encontrado</h3><p>Crie um produto na base ou ajuste os filtros.</p></div> : <div className="gk-admin-base-list gk-admin-base-list-modern">{pageItems.map((item) => <article key={item.id} className={!item.active ? 'inactive' : ''}>
        <label className="gk-row-checkbox"><input type="checkbox" checked={selected.has(item.id)} onChange={() => toggleSelection(item.id)}/></label>
        <span className={`gk-product-icon ${item.imageData ? 'has-image' : ''}`}>{item.imageData ? <img src={item.imageData} alt=""/> : <Boxes size={19}/>}</span>
        <div><strong>{item.name}</strong><small>{CATEGORY_LABELS[item.category] ?? 'Produto'}{item.manufacturer ? ` · ${item.manufacturer}` : ''}{item.sourceProductId ? ' · Testável na Loja Demo' : ''}</small></div>
        <span className={`gk-catalog-status ${item.active ? 'active' : 'inactive'}`}>{item.active ? 'Visível' : 'Oculto'}</span>
        <div className="gk-row-actions"><button className="gk-secondary" disabled={working} onClick={() => toggle(item)}>{item.active ? 'Ocultar' : 'Reativar'}</button><button className="gk-danger" disabled={working} onClick={() => setConfirmAction({ action: 'delete', ids: [item.id] })}><Trash2 size={14}/> Excluir</button></div>
      </article>)}</div>}
      {baseItems.length > pageSize && <footer className="gk-catalog-pagination"><span>Página {safePage} de {totalPages}</span><div><button className="gk-secondary" disabled={safePage <= 1} onClick={() => setPage((current) => Math.max(1, current - 1))}>Anterior</button><button className="gk-secondary" disabled={safePage >= totalPages} onClick={() => setPage((current) => Math.min(totalPages, current + 1))}>Próxima</button></div></footer>}
    </section>
    {creatingBase && <SmartProductForm token={token} catalog={localCatalog} baseCatalog={baseItems} publishAfterCreate onClose={() => setCreatingBase(false)} onSaved={(message) => { setCreatingBase(false); showToast(message); load(); }}/>} 
    {confirmAction && <Modal title={confirmAction.ids.length > 1 ? `Excluir ${confirmAction.ids.length} produtos da base?` : 'Excluir produto da base?'} subtitle="A exclusão afeta apenas a Base Geral do GestorKey." onClose={() => !working && setConfirmAction(null)}>
      <div className="gk-modal-body"><div className="gk-warning"><AlertTriangle size={18}/><span>Os produtos que os lojistas já adicionaram permanecerão no estoque, com preços, vendas e histórico intactos. Apenas o vínculo com a base será removido.</span></div></div>
      <footer className="gk-modal-footer"><button className="gk-secondary" disabled={working} onClick={() => setConfirmAction(null)}>Cancelar</button><button className="gk-danger" disabled={working} onClick={confirmDelete}>{working ? 'Excluindo...' : 'Excluir somente da base'}</button></footer>
    </Modal>}
  </div>;
}

const CODE128_PATTERNS = [
  '212222','222122','222221','121223','121322','131222','122213','122312','132212','221213','221312','231212','112232','122132','122231','113222','123122','123221','223211','221132','221231','213212','223112','312131','311222','321122','321221','312212','322112','322211','212123','212321','232121','111323','131123','131321','112313','132113','132311','211313','231113','231311','112133','112331','132131','113123','113321','133121','313121','211331','231131','213113','213311','213131','311123','311321','331121','312113','312311','332111','314111','221411','431111','111224','111422','121124','121421','141122','141221','112214','112412','122114','122411','142112','142211','241211','221114','413111','241112','134111','111242','121142','121241','114212','124112','124211','411212','421112','421211','212141','214121','412121','111143','111341','131141','114113','114311','411113','411311','113141','114131','311141','411131','211412','211214','211232','2331112'
];

function Code128Barcode({ value }: { value: string }) {
  const safe = (value || '').split('').map((char) => { const code = char.charCodeAt(0); return code >= 32 && code <= 126 ? char : '?'; }).join('');
  if (!safe) return <div className="gk-no-barcode">SEM CÓDIGO</div>;
  const data = safe.split('').map((char) => char.charCodeAt(0) - 32);
  let checksum = 104;
  data.forEach((code, index) => { checksum += code * (index + 1); });
  const sequence = [104, ...data, checksum % 103, 106];
  const modules: Array<{ x: number; width: number }> = [];
  let x = 10;
  for (const code of sequence) {
    const pattern = CODE128_PATTERNS[code];
    pattern.split('').forEach((digit, index) => {
      const width = Number(digit);
      if (index % 2 === 0) modules.push({ x, width });
      x += width;
    });
  }
  const totalWidth = x + 10;
  return <svg className="gk-code128" viewBox={`0 0 ${totalWidth} 42`} preserveAspectRatio="none" role="img" aria-label={`Código de barras ${safe}`}>{modules.map((bar, index) => <rect key={index} x={bar.x} y="0" width={bar.width} height="42" fill="currentColor"/>)}</svg>;
}

type LabelSelection = { product: Product; quantity: number };
const LABEL_SIZES: Record<string, { label: string; width: string; height: string }> = {
  '50x30': { label: '50 × 30 mm', width: '50mm', height: '30mm' },
  '40x25': { label: '40 × 25 mm', width: '40mm', height: '25mm' },
  '60x40': { label: '60 × 40 mm', width: '60mm', height: '40mm' },
};

export function LabelsPage({ token, showToast }: { token: string; showToast: ToastFn }) {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [search, setSearch] = React.useState('');
  const [selected, setSelected] = React.useState<Record<string, LabelSelection>>({});
  const [size, setSize] = React.useState('50x30');
  const [showPrice, setShowPrice] = React.useState(true);
  const [showName, setShowName] = React.useState(true);
  const [showCode, setShowCode] = React.useState(true);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    api<ProductData>('/products?status=active&type=PRODUCT', token).then((result) => {
      if (result.success && result.data) setProducts(result.data.items);
      else showToast(result.error?.message ?? 'Não foi possível carregar os produtos.', 'error');
      setLoading(false);
    });
  }, [token, showToast]);

  const visible = products.filter((product) => `${product.name} ${product.sku ?? ''} ${product.barcode ?? ''} ${product.manufacturer ?? ''}`.toLowerCase().includes(search.toLowerCase()));
  const selectedItems = Object.values(selected);
  const labelCount = selectedItems.reduce((total, item) => total + item.quantity, 0);
  const printItems = selectedItems.flatMap((item) => Array.from({ length: item.quantity }, (_, index) => ({ ...item.product, printKey: `${item.product.id}-${index}` })));
  const dimensions = LABEL_SIZES[size];

  function add(product: Product) {
    setSelected((current) => ({ ...current, [product.id]: { product, quantity: (current[product.id]?.quantity ?? 0) + 1 } }));
  }
  function changeQuantity(productId: string, quantity: number) {
    setSelected((current) => {
      const next = { ...current };
      if (quantity <= 0) delete next[productId]; else next[productId] = { ...next[productId], quantity: Math.min(quantity, 100) };
      return next;
    });
  }
  function print() {
    if (!labelCount) return showToast('Adicione pelo menos uma etiqueta.', 'error');
    window.print();
  }

  return <div className="gk-module-page gk-labels-page">
    <div className="gk-page-heading"><div><span>IMPRESSÃO</span><h1>Gerar etiquetas</h1><p>Escolha os produtos, defina a quantidade e imprima sem montar a etiqueta manualmente.</p></div><button className="gk-primary" onClick={print} disabled={!labelCount}><Printer size={18}/> Imprimir {labelCount || ''} etiqueta{labelCount === 1 ? '' : 's'}</button></div>
    <div className="gk-label-layout">
      <section className="gk-panel"><div className="gk-toolbar"><div className="gk-search"><Search size={18}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar produto ou código de barras"/>{search && <button onClick={() => setSearch('')}><X size={16}/></button>}</div></div>{loading ? <div className="gk-loading">Carregando produtos...</div> : <div className="gk-label-product-list">{visible.map((product) => <article key={product.id}><span className={`gk-product-icon ${product.imageData ? 'has-image' : ''}`}>{product.imageData ? <img src={product.imageData} alt=""/> : <Tag size={19}/>}</span><div><strong>{product.name}</strong><small>{product.barcode || product.sku || 'Sem código'} · {formatMoney(product.salePrice)}</small></div><button className="gk-secondary" onClick={() => add(product)}><Plus size={16}/> Etiqueta</button></article>)}</div>}</section>
      <aside className="gk-panel gk-label-config"><div className="gk-panel-title"><div><Printer size={20}/><span><strong>Configuração</strong><small>{labelCount} etiqueta{labelCount === 1 ? '' : 's'} na fila</small></span></div></div><label><span>Tamanho da etiqueta</span><select value={size} onChange={(event) => setSize(event.target.value)}>{Object.entries(LABEL_SIZES).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}</select></label><div className="gk-label-options"><label><input type="checkbox" checked={showName} onChange={(event) => setShowName(event.target.checked)}/> Nome do produto</label><label><input type="checkbox" checked={showPrice} onChange={(event) => setShowPrice(event.target.checked)}/> Preço</label><label><input type="checkbox" checked={showCode} onChange={(event) => setShowCode(event.target.checked)}/> Código de barras</label></div><div className="gk-label-selected">{selectedItems.length === 0 ? <div className="gk-inline-empty">Adicione produtos para montar a impressão.</div> : selectedItems.map(({ product, quantity }) => <article key={product.id}><div><strong>{product.name}</strong><small>{quantity} etiqueta{quantity === 1 ? '' : 's'}</small></div><div><button onClick={() => changeQuantity(product.id, quantity - 1)}><Minus size={15}/></button><input inputMode="numeric" value={quantity} onChange={(event) => changeQuantity(product.id, Number(onlyDigits(event.target.value) || 0))}/><button onClick={() => changeQuantity(product.id, quantity + 1)}><Plus size={15}/></button></div></article>)}</div></aside>
    </div>
    <div className="gk-print-sheet" style={{ '--label-width': dimensions.width, '--label-height': dimensions.height } as React.CSSProperties}>{printItems.map((product) => <article className="gk-print-label" key={product.printKey}>{showName && <strong>{product.name}</strong>}{showPrice && <b>{formatMoney(product.salePrice)}</b>}{showCode && <><Code128Barcode value={product.barcode || product.sku || ''}/><small>{product.barcode || product.sku || 'SEM CÓDIGO'}</small></>}</article>)}</div>
  </div>;
}

function generationBrandLabel(item: GenerationFile) {
  return item.platform === 'OTHER' ? item.customPlatform || 'Outra marca' : item.platform === 'KEYDIY' ? 'Keydiy' : item.platform;
}

function ProductConfigurator({ token, product, catalog, role, onClose, onCatalogChanged, onAdd, showToast }: {
  token: string; product: Product; catalog: Product[]; role: string; onClose: () => void; onCatalogChanged: () => Promise<void>; onAdd: (components: CartComponent[], originalUnitPrice: number) => void; showToast: ToastFn;
}) {
  const selectableRules = product.componentRules.filter((rule) => !rule.integrated);
  const [selected, setSelected] = React.useState<Record<string, string>>(() => Object.fromEntries(selectableRules.map((rule) => [rule.kind, rule.componentProductId ?? rule.componentProduct?.id ?? ''])));
  const [stockInputs, setStockInputs] = React.useState<Record<string, string>>({});
  const [addingStock, setAddingStock] = React.useState('');
  const canStock = ['OWNER', 'ADMIN', 'MANAGER', 'SUPER_ADMIN'].includes(role);
  const resolved = selectableRules.map((rule) => ({ rule, product: catalog.find((item) => item.id === selected[rule.kind]) })).filter((item) => item.product) as Array<{ rule: ComponentRule; product: Product }>;
  const includedSelectableValue = selectableRules.reduce((sum, rule) => {
    if (!rule.included) return sum;
    const defaultComponent = catalog.find((item) => item.id === (rule.componentProductId ?? rule.componentProduct?.id));
    return sum + (defaultComponent?.salePrice ?? 0);
  }, 0);
  const baseProductPrice = Math.max(0, product.salePrice - includedSelectableValue);
  const originalUnitPrice = baseProductPrice + resolved.reduce((sum, item) => {
    const hasIncludedReference = item.rule.included && Boolean(item.rule.componentProductId ?? item.rule.componentProduct?.id);
    return sum + (item.rule.included && !hasIncludedReference ? 0 : item.product.salePrice);
  }, 0);
  const noStock = product.type === 'PRODUCT' && product.stock <= 0;
  const componentNoStock = resolved.some((item) => item.product.stock <= 0);

  async function quickStock(component: Product, kind: string) {
    const quantity = Number((stockInputs[kind] ?? '1').replace(',', '.'));
    if (!Number.isFinite(quantity) || quantity <= 0) return showToast('Informe uma quantidade válida.', 'error');
    setAddingStock(kind);
    const result = await api(`/stock/${component.id}/adjust`, token, { method: 'POST', body: JSON.stringify({ operation: 'IN', quantity, reason: `Entrada rápida durante venda de ${product.name}` }) });
    setAddingStock('');
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível adicionar estoque.', 'error');
    showToast(`Entrada de ${formatQuantity(quantity)} registrada em ${component.name}.`);
    await onCatalogChanged();
  }

  function add() {
    if (noStock) return showToast(`${product.name} está sem estoque.`, 'error');
    if (componentNoStock) return showToast('Existe um componente selecionado sem estoque.', 'error');
    onAdd(resolved.map(({ rule, product: component }) => ({ kind: rule.kind, productId: component.id, productName: component.name, quantity: 1, salePrice: component.salePrice, included: rule.included })), originalUnitPrice);
  }

  return <>
    <Modal title={product.name} subtitle="Confirme somente o que será entregue. Qualquer componente pode ficar de fora." onClose={onClose} wide>
      <div className="gk-modal-body gk-configurator">
        <div className="gk-config-summary"><span className={`gk-product-icon smart ${product.imageData ? 'has-image' : ''}`}>{product.imageData ? <img src={product.imageData} alt=""/> : <Sparkles size={21}/>}</span><div><strong>{CATEGORY_LABELS[product.category]}</strong><small>Estoque da chave: {formatQuantity(product.stock)}</small></div><b>{formatMoney(originalUnitPrice)}</b></div>
        {product.type === 'PRODUCT' && product.stock <= 0 && <div className="gk-main-stock-warning"><span><AlertTriangle size={17}/><strong>A própria chave está sem estoque</strong></span>{canStock ? <div><input inputMode="decimal" value={stockInputs.MAIN ?? '1'} onChange={(event) => setStockInputs((current) => ({ ...current, MAIN: event.target.value.replace(/[^\d,]/g, '') }))}/><button type="button" disabled={addingStock === 'MAIN'} onClick={() => quickStock(product, 'MAIN')}>{addingStock === 'MAIN' ? 'Adicionando...' : 'Adicionar estoque'}</button></div> : <small><LockKeyhole size={14}/> Peça autorização</small>}</div>}
        <div className="gk-config-list">{selectableRules.map((rule) => {
          const Icon = COMPONENT_ICONS[rule.kind] ?? Boxes;
          const options = catalog.filter((item) => item.active && item.type === 'PRODUCT' && (item.category === rule.kind || item.category === 'OTHER_COMPONENT')).sort((a, b) => (a.id === rule.componentProductId ? -1 : b.id === rule.componentProductId ? 1 : compatibilityScore(product, b) - compatibilityScore(product, a) || a.name.localeCompare(b.name, 'pt-BR')));
          const chosen = catalog.find((item) => item.id === selected[rule.kind]);
          return <article key={rule.kind}>
            <div className="gk-component-title"><span><Icon size={18}/></span><div><strong>{COMPONENT_LABELS[rule.kind]}</strong><small>{rule.included ? 'Sugestão já considerada no preço da chave' : 'Se escolher, o valor será somado à chave'}</small></div></div>
            <SearchSelect value={selected[rule.kind] ?? ''} options={options.map((item) => ({ id: item.id, label: item.name, meta: `${formatQuantity(item.stock)} em estoque · ${formatMoney(item.salePrice)}`, badge: item.id === rule.componentProductId ? 'Recomendado' : undefined }))} placeholder="Não incluir / cliente já possui" clearLabel="Não incluir / cliente já possui" onChange={(value) => setSelected((current) => ({ ...current, [rule.kind]: value }))} emptyText={`Nenhum ${COMPONENT_LABELS[rule.kind].toLowerCase()} cadastrado.`}/>
            {chosen && <div className={`gk-stock-inline ${chosen.stock <= 0 ? 'out' : ''}`}><span>{chosen.stock <= 0 ? 'Sem estoque' : `${formatQuantity(chosen.stock)} disponível`}</span>{chosen.stock <= 0 && (canStock ? <div><input inputMode="decimal" value={stockInputs[rule.kind] ?? '1'} onChange={(event) => setStockInputs((current) => ({ ...current, [rule.kind]: event.target.value.replace(/[^\d,]/g, '') }))}/><button type="button" disabled={addingStock === rule.kind} onClick={() => quickStock(chosen, rule.kind)}>{addingStock === rule.kind ? 'Adicionando...' : 'Adicionar estoque'}</button></div> : <small><LockKeyhole size={14}/> Peça autorização</small>)}</div>}
          </article>;
        })}</div>
        {(noStock || componentNoStock) && <div className="gk-warning"><AlertTriangle size={17}/>{noStock ? 'A chave está sem estoque.' : 'Há componente selecionado sem estoque.'}</div>}
      </div>
      <footer className="gk-modal-footer"><button className="gk-secondary" onClick={onClose}>Cancelar</button><div className="gk-config-total"><span>Total da chave</span><strong>{formatMoney(originalUnitPrice)}</strong></div><button className="gk-primary" onClick={add} disabled={noStock || componentNoStock}><ShoppingCart size={17}/> Adicionar</button></footer>
    </Modal>
  </>;
}


function dateInputValue(date: Date) {
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 10);
}

function salesPeriodDates(period: string) {
  const today = new Date();
  const from = new Date(today);
  if (period === 'WEEK') { const daysSinceMonday = (today.getDay() + 6) % 7; from.setDate(today.getDate() - daysSinceMonday); }
  if (period === 'MONTH') from.setDate(1);
  return { from: dateInputValue(from), to: dateInputValue(today) };
}


function PopularProductsCarousel({ products, onChoose }: { products: TopSellingProduct[]; onChoose: (product: Product) => void }) {
  const [index, setIndex] = React.useState(0);
  const touchStart = React.useRef<number | null>(null);
  React.useEffect(() => { setIndex(0); }, [products.map((item) => item.id).join('|')]);

  function move(direction: number) {
    if (products.length < 2) return;
    setIndex((current) => (current + direction + products.length) % products.length);
  }

  function card(product: TopSellingProduct, className = '') {
    const smart = product.componentRules?.length > 0;
    const out = product.type === 'PRODUCT' && product.stock <= 0;
    return <button key={`${product.id}-${className}`} className={`gk-popular-product ${className} ${out ? 'out' : ''}`} onClick={() => onChoose(product)}>
      <span className={`gk-product-icon ${smart ? 'smart' : ''} ${product.imageData ? 'has-image' : ''}`}>{product.imageData ? <img src={product.imageData} alt=""/> : smart ? <Sparkles size={18}/> : product.type === 'SERVICE' ? <CircleDollarSign size={18}/> : <KeyRound size={18}/>}</span>
      <span><strong>{product.name}</strong><small>{formatQuantity(product.soldQuantity)} vendido{product.soldQuantity === 1 ? '' : 's'}</small></span>
      <b>{formatMoney(product.salePrice)}</b>
      <em>{product.type === 'SERVICE' ? 'Serviço' : out ? 'Sem estoque' : `${formatQuantity(product.stock)} em estoque`}</em>
    </button>;
  }

  if (!products.length) return null;
  const offsets = products.length === 1 ? [0] : products.length === 2 ? [-1, 0] : [-1, 0, 1];
  return <>
    <div className="gk-popular-carousel gk-popular-desktop">{products.map((product) => card(product))}</div>
    <div className="gk-popular-loop-mobile" onTouchStart={(event) => { touchStart.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => {
      if (touchStart.current === null) return;
      const end = event.changedTouches[0]?.clientX ?? touchStart.current;
      const distance = end - touchStart.current;
      touchStart.current = null;
      if (Math.abs(distance) > 32) move(distance < 0 ? 1 : -1);
    }}>
      <button type="button" className="gk-carousel-arrow previous" onClick={() => move(-1)} aria-label="Produto anterior" disabled={products.length < 2}><ChevronLeft size={18}/></button>
      <div className={`gk-popular-mobile-track count-${offsets.length}`}>{offsets.map((offset) => {
        const product = products[(index + offset + products.length) % products.length];
        return card(product, offset === 0 ? 'center' : 'side');
      })}</div>
      <button type="button" className="gk-carousel-arrow next" onClick={() => move(1)} aria-label="Próximo produto" disabled={products.length < 2}><ChevronRight size={18}/></button>
    </div>
  </>;
}

export function SalesPage({ token, role, showToast, onDataChanged }: { token: string; role: string; showToast: ToastFn; onDataChanged: () => void }) {
  const [catalog, setCatalog] = React.useState<Product[]>([]);
  const [popularProducts, setPopularProducts] = React.useState<TopSellingProduct[]>([]);
  const [customers, setCustomers] = React.useState<Customer[]>([]);
  const [search, setSearch] = React.useState('');
  const [cart, setCart] = React.useState<CartLine[]>([]);
  const [configProduct, setConfigProduct] = React.useState<Product | null>(null);
  const [customerId, setCustomerId] = React.useState('');
  const [paymentMethod, setPaymentMethod] = React.useState('PIX');
  const [finishing, setFinishing] = React.useState(false);
  const canOverride = ['OWNER', 'ADMIN', 'SUPER_ADMIN'].includes(role);

  const load = React.useCallback(async () => {
    const [productsResult, customersResult, popularResult] = await Promise.all([
      api<ProductData>('/products?status=active&type=ALL', token),
      api<{ items: Customer[] }>('/customers?status=active', token),
      api<{ items: TopSellingProduct[] }>('/products/top-selling?limit=12', token),
    ]);
    if (productsResult.success && productsResult.data) setCatalog(productsResult.data.items);
    if (customersResult.success && customersResult.data) setCustomers(customersResult.data.items);
    if (popularResult.success && popularResult.data) setPopularProducts(popularResult.data.items);
  }, [token]);
  React.useEffect(() => { load(); }, [load]);

  const normalizedSearch = search.trim().toLowerCase();
  const visibleProducts = normalizedSearch ? catalog.filter((product) =>
    `${product.name} ${product.manufacturer ?? ''} ${product.sku ?? ''} ${product.barcode ?? ''} ${product.universalBrand ?? ''} ${CATEGORY_LABELS[product.category] ?? ''} ${product.frequency ?? ''}`
      .toLowerCase()
      .includes(normalizedSearch)
  ) : [];
  const total = cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);

  function addSimple(product: Product) {
    if (product.type === 'PRODUCT' && product.stock <= 0) return showToast(`${product.name} está sem estoque.`, 'error');
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id && line.components.length === 0);
      if (existing) return current.map((line) => line.key === existing.key ? { ...line, quantity: line.quantity + 1 } : line);
      return [...current, { key: `${product.id}-${Date.now()}`, product, quantity: 1, unitPrice: product.salePrice, originalUnitPrice: product.salePrice, components: [], generationFile: null }];
    });
    showToast('Item adicionado ao carrinho.');
  }

  function chooseProduct(product: Product) {
    const needsConfiguration = product.componentRules?.some((rule) => !rule.integrated);
    if (needsConfiguration) setConfigProduct(product); else addSimple(product);
  }

  function handleSaleSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return;
    const code = search.trim();
    if (!code) return;
    const exact = catalog.find((product) => product.barcode && product.barcode.toLowerCase() === code.toLowerCase());
    if (!exact) return;
    event.preventDefault();
    chooseProduct(exact);
    setSearch('');
  }

  function updateQuantity(key: string, quantity: number) {
    if (quantity <= 0) return setCart((current) => current.filter((line) => line.key !== key));
    setCart((current) => current.map((line) => line.key === key ? { ...line, quantity } : line));
  }

  async function finishSale() {
    if (!cart.length) return showToast('Adicione itens ao carrinho.', 'error');
    setFinishing(true);
    const result = await api<{ item: Sale }>('/sales', token, { method: 'POST', body: JSON.stringify({
      customerId: customerId || null,
      paymentMethod,
      items: cart.map((line) => ({ productId: line.product.id, quantity: line.quantity, unitPrice: line.unitPrice, components: line.components.map((component) => ({ productId: component.productId, kind: component.kind, quantity: line.quantity })) })),
    }) });
    setFinishing(false);
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível finalizar a venda.', 'error');
    setCart([]); setCustomerId(''); showToast(`Venda finalizada: ${formatMoney(result.data?.item.total ?? total)}.`); await load(); onDataChanged();
  }

  function regularProductButton(product: Product) {
    const smart = product.componentRules?.length > 0;
    const out = product.type === 'PRODUCT' && product.stock <= 0;
    return <button key={product.id} className={`gk-sale-product ${out ? 'out' : ''}`} onClick={() => chooseProduct(product)}>
      <span className={`gk-product-icon ${smart ? 'smart' : ''} ${product.imageData ? 'has-image' : ''}`}>{product.imageData ? <img src={product.imageData} alt=""/> : smart ? <Sparkles size={20}/> : product.type === 'SERVICE' ? <CircleDollarSign size={20}/> : COMPONENT_CATEGORIES.has(product.category) ? <Layers3 size={20}/> : <KeyRound size={20}/>}</span>
      <span className="gk-sale-product-info"><strong>{product.name}</strong><small>{CATEGORY_LABELS[product.category] ?? 'Produto'}{product.frequency ? ` · ${product.frequency}` : ''}</small></span>
      <span className="gk-sale-product-meta"><strong>{formatMoney(product.salePrice)}</strong><small className={out ? 'out' : ''}>{product.type === 'SERVICE' ? 'Serviço' : out ? 'Sem estoque' : `${formatQuantity(product.stock)} em estoque`}</small></span>
      {smart && <b>Configurar</b>}
    </button>;
  }

  return <div className="gk-module-page gk-sales-page">
    <div className="gk-page-heading"><div><span>VENDAS</span><h1>Nova venda</h1><p>Busque o que o cliente pediu e finalize com poucos cliques.</p></div></div>
    <div className="gk-sale-total-mobile"><span>Total</span><strong>{formatMoney(total)}</strong></div>
    <div className="gk-sales-layout">
      <section className="gk-sale-catalog">
        <div className="gk-panel gk-catalog-panel">
          <div className="gk-search large gk-barcode-search"><ScanBarcode size={19}/><input autoFocus value={search} onKeyDown={handleSaleSearchKeyDown} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar produto ou ler código de barras"/>{search && <button onClick={() => setSearch('')}><X size={16}/></button>}</div>
          {!normalizedSearch ? <div className="gk-popular-area">
            <div className="gk-popular-heading"><div><strong>Mais vendidos</strong><small>Atalhos baseados nas vendas da sua loja.</small></div>{popularProducts.length > 0 && <span>{popularProducts.length} atalhos</span>}</div>
            {popularProducts.length === 0 ? <div className="gk-popular-empty"><ShoppingCart size={25}/><span><strong>Seus atalhos aparecerão aqui</strong><small>Depois das primeiras vendas, o GestorKey mostra os produtos mais vendidos.</small></span></div> : <PopularProductsCarousel products={popularProducts} onChoose={chooseProduct}/>}
            <div className="gk-sale-search-tip"><Search size={16}/><span>Digite ou leia o código de barras para localizar e adicionar rapidamente.</span></div>
          </div> : <>
            <div className="gk-sale-results-head"><div><strong>Resultados da busca</strong><small>Somente os itens encontrados são mostrados.</small></div><span>{visibleProducts.length}</span></div>
            <div className="gk-sale-products">{visibleProducts.length === 0 ? <div className="gk-empty compact"><Search size={28}/><h3>Nenhum item encontrado</h3><p>Tente outro nome, código interno, código de barras ou frequência.</p></div> : visibleProducts.map(regularProductButton)}</div>
          </>}
        </div>
      </section>

      <aside className="gk-cart-panel">
        <div className="gk-cart-header"><div><ShoppingCart size={20}/><span><strong>Carrinho</strong><small>{cart.length} {cart.length === 1 ? 'item' : 'itens'}</small></span></div>{cart.length > 0 && <button onClick={() => setCart([])}><Trash2 size={16}/> Limpar</button>}</div>
        <div className="gk-cart-items">{cart.length === 0 ? <div className="gk-cart-empty"><ShoppingCart size={30}/><strong>Carrinho vazio</strong><small>Busque um produto para começar.</small></div> : cart.map((line) => <article key={line.key}>
          <div className="gk-cart-item-top"><div><strong>{line.product.name}</strong>{line.components.length > 0 && <small><Sparkles size={13}/> Configuração aplicada</small>}</div><button onClick={() => setCart((current) => current.filter((item) => item.key !== line.key))}><X size={16}/></button></div>
          <div className="gk-cart-item-bottom"><div className="gk-quantity"><button onClick={() => updateQuantity(line.key, line.quantity - 1)}><Minus size={15}/></button><strong>{formatQuantity(line.quantity)}</strong><button onClick={() => updateQuantity(line.key, line.quantity + 1)}><Plus size={15}/></button></div><label className={!canOverride ? 'locked' : ''}><span>Valor unitário</span>{canOverride ? <input inputMode="numeric" value={moneyToInput(line.unitPrice)} onChange={(event) => setCart((current) => current.map((item) => item.key === line.key ? { ...item, unitPrice: parseMoneyInput(formatMoneyInput(event.target.value)) } : item))}/> : <strong><LockKeyhole size={14}/>{formatMoney(line.unitPrice)}</strong>}</label><b>{formatMoney(line.unitPrice * line.quantity)}</b></div>
          {Math.abs(line.unitPrice - line.originalUnitPrice) > 0.009 && <div className="gk-price-audit"><ShieldCheck size={14}/> Valor alterado pelo responsável · original {formatMoney(line.originalUnitPrice)}</div>}
        </article>)}</div>
        <div className="gk-cart-checkout">
          <label><span>Cliente</span><SearchSelect value={customerId} options={customers.map((customer) => ({ id: customer.id, label: customer.name, meta: customer.phone ?? 'Sem telefone' }))} placeholder="Consumidor não identificado" onChange={setCustomerId}/></label>
          <label><span>Forma de pagamento</span><select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}><option value="PIX">PIX</option><option value="CASH">Dinheiro</option><option value="CREDIT">Cartão de crédito</option><option value="DEBIT">Cartão de débito</option><option value="OTHER">Outro</option></select></label>
          <div className="gk-cart-total"><span><small>Total da venda</small><strong>{formatMoney(total)}</strong></span><CreditCard size={24}/></div>
          <button className="gk-finish-sale" disabled={!cart.length || finishing} onClick={finishSale}>{finishing ? 'Finalizando...' : <><Check size={19}/> Finalizar venda</>}</button>
          {!canOverride && <p className="gk-permission-note"><LockKeyhole size={14}/> Alteração de preço bloqueada para este usuário.</p>}
        </div>
      </aside>
    </div>
    {configProduct && <ProductConfigurator token={token} product={catalog.find((item) => item.id === configProduct.id) ?? configProduct} catalog={catalog} role={role} showToast={showToast} onClose={() => setConfigProduct(null)} onCatalogChanged={async () => { await load(); }} onAdd={(components, originalUnitPrice) => { setCart((current) => [...current, { key: `${configProduct.id}-${Date.now()}`, product: configProduct, quantity: 1, unitPrice: originalUnitPrice, originalUnitPrice, components, generationFile: null }]); setConfigProduct(null); showToast('Chave configurada e adicionada.'); }}/>} 
  </div>;
}

export function OrdersPage({ token, showToast }: { token: string; showToast: ToastFn }) {
  const initialPeriod = salesPeriodDates('TODAY');
  const [period, setPeriod] = React.useState('TODAY');
  const [from, setFrom] = React.useState(initialPeriod.from);
  const [to, setTo] = React.useState(initialPeriod.to);
  const [orders, setOrders] = React.useState<Sale[]>([]);
  const [summary, setSummary] = React.useState<SalesSummary>({ totalSales: 0, totalItems: 0, totalRevenue: 0, averageTicket: 0 });
  const [search, setSearch] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [expanded, setExpanded] = React.useState<string | null>(null);

  function choosePeriod(next: string) {
    setPeriod(next);
    if (next !== 'CUSTOM') {
      const dates = salesPeriodDates(next);
      setFrom(dates.from);
      setTo(dates.to);
    }
  }

  const load = React.useCallback(async () => {
    if (!from || !to) return;
    setLoading(true);
    const params = new URLSearchParams({ from, to });
    const result = await api<SalesData>(`/sales?${params}`, token);
    if (result.success && result.data) { setOrders(result.data.items); setSummary(result.data.summary); }
    else showToast(result.error?.message ?? 'Não foi possível carregar os pedidos.', 'error');
    setLoading(false);
  }, [from, to, token, showToast]);
  React.useEffect(() => { load(); }, [load]);

  const normalized = search.trim().toLowerCase();
  const visible = orders.filter((order) => {
    if (!normalized) return true;
    return [order.id, shortOrderId(order.id), order.customer?.name ?? '', PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod, ...order.items.map((item) => item.productName)].join(' ').toLowerCase().includes(normalized);
  });

  return <div className="gk-module-page gk-orders-page">
    <div className="gk-page-heading"><div><span>PEDIDOS E RESULTADOS</span><h1>Pedidos</h1><p>Veja o movimento por dia, semana, mês ou período e abra os detalhes de cada venda.</p></div><button className="gk-secondary" onClick={load}>Atualizar</button></div>
    <section className="gk-period-panel gk-orders-period">
      <div className="gk-period-tabs">{[['TODAY', 'Dia'], ['WEEK', 'Semana'], ['MONTH', 'Mês'], ['CUSTOM', 'Período']].map(([value, label]) => <button key={value} className={period === value ? 'active' : ''} onClick={() => choosePeriod(value)}>{label}</button>)}</div>
      {period === 'CUSTOM' && <div className="gk-custom-period"><label><span>De</span><input type="date" value={from} onChange={(event) => setFrom(event.target.value)}/></label><label><span>Até</span><input type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)}/></label></div>}
      <span className="gk-period-caption"><CalendarDays size={15}/>{new Date(`${from}T12:00:00`).toLocaleDateString('pt-BR')} até {new Date(`${to}T12:00:00`).toLocaleDateString('pt-BR')}</span>
    </section>
    <section className="gk-stat-row gk-orders-stats"><article><span>Pedidos</span><strong>{summary.totalSales}</strong></article><article><span>Itens vendidos</span><strong>{formatQuantity(summary.totalItems)}</strong></article><article className="accent"><span>Faturamento</span><strong>{formatMoney(summary.totalRevenue)}</strong></article><article><span>Ticket médio</span><strong>{formatMoney(summary.averageTicket)}</strong></article></section>
    <section className="gk-panel gk-orders-panel">
      <div className="gk-toolbar"><div className="gk-search"><Search size={18}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar pedido, cliente ou produto"/>{search && <button onClick={() => setSearch('')}><X size={16}/></button>}</div><span className="gk-results-count">{visible.length} encontrado{visible.length === 1 ? '' : 's'}</span></div>
      {loading ? <div className="gk-loading">Carregando pedidos...</div> : visible.length === 0 ? <div className="gk-empty"><ReceiptText size={30}/><h3>Nenhum pedido encontrado</h3><p>{search ? 'Tente outra busca.' : 'Não há vendas nesse período.'}</p></div> : <div className="gk-order-list">{visible.map((order) => {
        const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
        const isOpen = expanded === order.id;
        return <article key={order.id} className={isOpen ? 'open' : ''}>
          <button className="gk-order-summary" onClick={() => setExpanded(isOpen ? null : order.id)}>
            <span className="gk-order-icon"><ReceiptText size={20}/></span>
            <span className="gk-order-main"><strong>Pedido #{shortOrderId(order.id)}</strong><small><UserRound size={13}/>{order.customer?.name ?? 'Consumidor não identificado'}</small></span>
            <span className="gk-order-date"><small>Data</small><strong>{new Date(order.createdAt).toLocaleDateString('pt-BR')}</strong><em>{new Date(order.createdAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</em></span>
            <span className="gk-order-quantity"><small>Quantidade</small><strong>{formatQuantity(quantity)} {quantity === 1 ? 'item' : 'itens'}</strong></span>
            <span className="gk-order-payment"><small>Pagamento</small><strong>{PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}</strong></span>
            <span className="gk-order-total"><small>Total</small><strong>{formatMoney(order.total)}</strong></span>
            <ChevronRight className="gk-order-chevron" size={19}/>
          </button>
          {isOpen && <div className="gk-order-details">
            <div className="gk-order-details-head"><span><CalendarDays size={16}/> Detalhes da venda</span><b>{order.items.length} {order.items.length === 1 ? 'linha' : 'linhas'}</b></div>
            <div className="gk-order-items">{order.items.map((item) => <div key={item.id} className="gk-order-item">
              <span><strong>{item.productName}</strong>{item.generationFileName && <small>Arquivo: {item.generationPlatform ? `${item.generationPlatform} · ` : ''}{item.generationFileName}</small>}{item.components && item.components.length > 0 && <small>Composição: {item.components.map((component) => component.productName).join(', ')}</small>}{item.priceOverridden && <em><ShieldCheck size={13}/> Valor alterado com autorização</em>}</span>
              <b>{formatQuantity(item.quantity)} × {formatMoney(item.unitPrice)}</b>
              <strong>{formatMoney(item.total ?? item.quantity * item.unitPrice)}</strong>
            </div>)}</div>
            <div className="gk-order-footer"><span><small>Forma de pagamento</small><strong>{PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}</strong></span><span><small>Total do pedido</small><strong>{formatMoney(order.total)}</strong></span></div>
          </div>}
        </article>;
      })}</div>}
    </section>
  </div>;
}


type TechnicalDraft = {
  vehicleBrand: string;
  vehicleModel: string;
  version: string;
  yearStart: string;
  yearEnd: string;
  systemName: string;
  blade: string;
  transponder: string;
  battery: string;
  frequency: string;
  lishiTool: string;
  generationFile: string;
  passwordRequirement: string;
  notes: string;
};

function technicalDraft(record?: TechnicalRecord | null): TechnicalDraft {
  return {
    vehicleBrand: record?.vehicleBrand ?? '',
    vehicleModel: record?.vehicleModel ?? '',
    version: record?.version ?? '',
    yearStart: record?.yearStart ? String(record.yearStart) : '',
    yearEnd: record?.yearEnd ? String(record.yearEnd) : '',
    systemName: record?.systemName ?? '',
    blade: record?.blade ?? '',
    transponder: record?.transponder ?? '',
    battery: record?.battery ?? '',
    frequency: record?.frequency ?? '',
    lishiTool: record?.lishiTool ?? '',
    generationFile: record?.generationFile ?? '',
    passwordRequirement: record?.passwordRequirement === 'Sim' || (record?.passwordRequirement && record.passwordRequirement !== 'Não') ? 'Sim' : 'Não',
    notes: record?.notes ?? '',
  };
}

function technicalYears(record: TechnicalRecord) {
  if (record.yearStart && record.yearEnd) return `${record.yearStart}–${record.yearEnd}`;
  if (record.yearStart) return `a partir de ${record.yearStart}`;
  if (record.yearEnd) return `até ${record.yearEnd}`;
  return 'Anos não informados';
}

function TechnicalRecordEditor({ token, record, scope, showToast, onClose, onSaved }: {
  token: string;
  record?: TechnicalRecord | null;
  scope: 'LOCAL' | 'BASE';
  showToast: ToastFn;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { catalog: referenceCatalog } = useReferenceCatalog(token);
  const [form, setForm] = React.useState<TechnicalDraft>(() => technicalDraft(record));
  const [saving, setSaving] = React.useState(false);
  const set = (field: keyof TechnicalDraft, value: string) => setForm((current) => ({ ...current, [field]: value }));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!form.vehicleBrand.trim() || !form.vehicleModel.trim()) return showToast('Informe marca e modelo do veículo.', 'error');
    setSaving(true);
    const basePath = scope === 'BASE' ? '/admin/technical-records' : '/technical-records/local';
    const result = await api<{ item: TechnicalRecord }>(record ? `${basePath}/${record.id}` : basePath, token, {
      method: record ? 'PUT' : 'POST',
      body: JSON.stringify({
        ...form,
        yearStart: form.yearStart || null,
        yearEnd: form.yearEnd || null,
      }),
    });
    setSaving(false);
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível salvar a informação técnica.', 'error');
    showToast(scope === 'BASE' ? 'Informação salva na Base GestorKey.' : 'Informação salva somente para sua loja.');
    onSaved();
  }

  return <Modal
    title={record ? 'Editar informação técnica' : scope === 'BASE' ? 'Nova informação da Base GestorKey' : 'Adicionar para minha loja'}
    subtitle={scope === 'BASE' ? 'Esta informação ficará disponível para todos os clientes.' : 'Este registro será privado e aparecerá somente para sua empresa.'}
    onClose={onClose}
    wide
  >
    <form onSubmit={save}>
      <div className="gk-modal-body gk-technical-form">
        <div className="gk-form-grid three">
          <label><span>Marca do veículo *</span><DatalistField autoFocus value={form.vehicleBrand} options={referenceCatalog.brands} listId="technical-vehicle-brands" placeholder="Chevrolet" onChange={(value) => set('vehicleBrand', value)}/></label>
          <label><span>Modelo *</span><DatalistField value={form.vehicleModel} options={referenceModelsForBrand(referenceCatalog, form.vehicleBrand)} listId="technical-vehicle-models" placeholder="Cruze" onChange={(value) => set('vehicleModel', value)}/></label>
          <label><span>Versão</span><input value={form.version} onChange={(event) => set('version', event.target.value)} placeholder="Keyless, Immo 5..."/></label>
          <label><span>Ano inicial</span><input inputMode="numeric" maxLength={4} value={form.yearStart} onChange={(event) => set('yearStart', event.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="2013"/></label>
          <label><span>Ano final</span><input inputMode="numeric" maxLength={4} value={form.yearEnd} onChange={(event) => set('yearEnd', event.target.value.replace(/\D/g, '').slice(0, 4))} placeholder="2019"/></label>
          <label><span>Nome do sistema/aplicação</span><input value={form.systemName} onChange={(event) => set('systemName', event.target.value)} placeholder="Chevrolet Immo 5 Keyless"/></label>
        </div>
        <div className="gk-form-grid three">
          <label><span>Lâmina</span><input value={form.blade} onChange={(event) => set('blade', event.target.value)} placeholder="HU100"/></label>
          <label><span>Transponder</span><input value={form.transponder} onChange={(event) => set('transponder', event.target.value)} placeholder="PCF7937AE (dedicado GM)"/></label>
          <label><span>Bateria</span><input value={form.battery} onChange={(event) => set('battery', event.target.value)} placeholder="CR2032"/></label>
          <label><span>Frequência do telecomando</span><DatalistField value={form.frequency} options={referenceCatalog.frequencies} listId="technical-frequency-options" placeholder="433 MHz" onChange={(value) => set('frequency', value.toUpperCase())}/></label>
          <label><span>Ferramenta Lishi</span><input value={form.lishiTool} onChange={(event) => set('lishiTool', event.target.value)} placeholder="HU100"/></label>
          <label><span>Arquivos de geração</span><textarea className="gk-compact-textarea" value={form.generationFile} onChange={(event) => set('generationFile', event.target.value)} placeholder="Ex.: VVDI 2011–2014 Cruze; Keydiy GM opção 02"/></label>
        </div>
        <div className="gk-form-grid two">
          <label><span>Exige senha ou PIN?</span><select value={form.passwordRequirement} onChange={(event) => set('passwordRequirement', event.target.value)}><option value="Não">Não</option><option value="Sim">Sim</option></select></label>
          <label><span>Observações</span><textarea value={form.notes} onChange={(event) => set('notes', event.target.value)} placeholder="Detalhes realmente úteis para o chaveiro."/></label>
        </div>
      </div>
      <footer className="gk-modal-footer"><button type="button" className="gk-secondary" onClick={onClose}>Cancelar</button><button className="gk-primary" disabled={saving}><Check size={17}/>{saving ? 'Salvando...' : 'Salvar informação'}</button></footer>
    </form>
  </Modal>;
}

function TechnicalSuggestionModal({ token, record, kind, showToast, onClose }: {
  token: string;
  record?: TechnicalRecord | null;
  kind: 'CORRECTION' | 'ADD';
  showToast: ToastFn;
  onClose: () => void;
}) {
  const [message, setMessage] = React.useState('');
  const [sending, setSending] = React.useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (message.trim().length < 5) return showToast('Explique o que precisa ser corrigido ou adicionado.', 'error');
    setSending(true);
    const result = await api('/technical-suggestions', token, {
      method: 'POST',
      body: JSON.stringify({ kind, message, technicalRecordId: record?.id ?? null }),
    });
    setSending(false);
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível enviar a sugestão.', 'error');
    showToast('Sugestão enviada para a administração da Base GestorKey.');
    onClose();
  }

  return <Modal
    title={kind === 'CORRECTION' ? 'Sugerir correção' : 'Sugerir nova informação'}
    subtitle={record ? `${record.vehicleBrand} ${record.vehicleModel} · ${technicalYears(record)}` : 'Sua sugestão chegará no painel administrativo da Base GestorKey.'}
    onClose={onClose}
  >
    <form onSubmit={submit}>
      <div className="gk-modal-body gk-suggestion-form">
        <div className="gk-suggestion-notice"><MessageSquarePlus size={20}/><span><strong>Ajude a melhorar a base</strong><small>Descreva somente a informação correta. A alteração será analisada antes de chegar aos outros clientes.</small></span></div>
        <label><span>{kind === 'CORRECTION' ? 'O que está incorreto e qual é a informação certa?' : 'Qual informação precisa ser adicionada?'}</span><textarea autoFocus value={message} onChange={(event) => setMessage(event.target.value)} maxLength={2000} placeholder="Ex.: Para o Cruze 2015, o transponder correto é..."/></label>
        <small className="gk-character-count">{message.length}/2000</small>
      </div>
      <footer className="gk-modal-footer"><button type="button" className="gk-secondary" onClick={onClose}>Cancelar</button><button className="gk-primary" disabled={sending}><Send size={16}/>{sending ? 'Enviando...' : 'Enviar sugestão'}</button></footer>
    </form>
  </Modal>;
}

const TECHNICAL_FIELDS: Array<{ key: keyof TechnicalRecord; label: string; icon: React.ElementType }> = [
  { key: 'blade', label: 'Lâmina', icon: KeyRound },
  { key: 'transponder', label: 'Transponder', icon: Cpu },
  { key: 'battery', label: 'Bateria', icon: Battery },
  { key: 'frequency', label: 'Frequência do telecomando', icon: Radio },
  { key: 'lishiTool', label: 'Ferramenta Lishi', icon: Wrench },
  { key: 'generationFile', label: 'Arquivos de geração', icon: FileSearch },
  { key: 'passwordRequirement', label: 'Segurança', icon: LockKeyhole },
];

function TechnicalRecordCard({ record, role, onSuggest, onEdit, selectable = false, selected = false, onSelect }: {
  record: TechnicalRecord;
  role: string;
  onSuggest: () => void;
  onEdit: () => void;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: () => void;
}) {
  const [open, setOpen] = React.useState(false);
  const canEdit = record.source === 'LOCAL' || (record.source === 'BASE' && role === 'SUPER_ADMIN');
  return <article className={`gk-vehicle-technical-card ${open ? 'open' : ''} ${!record.active ? 'inactive' : ''}`}>
    <div className="gk-technical-card-head">
      {selectable && <label className="gk-technical-select" onClick={(event) => event.stopPropagation()}><input type="checkbox" checked={selected} onChange={onSelect}/></label>}
      <button className="gk-technical-card-toggle" onClick={() => setOpen((value) => !value)}>
        <span className={`gk-technical-source-icon ${record.source === 'BASE' ? 'base' : 'local'}`}>{record.source === 'BASE' ? <Database size={20}/> : <Store size={20}/>}</span>
        <span className="gk-technical-title"><strong>{record.vehicleBrand} {record.vehicleModel} <em>{technicalYears(record)}</em></strong><small>{record.systemName || `${record.vehicleBrand} ${record.version || 'aplicação técnica'}`}</small></span>
        <span className={`gk-source-badge ${record.source.toLowerCase()}`}>{!record.active ? 'Oculto' : record.source === 'BASE' ? 'Base GestorKey' : 'Somente sua loja'}</span>
        <span className="gk-mobile-expand">{open ? <ChevronUp size={19}/> : <ChevronDown size={19}/>}</span>
      </button>
    </div>
    <div className="gk-vehicle-technical-details">
      <div className="gk-vehicle-technical-grid">{TECHNICAL_FIELDS.map(({ key, label, icon: Icon }) => {
        const value = record[key];
        return <section key={key} className={!value ? 'empty' : ''}><span><Icon size={17}/></span><div><small>{label}</small><strong>{String(value || 'Não informado')}</strong></div></section>;
      })}</div>
      {record.notes && <div className="gk-technical-notes"><Info size={16}/><span>{record.notes}</span></div>}
      <footer className="gk-technical-actions">
        {record.active && <button className="gk-text-button" onClick={onSuggest}><MessageSquarePlus size={16}/> Sugerir correção</button>}
        {canEdit && <button className="gk-secondary compact" onClick={onEdit}><Pencil size={15}/>{record.source === 'BASE' ? 'Editar base' : 'Editar informação local'}</button>}
      </footer>
    </div>
  </article>;
}

export function TechnicalConsultationPage({ token, role, showToast }: { token: string; role: string; showToast: ToastFn }) {
  const [records, setRecords] = React.useState<TechnicalRecord[]>([]);
  const [search, setSearch] = React.useState('');
  const [status, setStatus] = React.useState(role === 'SUPER_ADMIN' ? 'all' : 'active');
  const [loading, setLoading] = React.useState(true);
  const [editing, setEditing] = React.useState<{ record?: TechnicalRecord | null; scope: 'LOCAL' | 'BASE' } | null>(null);
  const [suggestion, setSuggestion] = React.useState<{ record?: TechnicalRecord | null; kind: 'CORRECTION' | 'ADD' } | null>(null);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());
  const [working, setWorking] = React.useState(false);
  const [confirmDelete, setConfirmDelete] = React.useState(false);
  const canAddLocal = ['OWNER', 'ADMIN', 'MANAGER', 'SUPER_ADMIN'].includes(role);
  const isBaseAdmin = role === 'SUPER_ADMIN';

  const load = React.useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (isBaseAdmin) params.set('status', status);
    const result = await api<{ items: TechnicalRecord[] }>(`/technical-records?${params}`, token);
    if (result.success && result.data) setRecords(result.data.items);
    else showToast(result.error?.message ?? 'Não foi possível carregar a consulta técnica.', 'error');
    setLoading(false);
  }, [search, status, isBaseAdmin, token, showToast]);
  React.useEffect(() => { const timer = window.setTimeout(load, 220); return () => window.clearTimeout(timer); }, [load]);
  React.useEffect(() => { setSelected(new Set()); }, [search, status]);

  const baseRecords = records.filter((record) => record.source === 'BASE');
  const allBaseSelected = baseRecords.length > 0 && baseRecords.every((record) => selected.has(record.id));

  function toggleBaseSelection(id: string) {
    setSelected((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  }

  async function runBulk(action: 'activate' | 'deactivate' | 'delete') {
    const ids = [...selected];
    if (!ids.length) return;
    setWorking(true);
    const result = await api<{ updated?: number; deleted?: number }>('/admin/technical-records/bulk', token, { method: 'POST', body: JSON.stringify({ ids, action }) });
    setWorking(false);
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível atualizar a Base Técnica.', 'error');
    showToast(action === 'delete' ? `${result.data?.deleted ?? ids.length} registro(s) excluído(s) da base.` : `${result.data?.updated ?? ids.length} registro(s) ${action === 'activate' ? 'reativado(s)' : 'ocultado(s)'}.`);
    setSelected(new Set());
    setConfirmDelete(false);
    load();
  }

  return <div className="gk-module-page gk-technical-page">
    <div className="gk-page-heading">
      <div><span>BASE DE CONHECIMENTO</span><h1>Consulta técnica</h1><p>Consulte a Base GestorKey e acrescente informações privadas da sua própria loja.</p></div>
      <div className="gk-heading-actions">
        <button className="gk-secondary" onClick={() => setSuggestion({ kind: 'ADD' })}><MessageSquarePlus size={16}/> Sugerir informação</button>
        {isBaseAdmin && <button className="gk-secondary admin" onClick={() => setEditing({ scope: 'BASE' })}><Database size={17}/> Adicionar à Base GestorKey</button>}
        {canAddLocal && <button className="gk-primary" onClick={() => setEditing({ scope: 'LOCAL' })}><Plus size={17}/> Adicionar só para minha loja</button>}
      </div>
    </div>
    <section className="gk-panel gk-technical-search-panel">
      <div className="gk-technical-search-row"><div className="gk-search large"><Search size={20}/><input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Ex.: Chevrolet Cruze 2015, HU100, PCF7937, 433 MHz"/>{search && <button onClick={() => setSearch('')}><X size={17}/></button>}</div>{isBaseAdmin && <select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">Base ativa e oculta</option><option value="active">Somente ativos</option><option value="inactive">Somente ocultos</option></select>}</div>
      <div className="gk-technical-source-legend"><span><Database size={14}/> Base GestorKey: criada e atualizada por você</span><span><Store size={14}/> Informação local: visível somente para esta loja</span></div>
      {isBaseAdmin && baseRecords.length > 0 && <div className="gk-catalog-bulkbar gk-technical-bulkbar"><label className="gk-catalog-select-all"><input type="checkbox" checked={allBaseSelected} onChange={() => setSelected(allBaseSelected ? new Set() : new Set(baseRecords.map((record) => record.id)))}/> Selecionar registros da base</label><div className="gk-bulk-selection-links">{selected.size > 0 && <button onClick={() => setSelected(new Set())}>Limpar seleção ({selected.size})</button>}</div><div className="gk-bulk-actions"><button className="gk-secondary" disabled={!selected.size || working} onClick={() => runBulk('activate')}><Check size={15}/> Reativar</button><button className="gk-secondary" disabled={!selected.size || working} onClick={() => runBulk('deactivate')}><X size={15}/> Ocultar</button><button className="gk-danger" disabled={!selected.size || working} onClick={() => setConfirmDelete(true)}><Trash2 size={15}/> Excluir da base</button></div></div>}
    </section>
    {loading ? <div className="gk-loading">Carregando informações técnicas...</div> : records.length === 0 ? <div className="gk-empty gk-technical-empty"><Car size={34}/><h3>{search ? 'Nenhuma informação encontrada' : 'A consulta técnica está pronta para receber a base'}</h3><p>{search ? 'Tente outro veículo, ano, lâmina, transponder ou frequência.' : 'Cadastre informações na Base GestorKey ou adicione um registro privado para esta loja.'}</p></div> : <div className="gk-technical-results">{records.map((record) => <TechnicalRecordCard key={record.id} record={record} role={role} selectable={isBaseAdmin && record.source === 'BASE'} selected={selected.has(record.id)} onSelect={() => toggleBaseSelection(record.id)} onSuggest={() => setSuggestion({ record, kind: 'CORRECTION' })} onEdit={() => setEditing({ record, scope: record.source })}/>)}</div>}
    {editing && <TechnicalRecordEditor token={token} record={editing.record} scope={editing.scope} showToast={showToast} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }}/>} 
    {suggestion && <TechnicalSuggestionModal token={token} record={suggestion.record} kind={suggestion.kind} showToast={showToast} onClose={() => setSuggestion(null)}/>} 
    {confirmDelete && <Modal title="Excluir registros da Base GestorKey?" subtitle={`${selected.size} registro(s) selecionado(s)`} onClose={() => setConfirmDelete(false)}><div className="gk-modal-body"><div className="gk-confirm"><AlertTriangle size={26}/><p>Esses registros deixam de aparecer para todas as lojas. Informações privadas dos clientes e sugestões já enviadas não serão apagadas.</p></div></div><footer className="gk-modal-footer"><button className="gk-secondary" onClick={() => setConfirmDelete(false)}>Cancelar</button><button className="gk-danger" disabled={working} onClick={() => runBulk('delete')}>{working ? 'Excluindo...' : 'Excluir da base'}</button></footer></Modal>}
  </div>;
}

export function AdminDashboardPage({ token, showToast, onNavigate }: {
  token: string;
  showToast: ToastFn;
  onNavigate: (page: 'technical' | 'referenceCatalog' | 'technicalSuggestions' | 'products' | 'generalCatalogAdmin' | 'generationFilesAdmin') => void;
}) {
  const [data, setData] = React.useState<AdminOverview | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [demoWorking, setDemoWorking] = React.useState<'prepare' | 'diagnostic' | null>(null);
  const [diagnostic, setDiagnostic] = React.useState<DemoDiagnostic | null>(null);

  const load = React.useCallback(async () => {
    setLoading(true);
    const result = await api<AdminOverview>('/admin/overview', token);
    if (result.success && result.data) setData(result.data);
    else showToast(result.error?.message ?? 'Não foi possível carregar o painel administrativo.', 'error');
    setLoading(false);
  }, [token, showToast]);

  React.useEffect(() => { load(); }, [load]);

  async function prepareDemo() {
    setDemoWorking('prepare');
    const result = await api<DemoPrepareResult>('/admin/demo/prepare', token, { method: 'POST' });
    setDemoWorking(null);
    if (!result.success || !result.data) return showToast(result.error?.message ?? 'Não foi possível preparar a Loja Demo.', 'error');
    const warning = result.data.warnings.length ? ` ${result.data.warnings.length} aviso(s) precisam de revisão.` : '';
    showToast(`Loja Demo preparada: ${result.data.imported} produto(s) importado(s) e ${result.data.restocked} reposto(s).${warning}`);
    await load();
  }

  async function runDiagnostic() {
    setDemoWorking('diagnostic');
    const result = await api<DemoDiagnostic>('/admin/demo/diagnostic', token);
    setDemoWorking(null);
    if (!result.success || !result.data) return showToast(result.error?.message ?? 'Não foi possível executar o teste rápido.', 'error');
    setDiagnostic(result.data);
    showToast(result.data.ok ? 'Teste rápido concluído: tudo certo nesta verificação.' : 'Teste concluído com pontos que precisam de atenção.', result.data.ok ? 'success' : 'error');
  }

  const cards = [
    { label: 'Lojas no sistema', value: data?.companies ?? 0, helper: 'Empresas cadastradas', icon: Store },
    { label: 'Usuários ativos', value: data?.users ?? 0, helper: 'Acessos liberados', icon: Users },
    { label: 'Produtos da base', value: data?.generalCatalog ?? 0, helper: 'Itens no Catálogo Geral', icon: Library },
    { label: 'Sugestões pendentes', value: data?.pendingSuggestions ?? 0, helper: 'Aguardando sua análise', icon: MessageSquarePlus },
  ];

  return <div className="gk-module-page gk-admin-dashboard">
    <div className="gk-page-heading">
      <div><span>ADMINISTRAÇÃO GESTORKEY</span><h1>Painel central</h1><p>Seu espaço privado para alimentar a base e acompanhar o que chega dos clientes.</p></div>
      <button className="gk-secondary" onClick={load}>Atualizar</button>
    </div>
    {loading ? <div className="gk-loading">Carregando painel administrativo...</div> : <>
      <section className="gk-stat-row gk-admin-stats">{cards.map(({ label, value, helper, icon: Icon }) => <article key={label}><span className="gk-admin-stat-icon"><Icon size={18}/></span><span>{label}</span><strong>{value}</strong><small>{helper}</small></article>)}</section>
      <section className="gk-admin-quick-grid">
        <button onClick={() => onNavigate('generalCatalogAdmin')}><span><Library size={22}/></span><div><strong>Base Geral de Produtos</strong><small>Crie e organize os produtos que os clientes podem adicionar.</small></div><ChevronRight size={19}/></button>
        <button onClick={() => onNavigate('generationFilesAdmin')}><span><FileSearch size={22}/></span><div><strong>Informações de geração</strong><small>Organize arquivos e opções técnicas sem misturar com o catálogo da loja.</small></div><ChevronRight size={19}/></button>
        <button onClick={() => onNavigate('technical')}><span><Database size={22}/></span><div><strong>Base técnica GestorKey</strong><small>Cadastre e revise informações visíveis para todos os lojistas.</small></div><ChevronRight size={19}/></button>
        <button onClick={() => onNavigate('referenceCatalog')}><span><Car size={22}/></span><div><strong>Veículos e listas rápidas</strong><small>Atualize montadoras, modelos e frequências usadas nos cadastros.</small></div><ChevronRight size={19}/></button>
        <button onClick={() => onNavigate('technicalSuggestions')}><span><MessageSquarePlus size={22}/></span><div><strong>Sugestões dos clientes</strong><small>Analise correções e novas informações enviadas pelas lojas.</small></div><ChevronRight size={19}/></button>
        <button onClick={() => onNavigate('products')}><span><Boxes size={22}/></span><div><strong>Abrir Loja Demo</strong><small>Confira produtos, estoque e vendas exatamente como o lojista verá.</small></div><ChevronRight size={19}/></button>
      </section>
      <section className="gk-panel gk-demo-lab">
        <div className="gk-panel-title"><div><Sparkles size={20}/><span><strong>Loja Demo e teste rápido</strong><small>Ferramentas temporárias de desenvolvimento. Depois do lançamento, este bloco pode ser removido sem afetar o sistema.</small></span></div><b>TEMPORÁRIO</b></div>
        <div className="gk-demo-actions"><div><h3>Preparar ambiente de demonstração</h3><p>Renomeia esta empresa como Loja Demo, traz todos os produtos ativos da Base Geral, repõe estoque zerado e cria dados mínimos para testar pedidos e Consulta Técnica.</p></div><button className="gk-primary" disabled={Boolean(demoWorking)} onClick={prepareDemo}>{demoWorking === 'prepare' ? 'Preparando...' : 'Preparar Loja Demo'}</button></div>
        <div className="gk-demo-actions"><div><h3>Executar diagnóstico rápido</h3><p>Verifica banco, catálogo, composições, estoque, códigos e o fluxo mínimo de demonstração sem apagar dados.</p></div><button className="gk-secondary" disabled={Boolean(demoWorking)} onClick={runDiagnostic}>{demoWorking === 'diagnostic' ? 'Testando...' : 'Testar se está tudo certo'}</button></div>
        {diagnostic && <div className={`gk-demo-report ${diagnostic.ok ? 'ok' : 'attention'}`}><header><span>{diagnostic.ok ? <Check size={18}/> : <AlertTriangle size={18}/>}<strong>{diagnostic.ok ? 'Verificação concluída sem falhas' : 'Alguns pontos precisam de atenção'}</strong></span><small>{new Date(diagnostic.checkedAt).toLocaleString('pt-BR')}</small></header><div>{diagnostic.checks.map((check) => <article key={check.key} className={check.ok ? 'ok' : 'fail'}><span>{check.ok ? <Check size={15}/> : <AlertTriangle size={15}/>}</span><div><strong>{check.label}</strong><small>{check.detail}</small></div></article>)}</div></div>}
      </section>
      <div className="gk-admin-note"><ShieldCheck size={19}/><span><strong>Visível somente para você</strong><small>Este menu usa sua conta administrativa e não aparece para os clientes comuns.</small></span></div>
    </>}
  </div>;
}


export function ReferenceCatalogAdminPage({ token, showToast }: { token: string; showToast: ToastFn }) {
  const { catalog, reload } = useReferenceCatalog(token);
  const [syncing, setSyncing] = React.useState(false);
  const [saving, setSaving] = React.useState(false);
  const [form, setForm] = React.useState({ kind: 'VEHICLE_MODEL', brand: '', value: '' });

  async function syncDefaultCatalog() {
    setSyncing(true);
    const result = await api<{ total: number; onlineUpdated: boolean; onlineCached: boolean; onlineWarning: string | null }>('/admin/reference-catalog/sync', token, {
      method: 'POST',
      body: JSON.stringify({ vehicles: VEHICLE_CATALOG, frequencies: FREQUENCY_OPTIONS, online: true }),
    });
    setSyncing(false);
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível atualizar as listas.', 'error');
    const onlineText = result.data?.onlineUpdated ? (result.data.onlineCached ? ' Lista online já estava atualizada hoje.' : ' Veículos atualizados pela internet.') : result.data?.onlineWarning ? ` Lista padrão aplicada; internet indisponível: ${result.data.onlineWarning}` : '';
    showToast(`Catálogo atualizado. ${result.data?.total ?? 0} referências disponíveis.${onlineText}`);
    reload();
  }

  async function addItem(event: React.FormEvent) {
    event.preventDefault();
    if (!form.value.trim() || (form.kind === 'VEHICLE_MODEL' && !form.brand.trim())) return showToast('Informe os dados da nova opção.', 'error');
    setSaving(true);
    const result = await api('/admin/reference-catalog/items', token, { method: 'POST', body: JSON.stringify(form) });
    setSaving(false);
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível adicionar a opção.', 'error');
    showToast(form.kind === 'FREQUENCY' ? 'Frequência adicionada às listas.' : 'Veículo adicionado às listas.');
    setForm({ kind: form.kind, brand: '', value: '' });
    reload();
  }

  return <div className="gk-module-page gk-reference-admin">
    <div className="gk-page-heading">
      <div><span>ADMINISTRAÇÃO GESTORKEY</span><h1>Veículos e listas rápidas</h1><p>Controle as opções que aparecem nos cadastros sem obrigar o chaveiro a digitar tudo.</p></div>
      <button className="gk-primary" onClick={syncDefaultCatalog} disabled={syncing}><Database size={17}/>{syncing ? 'Buscando veículos...' : 'Atualizar veículos online'}</button>
    </div>
    <section className="gk-stat-row gk-reference-stats">
      <article><span>Montadoras</span><strong>{catalog.brands.length}</strong><small>Carros e motocicletas</small></article>
      <article><span>Modelos</span><strong>{Object.values(catalog.models).reduce((sum, items) => sum + items.length, 0)}</strong><small>Opções pesquisáveis</small></article>
      <article><span>Frequências</span><strong>{catalog.frequencies.length}</strong><small>Mais usadas no cadastro</small></article>
    </section>
    <section className="gk-reference-grid">
      <article className="gk-reference-panel">
        <div><Car size={21}/><span><strong>Adicionar uma opção</strong><small>Use para incluir um veículo ou frequência que ainda não esteja na lista.</small></span></div>
        <form onSubmit={addItem}>
          <label><span>Tipo</span><select value={form.kind} onChange={(event) => setForm({ kind: event.target.value, brand: '', value: '' })}><option value="VEHICLE_MODEL">Montadora e modelo</option><option value="FREQUENCY">Frequência</option></select></label>
          {form.kind === 'VEHICLE_MODEL' && <label><span>Montadora</span><DatalistField value={form.brand} options={catalog.brands} listId="admin-reference-brands" placeholder="Ex.: Chevrolet" onChange={(value) => setForm({ ...form, brand: value })}/></label>}
          <label><span>{form.kind === 'FREQUENCY' ? 'Frequência' : 'Modelo'}</span><input value={form.value} onChange={(event) => setForm({ ...form, value: event.target.value })} placeholder={form.kind === 'FREQUENCY' ? 'Ex.: 433,92 MHz' : 'Ex.: Cruze'}/></label>
          <button className="gk-primary" disabled={saving}><Plus size={16}/>{saving ? 'Adicionando...' : 'Adicionar à lista'}</button>
        </form>
      </article>
      <article className="gk-reference-panel info">
        <div><Info size={21}/><span><strong>Atualização online</strong><small>O botão busca montadoras e modelos atuais de carros e motos pela BrasilAPI/FIPE, mistura com a lista própria do GestorKey e mantém um cache diário para não fazer consultas desnecessárias.</small></span></div>
        <p>As listas continuam permitindo digitação manual. Portanto, um veículo novo nunca bloqueia o cadastro.</p>
      </article>
    </section>
  </div>;
}

export function TechnicalSuggestionsAdminPage({ token, showToast }: { token: string; showToast: ToastFn }) {
  const [status, setStatus] = React.useState('PENDING');
  const [items, setItems] = React.useState<TechnicalSuggestion[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [creatingBase, setCreatingBase] = React.useState(false);

  const load = React.useCallback(async () => {
    setLoading(true);
    const result = await api<{ items: TechnicalSuggestion[] }>(`/admin/technical-suggestions?status=${status}`, token);
    if (result.success && result.data) setItems(result.data.items);
    else showToast(result.error?.message ?? 'Não foi possível carregar as sugestões.', 'error');
    setLoading(false);
  }, [status, token, showToast]);
  React.useEffect(() => { load(); }, [load]);

  async function update(item: TechnicalSuggestion, nextStatus: string) {
    const result = await api(`/admin/technical-suggestions/${item.id}`, token, { method: 'PATCH', body: JSON.stringify({ status: nextStatus }) });
    if (!result.success) return showToast(result.error?.message ?? 'Não foi possível atualizar a sugestão.', 'error');
    showToast('Sugestão atualizada.');
    load();
  }

  return <div className="gk-module-page gk-suggestions-admin-page">
    <div className="gk-page-heading"><div><span>ADMINISTRAÇÃO DA BASE</span><h1>Sugestões técnicas</h1><p>Analise correções e novas informações enviadas pelos lojistas.</p></div><button className="gk-primary" onClick={() => setCreatingBase(true)}><Plus size={17}/> Nova informação da base</button></div>
    <section className="gk-panel gk-suggestions-panel">
      <div className="gk-filter-tabs">{[['PENDING', 'Pendentes'], ['APPROVED', 'Aprovadas'], ['RESOLVED', 'Resolvidas'], ['REJECTED', 'Recusadas'], ['ALL', 'Todas']].map(([value, label]) => <button key={value} className={status === value ? 'active' : ''} onClick={() => setStatus(value)}>{label}</button>)}</div>
      {loading ? <div className="gk-loading">Carregando sugestões...</div> : items.length === 0 ? <div className="gk-empty"><MessageSquarePlus size={30}/><h3>Nenhuma sugestão neste filtro</h3><p>As novas solicitações das lojas aparecerão aqui.</p></div> : <div className="gk-suggestion-admin-list">{items.map((item) => <article key={item.id}>
        <span className={`gk-suggestion-kind ${item.kind.toLowerCase()}`}>{item.kind === 'CORRECTION' ? 'Correção' : 'Nova informação'}</span>
        <div><strong>{item.technicalRecord ? `${item.technicalRecord.vehicleBrand} ${item.technicalRecord.vehicleModel}` : 'Informação ainda não cadastrada'}</strong><small>{item.company.name} · {new Date(item.createdAt).toLocaleString('pt-BR')}</small><p>{item.message}</p></div>
        <span className={`gk-suggestion-status ${item.status.toLowerCase()}`}>{item.status}</span>
        <div className="gk-suggestion-admin-actions">{item.status === 'PENDING' && <><button onClick={() => update(item, 'APPROVED')}>Aprovar</button><button onClick={() => update(item, 'RESOLVED')}>Resolver</button><button className="danger" onClick={() => update(item, 'REJECTED')}>Recusar</button></>}</div>
      </article>)}</div>}
    </section>
    {creatingBase && <TechnicalRecordEditor token={token} scope="BASE" showToast={showToast} onClose={() => setCreatingBase(false)} onSaved={() => { setCreatingBase(false); showToast('Informação adicionada à Base GestorKey.'); }}/>}
  </div>;
}

