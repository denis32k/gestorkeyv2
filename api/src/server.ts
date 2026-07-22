import Fastify from 'fastify';
import cors from '@fastify/cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const VERSION = '1.6.3';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../..');
const logDir = path.join(root, 'storage', 'logs');
process.env.DATABASE_URL ??= `file:${path.join(root, 'database', 'gestorkey.db').replace(/\\/g, '/')}`;
fs.mkdirSync(logDir, { recursive: true });
const day = new Date().toISOString().slice(0, 10);
const destination = fs.createWriteStream(path.join(logDir, `api-${day}.log`), { flags: 'a' });
const clientEventFile = path.join(logDir, `acoes-${day}.log`);
const prisma = new PrismaClient();
const jwtSecret = process.env.JWT_SECRET || 'gestorkey-local-development-secret-change-later';
const platformAdminEmails = new Set((process.env.PLATFORM_ADMIN_EMAILS || 'deniin@live.com').split(',').map((item) => item.trim().toLowerCase()).filter(Boolean));
const app = Fastify({ logger: { level: 'info', stream: destination } });

type Session = { sub: string; companyId: string; role: string };
type CustomerBody = { name?: string; phone?: string; email?: string; document?: string; notes?: string };
type ComponentRuleBody = {
  kind?: string;
  required?: boolean;
  included?: boolean;
  replaceable?: boolean;
  integrated?: boolean;
  suggested?: boolean;
  componentProductId?: string | null;
  sortOrder?: number;
};
type CompatibilityBody = { brand?: string; model?: string; version?: string; yearStart?: number | string | null; yearEnd?: number | string | null };
type ProductBody = {
  name?: string;
  sku?: string;
  barcode?: string;
  imageData?: string;
  manufacturer?: string;
  type?: string;
  category?: string;
  description?: string;
  moreInfo?: string;
  unit?: string;
  costPrice?: number | string;
  salePrice?: number | string;
  stock?: number | string;
  minimumStock?: number | string;
  frequency?: string;
  emergencyBladeIncluded?: boolean | null;
  buttonFunctions?: string[];
  factoryCodes?: { manufacturer?: string; code?: string }[];
  transponderId?: string;
  transponderPcf?: string;
  transponderReference?: string;
  requiresGeneration?: boolean;
  universalBrand?: string;
  components?: ComponentRuleBody[];
  compatibilities?: CompatibilityBody[];
  generationFileIds?: string[];
  sourceCatalogId?: string | null;
};
type SaleComponentChoice = { productId?: string; kind?: string; quantity?: number | string };
type SaleLineBody = {
  productId?: string;
  quantity?: number | string;
  unitPrice?: number | string;
  components?: SaleComponentChoice[];
  generationFileId?: string | null;
};
type SaleBody = {
  customerId?: string | null;
  paymentMethod?: string;
  items?: SaleLineBody[];
};
type GenerationFileBody = {
  platform?: string;
  customPlatform?: string;
  optionName?: string;
  vehicleBrand?: string;
  vehicleModel?: string;
  version?: string;
  yearStart?: number | string | null;
  yearEnd?: number | string | null;
  frequency?: string;
  notes?: string;
};

type TechnicalRecordBody = {
  vehicleBrand?: string;
  vehicleModel?: string;
  version?: string;
  yearStart?: number | string | null;
  yearEnd?: number | string | null;
  systemName?: string;
  blade?: string;
  transponder?: string;
  battery?: string;
  frequency?: string;
  lishiTool?: string;
  generationFile?: string;
  passwordRequirement?: string;
  notes?: string;
};
type TechnicalSuggestionBody = {
  kind?: string;
  message?: string;
  technicalRecordId?: string | null;
  proposedData?: TechnicalRecordBody | null;
};


const PRODUCT_CATEGORIES = new Set([
  'GENERAL', 'AUTOMOTIVE_COMMON', 'TRANSPONDER_KEY', 'REMOTE_KEY', 'FLIP_KEY',
  'PROXIMITY_KEY', 'UNIVERSAL_KEY', 'UNIVERSAL_PROXIMITY_KEY', 'RESIDENTIAL_KEY', 'REMOTE_CONTROL',
  'BLADE', 'TRANSPONDER', 'BATTERY', 'LOGO', 'SHELL', 'REMOTE_MODULE', 'OTHER_COMPONENT',
]);
const COMPONENT_KINDS = new Set(['BLADE', 'TRANSPONDER', 'BATTERY', 'LOGO', 'REMOTE_MODULE', 'SHELL', 'OTHER_COMPONENT']);
const PAYMENT_METHODS = new Set(['PIX', 'CASH', 'CREDIT', 'DEBIT', 'OTHER']);
const GENERATION_PLATFORMS = new Set(['KEYDIY', 'VVDI', 'AIKEY', 'AUTEL', 'OTHER']);
const productRelations = {
  componentRules: { orderBy: { sortOrder: 'asc' as const }, include: { componentProduct: true } },
  compatibilities: { orderBy: [{ brand: 'asc' as const }, { model: 'asc' as const }, { yearStart: 'asc' as const }] },
  generationFiles: { orderBy: { sortOrder: 'asc' as const }, include: { generationFile: true } },
};

await app.register(cors, { origin: ['http://localhost:3232'] });
app.addHook('onRequest', async (request) => request.log.info({ method: request.method, url: request.url }, 'request'));

function text(value: unknown) {
  const parsed = String(value ?? '').trim();
  return parsed || null;
}

function upperText(value: unknown) {
  return text(value)?.toUpperCase() ?? null;
}

function onlyDigits(value: unknown) {
  return String(value ?? '').replace(/\D/g, '');
}

function decimalNumber(value: unknown, decimals: number, fallback = 0) {
  if (value === '' || value === null || value === undefined) return fallback;
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) return Number.NaN;
    const factor = 10 ** decimals;
    return Math.round(value * factor) / factor;
  }
  const raw = String(value).trim().replace(',', '.');
  if (!new RegExp(`^-?\\d+(?:\\.\\d{1,${decimals}})?$`).test(raw)) return Number.NaN;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function optionalYear(value: unknown) {
  if (value === '' || value === null || value === undefined) return null;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1900 || parsed > 2200) throw new Error('Informe um ano válido.');
  return parsed;
}

function safeJsonArray(value: unknown) {
  if (!value) return [] as unknown[];
  try {
    const parsed = JSON.parse(String(value));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [] as unknown[];
  }
}

