import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  AlertTriangle, ArrowDownToLine, ArrowRight, ArrowUpFromLine, BarChart3, Bell, BookOpenCheck, Boxes,
  Building2, Check, ChevronDown, CircleHelp, ClipboardList, Eye, EyeOff, FileSearch, Gauge,
  History, KeyRound, Library, LogOut, Menu, MessageSquarePlus, PackagePlus, Pencil, Plus, Printer, ReceiptText,
  RefreshCw, RotateCcw, Search, Settings, ShoppingCart, SlidersHorizontal, TrendingUp,
  UserRound, Users, Wallet, X, XCircle
} from 'lucide-react';
import './styles.css';
import { AdminDashboardPage, GeneralCatalogAdminPage, GeneralCatalogPage, GenerationFilesAdminPage, LabelsPage, OrdersPage, ReferenceCatalogAdminPage, SalesPage, SmartProductsPage, TechnicalConsultationPage, TechnicalSuggestionsAdminPage } from './smart';
import { StockTools } from './bulk-stock';

const API_URL = 'http://localhost:3233';
const VERSION = '1.6.3';

type User = { id: string; name: string; email: string; role: string; company: { id: string; name: string } };
type Summary = { customers: number; products: number; salesToday: number; revenueToday: number; lowStock: number };
type ApiResponse<T = unknown> = { success: boolean; data?: T; error?: { message?: string } };
type PageKey = 'dashboard' | 'sales' | 'orders' | 'customers' | 'products' | 'generalCatalog' | 'labels' | 'technical' | 'admin' | 'generalCatalogAdmin' | 'generationFilesAdmin' | 'referenceCatalog' | 'technicalSuggestions' | 'stock' | 'finance' | 'reports' | 'settings';
type ToastState = { id: number; message: string; type: 'success' | 'error' } | null;

type Customer = {
  id: string; name: string; phone: string | null; email: string | null; document: string | null;
  notes: string | null; active: boolean; createdAt: string; updatedAt: string;
};
type CustomerData = { items: Customer[]; summary: { total: number; active: number; inactive: number } };

type Product = {
  id: string; name: string; sku: string | null; barcode?: string | null; manufacturer?: string | null; category?: string; type: 'PRODUCT' | 'SERVICE'; description: string | null;
  unit: string; costPrice: number; salePrice: number; stock: number; minimumStock: number; active: boolean;
  createdAt: string; updatedAt: string;
};
type ProductData = { items: Product[]; summary: { total: number; products: number; services: number; inactive: number } };
type StockData = { items: Product[]; allItems: Product[]; summary: { totalItems: number; lowStock: number; outOfStock: number; stockValue: number } };
type StockMovement = { id: string; type: string; change: number; balanceAfter: number; reason: string | null; createdAt: string };

async function api<T>(path: string, options?: RequestInit): Promise<ApiResponse<T>> {
  try {
    const response = await fetch(`${API_URL}${path}`, options);
    const payload = await response.json() as ApiResponse<T>;
    return payload;
  } catch {
    return { success: false, error: { message: 'Não foi possível conectar ao GestorKey. Verifique se a API está aberta.' } };
  }
}