function isValidCpf(value: string) {
  if (value.length !== 11 || /^(\d)\1+$/.test(value)) return false;
  const calc = (size: number) => {
    let sum = 0;
    for (let index = 0; index < size; index += 1) sum += Number(value[index]) * (size + 1 - index);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return calc(9) === Number(value[9]) && calc(10) === Number(value[10]);
}

function isValidCnpj(value: string) {
  if (value.length !== 14 || /^(\d)\1+$/.test(value)) return false;
  const calc = (base: string, weights: number[]) => {
    const sum = base.split('').reduce((total, digit, index) => total + Number(digit) * weights[index], 0);
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  const first = calc(value.slice(0, 12), [5,4,3,2,9,8,7,6,5,4,3,2]);
  const second = calc(value.slice(0, 12) + first, [6,5,4,3,2,9,8,7,6,5,4,3,2]);
  return first === Number(value[12]) && second === Number(value[13]);
}

function readAuth(request: { headers: { authorization?: string } }): Session {
  const header = request.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new Error('UNAUTHORIZED');
  try {
    return jwt.verify(header.slice(7), jwtSecret) as Session;
  } catch {
    throw new Error('UNAUTHORIZED');
  }
}

function authError(reply: { status: (code: number) => { send: (payload: unknown) => unknown } }) {
  return reply.status(401).send({ success: false, error: { message: 'Sua sessão expirou.' } });
}

function forbidden(reply: { status: (code: number) => { send: (payload: unknown) => unknown } }, message = 'Seu usuário não tem permissão para esta ação.') {
  return reply.status(403).send({ success: false, error: { message } });
}

function canManageStock(role: string) {
  return ['OWNER', 'ADMIN', 'MANAGER', 'SUPER_ADMIN'].includes(role);
}

function canOverridePrice(role: string) {
  return ['OWNER', 'ADMIN', 'SUPER_ADMIN'].includes(role);
}

function canManageTechnicalLocal(role: string) {
  return ['OWNER', 'ADMIN', 'MANAGER', 'SUPER_ADMIN'].includes(role);
}

function isSuperAdmin(role: string) {
  return role === 'SUPER_ADMIN';
}

function effectiveRole(email: string, storedRole: string) {
  return platformAdminEmails.has(email.toLowerCase()) ? 'SUPER_ADMIN' : storedRole;
}

async function isPlatformAdminSession(session: Session) {
  if (isSuperAdmin(session.role)) return true;
  const user = await prisma.user.findUnique({ where: { id: session.sub }, select: { email: true } });
  return Boolean(user?.email && platformAdminEmails.has(user.email.toLowerCase()));
}

function technicalRecordPayload(body: TechnicalRecordBody) {
  const vehicleBrand = String(body.vehicleBrand ?? '').trim();
  const vehicleModel = String(body.vehicleModel ?? '').trim();
  const version = text(body.version);
  const yearStart = optionalYear(body.yearStart);
  const yearEnd = optionalYear(body.yearEnd);
  const systemName = text(body.systemName);
  const blade = upperText(body.blade);
  const transponder = upperText(body.transponder);
  const battery = upperText(body.battery);
  const frequency = upperText(body.frequency);
  const lishiTool = upperText(body.lishiTool);
  const generationFile = upperText(body.generationFile);
  const rawPasswordRequirement = String(body.passwordRequirement ?? '').trim();
  const passwordRequirementMap: Record<string, string> = {
    '': 'Não',
    'NÃO INFORMADO': 'Não',
    'NAO INFORMADO': 'Não',
    'NÃO': 'Não',
    'NAO': 'Não',
    'NÃO EXIGE': 'Não',
    'NAO EXIGE': 'Não',
    'SIM': 'Sim',
    'PIN': 'Sim',
    'SENHA': 'Sim',
    'SENHA OU PIN': 'Sim',
  };
  const passwordRequirement = passwordRequirementMap[rawPasswordRequirement.toUpperCase()] ?? (rawPasswordRequirement ? 'Sim' : 'Não');
  const notes = text(body.notes);
  if (vehicleBrand.length < 2 || vehicleBrand.length > 60) throw new Error('Informe a marca do veículo.');
  if (vehicleModel.length < 1 || vehicleModel.length > 80) throw new Error('Informe o modelo do veículo.');
  if (yearStart && yearEnd && yearEnd < yearStart) throw new Error('O ano final não pode ser menor que o inicial.');
  if (systemName && systemName.length > 160) throw new Error('O nome do sistema pode ter até 160 caracteres.');
  if (notes && notes.length > 1500) throw new Error('As observações podem ter até 1.500 caracteres.');
  return {
    vehicleBrand,
    vehicleModel,
    version,
    yearStart,
    yearEnd,
    systemName,
    blade,
    transponder,
    battery,
    frequency,
    lishiTool,
    generationFile,
    passwordRequirement,
    notes,
  };
}

function customerPayload(body: CustomerBody) {
  const name = String(body.name ?? '').trim();
  const email = text(body.email)?.toLowerCase() ?? null;
  const phone = onlyDigits(body.phone) || null;
  const document = onlyDigits(body.document) || null;
  const notes = text(body.notes);
  if (name.length < 2 || name.length > 100) throw new Error('Informe um nome de cliente válido.');
  if (phone && ![10, 11].includes(phone.length)) throw new Error('Digite um telefone com DDD válido.');
  if (email && (email.length > 160 || !/^\S+@\S+\.\S+$/.test(email))) throw new Error('Digite um e-mail válido.');
  if (document && !((document.length === 11 && isValidCpf(document)) || (document.length === 14 && isValidCnpj(document)))) {
    throw new Error(document.length <= 11 ? 'Digite um CPF válido.' : 'Digite um CNPJ válido.');
  }
  if (notes && notes.length > 1000) throw new Error('As observações podem ter até 1.000 caracteres.');
  return { name, phone, email, document, notes };
}

function productPayload(body: ProductBody, editing = false) {
  const type = String(body.type ?? 'PRODUCT').toUpperCase();
  const category = type === 'SERVICE' ? 'GENERAL' : String(body.category ?? 'GENERAL').toUpperCase();
  const buttonFunctions = Array.isArray(body.buttonFunctions)
    ? [...new Set(body.buttonFunctions.map((item) => String(item).trim()).filter(Boolean))].slice(0, 12)
    : [];
  let name = String(body.name ?? '').trim();
  if (buttonFunctions.length > 0 && !/\b\d+\s*bot/i.test(name)) name = `${name} - ${buttonFunctions.length} botões`;
  const sku = upperText(body.sku);
  const barcode = text(body.barcode)?.replace(/\s+/g, '') ?? null;
  const imageData = text(body.imageData);
  const manufacturer = text(body.manufacturer);
  const description = text(body.description);
  const moreInfo = text(body.moreInfo);
  const unit = type === 'SERVICE' ? 'SV' : (upperText(body.unit) ?? 'UN');
  const costPrice = decimalNumber(body.costPrice, 2);
  const salePrice = decimalNumber(body.salePrice, 2);
  const minimumStock = type === 'SERVICE' ? 0 : decimalNumber(body.minimumStock, 3);
  const stock = type === 'SERVICE' ? 0 : decimalNumber(body.stock, 3);
  const frequency = upperText(body.frequency);
  const transponderId = upperText(body.transponderId);
  const transponderPcf = upperText(body.transponderPcf);
  const transponderReference = upperText(body.transponderReference);
  const universalBrand = text(body.universalBrand);
  const sourceCatalogId = text(body.sourceCatalogId);
  const factoryCodes = Array.isArray(body.factoryCodes)
    ? body.factoryCodes.map((item) => ({ manufacturer: String(item.manufacturer ?? '').trim(), code: String(item.code ?? '').trim().toUpperCase() })).filter((item) => item.manufacturer && item.code).slice(0, 30)
    : [];
  if (name.length < 2 || name.length > 160) throw new Error('Informe um nome válido para o produto ou serviço.');
  if (!['PRODUCT', 'SERVICE'].includes(type)) throw new Error('Tipo de item inválido.');
  if (!PRODUCT_CATEGORIES.has(category)) throw new Error('Categoria de produto inválida.');
  if (sku && (sku.length > 40 || !/^[A-Z0-9._\/-]+$/.test(sku))) throw new Error('O código deve usar apenas letras, números, ponto, barra, hífen ou sublinhado.');
  if (barcode && (barcode.length < 3 || barcode.length > 80 || !/^[A-Za-z0-9._\/-]+$/.test(barcode))) throw new Error('Informe um código de barras válido.');
  if (imageData && (!/^data:image\/(jpeg|png|webp);base64,/i.test(imageData) || imageData.length > 2_600_000)) throw new Error('A foto deve ser JPG, PNG ou WEBP e ter até aproximadamente 2 MB.');
  if (manufacturer && manufacturer.length > 100) throw new Error('A marca ou fabricante pode ter até 100 caracteres.');
  if (description && description.length > 1000) throw new Error('A descrição pode ter até 1.000 caracteres.');
  if (moreInfo && moreInfo.length > 3000) throw new Error('Mais informações pode ter até 3.000 caracteres.');
  if (!['UN', 'PC', 'PAR', 'KIT', 'MT', 'SV'].includes(unit)) throw new Error('Unidade de medida inválida.');
  if ([costPrice, salePrice].some((value) => !Number.isFinite(value) || value < 0 || value > 99_999_999.99)) throw new Error('Informe valores válidos com no máximo duas casas decimais.');
  if ([minimumStock, stock].some((value) => !Number.isFinite(value) || value < 0 || value > 999_999_999)) throw new Error('Informe quantidades válidas com no máximo três casas decimais.');
  if (frequency && frequency.length > 40) throw new Error('A frequência pode ter até 40 caracteres.');
  for (const code of [transponderId, transponderPcf, transponderReference]) if (code && code.length > 40) throw new Error('Os códigos do transponder podem ter até 40 caracteres.');
  if (['UNIVERSAL_KEY', 'UNIVERSAL_PROXIMITY_KEY'].includes(category) && (!universalBrand || universalBrand.length < 2)) throw new Error('Informe a marca da chave universal.');
  if (universalBrand && universalBrand.length > 60) throw new Error('A marca universal pode ter até 60 caracteres.');
  return {
    name, sku, barcode, imageData, manufacturer, type, category, description, moreInfo, unit, costPrice, salePrice, minimumStock,
    frequency, emergencyBladeIncluded: body.emergencyBladeIncluded ?? null,
    buttonFunctions: buttonFunctions.length ? JSON.stringify(buttonFunctions) : null,
    factoryCodes: factoryCodes.length ? JSON.stringify(factoryCodes) : null,
    transponderId, transponderPcf, transponderReference,
    requiresGeneration: type === 'PRODUCT' && Boolean(body.requiresGeneration),
    universalBrand: type === 'PRODUCT' && ['UNIVERSAL_KEY', 'UNIVERSAL_PROXIMITY_KEY'].includes(category) ? universalBrand : null,
    sourceCatalogId: type === 'PRODUCT' ? sourceCatalogId : null,
    ...(editing ? {} : { stock }),
  };
}

function componentRulesPayload(body: ProductBody) {
  if (!Array.isArray(body.components)) return [];
  const seen = new Set<string>();
  return body.components.slice(0, 12).map((rule, index) => {
    const kind = String(rule.kind ?? '').toUpperCase();
    if (!COMPONENT_KINDS.has(kind)) throw new Error('Existe um tipo de componente inválido.');
    if (seen.has(kind)) throw new Error('A composição possui um componente repetido.');
    seen.add(kind);
    const integrated = Boolean(rule.integrated);
    const componentProductId = integrated ? null : text(rule.componentProductId);
    return {
      kind,
      required: Boolean(rule.required),
      included: Boolean(rule.included),
      replaceable: rule.replaceable !== false,
      integrated,
      suggested: Boolean(!integrated && (rule.suggested || componentProductId)),
      componentProductId,
      sortOrder: Number.isInteger(rule.sortOrder) ? Number(rule.sortOrder) : index,
    };
  });
}

function compatibilitiesPayload(body: ProductBody) {
  if (!Array.isArray(body.compatibilities)) return [];
  return body.compatibilities.slice(0, 100).map((item) => {
    const brand = String(item.brand ?? '').trim();
    const model = String(item.model ?? '').trim();
    const version = text(item.version);
    const yearStart = optionalYear(item.yearStart);
    const yearEnd = optionalYear(item.yearEnd);
    if (!brand || !model) throw new Error('Informe marca e modelo em cada compatibilidade.');
    if (brand.length > 60 || model.length > 80 || (version && version.length > 80)) throw new Error('Uma compatibilidade possui texto muito longo.');
    if (yearStart && yearEnd && yearEnd < yearStart) throw new Error('O ano final não pode ser menor que o inicial.');
    return { brand, model, version, yearStart, yearEnd };
  });
}

function generationFileIdsPayload(body: ProductBody) {
  if (!Array.isArray(body.generationFileIds)) return [] as string[];
  return [...new Set(body.generationFileIds.map((value) => String(value ?? '').trim()).filter(Boolean))].slice(0, 100);
}

async function validateGenerationFileChoices(companyId: string, universalBrand: string | null, generationFileIds: string[]) {
  if (!generationFileIds.length) return;
  const files = await prisma.generationFile.findMany({ where: { companyId, id: { in: generationFileIds }, active: true } });
  if (files.length !== generationFileIds.length) throw new Error('Uma informação de geração vinculada não foi encontrada ou está inativa.');
  const invalid = files.find((item) => !generationPlatformMatches(universalBrand, item.platform, item.customPlatform));
  if (invalid) throw new Error(`O arquivo ${invalid.optionName} não pertence à marca ${universalBrand ?? 'desta chave'}.`);
}

function generationFilePayload(body: GenerationFileBody) {
  const platform = String(body.platform ?? '').trim().toUpperCase();
  const customPlatform = platform === 'OTHER' ? text(body.customPlatform) : null;
  const optionName = String(body.optionName ?? '').trim();
  const vehicleBrand = String(body.vehicleBrand ?? '').trim();
  const vehicleModel = String(body.vehicleModel ?? '').trim();
  const version = text(body.version);
  const yearStart = optionalYear(body.yearStart);
  const yearEnd = optionalYear(body.yearEnd);
  const frequency = upperText(body.frequency);
  const notes = text(body.notes);

  if (!GENERATION_PLATFORMS.has(platform)) throw new Error('Escolha uma marca de geração válida.');
  if (platform === 'OTHER' && !customPlatform) throw new Error('Informe o nome da outra marca.');
  if (!optionName || optionName.length > 120) throw new Error('Informe uma opção de arquivo válida.');
  if (!vehicleBrand || !vehicleModel) throw new Error('Informe marca e modelo do veículo.');
  if (vehicleBrand.length > 60 || vehicleModel.length > 80 || (version && version.length > 80)) throw new Error('Os dados do veículo estão muito longos.');
  if (yearStart && yearEnd && yearEnd < yearStart) throw new Error('O ano final não pode ser menor que o inicial.');
  if (frequency && frequency.length > 40) throw new Error('A frequência pode ter até 40 caracteres.');
  if (notes && notes.length > 1000) throw new Error('As observações podem ter até 1.000 caracteres.');

  return { platform, customPlatform, optionName, vehicleBrand, vehicleModel, version, yearStart, yearEnd, frequency, notes };
}

function parseDateBoundary(value: unknown, end = false) {
  const raw = String(value ?? '').trim();
  if (!raw) return null;
  const parsed = new Date(`${raw}T${end ? '23:59:59.999' : '00:00:00.000'}`);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function normalizedPlatformName(value: unknown) {
  return String(value ?? '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function generationPlatformMatches(brand: string | null, platform: string, customPlatform: string | null) {
  if (!brand) return true;
  const expected = normalizedPlatformName(brand);
  const actual = normalizedPlatformName(platform === 'OTHER' ? customPlatform : platform);
  if (expected === 'KEYDIY' || expected === 'KD') return actual === 'KEYDIY';
  return expected === actual;
}

async function validateComponentChoices(companyId: string, parentProductId: string, rules: ReturnType<typeof componentRulesPayload>) {
  for (const rule of rules) {
    if (!rule.componentProductId) continue;
    if (rule.componentProductId === parentProductId) throw new Error('Um produto não pode usar ele mesmo como componente.');
    const component = await prisma.product.findFirst({ where: { id: rule.componentProductId, companyId, active: true, type: 'PRODUCT' } });
    if (!component) throw new Error('Um dos componentes sugeridos não foi encontrado.');
    if (component.category !== rule.kind && component.category !== 'OTHER_COMPONENT') throw new Error(`O item ${component.name} não pertence ao tipo de componente escolhido.`);
  }
}

app.get('/health', async () => ({ success: true, data: { service: 'gestorkey-api', status: 'online', version: VERSION, timestamp: new Date().toISOString() } }));
app.get('/setup/status', async () => ({ success: true, data: { configured: (await prisma.user.count()) > 0 } }));

app.post<{ Body: { companyName?: string; name?: string; email?: string; password?: string } }>('/setup', async (request, reply) => {
  if ((await prisma.user.count()) > 0) return reply.status(409).send({ success: false, error: { message: 'O GestorKey já foi configurado.' } });
  const companyName = String(request.body?.companyName ?? '').trim();
  const name = String(request.body?.name ?? '').trim();
  const email = String(request.body?.email ?? '').trim().toLowerCase();
  const password = String(request.body?.password ?? '');
  if (!companyName || !name || !/^\S+@\S+\.\S+$/.test(email) || password.length < 6) return reply.status(400).send({ success: false, error: { message: 'Preencha todos os campos corretamente. A senha precisa ter 6 caracteres.' } });
  const passwordHash = await bcrypt.hash(password, 12);
  const company = await prisma.company.create({ data: { name: companyName, users: { create: { name, email, passwordHash } } }, include: { users: true } });
  request.log.info({ companyId: company.id, userId: company.users[0].id }, 'initial_setup_completed');
  return { success: true };
});

app.post<{ Body: { email?: string; password?: string } }>('/auth/login', async (request, reply) => {
  const email = String(request.body?.email ?? '').trim().toLowerCase();
  const password = String(request.body?.password ?? '');
  const user = await prisma.user.findUnique({ where: { email }, include: { company: true } });
  if (!user || !user.active || !(await bcrypt.compare(password, user.passwordHash))) {
    request.log.warn({ email }, 'login_failed');
    return reply.status(401).send({ success: false, error: { message: 'E-mail ou senha incorretos.' } });
  }
  const role = effectiveRole(user.email, user.role);
  const token = jwt.sign({ sub: user.id, companyId: user.companyId, role }, jwtSecret, { expiresIn: '12h' });
  request.log.info({ userId: user.id, companyId: user.companyId }, 'login_success');
  return { success: true, data: { token, user: { id: user.id, name: user.name, email: user.email, role, company: { id: user.company.id, name: user.company.name } } } };
});

app.get('/auth/me', async (request, reply) => {
  try {
    const payload = readAuth(request);
    const user = await prisma.user.findUnique({ where: { id: payload.sub }, include: { company: true } });
    if (!user?.active) throw new Error('invalid user');
    const role = effectiveRole(user.email, user.role);
    return { success: true, data: { user: { id: user.id, name: user.name, email: user.email, role, company: { id: user.company.id, name: user.company.name } } } };
  } catch { return authError(reply); }
});

app.get('/dashboard/summary', async (request, reply) => {
  try {
    const session = readAuth(request);
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const [customers, products, salesToday, revenue, stockProducts] = await Promise.all([
      prisma.customer.count({ where: { companyId: session.companyId, active: true } }),
      prisma.product.count({ where: { companyId: session.companyId, active: true } }),
      prisma.sale.count({ where: { companyId: session.companyId, status: 'COMPLETED', createdAt: { gte: start } } }),
      prisma.sale.aggregate({ where: { companyId: session.companyId, status: 'COMPLETED', createdAt: { gte: start } }, _sum: { total: true } }),
      prisma.product.findMany({ where: { companyId: session.companyId, active: true, type: 'PRODUCT' }, select: { stock: true, minimumStock: true } }),
    ]);
    const lowStock = stockProducts.filter((product) => product.minimumStock > 0 && product.stock <= product.minimumStock).length;
    return { success: true, data: { customers, products, salesToday, revenueToday: revenue._sum.total ?? 0, lowStock } };
  } catch { return authError(reply); }
});

app.get<{ Querystring: { search?: string; status?: string } }>('/customers', async (request, reply) => {
  try {
    const session = readAuth(request);
    const search = String(request.query.search ?? '').trim();
    const searchDigits = onlyDigits(search);
    const status = String(request.query.status ?? 'active');
    const where = {
      companyId: session.companyId,
      ...(status === 'all' ? {} : { active: status !== 'inactive' }),
      ...(search ? { OR: [{ name: { contains: search } }, { phone: { contains: searchDigits || search } }, { email: { contains: search } }, { document: { contains: searchDigits || search } }] } : {}),
    };
    const [items, total, active, inactive] = await Promise.all([
      prisma.customer.findMany({ where, orderBy: [{ active: 'desc' }, { name: 'asc' }], take: 500 }),
      prisma.customer.count({ where: { companyId: session.companyId } }),
      prisma.customer.count({ where: { companyId: session.companyId, active: true } }),
      prisma.customer.count({ where: { companyId: session.companyId, active: false } }),
    ]);
    return { success: true, data: { items, summary: { total, active, inactive } } };
  } catch { return authError(reply); }
});

app.post<{ Body: CustomerBody }>('/customers', async (request, reply) => {
  try {
    const session = readAuth(request); const payload = customerPayload(request.body ?? {});
    if (payload.document) {
      const duplicate = await prisma.customer.findFirst({ where: { companyId: session.companyId, document: payload.document } });
      if (duplicate) return reply.status(409).send({ success: false, error: { message: 'Já existe um cliente com este CPF/CNPJ.' } });
    }
    const item = await prisma.customer.create({ data: { ...payload, companyId: session.companyId } });
    request.log.info({ customerId: item.id }, 'customer_created');
    return reply.status(201).send({ success: true, data: { item } });
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.put<{ Params: { id: string }; Body: CustomerBody }>('/customers/:id', async (request, reply) => {
  try {
    const session = readAuth(request); const existing = await prisma.customer.findFirst({ where: { id: request.params.id, companyId: session.companyId } });
    if (!existing) return reply.status(404).send({ success: false, error: { message: 'Cliente não encontrado.' } });
    const payload = customerPayload(request.body ?? {});
    if (payload.document) {
      const duplicate = await prisma.customer.findFirst({ where: { companyId: session.companyId, document: payload.document, NOT: { id: existing.id } } });
      if (duplicate) return reply.status(409).send({ success: false, error: { message: 'Já existe um cliente com este CPF/CNPJ.' } });
    }
    const item = await prisma.customer.update({ where: { id: existing.id }, data: payload });
    request.log.info({ customerId: item.id }, 'customer_updated');
    return { success: true, data: { item } };
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.patch<{ Params: { id: string }; Body: { active?: boolean } }>('/customers/:id/status', async (request, reply) => {
  try {
    const session = readAuth(request); const existing = await prisma.customer.findFirst({ where: { id: request.params.id, companyId: session.companyId } });
    if (!existing) return reply.status(404).send({ success: false, error: { message: 'Cliente não encontrado.' } });
    const item = await prisma.customer.update({ where: { id: existing.id }, data: { active: Boolean(request.body.active) } });
    request.log.info({ customerId: item.id, active: item.active }, 'customer_status_changed');
    return { success: true, data: { item } };
  } catch { return authError(reply); }
});

app.get<{ Querystring: { search?: string; type?: string; status?: string; category?: string } }>('/products', async (request, reply) => {
  try {
    const session = readAuth(request);
    const search = String(request.query.search ?? '').trim();
    const type = String(request.query.type ?? 'ALL').toUpperCase();
    const category = String(request.query.category ?? 'ALL').toUpperCase();
    const status = String(request.query.status ?? 'active');
    const where = {
      companyId: session.companyId,
      ...(status === 'all' ? {} : { active: status !== 'inactive' }),
      ...(type === 'ALL' ? {} : { type }),
      ...(category === 'ALL' ? {} : { category }),
      ...(search ? { OR: [{ name: { contains: search } }, { sku: { contains: search } }, { barcode: { contains: search } }, { description: { contains: search } }, { moreInfo: { contains: search } }, { universalBrand: { contains: search } }, { manufacturer: { contains: search } }, { compatibilities: { some: { OR: [{ brand: { contains: search } }, { model: { contains: search } }, { version: { contains: search } }] } } }] } : {}),
    };
    const [items, total, products, services, inactive, intelligent] = await Promise.all([
      prisma.product.findMany({ where, include: productRelations, orderBy: [{ active: 'desc' }, { name: 'asc' }], take: 500 }),
      prisma.product.count({ where: { companyId: session.companyId } }),
      prisma.product.count({ where: { companyId: session.companyId, active: true, type: 'PRODUCT' } }),
      prisma.product.count({ where: { companyId: session.companyId, active: true, type: 'SERVICE' } }),
      prisma.product.count({ where: { companyId: session.companyId, active: false } }),
      prisma.product.count({ where: { companyId: session.companyId, active: true, componentRules: { some: {} } } }),
    ]);
    return { success: true, data: { items, summary: { total, products, services, inactive, intelligent } } };
  } catch { return authError(reply); }
});

app.post<{ Body: ProductBody }>('/products', async (request, reply) => {
  try {
    const session = readAuth(request);
    const payload = productPayload(request.body ?? {});
    const rules = payload.type === 'PRODUCT' ? componentRulesPayload(request.body ?? {}) : [];
    const compatibilities = payload.type === 'PRODUCT' ? compatibilitiesPayload(request.body ?? {}) : [];
    const generationFileIds = payload.type === 'PRODUCT' && payload.requiresGeneration ? generationFileIdsPayload(request.body ?? {}) : [];
    if (payload.sku) {
      const duplicate = await prisma.product.findFirst({ where: { companyId: session.companyId, sku: payload.sku } });
      if (duplicate) return reply.status(409).send({ success: false, error: { message: 'Já existe um item com este código.' } });
    }
    if (payload.barcode) {
      const duplicateBarcode = await prisma.product.findFirst({ where: { companyId: session.companyId, barcode: payload.barcode } });
      if (duplicateBarcode) return reply.status(409).send({ success: false, error: { message: 'Já existe um item com este código de barras.' } });
    }
    if (payload.sourceCatalogId) {
      const source = await prisma.generalCatalogProduct.findFirst({ where: { id: payload.sourceCatalogId, active: true } });
      if (!source) return reply.status(400).send({ success: false, error: { message: 'Este item não está mais disponível no Catálogo Geral.' } });
      const alreadyAdded = await prisma.product.findFirst({ where: { companyId: session.companyId, sourceCatalogId: payload.sourceCatalogId } });
      if (alreadyAdded) return reply.status(409).send({ success: false, error: { message: 'Este produto já foi adicionado à sua loja.' } });
    }
    await validateComponentChoices(session.companyId, '', rules);
    await validateGenerationFileChoices(session.companyId, payload.universalBrand, generationFileIds);
    const item = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({ data: { ...payload, companyId: session.companyId } });
      for (const rule of rules) await tx.productComponent.create({ data: { ...rule, companyId: session.companyId, parentProductId: created.id } });
      for (const compatibility of compatibilities) await tx.productCompatibility.create({ data: { ...compatibility, companyId: session.companyId, productId: created.id } });
      const resolvedGenerationFileIds = [...generationFileIds];
      if (payload.sourceCatalogId && payload.requiresGeneration && resolvedGenerationFileIds.length === 0) {
        const source = await tx.generalCatalogProduct.findUnique({ where: { id: payload.sourceCatalogId } });
        const sourceFiles = safeJsonArray(source?.generationFilesJson) as GenerationFileBody[];
        for (const sourceFile of sourceFiles) {
          const filePayload = generationFilePayload(sourceFile);
          let localFile = await tx.generationFile.findFirst({ where: {
            companyId: session.companyId,
            platform: filePayload.platform,
            customPlatform: filePayload.customPlatform,
            optionName: filePayload.optionName,
            vehicleBrand: filePayload.vehicleBrand,
            vehicleModel: filePayload.vehicleModel,
            yearStart: filePayload.yearStart,
            yearEnd: filePayload.yearEnd,
          } });
          if (!localFile) localFile = await tx.generationFile.create({ data: { ...filePayload, companyId: session.companyId } });
          resolvedGenerationFileIds.push(localFile.id);
        }
      }
      for (const [sortOrder, generationFileId] of [...new Set(resolvedGenerationFileIds)].entries()) await tx.productGenerationFile.create({ data: { companyId: session.companyId, productId: created.id, generationFileId, sortOrder } });
      if (created.type === 'PRODUCT' && created.stock > 0) await tx.stockMovement.create({ data: { type: 'INITIAL', change: created.stock, balanceAfter: created.stock, reason: 'Estoque inicial', companyId: session.companyId, productId: created.id, createdById: session.sub } });
      return tx.product.findUniqueOrThrow({ where: { id: created.id }, include: productRelations });
    });
    request.log.info({ productId: item.id, type: item.type, category: item.category, smart: item.componentRules.length > 0 }, 'product_created');
    return reply.status(201).send({ success: true, data: { item } });
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.put<{ Params: { id: string }; Body: ProductBody }>('/products/:id', async (request, reply) => {
  try {
    const session = readAuth(request);
    const existing = await prisma.product.findFirst({ where: { id: request.params.id, companyId: session.companyId } });
    if (!existing) return reply.status(404).send({ success: false, error: { message: 'Item não encontrado.' } });
    const payload = productPayload(request.body ?? {}, true);
    const rules = payload.type === 'PRODUCT' ? componentRulesPayload(request.body ?? {}) : [];
    const compatibilities = payload.type === 'PRODUCT' ? compatibilitiesPayload(request.body ?? {}) : [];
    const generationFileIds = payload.type === 'PRODUCT' && payload.requiresGeneration ? generationFileIdsPayload(request.body ?? {}) : [];
    if (payload.sku) {
      const duplicate = await prisma.product.findFirst({ where: { companyId: session.companyId, sku: payload.sku, NOT: { id: existing.id } } });
      if (duplicate) return reply.status(409).send({ success: false, error: { message: 'Já existe um item com este código.' } });
    }
    if (payload.barcode) {
      const duplicateBarcode = await prisma.product.findFirst({ where: { companyId: session.companyId, barcode: payload.barcode, NOT: { id: existing.id } } });
      if (duplicateBarcode) return reply.status(409).send({ success: false, error: { message: 'Já existe um item com este código de barras.' } });
    }
    if (payload.sourceCatalogId) {
      const source = await prisma.generalCatalogProduct.findFirst({ where: { id: payload.sourceCatalogId, active: true } });
      if (!source) return reply.status(400).send({ success: false, error: { message: 'O produto de origem não está mais disponível no Catálogo Geral.' } });
      const alreadyAdded = await prisma.product.findFirst({ where: { companyId: session.companyId, sourceCatalogId: payload.sourceCatalogId, NOT: { id: existing.id } } });
      if (alreadyAdded) return reply.status(409).send({ success: false, error: { message: 'Este produto do Catálogo Geral já existe na sua loja.' } });
    }
    await validateComponentChoices(session.companyId, existing.id, rules);
    await validateGenerationFileChoices(session.companyId, payload.universalBrand, generationFileIds);
    const item = await prisma.$transaction(async (tx) => {
      let updated = await tx.product.update({ where: { id: existing.id }, data: payload });
      await tx.productComponent.deleteMany({ where: { parentProductId: existing.id, companyId: session.companyId } });
      await tx.productCompatibility.deleteMany({ where: { productId: existing.id, companyId: session.companyId } });
      await tx.productGenerationFile.deleteMany({ where: { productId: existing.id, companyId: session.companyId } });
      for (const rule of rules) await tx.productComponent.create({ data: { ...rule, companyId: session.companyId, parentProductId: existing.id } });
      for (const compatibility of compatibilities) await tx.productCompatibility.create({ data: { ...compatibility, companyId: session.companyId, productId: existing.id } });
      for (const [sortOrder, generationFileId] of generationFileIds.entries()) await tx.productGenerationFile.create({ data: { companyId: session.companyId, productId: existing.id, generationFileId, sortOrder } });
      if (existing.type === 'PRODUCT' && updated.type === 'SERVICE' && existing.stock !== 0) {
        updated = await tx.product.update({ where: { id: existing.id }, data: { stock: 0, minimumStock: 0 } });
        await tx.stockMovement.create({ data: { type: 'SET', change: -existing.stock, balanceAfter: 0, reason: 'Item convertido em serviço', companyId: session.companyId, productId: existing.id, createdById: session.sub } });
      }
      return tx.product.findUniqueOrThrow({ where: { id: existing.id }, include: productRelations });
    });
    request.log.info({ productId: item.id, category: item.category, smart: item.componentRules.length > 0 }, 'product_updated');
    return { success: true, data: { item } };
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.patch<{ Params: { id: string }; Body: { active?: boolean } }>('/products/:id/status', async (request, reply) => {
  try {
    const session = readAuth(request); const existing = await prisma.product.findFirst({ where: { id: request.params.id, companyId: session.companyId } });
    if (!existing) return reply.status(404).send({ success: false, error: { message: 'Item não encontrado.' } });
    const item = await prisma.product.update({ where: { id: existing.id }, data: { active: Boolean(request.body.active) } });
    request.log.info({ productId: item.id, active: item.active }, 'product_status_changed');
    return { success: true, data: { item } };
  } catch { return authError(reply); }
});


app.post<{ Body: { ids?: string[]; action?: string } }>('/products/bulk', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!canManageStock(session.role)) return forbidden(reply, 'Seu usuário não pode executar ações em massa nos produtos.');
    const ids = [...new Set((request.body.ids ?? []).map((id) => String(id).trim()).filter(Boolean))].slice(0, 500);
    const action = String(request.body.action ?? '').toLowerCase();
    if (!ids.length) return reply.status(400).send({ success: false, error: { message: 'Selecione pelo menos um item.' } });
    const existing = await prisma.product.findMany({ where: { companyId: session.companyId, id: { in: ids } }, select: { id: true } });
    const validIds = existing.map((item) => item.id);
    if (!validIds.length) return reply.status(404).send({ success: false, error: { message: 'Nenhum item válido foi encontrado.' } });
    if (action === 'activate' || action === 'deactivate') {
      const result = await prisma.product.updateMany({ where: { companyId: session.companyId, id: { in: validIds } }, data: { active: action === 'activate' } });
      request.log.info({ action, count: result.count }, 'products_bulk_status');
      return { success: true, data: { updated: result.count } };
    }
    if (action === 'delete') {
      const result = await prisma.$transaction(async (tx) => {
        let deleted = 0;
        let archived = 0;
        for (const id of validIds) {
          const [saleCount, usedAsComponentCount] = await Promise.all([
            tx.saleItem.count({ where: { companyId: session.companyId, productId: id } }),
            tx.productComponent.count({ where: { companyId: session.companyId, componentProductId: id } }),
          ]);
          if (saleCount > 0 || usedAsComponentCount > 0) {
            await tx.product.update({ where: { id }, data: { active: false } });
            archived += 1;
          } else {
            await tx.product.delete({ where: { id } });
            deleted += 1;
          }
        }
        return { deleted, archived };
      });
      request.log.info(result, 'products_bulk_deleted_or_archived');
      return { success: true, data: result };
    }
    return reply.status(400).send({ success: false, error: { message: 'Ação em massa inválida.' } });
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});


app.get<{ Querystring: { limit?: string } }>('/products/top-selling', async (request, reply) => {
  try {
    const session = readAuth(request);
    const requestedLimit = Number(request.query.limit ?? 10);
    const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 20) : 10;
    const grouped = await prisma.saleItem.groupBy({
      by: ['productId'],
      where: { companyId: session.companyId, productId: { not: null } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: limit,
    });
    const ids = grouped.map((item) => item.productId).filter((id): id is string => Boolean(id));
    if (!ids.length) return { success: true, data: { items: [] } };
    const products = await prisma.product.findMany({
      where: { companyId: session.companyId, id: { in: ids }, active: true },
      include: productRelations,
    });
    const productMap = new Map(products.map((item) => [item.id, item]));
    const items = grouped.flatMap((group) => {
      if (!group.productId) return [];
      const product = productMap.get(group.productId);
      return product ? [{ ...product, soldQuantity: group._sum.quantity ?? 0 }] : [];
    });
    return { success: true, data: { items } };
  } catch { return authError(reply); }
});


function generalCatalogDataFromProduct(product: any, serializedComponents: any[]) {
  return {
    name: product.name,
    sku: product.sku,
    imageData: product.imageData,
    manufacturer: product.manufacturer,
    type: product.type,
    category: product.category,
    description: product.description,
    moreInfo: product.moreInfo,
    unit: product.unit,
    suggestedSalePrice: product.salePrice,
    frequency: product.frequency,
    emergencyBladeIncluded: product.emergencyBladeIncluded,
    buttonFunctions: product.buttonFunctions,
    factoryCodes: product.factoryCodes,
    transponderId: product.transponderId,
    transponderPcf: product.transponderPcf,
    transponderReference: product.transponderReference,
    requiresGeneration: product.requiresGeneration,
    universalBrand: product.universalBrand,
    componentsJson: serializedComponents.length ? JSON.stringify(serializedComponents) : null,
    compatibilitiesJson: product.compatibilities.length ? JSON.stringify(product.compatibilities.map((item: any) => ({
      brand: item.brand,
      model: item.model,
      version: item.version,
      yearStart: item.yearStart,
      yearEnd: item.yearEnd,
    }))) : null,
    generationFilesJson: product.generationFiles.length ? JSON.stringify(product.generationFiles.map((link: any) => ({
      platform: link.generationFile.platform,
      customPlatform: link.generationFile.customPlatform,
      optionName: link.generationFile.optionName,
      vehicleBrand: link.generationFile.vehicleBrand,
      vehicleModel: link.generationFile.vehicleModel,
      version: link.generationFile.version,
      yearStart: link.generationFile.yearStart,
      yearEnd: link.generationFile.yearEnd,
      frequency: link.generationFile.frequency,
      notes: link.generationFile.notes,
    }))) : null,
    active: true,
    sourceProductId: product.id,
  };
}

async function publishLocalProductToGeneralCatalog(companyId: string, productId: string, visited = new Set<string>()): Promise<any> {
  if (visited.has(productId)) {
    const existing = await prisma.generalCatalogProduct.findUnique({ where: { sourceProductId: productId } });
    if (existing) return existing;
    throw new Error('Foi encontrado um ciclo inválido na composição do produto.');
  }
  visited.add(productId);
  const product = await prisma.product.findFirst({ where: { id: productId, companyId, type: 'PRODUCT' }, include: productRelations });
  if (!product) throw new Error('Produto da loja não encontrado.');
  const serializedComponents = [] as any[];
  for (const rule of product.componentRules) {
    let catalogComponent: any = null;
    if (!rule.integrated && rule.componentProductId) catalogComponent = await publishLocalProductToGeneralCatalog(companyId, rule.componentProductId, new Set(visited));
    serializedComponents.push({
      kind: rule.kind,
      required: rule.required,
      included: rule.included,
      replaceable: rule.replaceable,
      integrated: rule.integrated,
      suggested: rule.suggested,
      sortOrder: rule.sortOrder,
      catalogComponentId: catalogComponent?.id ?? null,
      componentName: rule.componentProduct?.name ?? null,
      componentCategory: rule.componentProduct?.category ?? rule.kind,
    });
  }
  const data = generalCatalogDataFromProduct(product, serializedComponents);
  const existing = await prisma.generalCatalogProduct.findUnique({ where: { sourceProductId: product.id } });
  return existing
    ? prisma.generalCatalogProduct.update({ where: { id: existing.id }, data })
    : prisma.generalCatalogProduct.create({ data });
}


function demoStockForCategory(category: string) {
  if (['BLADE', 'TRANSPONDER', 'BATTERY', 'LOGO', 'SHELL', 'REMOTE_MODULE', 'OTHER_COMPONENT'].includes(category)) return 20;
  if (['GENERAL', 'RESIDENTIAL_KEY', 'REMOTE_CONTROL'].includes(category)) return 10;
  return 5;
}

async function importGeneralCatalogProductToDemo(companyId: string, userId: string, catalogId: string, visited = new Set<string>()): Promise<{ item: any; created: boolean }> {
  const existing = await prisma.product.findFirst({ where: { companyId, sourceCatalogId: catalogId }, include: productRelations });
  if (existing) return { item: existing, created: false };
  if (visited.has(catalogId)) throw new Error('Foi encontrado um ciclo inválido na composição da Base Geral.');
  visited.add(catalogId);
  const source = await prisma.generalCatalogProduct.findFirst({ where: { id: catalogId, active: true } });
  if (!source) throw new Error('Um produto necessário não está mais disponível na Base Geral.');

  const sourceRules = safeJsonArray(source.componentsJson) as any[];
  const resolvedRules: any[] = [];
  for (const [index, rule] of sourceRules.entries()) {
    let componentProductId: string | null = null;
    if (!Boolean(rule.integrated) && rule.catalogComponentId) {
      const imported = await importGeneralCatalogProductToDemo(companyId, userId, String(rule.catalogComponentId), new Set(visited));
      componentProductId = imported.item.id;
    }
    resolvedRules.push({
      kind: String(rule.kind ?? '').toUpperCase(),
      required: Boolean(rule.required),
      included: Boolean(rule.included),
      replaceable: rule.replaceable !== false,
      integrated: Boolean(rule.integrated),
      suggested: Boolean(!rule.integrated && componentProductId),
      sortOrder: Number.isInteger(rule.sortOrder) ? Number(rule.sortOrder) : index,
      componentProductId,
    });
  }

  let sku = source.sku;
  if (sku) {
    const duplicate = await prisma.product.findFirst({ where: { companyId, sku } });
    if (duplicate) sku = null;
  }
  const stock = demoStockForCategory(source.category);
  const minimumStock = Math.max(1, Math.min(5, Math.floor(stock / 4)));
  const compatibilities = safeJsonArray(source.compatibilitiesJson) as any[];
  const generationFiles = safeJsonArray(source.generationFilesJson) as GenerationFileBody[];

  const item = await prisma.$transaction(async (tx) => {
    const created = await tx.product.create({ data: {
      name: source.name,
      sku,
      barcode: null,
      imageData: source.imageData,
      manufacturer: source.manufacturer,
      type: 'PRODUCT',
      category: source.category,
      description: source.description,
      moreInfo: source.moreInfo,
      unit: source.unit,
      costPrice: 0,
      salePrice: source.suggestedSalePrice,
      stock,
      minimumStock,
      frequency: source.frequency,
      emergencyBladeIncluded: source.emergencyBladeIncluded,
      buttonFunctions: source.buttonFunctions,
      factoryCodes: source.factoryCodes,
      transponderId: source.transponderId,
      transponderPcf: source.transponderPcf,
      transponderReference: source.transponderReference,
      requiresGeneration: source.requiresGeneration,
      universalBrand: source.universalBrand,
      active: true,
      companyId,
      sourceCatalogId: source.id,
    } });
    for (const rule of resolvedRules) {
      if (!COMPONENT_KINDS.has(rule.kind)) continue;
      await tx.productComponent.create({ data: { ...rule, companyId, parentProductId: created.id } });
    }
    for (const compatibility of compatibilities.slice(0, 100)) {
      const brand = String(compatibility.brand ?? '').trim();
      const model = String(compatibility.model ?? '').trim();
      if (!brand || !model) continue;
      await tx.productCompatibility.create({ data: {
        brand,
        model,
        version: text(compatibility.version),
        yearStart: compatibility.yearStart ? Number(compatibility.yearStart) : null,
        yearEnd: compatibility.yearEnd ? Number(compatibility.yearEnd) : null,
        companyId,
        productId: created.id,
      } });
    }
    for (const [sortOrder, sourceFile] of generationFiles.entries()) {
      const payload = generationFilePayload(sourceFile);
      let localFile = await tx.generationFile.findFirst({ where: {
        companyId,
        platform: payload.platform,
        customPlatform: payload.customPlatform,
        optionName: payload.optionName,
        vehicleBrand: payload.vehicleBrand,
        vehicleModel: payload.vehicleModel,
        yearStart: payload.yearStart,
        yearEnd: payload.yearEnd,
      } });
      if (!localFile) localFile = await tx.generationFile.create({ data: { ...payload, companyId } });
      await tx.productGenerationFile.create({ data: { companyId, productId: created.id, generationFileId: localFile.id, sortOrder } });
    }
    await tx.stockMovement.create({ data: { type: 'INITIAL', change: stock, balanceAfter: stock, reason: 'Carga automática da Loja Demo', companyId, productId: created.id, createdById: userId } });
    return tx.product.findUniqueOrThrow({ where: { id: created.id }, include: productRelations });
  });
  return { item, created: true };
}

async function deleteGeneralCatalogProducts(ids: string[]) {
  const uniqueIds = [...new Set(ids.map((id) => String(id ?? '').trim()).filter(Boolean))].slice(0, 1000);
  if (!uniqueIds.length) return { deleted: 0, unlinkedStoreProducts: 0, updatedCompositions: 0 };
  const existing = await prisma.generalCatalogProduct.findMany({ where: { id: { in: uniqueIds } }, select: { id: true } });
  const existingIds = new Set(existing.map((item) => item.id));
  if (!existingIds.size) return { deleted: 0, unlinkedStoreProducts: 0, updatedCompositions: 0 };

  const parents = await prisma.generalCatalogProduct.findMany({
    where: { componentsJson: { not: null }, NOT: { id: { in: [...existingIds] } } },
    select: { id: true, componentsJson: true },
  });
  const compositionUpdates: Array<{ id: string; componentsJson: string | null }> = [];
  for (const parent of parents) {
    const rules = safeJsonArray(parent.componentsJson) as any[];
    let changed = false;
    const nextRules = rules.map((rule) => {
      if (rule.catalogComponentId && existingIds.has(String(rule.catalogComponentId))) {
        changed = true;
        return { ...rule, catalogComponentId: null, suggested: false };
      }
      return rule;
    });
    if (changed) compositionUpdates.push({ id: parent.id, componentsJson: nextRules.length ? JSON.stringify(nextRules) : null });
  }

  return prisma.$transaction(async (tx) => {
    const unlinked = await tx.product.updateMany({ where: { sourceCatalogId: { in: [...existingIds] } }, data: { sourceCatalogId: null } });
    for (const update of compositionUpdates) await tx.generalCatalogProduct.update({ where: { id: update.id }, data: { componentsJson: update.componentsJson } });
    const deleted = await tx.generalCatalogProduct.deleteMany({ where: { id: { in: [...existingIds] } } });
    return { deleted: deleted.count, unlinkedStoreProducts: unlinked.count, updatedCompositions: compositionUpdates.length };
  });
}

app.get<{ Querystring: { search?: string; category?: string } }>('/general-catalog', async (request, reply) => {
  try {
    const session = readAuth(request);
    const search = String(request.query.search ?? '').trim();
    const category = String(request.query.category ?? 'ALL').trim().toUpperCase();
    const items = await prisma.generalCatalogProduct.findMany({
      where: {
        active: true,
        ...(category === 'ALL' ? {} : { category }),
        ...(search ? { OR: [
          { name: { contains: search } },
          { manufacturer: { contains: search } },
          { sku: { contains: search } },
          { description: { contains: search } },
          { moreInfo: { contains: search } },
          { frequency: { contains: search } },
          { universalBrand: { contains: search } },
          { compatibilitiesJson: { contains: search } },
        ] } : {}),
      },
      orderBy: [{ category: 'asc' }, { name: 'asc' }],
      take: 500,
    });
    const sourceIds = items.map((item) => item.id);
    const added = sourceIds.length ? await prisma.product.findMany({
      where: { companyId: session.companyId, sourceCatalogId: { in: sourceIds } },
      select: { sourceCatalogId: true, id: true },
    }) : [];
    const addedMap = new Map(added.filter((item) => item.sourceCatalogId).map((item) => [item.sourceCatalogId as string, item.id]));
    return { success: true, data: { items: items.map((item) => ({
      ...item,
      componentRules: safeJsonArray(item.componentsJson),
      compatibilities: safeJsonArray(item.compatibilitiesJson),
      generationFiles: safeJsonArray(item.generationFilesJson),
      addedToStore: addedMap.has(item.id),
      localProductId: addedMap.get(item.id) ?? null,
    })) } };
  } catch { return authError(reply); }
});

app.get<{ Querystring: { search?: string; status?: string } }>('/admin/general-catalog', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas a administração GestorKey pode acessar a Base Geral de Produtos.');
    const search = String(request.query.search ?? '').trim();
    const status = String(request.query.status ?? 'all').trim();
    const items = await prisma.generalCatalogProduct.findMany({
      where: {
        ...(status === 'all' ? {} : { active: status !== 'inactive' }),
        ...(search ? { OR: [{ name: { contains: search } }, { manufacturer: { contains: search } }, { category: { contains: search } }] } : {}),
      },
      orderBy: [{ active: 'desc' }, { category: 'asc' }, { name: 'asc' }],
      take: 1000,
    });
    return { success: true, data: { items: items.map((item) => ({
      ...item,
      componentRules: safeJsonArray(item.componentsJson),
      compatibilities: safeJsonArray(item.compatibilitiesJson),
      generationFiles: safeJsonArray(item.generationFilesJson),
    })) } };
  } catch { return authError(reply); }
});

app.post<{ Params: { productId: string } }>('/admin/general-catalog/publish/:productId', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas a administração GestorKey pode publicar produtos na base.');
    const existing = await prisma.generalCatalogProduct.findUnique({ where: { sourceProductId: request.params.productId } });
    const item = await publishLocalProductToGeneralCatalog(session.companyId, request.params.productId);
    request.log.info({ catalogProductId: item.id, sourceProductId: request.params.productId }, existing ? 'general_catalog_updated' : 'general_catalog_published');
    return reply.status(existing ? 200 : 201).send({ success: true, data: { item, updated: Boolean(existing) } });
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.patch<{ Params: { id: string }; Body: { active?: boolean } }>('/admin/general-catalog/:id/status', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas a administração GestorKey pode alterar a base.');
    const existing = await prisma.generalCatalogProduct.findUnique({ where: { id: request.params.id } });
    if (!existing) return reply.status(404).send({ success: false, error: { message: 'Produto da base não encontrado.' } });
    const item = await prisma.generalCatalogProduct.update({ where: { id: existing.id }, data: { active: Boolean(request.body.active) } });
    return { success: true, data: { item } };
  } catch { return authError(reply); }
});


app.post<{ Body: { ids?: string[]; action?: string } }>('/admin/general-catalog/bulk', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas a administração GestorKey pode alterar a Base Geral.');
    const ids = Array.isArray(request.body.ids) ? [...new Set(request.body.ids.map((id) => String(id ?? '').trim()).filter(Boolean))].slice(0, 1000) : [];
    const action = String(request.body.action ?? '').trim().toLowerCase();
    if (!ids.length) return reply.status(400).send({ success: false, error: { message: 'Selecione pelo menos um produto.' } });
    if (action === 'activate' || action === 'deactivate') {
      const result = await prisma.generalCatalogProduct.updateMany({ where: { id: { in: ids } }, data: { active: action === 'activate' } });
      request.log.info({ action, count: result.count }, 'general_catalog_bulk_status');
      return { success: true, data: { updated: result.count } };
    }
    if (action === 'delete') {
      const result = await deleteGeneralCatalogProducts(ids);
      request.log.info(result, 'general_catalog_bulk_deleted');
      return { success: true, data: result };
    }
    return reply.status(400).send({ success: false, error: { message: 'Ação em massa inválida.' } });
  } catch { return authError(reply); }
});

app.delete<{ Params: { id: string } }>('/admin/general-catalog/:id', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas a administração GestorKey pode excluir produtos da Base Geral.');
    const result = await deleteGeneralCatalogProducts([request.params.id]);
    if (!result.deleted) return reply.status(404).send({ success: false, error: { message: 'Produto da Base Geral não encontrado.' } });
    request.log.info(result, 'general_catalog_deleted');
    return { success: true, data: result };
  } catch { return authError(reply); }
});

app.post('/admin/demo/prepare', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas a administração GestorKey pode preparar a Loja Demo.');
    await prisma.company.update({ where: { id: session.companyId }, data: { name: 'Loja Demo GestorKey' } });

    let customer = await prisma.customer.findFirst({ where: { companyId: session.companyId, email: 'cliente.demo@gestorkey.local' } });
    if (!customer) customer = await prisma.customer.create({ data: { companyId: session.companyId, name: 'Cliente Demonstração', phone: '35999999999', email: 'cliente.demo@gestorkey.local', notes: 'Cadastro temporário para testes do GestorKey.' } });

    let service = await prisma.product.findFirst({ where: { companyId: session.companyId, sku: 'DEMO-SERV-001' } });
    if (!service) service = await prisma.product.create({ data: { companyId: session.companyId, name: 'Programação de chave — Demo', sku: 'DEMO-SERV-001', type: 'SERVICE', category: 'GENERAL', unit: 'SV', costPrice: 0, salePrice: 120, stock: 0, minimumStock: 0, description: 'Serviço temporário para validar vendas e pedidos.' } });

    const baseItems = await prisma.generalCatalogProduct.findMany({ where: { active: true }, select: { id: true }, orderBy: { createdAt: 'asc' } });
    let imported = 0;
    const warnings: string[] = [];
    for (const baseItem of baseItems) {
      try {
        const result = await importGeneralCatalogProductToDemo(session.companyId, session.sub, baseItem.id);
        if (result.created) imported += 1;
      } catch (error) {
        warnings.push(error instanceof Error ? error.message : 'Falha ao importar um produto da base.');
      }
    }

    const importedProducts = await prisma.product.findMany({ where: { companyId: session.companyId, sourceCatalogId: { not: null }, active: true, type: 'PRODUCT' } });
    let restocked = 0;
    for (const product of importedProducts) {
      if (product.stock > 0) continue;
      const quantity = demoStockForCategory(product.category);
      const updated = await prisma.product.update({ where: { id: product.id }, data: { stock: quantity, minimumStock: Math.max(1, Math.floor(quantity / 4)) } });
      await prisma.stockMovement.create({ data: { type: 'IN', change: quantity, balanceAfter: updated.stock, reason: 'Reposição automática da Loja Demo', companyId: session.companyId, productId: product.id, createdById: session.sub } });
      restocked += 1;
    }

    const saleCount = await prisma.sale.count({ where: { companyId: session.companyId } });
    let sampleSaleCreated = false;
    if (saleCount === 0) {
      await prisma.$transaction(async (tx) => {
        const sale = await tx.sale.create({ data: { companyId: session.companyId, customerId: customer!.id, paymentMethod: 'PIX', createdById: session.sub, subtotal: service!.salePrice, total: service!.salePrice } });
        await tx.saleItem.create({ data: { companyId: session.companyId, saleId: sale.id, productId: service!.id, productName: service!.name, quantity: 1, originalUnitPrice: service!.salePrice, unitPrice: service!.salePrice, total: service!.salePrice, priceOverridden: false } });
      });
      sampleSaleCreated = true;
    }

    const localTechnicalCount = await prisma.technicalRecord.count({ where: { companyId: session.companyId, source: 'LOCAL' } });
    if (localTechnicalCount === 0) await prisma.technicalRecord.create({ data: { source: 'LOCAL', companyId: session.companyId, createdById: session.sub, vehicleBrand: 'Chevrolet', vehicleModel: 'Cruze', version: 'Exemplo da Loja Demo', yearStart: 2013, yearEnd: 2019, systemName: 'Demonstração', blade: 'HU100', transponder: 'ID46 / PCF7937', battery: 'CR2032', frequency: '433 MHz', lishiTool: 'HU100', generationFile: '2011–2014 CRUZE', passwordRequirement: 'Sim', notes: 'Registro temporário para validar a Consulta Técnica.' } });

    request.log.info({ imported, restocked, sampleSaleCreated, warnings: warnings.length }, 'demo_store_prepared');
    return { success: true, data: { companyName: 'Loja Demo GestorKey', baseProducts: baseItems.length, imported, restocked, sampleSaleCreated, warnings: [...new Set(warnings)].slice(0, 5) } };
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.get('/admin/demo/diagnostic', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas a administração GestorKey pode executar o diagnóstico.');
    const [company, products, baseItems, customers, sales, technicalRecords] = await Promise.all([
      prisma.company.findUnique({ where: { id: session.companyId } }),
      prisma.product.findMany({ where: { companyId: session.companyId }, select: { id: true, name: true, sku: true, barcode: true, stock: true, sourceCatalogId: true, active: true } }),
      prisma.generalCatalogProduct.findMany({ select: { id: true, name: true, componentsJson: true, active: true } }),
      prisma.customer.count({ where: { companyId: session.companyId, active: true } }),
      prisma.sale.count({ where: { companyId: session.companyId } }),
      prisma.technicalRecord.count({ where: { active: true, OR: [{ source: 'BASE', companyId: null }, { source: 'LOCAL', companyId: session.companyId }] } }),
    ]);
    const catalogIds = new Set(baseItems.map((item) => item.id));
    const brokenDependencies: string[] = [];
    for (const item of baseItems) {
      for (const rule of safeJsonArray(item.componentsJson) as any[]) {
        if (rule.catalogComponentId && !catalogIds.has(String(rule.catalogComponentId))) brokenDependencies.push(`${item.name}: ${rule.componentName ?? rule.kind}`);
      }
    }
    const duplicated = (values: Array<string | null>) => {
      const seen = new Set<string>();
      const duplicates = new Set<string>();
      for (const value of values) {
        const normalized = String(value ?? '').trim().toLowerCase();
        if (!normalized) continue;
        if (seen.has(normalized)) duplicates.add(normalized); else seen.add(normalized);
      }
      return duplicates.size;
    };
    const negativeStock = products.filter((item) => item.stock < 0).length;
    const imported = products.filter((item) => item.sourceCatalogId).length;
    const checks = [
      { key: 'api', label: 'Servidor e autenticação', ok: true, detail: 'API respondeu e sua conta administrativa foi validada.' },
      { key: 'company', label: 'Loja Demo', ok: Boolean(company?.name.toLowerCase().includes('demo')), detail: company?.name ?? 'Empresa não encontrada.' },
      { key: 'catalog', label: 'Base Geral', ok: baseItems.some((item) => item.active), detail: `${baseItems.filter((item) => item.active).length} produto(s) visível(is) na base.` },
      { key: 'imports', label: 'Base sincronizada com a loja', ok: !baseItems.some((item) => item.active) || imported > 0, detail: `${imported} produto(s) da base presentes na Loja Demo.` },
      { key: 'dependencies', label: 'Composições da base', ok: brokenDependencies.length === 0, detail: brokenDependencies.length ? `${brokenDependencies.length} vínculo(s) precisam de revisão: ${brokenDependencies.slice(0, 2).join('; ')}` : 'Nenhuma composição quebrada encontrada.' },
      { key: 'stock', label: 'Integridade do estoque', ok: negativeStock === 0, detail: negativeStock ? `${negativeStock} produto(s) com estoque negativo.` : 'Nenhum estoque negativo.' },
      { key: 'duplicates', label: 'Códigos duplicados', ok: duplicated(products.map((item) => item.sku)) === 0 && duplicated(products.map((item) => item.barcode)) === 0, detail: `${duplicated(products.map((item) => item.sku))} SKU(s) e ${duplicated(products.map((item) => item.barcode))} código(s) de barras duplicados.` },
      { key: 'workflow', label: 'Fluxo mínimo de demonstração', ok: customers > 0 && sales > 0 && technicalRecords > 0, detail: `${customers} cliente(s), ${sales} pedido(s) e ${technicalRecords} registro(s) técnico(s).` },
    ];
    return { success: true, data: { checkedAt: new Date().toISOString(), ok: checks.every((check) => check.ok), checks } };
  } catch { return authError(reply); }
});

app.get<{ Querystring: { search?: string; platform?: string; status?: string } }>('/generation-files', async (request, reply) => {
  try {
    const session = readAuth(request);
    const search = String(request.query.search ?? '').trim();
    const platform = String(request.query.platform ?? 'ALL').trim().toUpperCase();
    const status = String(request.query.status ?? 'active');
    const searchTerms = search.split(/\s+/).filter(Boolean);
    const filters: any[] = [];
    if (platform !== 'ALL') filters.push(platform === 'OTHER' ? { platform: 'OTHER' } : { OR: [{ platform }, { customPlatform: { equals: platform } }] });
    for (const term of searchTerms) {
      const numericYear = Number(term);
      filters.push({ OR: [
        { optionName: { contains: term } },
        { vehicleBrand: { contains: term } },
        { vehicleModel: { contains: term } },
        { version: { contains: term } },
        { frequency: { contains: term } },
        { customPlatform: { contains: term } },
        ...(Number.isInteger(numericYear) ? [{ yearStart: numericYear }, { yearEnd: numericYear }] : []),
      ] });
    }
    const items = await prisma.generationFile.findMany({
      where: {
        companyId: session.companyId,
        ...(status === 'all' ? {} : { active: status !== 'inactive' }),
        ...(filters.length ? { AND: filters } : {}),
      },
      orderBy: [{ platform: 'asc' }, { vehicleBrand: 'asc' }, { vehicleModel: 'asc' }, { yearStart: 'asc' }],
      take: 500,
    });
    return { success: true, data: { items } };
  } catch { return authError(reply); }
});

app.post<{ Body: GenerationFileBody }>('/generation-files', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!canManageStock(session.role)) return forbidden(reply, 'Seu usuário não pode cadastrar arquivos de geração.');
    const payload = generationFilePayload(request.body ?? {});
    const item = await prisma.generationFile.create({ data: { ...payload, companyId: session.companyId } });
    request.log.info({ generationFileId: item.id, platform: item.platform }, 'generation_file_created');
    return reply.status(201).send({ success: true, data: { item } });
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.put<{ Params: { id: string }; Body: GenerationFileBody }>('/generation-files/:id', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!canManageStock(session.role)) return forbidden(reply, 'Seu usuário não pode editar arquivos de geração.');
    const existing = await prisma.generationFile.findFirst({ where: { id: request.params.id, companyId: session.companyId } });
    if (!existing) return reply.status(404).send({ success: false, error: { message: 'Arquivo de geração não encontrado.' } });
    const payload = generationFilePayload(request.body ?? {});
    const item = await prisma.generationFile.update({ where: { id: existing.id }, data: payload });
    request.log.info({ generationFileId: item.id }, 'generation_file_updated');
    return { success: true, data: { item } };
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.patch<{ Params: { id: string }; Body: { active?: boolean } }>('/generation-files/:id/status', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!canManageStock(session.role)) return forbidden(reply, 'Seu usuário não pode alterar arquivos de geração.');
    const existing = await prisma.generationFile.findFirst({ where: { id: request.params.id, companyId: session.companyId } });
    if (!existing) return reply.status(404).send({ success: false, error: { message: 'Arquivo de geração não encontrado.' } });
    const item = await prisma.generationFile.update({ where: { id: existing.id }, data: { active: Boolean(request.body.active) } });
    return { success: true, data: { item } };
  } catch { return authError(reply); }
});


app.get<{ Querystring: { search?: string; status?: string } }>('/technical-records', async (request, reply) => {
  try {
    const session = readAuth(request);
    const search = String(request.query.search ?? '').trim();
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
    const requestedStatus = String(request.query.status ?? 'active').toLowerCase();
    const platformAdmin = await isPlatformAdminSession(session);
    const baseStatusWhere = platformAdmin && requestedStatus === 'all' ? {} : platformAdmin && requestedStatus === 'inactive' ? { active: false } : { active: true };
    const records = await prisma.technicalRecord.findMany({
      where: {
        OR: [
          { source: 'BASE', companyId: null, ...baseStatusWhere },
          { source: 'LOCAL', companyId: session.companyId, active: true },
        ],
      },
      orderBy: [{ source: 'asc' }, { active: 'desc' }, { vehicleBrand: 'asc' }, { vehicleModel: 'asc' }, { yearStart: 'asc' }],
      take: search ? 500 : platformAdmin ? 300 : 40,
    });
    const items = terms.length ? records.filter((item) => {
      const haystack = [
        item.vehicleBrand, item.vehicleModel, item.version, item.yearStart, item.yearEnd, item.systemName,
        item.blade, item.transponder, item.battery, item.frequency, item.lishiTool,
        item.generationFile, item.passwordRequirement, item.notes,
      ].join(' ').toLowerCase();
      return terms.every((term) => haystack.includes(term));
    }).slice(0, platformAdmin ? 300 : 100) : records;
    return { success: true, data: { items } };
  } catch { return authError(reply); }
});

app.post<{ Body: TechnicalRecordBody }>('/technical-records/local', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!canManageTechnicalLocal(session.role)) return forbidden(reply, 'Seu usuário não pode adicionar informações técnicas locais.');
    const payload = technicalRecordPayload(request.body ?? {});
    const item = await prisma.technicalRecord.create({
      data: { ...payload, source: 'LOCAL', companyId: session.companyId, createdById: session.sub },
    });
    request.log.info({ technicalRecordId: item.id }, 'technical_record_local_created');
    return reply.status(201).send({ success: true, data: { item } });
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.put<{ Params: { id: string }; Body: TechnicalRecordBody }>('/technical-records/local/:id', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!canManageTechnicalLocal(session.role)) return forbidden(reply, 'Seu usuário não pode editar informações técnicas locais.');
    const existing = await prisma.technicalRecord.findFirst({
      where: { id: request.params.id, source: 'LOCAL', companyId: session.companyId },
    });
    if (!existing) return reply.status(404).send({ success: false, error: { message: 'Informação técnica local não encontrada.' } });
    const payload = technicalRecordPayload(request.body ?? {});
    const item = await prisma.technicalRecord.update({ where: { id: existing.id }, data: payload });
    return { success: true, data: { item } };
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.post<{ Body: TechnicalSuggestionBody }>('/technical-suggestions', async (request, reply) => {
  try {
    const session = readAuth(request);
    const kind = String(request.body.kind ?? 'CORRECTION').toUpperCase();
    if (!['CORRECTION', 'ADD'].includes(kind)) return reply.status(400).send({ success: false, error: { message: 'Tipo de sugestão inválido.' } });
    const message = String(request.body.message ?? '').trim();
    if (message.length < 5 || message.length > 2000) return reply.status(400).send({ success: false, error: { message: 'Explique a sugestão com pelo menos 5 e no máximo 2.000 caracteres.' } });
    const technicalRecordId = text(request.body.technicalRecordId);
    if (technicalRecordId) {
      const record = await prisma.technicalRecord.findFirst({
        where: {
          id: technicalRecordId,
          active: true,
          OR: [{ source: 'BASE', companyId: null }, { source: 'LOCAL', companyId: session.companyId }],
        },
      });
      if (!record) return reply.status(404).send({ success: false, error: { message: 'Informação técnica não encontrada.' } });
    }
    const proposedData = request.body.proposedData ? JSON.stringify(request.body.proposedData) : null;
    const item = await prisma.technicalSuggestion.create({
      data: { kind, message, proposedData, companyId: session.companyId, createdById: session.sub, technicalRecordId },
    });
    request.log.info({ technicalSuggestionId: item.id, kind }, 'technical_suggestion_created');
    return reply.status(201).send({ success: true, data: { item } });
  } catch { return authError(reply); }
});

app.get('/admin/overview', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas o administrador do GestorKey pode acessar este painel.');
    const [companies, users, baseRecords, pendingSuggestions, generationFiles, products, generalCatalog] = await Promise.all([
      prisma.company.count(),
      prisma.user.count({ where: { active: true } }),
      prisma.technicalRecord.count({ where: { source: 'BASE', active: true } }),
      prisma.technicalSuggestion.count({ where: { status: 'PENDING' } }),
      prisma.generationFile.count({ where: { active: true } }),
      prisma.product.count({ where: { active: true } }),
      prisma.generalCatalogProduct.count({ where: { active: true } }),
    ]);
    return { success: true, data: { companies, users, baseRecords, pendingSuggestions, generationFiles, products, generalCatalog } };
  } catch {
    return authError(reply);
  }
});

app.get<{ Querystring: { status?: string } }>('/admin/technical-suggestions', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas o administrador da Base GestorKey pode acessar as sugestões.');
    const status = String(request.query.status ?? 'PENDING').toUpperCase();
    const items = await prisma.technicalSuggestion.findMany({
      where: status === 'ALL' ? {} : { status },
      include: { company: { select: { id: true, name: true } }, technicalRecord: true },
      orderBy: { createdAt: 'desc' },
      take: 500,
    });
    return { success: true, data: { items } };
  } catch { return authError(reply); }
});

app.patch<{ Params: { id: string }; Body: { status?: string; adminNote?: string } }>('/admin/technical-suggestions/:id', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas o administrador da Base GestorKey pode revisar sugestões.');
    const status = String(request.body.status ?? '').toUpperCase();
    if (!['PENDING', 'APPROVED', 'REJECTED', 'RESOLVED'].includes(status)) return reply.status(400).send({ success: false, error: { message: 'Status inválido.' } });
    const existing = await prisma.technicalSuggestion.findUnique({ where: { id: request.params.id } });
    if (!existing) return reply.status(404).send({ success: false, error: { message: 'Sugestão não encontrada.' } });
    const item = await prisma.technicalSuggestion.update({
      where: { id: existing.id },
      data: { status, adminNote: text(request.body.adminNote) },
    });
    return { success: true, data: { item } };
  } catch { return authError(reply); }
});