function authOptions(token: string, options?: RequestInit): RequestInit {
  return {
    ...options,
    headers: {
      ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${token}`,
      ...(options?.headers ?? {}),
    },
  };
}

async function registerEvent(event: string, details?: Record<string, unknown>) {
  try {
    await api('/client-events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ event, details }) });
  } catch { /* logging never blocks the app */ }
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}

function formatQuantity(value: number) {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }).format(value || 0);
}

function onlyDigits(value: string) {
  return value.replace(/\D/g, '');
}

function formatPhoneInput(value: string) {
  const digits = onlyDigits(value).slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function formatDocumentInput(value: string) {
  const digits = onlyDigits(value).slice(0, 14);
  if (digits.length <= 11) {
    return digits
      .replace(/^(\d{3})(\d)/, '$1.$2')
      .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1-$2');
  }
  return digits
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function isValidCpf(value: string) {
  const digits = onlyDigits(value);
  if (digits.length !== 11 || /^(\d)\1+$/.test(digits)) return false;
  const calc = (size: number) => {
    let sum = 0;
    for (let index = 0; index < size; index += 1) sum += Number(digits[index]) * (size + 1 - index);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return calc(9) === Number(digits[9]) && calc(10) === Number(digits[10]);
}

function isValidCnpj(value: string) {
  const digits = onlyDigits(value);
  if (digits.length !== 14 || /^(\d)\1+$/.test(digits)) return false;
  const calc = (base: string, weights: number[]) => {
    const sum = base.split('').reduce((total, digit, index) => total + Number(digit) * weights[index], 0);
    const rest = sum % 11;
    return rest < 2 ? 0 : 11 - rest;
  };
  const first = calc(digits.slice(0, 12), [5,4,3,2,9,8,7,6,5,4,3,2]);
  const second = calc(digits.slice(0, 12) + first, [6,5,4,3,2,9,8,7,6,5,4,3,2]);
  return first === Number(digits[12]) && second === Number(digits[13]);
}

function isValidDocument(value: string) {
  const digits = onlyDigits(value);
  return digits.length === 11 ? isValidCpf(digits) : digits.length === 14 ? isValidCnpj(digits) : false;
}

function moneyToInput(value: number | null | undefined) {
  if (!value) return '';
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

function formatMoneyInput(value: string) {
  const digits = onlyDigits(value).slice(0, 11);
  if (!digits) return '';
  return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(digits) / 100);
}

function parseMoneyInput(value: string) {
  if (!value.trim()) return 0;
  return Number(value.replace(/\./g, '').replace(',', '.'));
}

function formatQuantityInput(value: string) {
  let normalized = value.replace('.', ',').replace(/[^\d,]/g, '');
  const comma = normalized.indexOf(',');
  if (comma >= 0) normalized = normalized.slice(0, comma + 1) + normalized.slice(comma + 1).replace(/,/g, '').slice(0, 3);
  const [integer = '', decimal] = normalized.split(',');
  const cleanInteger = integer.replace(/^0+(?=\d)/, '').slice(0, 9) || (normalized ? '0' : '');
  return decimal !== undefined ? `${cleanInteger},${decimal}` : cleanInteger;
}

function parseQuantityInput(value: string) {
  if (!value.trim()) return 0;
  return Number(value.replace(',', '.'));
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
}

function initials(value: string) {
  return value.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="login-page">
    <section className="login-panel"><div className="login-content">
      <img className="brand-logo" src="/gestorkey-logo.png" alt="GestorKey — Gestão para Chaveiros" />
      {children}
      <p className="app-version">GestorKey v{VERSION}</p>
    </div></section>
    <section className="welcome-panel"><div className="welcome-content">
      <h2>Bem-<strong>vindo!</strong></h2>
      <p>Tudo o que você precisa para gerenciar seu <strong>chaveiro</strong><br/>com mais <strong>controle, organização</strong> e <strong>eficiência.</strong></p>
    </div></section>
  </main>;
}

function Setup({ onDone }: { onDone: () => void }) {
  const [form, setForm] = React.useState({ companyName: '', name: '', email: '', password: '', confirm: '' });
  const [showPassword, setShowPassword] = React.useState(false);
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError('');
    if (!form.companyName.trim() || !form.name.trim()) return setError('Preencha o nome do chaveiro e o seu nome.');
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError('Digite um e-mail válido.');
    if (form.password.length < 6) return setError('A senha precisa ter pelo menos 6 caracteres.');
    if (form.password !== form.confirm) return setError('As senhas não coincidem.');
    setLoading(true);
    const result = await api('/setup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    if (!result.success) { setError(result.error?.message || 'Não foi possível configurar.'); setLoading(false); return; }
    await registerEvent('initial_setup_completed', { email: form.email });
    onDone();
  }

  return <Shell><form className="login-form setup-form" onSubmit={submit}>
    <div className="form-title"><span className="eyebrow">Primeiro acesso</span><h1>Configure seu GestorKey</h1><p>Crie a empresa e o usuário proprietário. Isso será feito apenas uma vez.</p></div>
    <div className="field-grid">
      <div className="field"><label>Nome do chaveiro</label><div className="icon-input"><Building2 size={18}/><input value={form.companyName} onChange={e=>setForm({...form,companyName:e.target.value})}/></div></div>
      <div className="field"><label>Seu nome</label><div className="icon-input"><UserRound size={18}/><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></div></div>
    </div>
    <div className="field"><label>E-mail</label><input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></div>
    <div className="field-grid">
      <div className="field"><label>Senha</label><div className="password-field"><input type={showPassword?'text':'password'} value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/><button type="button" className="password-toggle" onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={19}/>:<Eye size={19}/>}</button></div></div>
      <div className="field"><label>Confirmar senha</label><input type={showPassword?'text':'password'} value={form.confirm} onChange={e=>setForm({...form,confirm:e.target.value})}/></div>
    </div>
    {error && <p className="form-message">{error}</p>}
    <button className="login-button" disabled={loading}>{loading?'Configurando…':<>Criar conta proprietária <ArrowRight size={20}/></>}</button>
  </form></Shell>;
}

function Login({ onLogin }: { onLogin: (token:string,user:User,remember:boolean)=>void }) {
  const [email,setEmail]=React.useState(''); const [password,setPassword]=React.useState(''); const [remember,setRemember]=React.useState(true);
  const [showPassword,setShowPassword]=React.useState(false); const [error,setError]=React.useState(''); const [loading,setLoading]=React.useState(false);
  React.useEffect(()=>{registerEvent('login_view_opened')},[]);
  async function submit(e:React.FormEvent){e.preventDefault();setError('');
    if(!/^\S+@\S+\.\S+$/.test(email)) return setError('Digite um e-mail válido.');
    if(password.length<6) return setError('Digite sua senha.');
    setLoading(true);
    const result=await api<{token:string;user:User}>('/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})});
    if(!result.success||!result.data){setError(result.error?.message||'Não foi possível entrar.');setLoading(false);return;}
    onLogin(result.data.token,result.data.user,remember);
  }
  return <Shell><form className="login-form" onSubmit={submit}>
    <div className="form-title"><h1>Entre na sua conta</h1></div>
    <label>E-mail</label><input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/>
    <label>Senha</label><div className="password-field"><input type={showPassword?'text':'password'} autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)}/><button type="button" className="password-toggle" onClick={()=>setShowPassword(v=>!v)}>{showPassword?<EyeOff size={19}/>:<Eye size={19}/>}</button></div>
    <div className="form-options"><label className="remember-option"><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/><span>Manter conectado</span></label><button className="forgot-password" type="button" onClick={()=>setError('A recuperação de senha será implementada depois do cadastro de usuários.')}>Esqueci minha senha</button></div>
    {error&&<p className="form-message">{error}</p>}
    <button className="login-button" disabled={loading}><span>{loading?'Entrando…':'Entrar'}</span>{!loading&&<ArrowRight size={20}/>}</button>
  </form></Shell>;
}

const navItems: { key: PageKey; label: string; icon: React.ElementType }[] = [
  { key: 'dashboard', label: 'Visão geral', icon: Gauge },
  { key: 'sales', label: 'Vendas', icon: ShoppingCart },
  { key: 'orders', label: 'Pedidos', icon: ReceiptText },
  { key: 'customers', label: 'Clientes', icon: Users },
  { key: 'products', label: 'Produtos e serviços', icon: Boxes },
  { key: 'generalCatalog', label: 'Catálogo Geral', icon: Library },
  { key: 'labels', label: 'Gerar etiquetas', icon: Printer },
  { key: 'technical', label: 'Consulta técnica', icon: BookOpenCheck },
  { key: 'stock', label: 'Estoque', icon: ClipboardList },
  { key: 'finance', label: 'Financeiro', icon: Wallet },
  { key: 'reports', label: 'Relatórios', icon: BarChart3 },
];

const adminNavItems: { key: PageKey; label: string; icon: React.ElementType }[] = [
  { key: 'admin', label: 'Painel central', icon: Gauge },
  { key: 'generalCatalogAdmin', label: 'Base Geral de Produtos', icon: Library },
  { key: 'generationFilesAdmin', label: 'Informações de geração', icon: FileSearch },
  { key: 'technical', label: 'Base técnica GestorKey', icon: BookOpenCheck },
  { key: 'referenceCatalog', label: 'Veículos e listas', icon: SlidersHorizontal },
  { key: 'technicalSuggestions', label: 'Sugestões de correção', icon: MessageSquarePlus },
];

function Toast({ toast }: { toast: ToastState }) {
  if (!toast) return null;
  return <div className={`toast ${toast.type}`}><span>{toast.type === 'success' ? <Check size={18}/> : <XCircle size={18}/>}</span>{toast.message}</div>;
}

function Modal({ title, subtitle, children, onClose, wide = false }: { title: string; subtitle?: string; children: React.ReactNode; onClose: () => void; wide?: boolean }) {
  React.useEffect(() => {
    const handler = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event)=>{if(event.target===event.currentTarget)onClose();}}>
    <section className={`modal-card ${wide?'wide':''}`} role="dialog" aria-modal="true">
      <header className="modal-header"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div><button type="button" onClick={onClose} aria-label="Fechar"><X size={21}/></button></header>
      {children}
    </section>
  </div>;
}

function ConfirmDialog({ title, message, confirmLabel, danger = false, onCancel, onConfirm, loading }: { title: string; message: string; confirmLabel: string; danger?: boolean; onCancel: () => void; onConfirm: () => void; loading?: boolean }) {
  return <Modal title={title} subtitle={message} onClose={onCancel}>
    <div className="confirm-body"><div className={`confirm-icon ${danger?'danger':''}`}>{danger?<AlertTriangle size={25}/>:<Check size={25}/>}</div></div>
    <footer className="modal-footer"><button type="button" className="secondary-button" onClick={onCancel}>Cancelar</button><button type="button" className={danger?'danger-button':'primary-action'} onClick={onConfirm} disabled={loading}>{loading?'Processando…':confirmLabel}</button></footer>
  </Modal>;
}

function LoadingPanel() {
  return <div className="content-loading"><RefreshCw size={22}/><span>Carregando informações…</span></div>;
}

function EmptyModule({ icon: Icon, title, description, actionLabel, onAction }: { icon: React.ElementType; title: string; description: string; actionLabel?: string; onAction?: () => void }) {
  return <div className="empty-state compact"><div className="empty-icon"><Icon size={28}/></div><h3>{title}</h3><p>{description}</p>{actionLabel&&onAction&&<button type="button" onClick={onAction}><Plus size={17}/>{actionLabel}</button>}</div>;
}

function StatStrip({ items }: { items: { label: string; value: string | number; tone?: string }[] }) {
  return <section className="stat-strip">{items.map((item)=><article key={item.label} className={item.tone||''}><span>{item.label}</span><strong>{item.value}</strong></article>)}</section>;
}

function PageToolbar({ search, onSearch, placeholder, children }: { search: string; onSearch: (value: string) => void; placeholder: string; children?: React.ReactNode }) {
  return <div className="module-toolbar"><div className="module-search"><Search size={18}/><input value={search} onChange={(e)=>onSearch(e.target.value)} placeholder={placeholder}/>{search&&<button type="button" onClick={()=>onSearch('')}><X size={16}/></button>}</div><div className="toolbar-filters">{children}</div></div>;
}

function Dashboard({ summary, firstName, companyName, onNavigate }: { summary: Summary; firstName: string; companyName: string; onNavigate: (page: PageKey) => void }) {
  const cards = [
    { label: 'Vendas hoje', value: String(summary.salesToday), helper: 'Nenhuma venda registrada', icon: ShoppingCart },
    { label: 'Faturamento hoje', value: formatMoney(summary.revenueToday), helper: 'Total recebido no dia', icon: TrendingUp },
    { label: 'Clientes', value: String(summary.customers), helper: 'Cadastrados no sistema', icon: Users },
    { label: 'Estoque baixo', value: String(summary.lowStock), helper: summary.lowStock ? 'Itens precisam de atenção' : 'Tudo certo por aqui', icon: ClipboardList },
  ];
  return <>
    <div className="page-heading"><div><span className="section-label">PAINEL PRINCIPAL</span><h1>Olá, {firstName}! <span>👋</span></h1><p>Acompanhe o movimento de <strong>{companyName}</strong> de forma simples.</p></div><button className="primary-action" onClick={()=>onNavigate('sales')}><Plus size={19}/> Nova venda</button></div>
    <section className="metrics-grid">{cards.map(({label,value,helper,icon:Icon})=><article className="metric-card" key={label}><div className="metric-icon"><Icon size={21}/></div><div><span>{label}</span><strong>{value}</strong><p>{helper}</p></div></article>)}</section>
    <section className="dashboard-grid">
      <article className="panel activity-panel"><div className="panel-heading"><div><h2>Movimento recente</h2><p>As últimas atividades aparecerão aqui.</p></div><button>Ver tudo</button></div><div className="empty-state"><div className="empty-icon"><KeyRound size={28}/></div><h3>Seu painel está pronto</h3><p>Cadastre seus clientes e produtos para deixar o GestorKey preparado para a primeira venda.</p><button onClick={()=>onNavigate('customers')}><Plus size={17}/> Cadastrar cliente</button></div></article>
      <article className="panel quick-panel"><div className="panel-heading"><div><h2>Acesso rápido</h2><p>Atalhos para o dia a dia.</p></div></div><div className="quick-list">
        <button onClick={()=>onNavigate('sales')}><span><ShoppingCart size={19}/></span><div><strong>Nova venda</strong><small>Iniciar atendimento</small></div><ArrowRight size={17}/></button>
        <button onClick={()=>onNavigate('customers')}><span><UserRound size={19}/></span><div><strong>Novo cliente</strong><small>Cadastrar rapidamente</small></div><ArrowRight size={17}/></button>
        <button onClick={()=>onNavigate('products')}><span><PackagePlus size={19}/></span><div><strong>Novo produto</strong><small>Produto ou serviço</small></div><ArrowRight size={17}/></button>
      </div></article>
    </section>
  </>;
}

function CustomerForm({ token, customer, onClose, onSaved }: { token: string; customer?: Customer | null; onClose: () => void; onSaved: (message: string) => void }) {
  const [form,setForm]=React.useState({
    name:customer?.name||'',
    phone:formatPhoneInput(customer?.phone||''),
    email:customer?.email||'',
    document:formatDocumentInput(customer?.document||''),
    notes:customer?.notes||''
  });
  const [error,setError]=React.useState(''); const [saving,setSaving]=React.useState(false);
  async function submit(event:React.FormEvent){
    event.preventDefault();setError('');
    const phoneDigits=onlyDigits(form.phone);
    const documentDigits=onlyDigits(form.document);
    if(form.name.trim().length<2)return setError('Informe o nome completo do cliente.');
    if(phoneDigits&&![10,11].includes(phoneDigits.length))return setError('Digite um telefone com DDD válido.');
    if(form.email.trim()&&!/^\S+@\S+\.\S+$/.test(form.email.trim()))return setError('Digite um e-mail válido.');
    if(documentDigits&&!isValidDocument(documentDigits))return setError(documentDigits.length<=11?'Digite um CPF válido.':'Digite um CNPJ válido.');
    setSaving(true);
    const payload={...form,name:form.name.trim(),email:form.email.trim(),phone:phoneDigits,document:documentDigits};
    const result=await api<{item:Customer}>(customer?`/customers/${customer.id}`:'/customers',authOptions(token,{method:customer?'PUT':'POST',body:JSON.stringify(payload)}));
    if(!result.success){setError(result.error?.message||'Não foi possível salvar o cliente.');setSaving(false);return;}
    onSaved(customer?'Cliente atualizado com sucesso.':'Cliente cadastrado com sucesso.');
  }
  return <Modal title={customer?'Editar cliente':'Novo cliente'} subtitle="Mantenha apenas as informações que ajudam no atendimento." onClose={onClose} wide>
    <form onSubmit={submit}>
      <div className="modal-body form-layout"><div className="form-row two"><div className="field"><label>Nome completo *</label><input autoFocus maxLength={100} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Ex.: João da Silva"/></div><div className="field"><label>WhatsApp / telefone</label><input inputMode="numeric" maxLength={15} value={form.phone} onChange={e=>setForm({...form,phone:formatPhoneInput(e.target.value)})} placeholder="(00) 00000-0000"/></div></div>
      <div className="form-row two"><div className="field"><label>E-mail</label><input type="email" maxLength={160} value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="cliente@email.com"/></div><div className="field"><label>CPF / CNPJ</label><input inputMode="numeric" maxLength={18} value={form.document} onChange={e=>setForm({...form,document:formatDocumentInput(e.target.value)})} placeholder="000.000.000-00"/></div></div>
      <div className="field"><label>Observações</label><textarea rows={4} maxLength={1000} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Veículos, preferências ou informações úteis para o atendimento"/></div>
      {error&&<p className="inline-error">{error}</p>}</div>
      <footer className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button className="primary-action" disabled={saving}>{saving?'Salvando…':customer?'Salvar alterações':'Cadastrar cliente'}</button></footer>
    </form>
  </Modal>;
}

function CustomersPage({ token, showToast, onDataChanged }: { token: string; showToast: (message:string,type?:'success'|'error')=>void; onDataChanged:()=>void }) {
  const [data,setData]=React.useState<CustomerData>({items:[],summary:{total:0,active:0,inactive:0}}); const [search,setSearch]=React.useState(''); const [status,setStatus]=React.useState('active');
  const [loading,setLoading]=React.useState(true); const [modal,setModal]=React.useState<Customer|null|undefined>(undefined); const [confirm,setConfirm]=React.useState<Customer|null>(null); const [processing,setProcessing]=React.useState(false);
  const load=React.useCallback(async()=>{setLoading(true);const params=new URLSearchParams({search,status});const result=await api<CustomerData>(`/customers?${params}`,authOptions(token));if(result.success&&result.data)setData(result.data);else showToast(result.error?.message||'Não foi possível carregar os clientes.','error');setLoading(false);},[search,status,token,showToast]);
  React.useEffect(()=>{const timer=setTimeout(load,220);return()=>clearTimeout(timer);},[load]);
  function saved(message:string){setModal(undefined);showToast(message);load();onDataChanged();}
  async function changeStatus(){if(!confirm)return;setProcessing(true);const result=await api(`/customers/${confirm.id}/status`,authOptions(token,{method:'PATCH',body:JSON.stringify({active:!confirm.active})}));setProcessing(false);if(!result.success){showToast(result.error?.message||'Não foi possível alterar o cliente.','error');return;}showToast(confirm.active?'Cliente desativado.':'Cliente reativado.');setConfirm(null);load();onDataChanged();}
  return <div className="module-page customers-page">
    <div className="page-heading"><div><span className="section-label">RELACIONAMENTO</span><h1>Clientes</h1><p>Encontre rapidamente quem já comprou ou solicitou um serviço.</p></div><button className="primary-action" onClick={()=>setModal(null)}><Plus size={19}/> Novo cliente</button></div>
    <StatStrip items={[{label:'Total de clientes',value:data.summary.total},{label:'Clientes ativos',value:data.summary.active},{label:'Inativos',value:data.summary.inactive}]}/>
    <article className="panel module-panel"><PageToolbar search={search} onSearch={setSearch} placeholder="Buscar cliente por nome, telefone ou e-mail"><select value={status} onChange={e=>setStatus(e.target.value)}><option value="active">Ativos</option><option value="inactive">Inativos</option><option value="all">Todos</option></select></PageToolbar>
      {loading?<LoadingPanel/>:data.items.length===0?<EmptyModule icon={Users} title={search?'Nenhum cliente encontrado':'Comece sua carteira de clientes'} description={search?'Tente buscar por outro nome, telefone ou e-mail.':'Cadastre o primeiro cliente para agilizar os próximos atendimentos.'} actionLabel={!search?'Novo cliente':undefined} onAction={()=>setModal(null)}/>:<>
        <div className="data-table-wrap customers-desktop-table"><table className="data-table"><thead><tr><th>Cliente</th><th>Contato</th><th>Documento</th><th>Status</th><th className="actions-column">Ações</th></tr></thead><tbody>{data.items.map(customer=><tr key={customer.id}><td><div className="entity-cell"><span className="entity-avatar">{initials(customer.name)}</span><div><strong>{customer.name}</strong><small>Cadastrado em {new Intl.DateTimeFormat('pt-BR').format(new Date(customer.createdAt))}</small></div></div></td><td><strong className="table-main">{customer.phone?formatPhoneInput(customer.phone):'Sem telefone'}</strong><small>{customer.email||'Sem e-mail'}</small></td><td>{customer.document?formatDocumentInput(customer.document):'—'}</td><td><span className={`status-pill ${customer.active?'active':'inactive'}`}>{customer.active?'Ativo':'Inativo'}</span></td><td><div className="row-actions"><button title="Editar" onClick={()=>setModal(customer)}><Pencil size={17}/></button><button title={customer.active?'Desativar':'Reativar'} onClick={()=>setConfirm(customer)}>{customer.active?<XCircle size={17}/>:<RotateCcw size={17}/>}</button></div></td></tr>)}</tbody></table></div>

        <div className="customers-mobile-list"><div className="customers-mobile-list-head"><h2>Lista de clientes</h2><span>{data.items.length} {data.items.length===1?'cliente':'clientes'}</span></div>{data.items.map((customer,index)=><article className="customer-mobile-card" key={customer.id}>
          <span className={`customer-mobile-avatar tone-${index%5}`}>{initials(customer.name)}</span>
          <div className="customer-mobile-main"><strong>{customer.name}</strong><span>{customer.phone?formatPhoneInput(customer.phone):'Sem telefone'}</span><small>{customer.email||customer.document?customer.email||formatDocumentInput(customer.document||''):'Sem e-mail cadastrado'}</small></div>
          <div className="customer-mobile-side"><span className={`status-pill ${customer.active?'active':'inactive'}`}>{customer.active?'Ativo':'Inativo'}</span><small>{customer.document?formatDocumentInput(customer.document):new Intl.DateTimeFormat('pt-BR').format(new Date(customer.createdAt))}</small><div><button aria-label="Editar cliente" onClick={()=>setModal(customer)}><Pencil size={16}/></button><button aria-label={customer.active?'Desativar cliente':'Reativar cliente'} onClick={()=>setConfirm(customer)}>{customer.active?<XCircle size={16}/>:<RotateCcw size={16}/>}</button></div></div>
        </article>)}</div>
      </>}
    </article>
    <button className="customer-mobile-add" onClick={()=>setModal(null)}><Plus size={20}/> Adicionar cliente</button>
    {modal!==undefined&&<CustomerForm token={token} customer={modal} onClose={()=>setModal(undefined)} onSaved={saved}/>} 
    {confirm&&<ConfirmDialog title={confirm.active?'Desativar cliente?':'Reativar cliente?'} message={confirm.active?'O histórico será preservado e ele poderá ser reativado depois.':'O cliente voltará a aparecer nas buscas e atendimentos.'} confirmLabel={confirm.active?'Desativar':'Reativar'} danger={confirm.active} onCancel={()=>setConfirm(null)} onConfirm={changeStatus} loading={processing}/>} 
  </div>;
}

function ProductForm({ token, product, onClose, onSaved }: { token:string; product?:Product|null; onClose:()=>void; onSaved:(message:string)=>void }) {
  const [form,setForm]=React.useState({
    name:product?.name||'',
    sku:product?.sku||'',
    type:product?.type||'PRODUCT',
    description:product?.description||'',
    unit:product?.unit||'UN',
    costPrice:moneyToInput(product?.costPrice),
    salePrice:moneyToInput(product?.salePrice),
    stock:product?formatQuantity(product.stock):'',
    minimumStock:product?formatQuantity(product.minimumStock):''
  });
  const [error,setError]=React.useState(''); const [saving,setSaving]=React.useState(false); const isService=form.type==='SERVICE';
  async function submit(event:React.FormEvent){
    event.preventDefault();setError('');
    const costPrice=parseMoneyInput(form.costPrice); const salePrice=parseMoneyInput(form.salePrice);
    const stock=parseQuantityInput(form.stock); const minimumStock=parseQuantityInput(form.minimumStock);
    if(form.name.trim().length<2)return setError('Informe o nome do produto ou serviço.');
    if(!Number.isFinite(costPrice)||!Number.isFinite(salePrice)||costPrice<0||salePrice<0)return setError('Confira os valores de custo e venda.');
    if(!isService&&(!Number.isFinite(stock)||!Number.isFinite(minimumStock)||stock<0||minimumStock<0))return setError('Confira as quantidades de estoque.');
    setSaving(true);
    const payload={...form,name:form.name.trim(),sku:form.sku.trim(),description:form.description.trim(),costPrice,salePrice,stock:isService?0:stock,minimumStock:isService?0:minimumStock};
    const result=await api<{item:Product}>(product?`/products/${product.id}`:'/products',authOptions(token,{method:product?'PUT':'POST',body:JSON.stringify(payload)}));
    if(!result.success){setError(result.error?.message||'Não foi possível salvar o item.');setSaving(false);return;}
    onSaved(product?'Item atualizado com sucesso.':isService?'Serviço cadastrado com sucesso.':'Produto cadastrado com sucesso.');
  }
  return <Modal title={product?'Editar item':'Novo produto ou serviço'} subtitle="Cadastre de forma simples. Você poderá completar mais detalhes depois." onClose={onClose} wide>
    <form onSubmit={submit}><div className="modal-body form-layout">
      <div className="segmented-control"><button type="button" className={!isService?'selected':''} onClick={()=>setForm({...form,type:'PRODUCT',unit:form.unit==='SV'?'UN':form.unit})}><Boxes size={18}/> Produto</button><button type="button" className={isService?'selected':''} onClick={()=>setForm({...form,type:'SERVICE',unit:'SV',stock:'',minimumStock:''})}><Settings size={18}/> Serviço</button></div>
      <div className="form-row two-wide"><div className="field"><label>Nome *</label><input autoFocus maxLength={120} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder={isService?'Ex.: Programação de chave':'Ex.: Chave canivete'}/></div><div className="field"><label>Código / SKU</label><input maxLength={40} value={form.sku} onChange={e=>setForm({...form,sku:e.target.value.toUpperCase().replace(/[^A-Z0-9._\/-]/g,'')})} placeholder="Opcional"/></div></div>
      <div className="field"><label>Descrição</label><textarea rows={3} maxLength={1000} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Informações que ajudam a identificar o item"/></div>
      <div className="form-row three"><div className="field"><label>Custo</label><input inputMode="numeric" value={form.costPrice} onChange={e=>setForm({...form,costPrice:formatMoneyInput(e.target.value)})} placeholder="0,00"/></div><div className="field"><label>Preço de venda *</label><input inputMode="numeric" value={form.salePrice} onChange={e=>setForm({...form,salePrice:formatMoneyInput(e.target.value)})} placeholder="0,00"/></div><div className="field"><label>Unidade</label><select value={form.unit} disabled={isService} onChange={e=>setForm({...form,unit:e.target.value})}><option value="UN">Unidade</option><option value="PC">Peça</option><option value="PAR">Par</option><option value="KIT">Kit</option><option value="MT">Metro</option><option value="SV">Serviço</option></select></div></div>
      {!isService&&<div className="stock-form-box"><div><strong>Controle de estoque</strong><small>{product?'O saldo atual é ajustado no módulo Estoque.':'Informe o saldo inicial e quando deseja receber alerta.'}</small></div><div className="form-row two"><div className="field"><label>{product?'Saldo atual':'Estoque inicial'}</label><input inputMode="decimal" value={form.stock} disabled={Boolean(product)} onChange={e=>setForm({...form,stock:formatQuantityInput(e.target.value)})} placeholder="0"/></div><div className="field"><label>Estoque mínimo</label><input inputMode="decimal" value={form.minimumStock} onChange={e=>setForm({...form,minimumStock:formatQuantityInput(e.target.value)})} placeholder="0"/></div></div></div>}
      {error&&<p className="inline-error">{error}</p>}
    </div><footer className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button className="primary-action" disabled={saving}>{saving?'Salvando…':product?'Salvar alterações':'Cadastrar item'}</button></footer></form>
  </Modal>;
}

function ProductsPage({ token, showToast, onDataChanged }: { token:string; showToast:(message:string,type?:'success'|'error')=>void; onDataChanged:()=>void }) {
  const [data,setData]=React.useState<ProductData>({items:[],summary:{total:0,products:0,services:0,inactive:0}}); const [search,setSearch]=React.useState(''); const [type,setType]=React.useState('ALL'); const [status,setStatus]=React.useState('active'); const [loading,setLoading]=React.useState(true);
  const [modal,setModal]=React.useState<Product|null|undefined>(undefined); const [confirm,setConfirm]=React.useState<Product|null>(null); const [processing,setProcessing]=React.useState(false);
  const load=React.useCallback(async()=>{setLoading(true);const params=new URLSearchParams({search,type,status});const result=await api<ProductData>(`/products?${params}`,authOptions(token));if(result.success&&result.data)setData(result.data);else showToast(result.error?.message||'Não foi possível carregar os itens.','error');setLoading(false);},[search,type,status,token,showToast]);
  React.useEffect(()=>{const timer=setTimeout(load,220);return()=>clearTimeout(timer);},[load]);
  function saved(message:string){setModal(undefined);showToast(message);load();onDataChanged();}
  async function changeStatus(){if(!confirm)return;setProcessing(true);const result=await api(`/products/${confirm.id}/status`,authOptions(token,{method:'PATCH',body:JSON.stringify({active:!confirm.active})}));setProcessing(false);if(!result.success){showToast(result.error?.message||'Não foi possível alterar o item.','error');return;}showToast(confirm.active?'Item desativado.':'Item reativado.');setConfirm(null);load();onDataChanged();}
  return <div className="module-page"><div className="page-heading"><div><span className="section-label">CATÁLOGO</span><h1>Produtos e serviços</h1><p>Organize o que você vende sem complicar o cadastro.</p></div><button className="primary-action" onClick={()=>setModal(null)}><Plus size={19}/> Novo item</button></div>
    <StatStrip items={[{label:'Produtos ativos',value:data.summary.products},{label:'Serviços ativos',value:data.summary.services},{label:'Itens inativos',value:data.summary.inactive}]}/>
    <article className="panel module-panel"><PageToolbar search={search} onSearch={setSearch} placeholder="Buscar por nome, código ou descrição"><div className="mini-tabs"><button className={type==='ALL'?'active':''} onClick={()=>setType('ALL')}>Todos</button><button className={type==='PRODUCT'?'active':''} onClick={()=>setType('PRODUCT')}>Produtos</button><button className={type==='SERVICE'?'active':''} onClick={()=>setType('SERVICE')}>Serviços</button></div><select value={status} onChange={e=>setStatus(e.target.value)}><option value="active">Ativos</option><option value="inactive">Inativos</option><option value="all">Todos</option></select></PageToolbar>
      {loading?<LoadingPanel/>:data.items.length===0?<EmptyModule icon={Boxes} title={search?'Nenhum item encontrado':'Seu catálogo começa aqui'} description={search?'Tente outro nome, código ou filtro.':'Cadastre produtos e serviços para deixar a venda rápida e organizada.'} actionLabel={!search?'Novo item':undefined} onAction={()=>setModal(null)}/>:<div className="data-table-wrap"><table className="data-table"><thead><tr><th>Item</th><th>Tipo</th><th>Preço</th><th>Estoque</th><th>Status</th><th className="actions-column">Ações</th></tr></thead><tbody>{data.items.map(product=><tr key={product.id}><td><div className="entity-cell"><span className={`entity-avatar item ${product.type.toLowerCase()}`}>{product.type==='PRODUCT'?<Boxes size={18}/>:<Settings size={18}/>}</span><div><strong>{product.name}</strong><small>{product.sku||'Sem código'}</small></div></div></td><td><span className={`type-pill ${product.type.toLowerCase()}`}>{product.type==='PRODUCT'?'Produto':'Serviço'}</span></td><td><strong className="table-main">{formatMoney(product.salePrice)}</strong><small>{product.costPrice>0?`Custo ${formatMoney(product.costPrice)}`:'Sem custo informado'}</small></td><td>{product.type==='SERVICE'?<span className="muted-text">Não controla</span>:<div className="stock-cell"><strong>{formatQuantity(product.stock)} {product.unit}</strong>{product.minimumStock>0&&<small>Mín. {formatQuantity(product.minimumStock)}</small>}</div>}</td><td><span className={`status-pill ${product.active?'active':'inactive'}`}>{product.active?'Ativo':'Inativo'}</span></td><td><div className="row-actions"><button title="Editar" onClick={()=>setModal(product)}><Pencil size={17}/></button><button title={product.active?'Desativar':'Reativar'} onClick={()=>setConfirm(product)}>{product.active?<XCircle size={17}/>:<RotateCcw size={17}/>}</button></div></td></tr>)}</tbody></table></div>}
    </article>
    {modal!==undefined&&<ProductForm token={token} product={modal} onClose={()=>setModal(undefined)} onSaved={saved}/>} 
    {confirm&&<ConfirmDialog title={confirm.active?'Desativar item?':'Reativar item?'} message={confirm.active?'Ele não aparecerá nas novas vendas, mas o histórico será mantido.':'O item voltará a ficar disponível no catálogo.'} confirmLabel={confirm.active?'Desativar':'Reativar'} danger={confirm.active} onCancel={()=>setConfirm(null)} onConfirm={changeStatus} loading={processing}/>} 
  </div>;
}

function StockAdjustment({ token, product, onClose, onSaved }: { token:string; product:Product; onClose:()=>void; onSaved:(message:string)=>void }) {
  const [operation,setOperation]=React.useState<'IN'|'OUT'|'SET'>('IN'); const [quantity,setQuantity]=React.useState(''); const [reason,setReason]=React.useState(''); const [error,setError]=React.useState(''); const [saving,setSaving]=React.useState(false);
  const parsedQuantity=parseQuantityInput(quantity);
  const preview=operation==='IN'?product.stock+parsedQuantity:operation==='OUT'?product.stock-parsedQuantity:parsedQuantity;
  async function submit(event:React.FormEvent){
    event.preventDefault();setError('');
    if(!quantity.trim()||!Number.isFinite(parsedQuantity)||parsedQuantity<0||(operation!=='SET'&&parsedQuantity===0))return setError('Informe uma quantidade válida.');
    if(operation==='OUT'&&parsedQuantity>product.stock)return setError('A saída é maior que o estoque disponível.');
    setSaving(true);
    const result=await api(`/stock/${product.id}/adjust`,authOptions(token,{method:'POST',body:JSON.stringify({operation,quantity:parsedQuantity,reason:reason.trim()})}));
    if(!result.success){setError(result.error?.message||'Não foi possível ajustar o estoque.');setSaving(false);return;}
    onSaved(operation==='IN'?'Entrada registrada.':operation==='OUT'?'Saída registrada.':'Contagem de estoque atualizada.');
  }
  return <Modal title="Ajustar estoque" subtitle={product.name} onClose={onClose}>
    <form onSubmit={submit}><div className="modal-body form-layout"><div className="stock-balance"><span>Saldo atual</span><strong>{formatQuantity(product.stock)} {product.unit}</strong></div>
      <div className="operation-grid"><button type="button" className={operation==='IN'?'selected':''} onClick={()=>setOperation('IN')}><ArrowDownToLine size={20}/><strong>Entrada</strong><small>Compra ou devolução</small></button><button type="button" className={operation==='OUT'?'selected':''} onClick={()=>setOperation('OUT')}><ArrowUpFromLine size={20}/><strong>Saída</strong><small>Uso, perda ou venda</small></button><button type="button" className={operation==='SET'?'selected':''} onClick={()=>setOperation('SET')}><SlidersHorizontal size={20}/><strong>Contagem</strong><small>Definir saldo correto</small></button></div>
      <div className="field"><label>{operation==='SET'?'Novo saldo':'Quantidade'} *</label><input autoFocus inputMode="decimal" value={quantity} onChange={e=>setQuantity(formatQuantityInput(e.target.value))} placeholder="0"/></div><div className="field"><label>Motivo / observação</label><input maxLength={200} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Ex.: Compra do fornecedor"/></div>
      {quantity&&Number.isFinite(preview)&&<div className={`stock-preview ${preview<0?'negative':''}`}><span>Saldo após o ajuste</span><strong>{formatQuantity(preview)} {product.unit}</strong></div>}{error&&<p className="inline-error">{error}</p>}</div>
      <footer className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button className="primary-action" disabled={saving}>{saving?'Registrando…':'Confirmar ajuste'}</button></footer>
    </form>
  </Modal>;
}

function MovementHistory({ token, product, onClose }: { token:string; product:Product; onClose:()=>void }) {
  const [items,setItems]=React.useState<StockMovement[]>([]); const [loading,setLoading]=React.useState(true);
  React.useEffect(()=>{api<{items:StockMovement[]}>(`/stock/${product.id}/movements`,authOptions(token)).then(result=>{if(result.success&&result.data)setItems(result.data.items);setLoading(false);});},[product.id,token]);
  const labels:Record<string,string>={IN:'Entrada',OUT:'Saída',SET:'Contagem',INITIAL:'Estoque inicial'};
  return <Modal title="Movimentações" subtitle={product.name} onClose={onClose} wide><div className="modal-body history-body">{loading?<LoadingPanel/>:items.length===0?<EmptyModule icon={History} title="Sem movimentações" description="Os ajustes de estoque aparecerão aqui."/>:<div className="movement-list">{items.map(item=><article key={item.id}><span className={`movement-icon ${item.change>=0?'in':'out'}`}>{item.change>=0?<ArrowDownToLine size={18}/>:<ArrowUpFromLine size={18}/>}</span><div><strong>{labels[item.type]||item.type}</strong><small>{item.reason||'Sem observação'} · {formatDate(item.createdAt)}</small></div><span className="movement-values"><strong>{item.change>0?'+':''}{formatQuantity(item.change)}</strong><small>Saldo {formatQuantity(item.balanceAfter)}</small></span></article>)}</div>}</div><footer className="modal-footer"><button className="secondary-button" onClick={onClose}>Fechar</button></footer></Modal>;
}

function StockPage({ token, role, showToast, onDataChanged }: { token:string; role:string; showToast:(message:string,type?:'success'|'error')=>void; onDataChanged:()=>void }) {
  const [data,setData]=React.useState<StockData>({items:[],allItems:[],summary:{totalItems:0,lowStock:0,outOfStock:0,stockValue:0}}); const [search,setSearch]=React.useState(''); const [attention,setAttention]=React.useState(false); const [loading,setLoading]=React.useState(true); const [adjust,setAdjust]=React.useState<Product|null>(null); const [history,setHistory]=React.useState<Product|null>(null);
  const load=React.useCallback(async()=>{setLoading(true);const params=new URLSearchParams({search,attention:String(attention)});const result=await api<StockData>(`/stock?${params}`,authOptions(token));if(result.success&&result.data)setData(result.data);else showToast(result.error?.message||'Não foi possível carregar o estoque.','error');setLoading(false);},[search,attention,token,showToast]);
  React.useEffect(()=>{const timer=setTimeout(load,220);return()=>clearTimeout(timer);},[load]);
  function saved(message:string){setAdjust(null);showToast(message);load();onDataChanged();}
  function stockState(item:Product){if(item.stock<=0)return{label:'Sem estoque',className:'danger'};if(item.minimumStock>0&&item.stock<=item.minimumStock)return{label:'Estoque baixo',className:'warning'};return{label:'Normal',className:'active'};}
  return <div className="module-page stock-page"><div className="page-heading"><div><span className="section-label">CONTROLE DE SALDO</span><h1>Estoque</h1><p>Conte, reajuste, importe e imprima sem perder o controle das alterações.</p></div></div>
    <StatStrip items={[{label:'Produtos controlados',value:data.summary.totalItems},{label:'Estoque baixo',value:data.summary.lowStock,tone:data.summary.lowStock?'warning':''},{label:'Sem estoque',value:data.summary.outOfStock,tone:data.summary.outOfStock?'danger':''},{label:'Valor em custo',value:formatMoney(data.summary.stockValue)}]}/>
    <StockTools token={token} products={data.allItems} currentSearch={search} role={role} showToast={showToast} onSaved={()=>{load();onDataChanged();}}/>
    <article className="panel module-panel"><PageToolbar search={search} onSearch={setSearch} placeholder="Buscar produto ou código"><label className="filter-checkbox"><input type="checkbox" checked={attention} onChange={e=>setAttention(e.target.checked)}/><span>Somente itens com atenção</span></label></PageToolbar>
      {loading?<LoadingPanel/>:data.items.length===0?<EmptyModule icon={ClipboardList} title={search||attention?'Nenhum produto neste filtro':'Nenhum produto com estoque'} description={search||attention?'Limpe a busca ou altere o filtro.':'Cadastre um produto para começar o controle de estoque.'}/>:<>
        <div className="data-table-wrap desktop-stock-list"><table className="data-table stock-table"><thead><tr><th>Produto</th><th>Saldo atual</th><th>Mínimo</th><th>Situação</th><th>Valor em custo</th><th className="actions-column">Ações</th></tr></thead><tbody>{data.items.map(product=>{const state=stockState(product);return <tr key={product.id}><td><div className="entity-cell"><span className="entity-avatar item product"><Boxes size={18}/></span><div><strong>{product.name}</strong><small>{product.sku||'Sem código'} · {product.unit}</small></div></div></td><td><strong className="stock-number">{formatQuantity(product.stock)}</strong></td><td>{product.minimumStock>0?formatQuantity(product.minimumStock):'—'}</td><td><span className={`status-pill ${state.className}`}>{state.label}</span></td><td>{formatMoney(product.stock*product.costPrice)}</td><td><div className="row-actions expanded"><button className="text-action" onClick={()=>setAdjust(product)}><SlidersHorizontal size={16}/> Ajustar</button><button title="Histórico" onClick={()=>setHistory(product)}><History size={17}/></button></div></td></tr>})}</tbody></table></div>
        <div className="mobile-stock-list">{data.items.map(product=>{const state=stockState(product);return <details className="mobile-stock-card" key={`mobile-${product.id}`}>
          <summary>
            <span className="mobile-stock-icon"><Boxes size={17}/></span>
            <span className="mobile-stock-main"><strong>{product.name}</strong><small>{product.sku||product.barcode||'Sem código'} · {product.unit}</small></span>
            <span className={`mobile-stock-qty ${state.className}`}><strong>{formatQuantity(product.stock)}</strong><small>{state.label}</small></span>
            <ChevronDown size={17}/>
          </summary>
          <div className="mobile-stock-details">
            <div><span>Estoque mínimo</span><strong>{product.minimumStock>0?formatQuantity(product.minimumStock):'Não definido'}</strong></div>
            <div><span>Valor em custo</span><strong>{formatMoney(product.stock*product.costPrice)}</strong></div>
            <div className="mobile-stock-actions"><button onClick={()=>setAdjust(product)}><SlidersHorizontal size={15}/> Ajustar</button><button onClick={()=>setHistory(product)}><History size={15}/> Histórico</button></div>
          </div>
        </details>})}</div>
      </>}
    </article>{adjust&&<StockAdjustment token={token} product={adjust} onClose={()=>setAdjust(null)} onSaved={saved}/>} {history&&<MovementHistory token={token} product={history} onClose={()=>setHistory(null)}/>}
  </div>;
}

function ModulePlaceholder({ page }: { page: PageKey }) {
  const item = [...navItems, ...adminNavItems].find(x=>x.key===page);
  const labels: Record<PageKey,string> = { dashboard:'Visão geral', sales:'Vendas', orders:'Pedidos', customers:'Clientes', products:'Produtos e serviços', generalCatalog:'Catálogo Geral', labels:'Gerar etiquetas', technical:'Consulta técnica', admin:'Painel central', generalCatalogAdmin:'Base Geral de Produtos', generationFilesAdmin:'Informações de geração', referenceCatalog:'Veículos e listas', technicalSuggestions:'Sugestões técnicas', stock:'Estoque', finance:'Financeiro', reports:'Relatórios', settings:'Configurações' };
  const Icon = item?.icon || Settings;
  return <div className="module-page"><div className="page-heading"><div><span className="section-label">MÓDULO</span><h1>{labels[page]}</h1><p>Esta área já está encaixada na navegação definitiva do GestorKey.</p></div></div><article className="panel module-placeholder"><div className="placeholder-icon"><Icon size={34}/></div><h2>{labels[page]} entra na próxima fase</h2><p>Clientes, produtos e estoque já estão funcionais. Agora esta será a próxima construção sem quebrar a base atual.</p><span>Planejado para a próxima versão</span></article></div>;
}

function AppLayout({user,onLogout,token}:{user:User;onLogout:()=>void;token:string}) {
  const [page,setPage]=React.useState<PageKey>('dashboard'); const [sidebarOpen,setSidebarOpen]=React.useState(false); const [summary,setSummary]=React.useState<Summary>({customers:0,products:0,salesToday:0,revenueToday:0,lowStock:0}); const [toast,setToast]=React.useState<ToastState>(null);
  const showToast=React.useCallback((message:string,type:'success'|'error'='success')=>{const next={id:Date.now(),message,type} as ToastState;setToast(next);window.setTimeout(()=>setToast(current=>current&&current.id===next?.id?null:current),3200);},[]);
  const loadSummary=React.useCallback(()=>{api<Summary>('/dashboard/summary',authOptions(token)).then(r=>{if(r.success&&r.data)setSummary(r.data);});},[token]);
  React.useEffect(loadSummary,[loadSummary]);
  function navigate(next:PageKey){setPage(next);setSidebarOpen(false);registerEvent('navigation_clicked',{page:next});}
  return <main className="app-shell">
    <Toast toast={toast}/>{sidebarOpen&&<button className="mobile-backdrop" aria-label="Fechar menu" onClick={()=>setSidebarOpen(false)}/>} 
    <aside className={`sidebar ${sidebarOpen?'open':''}`}>
      <div className="sidebar-brand"><img src="/gestorkey-logo.png" alt="GestorKey"/><button className="close-sidebar" onClick={()=>setSidebarOpen(false)}><X size={20}/></button></div>
      <div className="sidebar-menus">
        <div className="company-chip"><div>{initials(user.company.name)}</div><span><small>CHAVEIRO ATUAL</small><strong>{user.company.name}</strong></span><ChevronDown size={16}/></div>
        <nav className="sidebar-nav"><span>MENU PRINCIPAL</span>{navItems.map(({key,label,icon:Icon})=><button key={key} className={page===key?'active':''} onClick={()=>navigate(key)}><Icon size={19}/><span>{label}</span>{key==='stock'&&summary.lowStock>0&&<b>{summary.lowStock}</b>}</button>)}</nav>
        {user.role==='SUPER_ADMIN'&&<nav className="sidebar-nav admin-nav"><span>ADMINISTRAÇÃO GESTORKEY</span>{adminNavItems.map(({key,label,icon:Icon})=><button key={`admin-${key}`} className={page===key?'active':''} onClick={()=>navigate(key)}><Icon size={19}/><span>{label}</span></button>)}</nav>}
      </div>
      <div className="sidebar-bottom"><button className={page==='settings'?'active':''} onClick={()=>navigate('settings')}><Settings size={19}/> Configurações</button><button><CircleHelp size={19}/> Ajuda e suporte</button><div className="version-chip">GestorKey v{VERSION}</div></div>
    </aside>
    <section className="workspace">
      <header className="topbar"><button className="menu-toggle" onClick={()=>setSidebarOpen(true)}><Menu size={22}/></button><div className="topbar-context"><span>GESTORKEY</span><strong>{user.company.name}</strong></div><div className="topbar-actions"><button className="icon-button" title="Notificações"><Bell size={19}/>{summary.lowStock>0&&<i/>}</button><button className="logout-button" onClick={onLogout} title="Sair"><LogOut size={19}/></button></div></header>
      <div className="page-content">{page==='dashboard'?<Dashboard summary={summary} firstName={user.name.split(' ')[0]} companyName={user.company.name} onNavigate={navigate}/>:page==='sales'?<SalesPage token={token} role={user.role} showToast={showToast} onDataChanged={loadSummary}/>:page==='orders'?<OrdersPage token={token} showToast={showToast}/>:page==='customers'?<CustomersPage token={token} showToast={showToast} onDataChanged={loadSummary}/>:page==='products'?<SmartProductsPage token={token} role={user.role} showToast={showToast} onDataChanged={loadSummary}/>:page==='generalCatalog'?<GeneralCatalogPage token={token} showToast={showToast} onDataChanged={loadSummary}/>:page==='labels'?<LabelsPage token={token} showToast={showToast}/>:page==='technical'?<TechnicalConsultationPage token={token} role={user.role} showToast={showToast}/>:page==='admin'?<AdminDashboardPage token={token} showToast={showToast} onNavigate={navigate}/>:page==='generalCatalogAdmin'?<GeneralCatalogAdminPage token={token} showToast={showToast}/>:page==='generationFilesAdmin'?<GenerationFilesAdminPage token={token} showToast={showToast}/>:page==='referenceCatalog'?<ReferenceCatalogAdminPage token={token} showToast={showToast}/>:page==='technicalSuggestions'?<TechnicalSuggestionsAdminPage token={token} showToast={showToast}/>:page==='stock'?<StockPage token={token} role={user.role} showToast={showToast} onDataChanged={loadSummary}/>:<ModulePlaceholder page={page}/>}</div>
    </section>
    <nav className="mobile-bottom-nav" aria-label="Navegação principal">
      <button className={page==='dashboard'?'active':''} onClick={()=>navigate('dashboard')}><Gauge size={20}/><span>Início</span></button>
      <button className={page==='sales'?'active':''} onClick={()=>navigate('sales')}><ShoppingCart size={20}/><span>Vendas</span></button>
      <button className={page==='orders'?'active':''} onClick={()=>navigate('orders')}><ReceiptText size={20}/><span>Pedidos</span></button>
      <button className={page==='customers'?'active':''} onClick={()=>navigate('customers')}><Users size={20}/><span>Clientes</span></button>
      <button onClick={()=>setSidebarOpen(true)}><Menu size={20}/><span>Menu</span></button>
    </nav>
  </main>;
}

function App(){
  const [checking,setChecking]=React.useState(true); const [configured,setConfigured]=React.useState(true); const [user,setUser]=React.useState<User|null>(null); const [token,setToken]=React.useState('');
  React.useEffect(()=>{(async()=>{try{const status=await api<{configured:boolean}>('/setup/status');setConfigured(Boolean(status.data?.configured));
    const savedToken=localStorage.getItem('gestorkey.token')||sessionStorage.getItem('gestorkey.token'); if(savedToken){const me=await api<{user:User}>('/auth/me',{headers:{Authorization:`Bearer ${savedToken}`}});if(me.success&&me.data){setUser(me.data.user);setToken(savedToken)}else{localStorage.removeItem('gestorkey.token');sessionStorage.removeItem('gestorkey.token')}}
  }catch{}finally{setChecking(false)}})()},[]);
  function login(nextToken:string,nextUser:User,remember:boolean){(remember?localStorage:sessionStorage).setItem('gestorkey.token',nextToken);setToken(nextToken);setUser(nextUser);registerEvent('login_success',{email:nextUser.email});}
  function logout(){localStorage.removeItem('gestorkey.token');sessionStorage.removeItem('gestorkey.token');setUser(null);setToken('');registerEvent('logout_clicked');}
  if(checking)return <div className="loading-screen"><img src="/gestorkey-logo.png" alt="GestorKey"/><span>Preparando o GestorKey…</span></div>;
  if(!configured)return <Setup onDone={()=>setConfigured(true)}/>;
  return user?<AppLayout user={user} token={token} onLogout={logout}/>:<Login onLogin={login}/>;
}

createRoot(document.getElementById('root')!).render(<App/>);