app.post<{ Body: TechnicalRecordBody }>('/admin/technical-records', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas o administrador da Base GestorKey pode cadastrar informações globais.');
    const payload = technicalRecordPayload(request.body ?? {});
    const item = await prisma.technicalRecord.create({
      data: { ...payload, source: 'BASE', companyId: null, createdById: session.sub },
    });
    return reply.status(201).send({ success: true, data: { item } });
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.put<{ Params: { id: string }; Body: TechnicalRecordBody }>('/admin/technical-records/:id', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas o administrador da Base GestorKey pode editar informações globais.');
    const existing = await prisma.technicalRecord.findFirst({ where: { id: request.params.id, source: 'BASE', companyId: null } });
    if (!existing) return reply.status(404).send({ success: false, error: { message: 'Informação da Base GestorKey não encontrada.' } });
    const payload = technicalRecordPayload(request.body ?? {});
    const item = await prisma.technicalRecord.update({ where: { id: existing.id }, data: payload });
    return { success: true, data: { item } };
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.post<{ Body: { ids?: string[]; action?: string } }>('/admin/technical-records/bulk', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas a administração GestorKey pode alterar a Base Técnica.');
    const ids = [...new Set((request.body.ids ?? []).map((id) => String(id).trim()).filter(Boolean))].slice(0, 500);
    const action = String(request.body.action ?? '').toLowerCase();
    if (!ids.length) return reply.status(400).send({ success: false, error: { message: 'Selecione pelo menos um registro da base.' } });
    const where = { id: { in: ids }, source: 'BASE', companyId: null };
    if (action === 'activate' || action === 'deactivate') {
      const result = await prisma.technicalRecord.updateMany({ where, data: { active: action === 'activate' } });
      request.log.info({ action, count: result.count }, 'technical_records_bulk_status');
      return { success: true, data: { updated: result.count } };
    }
    if (action === 'delete') {
      const result = await prisma.technicalRecord.deleteMany({ where });
      request.log.info({ count: result.count }, 'technical_records_bulk_deleted');
      return { success: true, data: { deleted: result.count } };
    }
    return reply.status(400).send({ success: false, error: { message: 'Ação em massa inválida.' } });
  } catch { return authError(reply); }
});


app.get<{ Querystring: { search?: string; attention?: string } }>('/stock', async (request, reply) => {
  try {
    const session = readAuth(request); const search = String(request.query.search ?? '').trim().toLowerCase(); const attentionOnly = request.query.attention === 'true';
    const allItems = await prisma.product.findMany({ where: { companyId: session.companyId, active: true, type: 'PRODUCT' }, orderBy: { name: 'asc' }, take: 2000 });
    const searchedItems = search ? allItems.filter((item) => [item.name, item.sku, item.barcode, item.manufacturer].some((value) => String(value ?? '').toLowerCase().includes(search))) : allItems;
    const items = attentionOnly ? searchedItems.filter((item) => item.minimumStock > 0 && item.stock <= item.minimumStock) : searchedItems;
    const lowStock = allItems.filter((item) => item.minimumStock > 0 && item.stock <= item.minimumStock).length;
    const outOfStock = allItems.filter((item) => item.stock <= 0).length;
    const stockValue = allItems.reduce((sum, item) => sum + item.stock * item.costPrice, 0);
    return { success: true, data: { items, allItems, summary: { totalItems: allItems.length, lowStock, outOfStock, stockValue } } };
  } catch { return authError(reply); }
});

app.get<{ Params: { id: string } }>('/stock/:id/movements', async (request, reply) => {
  try {
    const session = readAuth(request); const product = await prisma.product.findFirst({ where: { id: request.params.id, companyId: session.companyId, type: 'PRODUCT' } });
    if (!product) return reply.status(404).send({ success: false, error: { message: 'Produto não encontrado.' } });
    const items = await prisma.stockMovement.findMany({ where: { productId: product.id, companyId: session.companyId }, orderBy: { createdAt: 'desc' }, take: 100 });
    return { success: true, data: { items } };
  } catch { return authError(reply); }
});

app.post<{ Params: { id: string }; Body: { operation?: string; quantity?: number | string; reason?: string } }>('/stock/:id/adjust', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!canManageStock(session.role)) return forbidden(reply, 'Apenas usuários autorizados podem alterar o estoque.');
    const operation = String(request.body.operation ?? '').toUpperCase();
    const quantity = decimalNumber(request.body.quantity, 3, Number.NaN);
    const reason = text(request.body.reason);
    if (reason && reason.length > 200) return reply.status(400).send({ success: false, error: { message: 'O motivo pode ter até 200 caracteres.' } });
    if (!['IN', 'OUT', 'SET'].includes(operation)) return reply.status(400).send({ success: false, error: { message: 'Escolha uma operação válida.' } });
    if (!Number.isFinite(quantity) || quantity < 0 || (operation !== 'SET' && quantity === 0)) return reply.status(400).send({ success: false, error: { message: 'Informe uma quantidade válida.' } });
    const result = await prisma.$transaction(async (tx) => {
      const product = await tx.product.findFirst({ where: { id: request.params.id, companyId: session.companyId, active: true, type: 'PRODUCT' } });
      if (!product) throw new Error('Produto não encontrado.');
      const nextStock = operation === 'IN' ? product.stock + quantity : operation === 'OUT' ? product.stock - quantity : quantity;
      if (nextStock < 0) throw new Error('A saída é maior que o estoque disponível.');
      const change = nextStock - product.stock;
      const updated = await tx.product.update({ where: { id: product.id }, data: { stock: nextStock } });
      const movement = await tx.stockMovement.create({ data: { type: operation, change, balanceAfter: nextStock, reason, companyId: session.companyId, productId: product.id, createdById: session.sub } });
      return { product: updated, movement };
    });
    request.log.info({ productId: result.product.id, operation, change: result.movement.change }, 'stock_adjusted');
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.post<{ Body: { source?: string; items?: Array<{ productId?: string; expectedStock?: number | string; expectedUpdatedAt?: string; stockMode?: string; newStock?: number | string; newCostPrice?: number | string; newSalePrice?: number | string }> } }>('/stock/bulk-update', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!canManageStock(session.role)) return forbidden(reply, 'Apenas usuários autorizados podem alterar o estoque.');
    const source = String(request.body.source ?? 'BULK_INVENTORY').trim().toUpperCase();
    const allowedSources = new Set(['BULK_INVENTORY', 'BULK_ENTRY', 'SPREADSHEET_IMPORT', 'PERCENT_ADJUSTMENT']);
    const rawItems = Array.isArray(request.body.items) ? request.body.items : [];
    if (!rawItems.length || rawItems.length > 2000) return reply.status(400).send({ success: false, error: { message: 'Envie entre 1 e 2.000 produtos por atualização.' } });
    const parsed = rawItems.map((item) => {
      const productId = String(item.productId ?? '').trim();
      const expectedStock = decimalNumber(item.expectedStock, 3, Number.NaN);
      const expectedUpdatedAt = String(item.expectedUpdatedAt ?? '').trim();
      const stockMode = String(item.stockMode ?? 'SET').trim().toUpperCase();
      const hasStock = item.newStock !== undefined && item.newStock !== null && String(item.newStock).trim() !== '';
      const hasCost = item.newCostPrice !== undefined && item.newCostPrice !== null && String(item.newCostPrice).trim() !== '';
      const hasSale = item.newSalePrice !== undefined && item.newSalePrice !== null && String(item.newSalePrice).trim() !== '';
      const newStock = hasStock ? decimalNumber(item.newStock, 3, Number.NaN) : null;
      const newCostPrice = hasCost ? decimalNumber(item.newCostPrice, 2, Number.NaN) : null;
      const newSalePrice = hasSale ? decimalNumber(item.newSalePrice, 2, Number.NaN) : null;
      if (!productId || !Number.isFinite(expectedStock) || !expectedUpdatedAt) throw new Error('Uma linha da atualização está incompleta. Atualize a página e tente novamente.');
      if (!['SET', 'ADD'].includes(stockMode)) throw new Error('Escolha um modo de estoque válido.');
      if (![newStock, newCostPrice, newSalePrice].some((value) => value !== null)) throw new Error('Uma linha não possui nenhuma alteração.');
      if ([newStock, newCostPrice, newSalePrice].some((value) => value !== null && (!Number.isFinite(value) || value < 0))) throw new Error('Estoque, custo e preço não podem ser negativos.');
      if ((hasCost || hasSale) && !canOverridePrice(session.role)) throw new Error('Seu usuário não pode alterar custo ou preço em massa.');
      return { productId, expectedStock, expectedUpdatedAt, stockMode, newStock, newCostPrice, newSalePrice };
    });
    const uniqueIds = [...new Set(parsed.map((item) => item.productId))];
    if (uniqueIds.length !== parsed.length) return reply.status(400).send({ success: false, error: { message: 'A planilha possui o mesmo produto mais de uma vez.' } });
    const currentProducts = await prisma.product.findMany({ where: { id: { in: uniqueIds }, companyId: session.companyId, active: true, type: 'PRODUCT' } });
    const currentMap = new Map(currentProducts.map((item) => [item.id, item]));
    const conflicts = parsed.flatMap((item) => {
      const current = currentMap.get(item.productId);
      if (!current) return [{ productId: item.productId, name: 'Produto não encontrado', currentStock: 0 }];
      const stockChanged = Math.abs(current.stock - item.expectedStock) > 0.0001;
      const recordChanged = current.updatedAt.toISOString() !== item.expectedUpdatedAt;
      return stockChanged || recordChanged ? [{ productId: current.id, name: current.name, currentStock: current.stock }] : [];
    });
    if (conflicts.length) return reply.status(409).send({ success: false, error: { message: 'Alguns produtos mudaram enquanto você preenchia. Revise antes de salvar.' }, data: { conflicts } });
    const user = await prisma.user.findUnique({ where: { id: session.sub }, select: { name: true } });
    const result = await prisma.$transaction(async (tx) => {
      const lockedProducts = await tx.product.findMany({ where: { id: { in: uniqueIds }, companyId: session.companyId, active: true, type: 'PRODUCT' } });
      const lockedMap = new Map(lockedProducts.map((item) => [item.id, item]));
      const transactionConflicts = parsed.flatMap((item) => {
        const current = lockedMap.get(item.productId);
        if (!current) return [{ productId: item.productId, name: 'Produto não encontrado', currentStock: 0 }];
        const stockChanged = Math.abs(current.stock - item.expectedStock) > 0.0001;
        const recordChanged = current.updatedAt.toISOString() !== item.expectedUpdatedAt;
        return stockChanged || recordChanged ? [{ productId: current.id, name: current.name, currentStock: current.stock }] : [];
      });
      if (transactionConflicts.length) throw new Error(`STOCK_CONFLICT:${JSON.stringify(transactionConflicts)}`);
      const batch = await tx.inventoryBatch.create({ data: { source: allowedSources.has(source) ? source : 'BULK_INVENTORY', companyId: session.companyId, createdById: session.sub, createdByName: user?.name ?? null } });
      let stockChanges = 0; let priceChanges = 0; let costChanges = 0;
      for (const item of parsed) {
        const current = lockedMap.get(item.productId)!;
        const stockAfter = item.newStock === null ? current.stock : item.stockMode === 'ADD' ? current.stock + item.newStock : item.newStock;
        const costAfter = item.newCostPrice === null ? current.costPrice : item.newCostPrice;
        const saleAfter = item.newSalePrice === null ? current.salePrice : item.newSalePrice;
        if (stockAfter < 0 || stockAfter > 999_999_999) throw new Error(`O estoque de ${current.name} ficou inválido.`);
        await tx.product.update({ where: { id: current.id }, data: { stock: stockAfter, costPrice: costAfter, salePrice: saleAfter } });
        if (Math.abs(stockAfter - current.stock) > 0.0001) {
          stockChanges += 1;
          await tx.stockMovement.create({ data: { type: item.stockMode === 'ADD' ? 'IN' : 'SET', change: stockAfter - current.stock, balanceAfter: stockAfter, reason: item.stockMode === 'ADD' ? 'Entrada por atualização em massa' : source === 'SPREADSHEET_IMPORT' ? 'Inventário importado por planilha' : 'Ajuste por inventário em massa', companyId: session.companyId, productId: current.id, createdById: session.sub } });
        }
        if (Math.abs(costAfter - current.costPrice) > 0.001) costChanges += 1;
        if (Math.abs(saleAfter - current.salePrice) > 0.001) priceChanges += 1;
        await tx.inventoryBatchItem.create({ data: { batchId: batch.id, productId: current.id, productName: current.name, stockBefore: current.stock, stockAfter, costBefore: current.costPrice, costAfter, saleBefore: current.salePrice, saleAfter } });
      }
      return { batchId: batch.id, updated: parsed.length, stockChanges, costChanges, priceChanges };
    });
    request.log.info({ source, ...result }, 'stock_bulk_updated');
    return { success: true, data: result };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('STOCK_CONFLICT:')) {
      const conflicts = JSON.parse(error.message.slice('STOCK_CONFLICT:'.length));
      return reply.status(409).send({ success: false, error: { message: 'Alguns produtos mudaram enquanto você preenchia. Revise antes de salvar.' }, data: { conflicts } });
    }
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.get('/stock/bulk-history', async (request, reply) => {
  try {
    const session = readAuth(request);
    const items = await prisma.inventoryBatch.findMany({ where: { companyId: session.companyId }, include: { items: { orderBy: { productName: 'asc' } } }, orderBy: { createdAt: 'desc' }, take: 30 });
    return { success: true, data: { items } };
  } catch { return authError(reply); }
});

app.get<{ Querystring: { from?: string; to?: string } }>('/sales', async (request, reply) => {
  try {
    const session = readAuth(request);
    const from = parseDateBoundary(request.query.from);
    const to = parseDateBoundary(request.query.to, true);
    const where = {
      companyId: session.companyId,
      ...((from || to) ? { createdAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : {}),
    };
    const items = await prisma.sale.findMany({ where, include: { customer: true, items: { include: { components: true } } }, orderBy: { createdAt: 'desc' }, take: 500 });
    const totalRevenue = items.reduce((sum, item) => sum + item.total, 0);
    const totalItems = items.reduce((sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);
    return { success: true, data: { items, summary: { totalSales: items.length, totalItems, totalRevenue, averageTicket: items.length ? totalRevenue / items.length : 0 } } };
  } catch { return authError(reply); }
});

app.post<{ Body: SaleBody }>('/sales', async (request, reply) => {
  try {
    const session = readAuth(request);
    const lines = Array.isArray(request.body.items) ? request.body.items.slice(0, 50) : [];
    if (!lines.length) return reply.status(400).send({ success: false, error: { message: 'Adicione pelo menos um item à venda.' } });
    const paymentMethod = String(request.body.paymentMethod ?? 'OTHER').toUpperCase();
    if (!PAYMENT_METHODS.has(paymentMethod)) return reply.status(400).send({ success: false, error: { message: 'Forma de pagamento inválida.' } });
    const customerId = text(request.body.customerId);
    if (customerId) {
      const customer = await prisma.customer.findFirst({ where: { id: customerId, companyId: session.companyId, active: true } });
      if (!customer) return reply.status(400).send({ success: false, error: { message: 'Cliente não encontrado.' } });
    }
    const result = await prisma.$transaction(async (tx) => {
      const sale = await tx.sale.create({ data: { companyId: session.companyId, customerId, paymentMethod, createdById: session.sub } });
      let subtotal = 0;
      let hasOverride = false;
      for (const line of lines) {
        const productId = String(line.productId ?? '');
        const quantity = decimalNumber(line.quantity, 3, Number.NaN);
        if (!productId || !Number.isFinite(quantity) || quantity <= 0) throw new Error('Existe um item com quantidade inválida.');
        const product = await tx.product.findFirst({ where: { id: productId, companyId: session.companyId, active: true }, include: productRelations });
        if (!product) throw new Error('Um produto da venda não foi encontrado.');
        const choices = Array.isArray(line.components) ? line.components : [];
        const selectedByKind = new Map<string, SaleComponentChoice>();
        for (const choice of choices) selectedByKind.set(String(choice.kind ?? '').toUpperCase(), choice);
        // Componentes são sugestões da composição, não bloqueios da venda.
        // O cliente pode já possuir uma peça ou o chaveiro pode optar por não enviá-la.
        const includedSelectableValue = product.componentRules.reduce((sum, rule) => {
          if (rule.integrated || !rule.included) return sum;
          return sum + (rule.componentProduct?.salePrice ?? 0);
        }, 0);
        let originalUnitPrice = Math.max(0, product.salePrice - includedSelectableValue);
        const resolvedComponents: { kind: string; product: { id: string; name: string; stock: number; salePrice: number; category: string }; quantity: number }[] = [];
        for (const choice of selectedByKind.values()) {
          const kind = String(choice.kind ?? '').toUpperCase();
          const chosenId = String(choice.productId ?? '');
          if (!chosenId || !COMPONENT_KINDS.has(kind)) continue;
          const rule = product.componentRules.find((item) => item.kind === kind);
          if (!rule || rule.integrated) throw new Error('Foi enviado um componente que não pertence à composição deste produto.');
          if (chosenId === product.id) throw new Error('O produto não pode ser componente dele mesmo.');
          const component = await tx.product.findFirst({ where: { id: chosenId, companyId: session.companyId, active: true, type: 'PRODUCT' } });
          if (!component) throw new Error('Um componente escolhido não foi encontrado.');
          if (component.category !== kind && component.category !== 'OTHER_COMPONENT') throw new Error(`${component.name} não pertence ao grupo escolhido.`);
          const componentQuantity = quantity;
          const hasIncludedReference = rule.included && Boolean(rule.componentProductId);
          if (!rule.included || hasIncludedReference) originalUnitPrice += component.salePrice;
          resolvedComponents.push({ kind, product: component, quantity: componentQuantity });
        }
        // Arquivos de geração são informação técnica vinculada ao produto.
        // Eles não fazem parte da venda e não exigem escolha no atendimento.
        const generationFileName: string | null = null;
        const generationPlatform: string | null = null;

        const requestedUnitPrice = line.unitPrice === undefined || line.unitPrice === null || line.unitPrice === '' ? originalUnitPrice : decimalNumber(line.unitPrice, 2, Number.NaN);
        if (!Number.isFinite(requestedUnitPrice) || requestedUnitPrice < 0) throw new Error('Existe um preço inválido na venda.');
        const priceOverridden = Math.abs(requestedUnitPrice - originalUnitPrice) > 0.009;
        if (priceOverridden && !canOverridePrice(session.role)) throw new Error('Seu usuário não pode alterar o preço. Solicite autorização do responsável.');
        hasOverride ||= priceOverridden;
        if (product.type === 'PRODUCT') {
          const current = await tx.product.findUniqueOrThrow({ where: { id: product.id } });
          if (current.stock < quantity) throw new Error(`${product.name} não possui estoque suficiente.`);
          const updated = await tx.product.update({ where: { id: product.id }, data: { stock: current.stock - quantity } });
          await tx.stockMovement.create({ data: { type: 'OUT', change: -quantity, balanceAfter: updated.stock, reason: `Venda ${sale.id}`, companyId: session.companyId, productId: product.id, createdById: session.sub } });
        }
        const saleItem = await tx.saleItem.create({ data: { companyId: session.companyId, saleId: sale.id, productId: product.id, productName: product.name, quantity, originalUnitPrice, unitPrice: requestedUnitPrice, total: requestedUnitPrice * quantity, priceOverridden, generationFileName, generationPlatform } });
        for (const choice of resolvedComponents) {
          const current = await tx.product.findUniqueOrThrow({ where: { id: choice.product.id } });
          if (current.stock < choice.quantity) throw new Error(`${current.name} não possui estoque suficiente.`);
          const updated = await tx.product.update({ where: { id: current.id }, data: { stock: current.stock - choice.quantity } });
          await tx.stockMovement.create({ data: { type: 'OUT', change: -choice.quantity, balanceAfter: updated.stock, reason: `Componente da venda ${sale.id}`, companyId: session.companyId, productId: current.id, createdById: session.sub } });
          await tx.saleItemComponent.create({ data: { companyId: session.companyId, saleItemId: saleItem.id, productId: current.id, productName: current.name, kind: choice.kind, quantity: choice.quantity } });
        }
        subtotal += saleItem.total;
      }
      const updatedSale = await tx.sale.update({ where: { id: sale.id }, data: { subtotal, total: subtotal } });
      return tx.sale.findUniqueOrThrow({ where: { id: updatedSale.id }, include: { customer: true, items: { include: { components: true } } } }).then((complete) => ({ complete, hasOverride }));
    });
    request.log.info({ saleId: result.complete.id, total: result.complete.total, priceOverride: result.hasOverride }, 'sale_completed');
    return reply.status(201).send({ success: true, data: { item: result.complete } });
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});



type OnlineVehicleBrand = { nome?: string; valor?: string };
type OnlineVehicleModel = { modelo?: string };

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 15000): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal, headers: { 'User-Agent': 'GestorKey/1.6.1' } });
    if (!response.ok) throw new Error(`Serviço online respondeu ${response.status}.`);
    return await response.json() as T;
  } finally {
    clearTimeout(timeout);
  }
}

function onlineCatalogCachePath() {
  const directory = path.join(root, 'storage', 'runtime');
  fs.mkdirSync(directory, { recursive: true });
  return path.join(directory, 'catalogo-veiculos-online.json');
}

async function fetchOnlineVehicleCatalog() {
  const cachePath = onlineCatalogCachePath();
  try {
    const stat = fs.statSync(cachePath);
    if (Date.now() - stat.mtimeMs < 24 * 60 * 60 * 1000) {
      const cached = JSON.parse(fs.readFileSync(cachePath, 'utf8')) as { vehicles: Record<string, string[]>; fetchedAt: string };
      if (cached?.vehicles) return { ...cached, cached: true };
    }
  } catch { /* sem cache */ }

  const vehicles: Record<string, string[]> = {};
  for (const type of ['carros', 'motos'] as const) {
    const brands = await fetchJsonWithTimeout<OnlineVehicleBrand[]>(`https://brasilapi.com.br/api/fipe/marcas/v1/${type}`);
    const queue = brands.filter((brand) => brand.nome && brand.valor);
    let cursor = 0;
    const workers = Array.from({ length: 5 }, async () => {
      while (cursor < queue.length) {
        const brand = queue[cursor++];
        const brandName = String(brand.nome).trim();
        if (!brandName) continue;
        try {
          const models = await fetchJsonWithTimeout<OnlineVehicleModel[]>(`https://brasilapi.com.br/api/fipe/veiculos/v1/${type}/${encodeURIComponent(String(brand.valor))}`);
          const values = [...new Set(models.map((item) => String(item.modelo ?? '').trim()).filter(Boolean))];
          vehicles[brandName] = [...new Set([...(vehicles[brandName] ?? []), ...values])];
        } catch {
          if (!vehicles[brandName]) vehicles[brandName] = [];
        }
      }
    });
    await Promise.all(workers);
  }
  const result = { vehicles, fetchedAt: new Date().toISOString(), cached: false };
  fs.writeFileSync(cachePath, JSON.stringify(result), 'utf8');
  return result;
}

app.get('/reference-catalog', async (_request, reply) => {
  try {
    const items = await prisma.referenceCatalogItem.findMany({ where: { active: true }, orderBy: [{ kind: 'asc' }, { brand: 'asc' }, { value: 'asc' }] });
    const brands = [...new Set(items.filter((item) => item.kind === 'VEHICLE_MODEL' && item.brand).map((item) => item.brand))];
    const models: Record<string, string[]> = {};
    for (const item of items.filter((entry) => entry.kind === 'VEHICLE_MODEL' && entry.brand)) {
      if (!models[item.brand]) models[item.brand] = [];
      models[item.brand].push(item.value);
    }
    const frequencies = items.filter((item) => item.kind === 'FREQUENCY').map((item) => item.value);
    return { success: true, data: { brands, models, frequencies, total: items.length } };
  } catch (error) {
    return reply.status(500).send({ success: false, error: { message: 'Não foi possível carregar o catálogo de referência.' } });
  }
});

app.post<{ Body: { vehicles?: Record<string, string[]>; frequencies?: string[]; online?: boolean } }>('/admin/reference-catalog/sync', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas a administração GestorKey pode atualizar este catálogo.');
    const vehicles: Record<string, string[]> = request.body?.vehicles && typeof request.body.vehicles === 'object' ? { ...request.body.vehicles } : {};
    const frequencies = Array.isArray(request.body?.frequencies) ? request.body.frequencies : [];
    let onlineUpdated = false;
    let onlineCached = false;
    let onlineWarning: string | null = null;
    if (request.body?.online) {
      try {
        const online = await fetchOnlineVehicleCatalog();
        onlineCached = online.cached;
        for (const [brand, models] of Object.entries(online.vehicles)) {
          vehicles[brand] = [...new Set([...(vehicles[brand] ?? []), ...models])];
        }
        onlineUpdated = Object.keys(online.vehicles).length > 0;
      } catch (error) {
        onlineWarning = error instanceof Error ? error.message : 'A atualização online não respondeu.';
      }
    }
    let inserted = 0;
    for (const [brandRaw, modelsRaw] of Object.entries(vehicles)) {
      const brand = String(brandRaw).trim();
      if (!brand || !Array.isArray(modelsRaw)) continue;
      for (const modelRaw of modelsRaw) {
        const value = String(modelRaw).trim();
        if (!value) continue;
        await prisma.referenceCatalogItem.upsert({
          where: { kind_brand_value: { kind: 'VEHICLE_MODEL', brand, value } },
          update: { active: true, source: 'BASE' },
          create: { kind: 'VEHICLE_MODEL', brand, value, source: 'BASE' },
        });
        inserted += 1;
      }
    }
    for (const frequencyRaw of frequencies) {
      const value = String(frequencyRaw).trim();
      if (!value) continue;
      await prisma.referenceCatalogItem.upsert({
        where: { kind_brand_value: { kind: 'FREQUENCY', brand: '', value } },
        update: { active: true, source: 'BASE' },
        create: { kind: 'FREQUENCY', brand: '', value, source: 'BASE' },
      });
      inserted += 1;
    }
    const total = await prisma.referenceCatalogItem.count({ where: { active: true } });
    request.log.info({ inserted, total }, 'reference_catalog_synced');
    return { success: true, data: { inserted, total, updatedAt: new Date().toISOString(), onlineUpdated, onlineCached, onlineWarning } };
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.post<{ Body: { kind?: string; brand?: string; value?: string } }>('/admin/reference-catalog/items', async (request, reply) => {
  try {
    const session = readAuth(request);
    if (!(await isPlatformAdminSession(session))) return forbidden(reply, 'Apenas a administração GestorKey pode alterar este catálogo.');
    const kind = String(request.body?.kind ?? '').trim().toUpperCase();
    const brand = text(request.body?.brand);
    const value = String(request.body?.value ?? '').trim();
    if (!['VEHICLE_MODEL', 'FREQUENCY'].includes(kind) || !value) return reply.status(400).send({ success: false, error: { message: 'Informe o tipo e o valor do catálogo.' } });
    if (kind === 'VEHICLE_MODEL' && !brand) return reply.status(400).send({ success: false, error: { message: 'Informe a montadora do veículo.' } });
    const item = await prisma.referenceCatalogItem.upsert({
      where: { kind_brand_value: { kind, brand: kind === 'FREQUENCY' ? '' : (brand ?? ''), value } },
      update: { active: true },
      create: { kind, brand: kind === 'FREQUENCY' ? '' : (brand ?? ''), value, source: 'BASE' },
    });
    return reply.status(201).send({ success: true, data: { item } });
  } catch (error) {
    if (error instanceof Error && error.message !== 'UNAUTHORIZED') return reply.status(400).send({ success: false, error: { message: error.message } });
    return authError(reply);
  }
});

app.post<{ Body: { event?: string; details?: Record<string, unknown> } }>('/client-events', async (request, reply) => {
  const event = String(request.body?.event ?? '').trim();
  if (!event) return reply.status(400).send({ success: false, error: { message: 'Evento obrigatório.' } });
  fs.appendFileSync(clientEventFile, `${JSON.stringify({ timestamp: new Date().toISOString(), event, details: request.body?.details ?? {}, ip: request.ip })}\n`, 'utf8');
  return { success: true };
});

app.setErrorHandler((error, request, reply) => {
  request.log.error({ err: error }, 'unhandled_error');
  reply.status(500).send({ success: false, error: { message: 'Não foi possível concluir esta ação.' } });
});

const port = Number(process.env.PORT ?? 3233);
await app.listen({ port, host: '0.0.0.0' });
