import React from 'react';
import {
  AlertTriangle, ArrowDownToLine, Check, ChevronDown, Download, FileSpreadsheet, History,
  Percent, Printer, RotateCcw, Save, Search, SlidersHorizontal, Upload, X,
} from 'lucide-react';
import { downloadXlsx, readSpreadsheetRows } from './xlsx-lite';
import './bulk-stock.css';

const API_URL = 'http://localhost:3233';

type ToastFn = (message: string, type?: 'success' | 'error') => void;
export type StockToolProduct = {
  id: string;
  name: string;
  sku: string | null;
  barcode?: string | null;
  manufacturer?: string | null;
  category?: string;
  unit: string;
  costPrice: number;
  salePrice: number;
  stock: number;
  minimumStock: number;
  updatedAt: string;
};

type StockEdit = { newCost: string; newPrice: string; newStock: string };
type StockMode = 'SET' | 'ADD';
type InventoryBatch = {
  id: string;
  source: string;
  createdAt: string;
  createdByName: string | null;
  items: Array<{
    id: string;
    productName: string;
    stockBefore: number;
    stockAfter: number;
    costBefore: number;
    costAfter: number;
    saleBefore: number;
    saleAfter: number;
  }>;
};

type ImportRow = {
  line: number;
  product?: StockToolProduct;
  mode: StockMode;
  newStock?: number;
  newCost?: number;
  newPrice?: number;
  error?: string;
};

const CATEGORY_LABELS: Record<string, string> = {
  GENERAL: 'Produto comum', AUTOMOTIVE_COMMON: 'Chave automotiva comum', TRANSPONDER_KEY: 'Chave com transponder',
  REMOTE_KEY: 'Chave com telecomando', FLIP_KEY: 'Chave canivete', PROXIMITY_KEY: 'Chave presença/cartão',
  UNIVERSAL_KEY: 'Chave universal', UNIVERSAL_PROXIMITY_KEY: 'Presença universal', RESIDENTIAL_KEY: 'Chave residencial',
  REMOTE_CONTROL: 'Controle remoto', BLADE: 'Lâmina', TRANSPONDER: 'Transponder', BATTERY: 'Bateria',
  LOGO: 'Logotipo', SHELL: 'Carcaça', REMOTE_MODULE: 'Telecomando', OTHER_COMPONENT: 'Outro componente',
};

function money(value: number) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);
}
function quantity(value: number) {
  return new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 }).format(value || 0);
}
function parseBrazilianNumber(value: unknown) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : Number.NaN;
  const raw = String(value ?? '').trim();
  if (!raw) return Number.NaN;
  const normalized = raw.includes(',') ? raw.replace(/\./g, '').replace(',', '.') : raw;
  const parsed = Number(normalized.replace(/[^\d.-]/g, ''));
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}
function inputNumber(value: string) {
  return value.replace('.', ',').replace(/[^\d,-]/g, '').replace(/(,.*),/g, '$1').slice(0, 16);
}
function apiHeaders(token: string) {
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}
function fileName(prefix: string, ext: string) {
  const stamp = new Date().toISOString().slice(0, 10);
  return `${prefix}-${stamp}.${ext}`;
}
function normalizeHeader(value: unknown) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
}
function firstValue(row: Record<string, unknown>, alternatives: string[]) {
  const entries = Object.entries(row);
  for (const wanted of alternatives) {
    const found = entries.find(([key]) => normalizeHeader(key) === wanted);
    if (found) return found[1];
  }
  return '';
}
function triggerBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
function csvEscape(value: unknown) {
  const text = String(value ?? '');
  return /[;"\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
function exportWorkbook(products: StockToolProduct[], kind: 'CURRENT' | 'EMPTY' | 'EXAMPLE') {
  const headers = ['ID do produto', 'Código interno', 'Código de barras', 'Nome', 'Categoria', 'Custo atual', 'Novo custo', 'Preço atual', 'Novo preço', 'Estoque atual', 'Novo estoque', 'Modo do estoque'];
  let rows: Array<Array<string | number>> = [];
  if (kind === 'CURRENT') {
    rows = products.map((item) => [item.id, item.sku ?? '', item.barcode ?? '', item.name, CATEGORY_LABELS[item.category ?? 'GENERAL'] ?? item.category ?? '', item.costPrice, '', item.salePrice, '', item.stock, '', 'DEFINIR']);
  } else if (kind === 'EXAMPLE') {
    rows = [
      ['produto-id-exemplo-1', 'LAM-HU100', '789000000001', 'Lâmina HU100', 'Lâmina', 12, 13.5, 25, 29.9, 18, 25, 'DEFINIR'],
      ['produto-id-exemplo-2', 'BAT-CR2032', '789000000002', 'Bateria CR2032', 'Bateria', 3.5, '', 10, 11.9, 48, 20, 'ADICIONAR'],
    ];
  } else rows = [['', '', '', '', '', '', '', '', '', '', '', 'DEFINIR']];
  downloadXlsx([
    { name: 'Estoque', rows: [headers, ...rows], widths: [22, 18, 18, 34, 24, 14, 14, 14, 14, 14, 14, 18] },
    { name: 'Instruções', rows: [
      ['COMO PREENCHER'],
      ['Use o ID, código interno, código de barras ou nome para identificar o produto.'],
      ['Preencha somente os campos Novo custo, Novo preço e Novo estoque que deseja alterar.'],
      ['Modo DEFINIR: o Novo estoque será o saldo final contado.'],
      ['Modo ADICIONAR: o Novo estoque será somado ao saldo atual como entrada.'],
      ['Não altere as colunas de valores atuais; elas servem apenas como referência.'],
    ], widths: [80] },
  ], fileName(kind === 'CURRENT' ? 'estoque-atual' : kind === 'EXAMPLE' ? 'exemplo-importacao-estoque' : 'modelo-importacao-estoque', 'xlsx'));
}
function exportCsv(products: StockToolProduct[]) {
  const headers = ['ID do produto', 'Código interno', 'Código de barras', 'Nome', 'Categoria', 'Custo atual', 'Novo custo', 'Preço atual', 'Novo preço', 'Estoque atual', 'Novo estoque', 'Modo do estoque'];
  const rows = products.map((item) => [item.id, item.sku ?? '', item.barcode ?? '', item.name, CATEGORY_LABELS[item.category ?? 'GENERAL'] ?? item.category ?? '', item.costPrice, '', item.salePrice, '', item.stock, '', 'DEFINIR']);
  const csv = [headers, ...rows].map((row) => row.map(csvEscape).join(';')).join('\r\n');
  triggerBlob(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }), fileName('estoque-atual', 'csv'));
}

function Overlay({ title, subtitle, onClose, children, footer, wide = false }: { title: string; subtitle?: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode; wide?: boolean }) {
  return <div className="bulk-overlay" role="dialog" aria-modal="true">
    <section className={`bulk-card ${wide ? 'wide' : ''}`}>
      <header><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button onClick={onClose} aria-label="Fechar"><X size={20}/></button></header>
      <div className="bulk-content">{children}</div>
      {footer && <footer>{footer}</footer>}
    </section>
  </div>;
}

export function BulkInventoryModal({ token, products, canChangePrices, showToast, onClose, onSaved }: { token: string; products: StockToolProduct[]; canChangePrices: boolean; showToast: ToastFn; onClose: () => void; onSaved: () => void }) {
  const [mode, setMode] = React.useState<StockMode>('SET');
  const [search, setSearch] = React.useState('');
  const [category, setCategory] = React.useState('ALL');
  const [order, setOrder] = React.useState<'AZ' | 'ZA'>('AZ');
  const [attention, setAttention] = React.useState<'ALL' | 'LOW' | 'OUT' | 'CHANGED'>('ALL');
  const [edits, setEdits] = React.useState<Record<string, StockEdit>>({});
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [saving, setSaving] = React.useState(false);
  const [conflicts, setConflicts] = React.useState<string[]>([]);
  const [draftFound, setDraftFound] = React.useState(false);
  const [percentOpen, setPercentOpen] = React.useState(false);
  const [percent, setPercent] = React.useState('');
  const [percentTarget, setPercentTarget] = React.useState<'PRICE' | 'COST'>('PRICE');
  const [rounding, setRounding] = React.useState<'NONE' | '90' | '99' | 'WHOLE'>('NONE');
  const [percentApplied, setPercentApplied] = React.useState(false);
  const inputRefs = React.useRef<Record<string, HTMLInputElement | null>>({});
  const draftKey = 'gestorkey-inventory-draft-v2';

  React.useEffect(() => {
    try { if (localStorage.getItem(draftKey)) setDraftFound(true); } catch { /* ignore */ }
  }, []);
  React.useEffect(() => {
    if (!Object.keys(edits).length && !selectedIds.length) return;
    const timer = window.setTimeout(() => {
      try { localStorage.setItem(draftKey, JSON.stringify({ mode, edits, selectedIds, savedAt: new Date().toISOString() })); } catch { /* ignore */ }
    }, 350);
    return () => window.clearTimeout(timer);
  }, [edits, mode, selectedIds]);

  const categories = React.useMemo(() => [...new Set(products.map((item) => item.category ?? 'GENERAL'))].sort(), [products]);
  const hasEdit = React.useCallback((item: StockToolProduct) => {
    const edit = edits[item.id];
    return Boolean(edit && (edit.newCost.trim() || edit.newPrice.trim() || edit.newStock.trim()));
  }, [edits]);
  const filtered = React.useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter((item) => {
      if (category !== 'ALL' && (item.category ?? 'GENERAL') !== category) return false;
      if (term && ![item.name, item.sku, item.barcode, item.manufacturer].some((value) => String(value ?? '').toLowerCase().includes(term))) return false;
      if (attention === 'LOW' && !(item.minimumStock > 0 && item.stock <= item.minimumStock)) return false;
      if (attention === 'OUT' && item.stock > 0) return false;
      if (attention === 'CHANGED' && !hasEdit(item)) return false;
      return true;
    }).sort((a, b) => order === 'AZ' ? a.name.localeCompare(b.name, 'pt-BR') : b.name.localeCompare(a.name, 'pt-BR'));
  }, [products, category, search, attention, order, hasEdit]);

  const changed = products.filter(hasEdit);
  const filteredIds = filtered.map((item) => item.id);
  const selectedSet = React.useMemo(() => new Set(selectedIds), [selectedIds]);
  const selectedProducts = products.filter((item) => selectedSet.has(item.id));
  const allFilteredSelected = Boolean(filteredIds.length) && filteredIds.every((id) => selectedSet.has(id));

  function toggleSelected(id: string) {
    setSelectedIds((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }
  function toggleFiltered() {
    setSelectedIds((current) => {
      const currentSet = new Set(current);
      if (allFilteredSelected) filteredIds.forEach((id) => currentSet.delete(id));
      else filteredIds.forEach((id) => currentSet.add(id));
      return [...currentSet];
    });
  }
  function clearSelectedEdits() {
    if (!selectedIds.length) return showToast('Selecione pelo menos um produto.', 'error');
    setEdits((current) => {
      const next = { ...current };
      selectedIds.forEach((id) => delete next[id]);
      return next;
    });
    showToast('Campos dos itens selecionados foram limpos.');
  }
  function update(id: string, field: keyof StockEdit, value: string) {
    setEdits((current) => ({ ...current, [id]: { ...(current[id] ?? { newCost: '', newPrice: '', newStock: '' }), [field]: inputNumber(value) } }));
  }
  function restoreDraft() {
    try {
      const parsed = JSON.parse(localStorage.getItem(draftKey) ?? '{}') as { mode?: StockMode; edits?: Record<string, StockEdit>; selectedIds?: string[] };
      if (parsed.edits) setEdits(parsed.edits);
      if (parsed.mode) setMode(parsed.mode);
      if (parsed.selectedIds) setSelectedIds(parsed.selectedIds);
      setDraftFound(false);
      showToast('Rascunho recuperado.');
    } catch { showToast('Não foi possível recuperar o rascunho.', 'error'); }
  }
  function discardDraft() {
    localStorage.removeItem(draftKey);
    setDraftFound(false);
    setEdits({});
    setSelectedIds([]);
  }
  function applyPercent() {
    if (!canChangePrices) return showToast('Seu usuário não pode reajustar custo ou preço.', 'error');
    if (!selectedProducts.length) return showToast('Selecione os produtos que receberão o reajuste.', 'error');
    const parsed = parseBrazilianNumber(percent);
    if (!Number.isFinite(parsed) || parsed === 0) return showToast('Informe uma porcentagem diferente de zero.', 'error');
    const next = { ...edits };
    const round = (value: number) => {
      if (rounding === 'WHOLE') return Math.round(value);
      if (rounding === '90') return Math.floor(value) + .9;
      if (rounding === '99') return Math.floor(value) + .99;
      return Math.round(value * 100) / 100;
    };
    selectedProducts.forEach((item) => {
      const base = percentTarget === 'PRICE' ? item.salePrice : item.costPrice;
      const value = round(base * (1 + parsed / 100));
      next[item.id] = { ...(next[item.id] ?? { newCost: '', newPrice: '', newStock: '' }), [percentTarget === 'PRICE' ? 'newPrice' : 'newCost']: String(value).replace('.', ',') };
    });
    setEdits(next);
    setPercentApplied(true);
    setPercentOpen(false);
    showToast(`Reajuste aplicado a ${selectedProducts.length} produto(s) selecionado(s).`);
  }
  function barcodeEnter(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return;
    const exact = products.find((item) => item.barcode && item.barcode === search.trim());
    if (!exact) return;
    event.preventDefault();
    setCategory('ALL'); setAttention('ALL');
    setSelectedIds((current) => current.includes(exact.id) ? current : [...current, exact.id]);
    window.setTimeout(() => inputRefs.current[exact.id]?.focus(), 50);
  }
  async function submit() {
    setConflicts([]);
    const items = changed.map((item) => {
      const edit = edits[item.id];
      const stock = parseBrazilianNumber(edit.newStock);
      const cost = parseBrazilianNumber(edit.newCost);
      const price = parseBrazilianNumber(edit.newPrice);
      return {
        productId: item.id,
        expectedStock: item.stock,
        expectedUpdatedAt: item.updatedAt,
        stockMode: mode,
        ...(Number.isFinite(stock) ? { newStock: stock } : {}),
        ...(Number.isFinite(cost) ? { newCostPrice: cost } : {}),
        ...(Number.isFinite(price) ? { newSalePrice: price } : {}),
      };
    });
    if (!items.length) return showToast('Nenhuma alteração foi preenchida.', 'error');
    if (items.some((item) => ('newStock' in item && Number(item.newStock) < 0) || ('newCostPrice' in item && Number(item.newCostPrice) < 0) || ('newSalePrice' in item && Number(item.newSalePrice) < 0))) return showToast('Não use valores negativos.', 'error');
    if (!window.confirm(`Confirmar ${items.length} produto(s) alterado(s)? Campos vazios serão ignorados.`)) return;
    setSaving(true);
    const response = await fetch(`${API_URL}/stock/bulk-update`, { method: 'POST', headers: apiHeaders(token), body: JSON.stringify({ source: percentApplied && items.every((item) => !('newStock' in item)) ? 'PERCENT_ADJUSTMENT' : mode === 'ADD' ? 'BULK_ENTRY' : 'BULK_INVENTORY', items }) });
    const result = await response.json();
    setSaving(false);
    if (!response.ok || !result.success) {
      if (response.status === 409 && Array.isArray(result.data?.conflicts)) setConflicts(result.data.conflicts.map((item: { name: string; currentStock: number }) => `${item.name} agora está com ${quantity(item.currentStock)} em estoque.`));
      return showToast(result.error?.message ?? 'Não foi possível salvar as alterações.', 'error');
    }
    localStorage.removeItem(draftKey);
    showToast(`${result.data.updated} produto(s) atualizados com segurança.`);
    onSaved();
    onClose();
  }

  return <Overlay title="Atualizar estoque em massa" subtitle="Preencha somente o que deseja mudar. Campos vazios permanecem como estão." onClose={onClose} wide footer={<><span className="bulk-footer-summary"><strong>{changed.length}</strong> alterado(s) · <strong>{selectedIds.length}</strong> selecionado(s)</span><button className="bulk-secondary" onClick={onClose}>Cancelar</button><button className="bulk-primary" onClick={submit} disabled={saving}><Save size={17}/>{saving ? 'Salvando...' : 'Revisar e salvar'}</button></>}>
    {draftFound && <div className="bulk-draft"><History size={18}/><div><strong>Encontramos um inventário não finalizado</strong><small>Você pode continuar exatamente de onde parou.</small></div><button onClick={restoreDraft}>Recuperar</button><button onClick={discardDraft}>Descartar</button></div>}
    <div className="bulk-mode"><button className={mode === 'SET' ? 'active' : ''} onClick={() => setMode('SET')}><SlidersHorizontal size={18}/><span><strong>Definir saldo final</strong><small>Use para contagem ou inventário</small></span></button><button className={mode === 'ADD' ? 'active' : ''} onClick={() => setMode('ADD')}><ArrowDownToLine size={18}/><span><strong>Adicionar quantidade</strong><small>Use para entrada de mercadoria</small></span></button></div>
    <div className="bulk-controls">
      <label className="bulk-search"><Search size={17}/><input value={search} onChange={(event: React.ChangeEvent<HTMLInputElement>) => setSearch(event.target.value)} onKeyDown={barcodeEnter} placeholder="Nome, código ou leia o código de barras"/></label>
      <select value={category} onChange={(event: React.ChangeEvent<HTMLSelectElement>) => setCategory(event.target.value)}><option value="ALL">Todas as categorias</option>{categories.map((value) => <option key={value} value={value}>{CATEGORY_LABELS[value] ?? value}</option>)}</select>
      <select value={attention} onChange={(event: React.ChangeEvent<HTMLSelectElement>) => setAttention(event.target.value as typeof attention)}><option value="ALL">Todos os itens</option><option value="LOW">Estoque baixo</option><option value="OUT">Sem estoque</option><option value="CHANGED">Somente alterados</option></select>
      <select value={order} onChange={(event: React.ChangeEvent<HTMLSelectElement>) => setOrder(event.target.value as typeof order)}><option value="AZ">A–Z</option><option value="ZA">Z–A</option></select>
    </div>
    <div className="bulk-selection-bar">
      <label><input type="checkbox" checked={allFilteredSelected} onChange={toggleFiltered}/><span>{allFilteredSelected ? 'Desmarcar filtrados' : `Selecionar filtrados (${filtered.length})`}</span></label>
      <span>{selectedIds.length ? `${selectedIds.length} item(ns) selecionado(s)` : 'Selecione os produtos para aplicar ações em grupo.'}</span>
      <button type="button" disabled={!selectedIds.length} onClick={() => setSelectedIds([])}>Limpar seleção</button>
      <button type="button" disabled={!selectedIds.length} onClick={clearSelectedEdits}>Limpar campos</button>
      <button type="button" className="price" disabled={!canChangePrices || !selectedIds.length} onClick={() => setPercentOpen((current) => !current)}><Percent size={15}/> Reajustar preços</button>
    </div>
    {percentOpen && <div className={`bulk-percentage ${!canChangePrices ? 'disabled' : ''}`}><Percent size={17}/><select disabled={!canChangePrices} value={percentTarget} onChange={(event: React.ChangeEvent<HTMLSelectElement>) => setPercentTarget(event.target.value as typeof percentTarget)}><option value="PRICE">Preço de venda</option><option value="COST">Custo</option></select><input disabled={!canChangePrices} value={percent} onChange={(event: React.ChangeEvent<HTMLInputElement>) => setPercent(inputNumber(event.target.value))} placeholder="Ex.: 8"/><span>%</span><select disabled={!canChangePrices} value={rounding} onChange={(event: React.ChangeEvent<HTMLSelectElement>) => setRounding(event.target.value as typeof rounding)}><option value="NONE">Sem arredondar</option><option value="90">Terminar em ,90</option><option value="99">Terminar em ,99</option><option value="WHOLE">Valor inteiro</option></select><button disabled={!canChangePrices || !selectedIds.length} onClick={applyPercent}>Aplicar aos selecionados</button></div>}
    {conflicts.length > 0 && <div className="bulk-conflicts"><AlertTriangle size={18}/><div><strong>O estoque mudou enquanto você preenchia</strong>{conflicts.map((item) => <small key={item}>{item}</small>)}</div></div>}
    <div className="bulk-grid-wrap"><table className="bulk-grid"><thead><tr><th className="bulk-check"><input type="checkbox" checked={allFilteredSelected} onChange={toggleFiltered} aria-label="Selecionar itens filtrados"/></th><th>Produto</th><th>Preço atual</th><th>Novo preço</th><th>Custo atual</th><th>Novo custo</th><th>Estoque atual</th><th>{mode === 'SET' ? 'Novo estoque' : 'Entrada'}</th><th>Diferença</th><th>Margem</th></tr></thead><tbody>{filtered.map((item) => {
      const edit = edits[item.id] ?? { newCost: '', newPrice: '', newStock: '' };
      const newStockInput = parseBrazilianNumber(edit.newStock);
      const nextStock = Number.isFinite(newStockInput) ? (mode === 'ADD' ? item.stock + newStockInput : newStockInput) : item.stock;
      const nextCostInput = parseBrazilianNumber(edit.newCost); const nextCost = Number.isFinite(nextCostInput) ? nextCostInput : item.costPrice;
      const nextPriceInput = parseBrazilianNumber(edit.newPrice); const nextPrice = Number.isFinite(nextPriceInput) ? nextPriceInput : item.salePrice;
      const margin = nextPrice > 0 ? ((nextPrice - nextCost) / nextPrice) * 100 : 0;
      return <tr key={item.id} className={`${hasEdit(item) ? 'changed' : ''} ${selectedSet.has(item.id) ? 'selected' : ''}`}><td className="bulk-check"><input type="checkbox" checked={selectedSet.has(item.id)} onChange={() => toggleSelected(item.id)} aria-label={`Selecionar ${item.name}`}/></td><td><strong>{item.name}</strong><small>{item.sku || item.barcode || CATEGORY_LABELS[item.category ?? 'GENERAL'] || 'Sem código'}</small></td><td>{money(item.salePrice)}</td><td><input disabled={!canChangePrices} value={edit.newPrice} onChange={(event: React.ChangeEvent<HTMLInputElement>) => update(item.id, 'newPrice', event.target.value)} placeholder="—"/></td><td>{money(item.costPrice)}</td><td><input disabled={!canChangePrices} value={edit.newCost} onChange={(event: React.ChangeEvent<HTMLInputElement>) => update(item.id, 'newCost', event.target.value)} placeholder="—"/></td><td>{quantity(item.stock)}</td><td><input ref={(node: HTMLInputElement | null) => { inputRefs.current[item.id] = node; }} value={edit.newStock} onChange={(event: React.ChangeEvent<HTMLInputElement>) => update(item.id, 'newStock', event.target.value)} placeholder="—"/></td><td className={nextStock - item.stock < 0 ? 'negative' : nextStock - item.stock > 0 ? 'positive' : ''}>{nextStock === item.stock ? '—' : `${nextStock - item.stock > 0 ? '+' : ''}${quantity(nextStock - item.stock)}`}</td><td>{margin.toFixed(1).replace('.', ',')}%</td></tr>;
    })}</tbody></table></div>
    {!filtered.length && <div className="bulk-empty">Nenhum produto encontrado neste filtro.</div>}
  </Overlay>;
}

function parseImportRows(rawRows: Record<string, unknown>[], products: StockToolProduct[]): ImportRow[] {
  return rawRows.map((row, index) => {
    const id = String(firstValue(row, ['id do produto', 'id', 'produto id']) ?? '').trim();
    const sku = String(firstValue(row, ['codigo interno', 'sku']) ?? '').trim().toLowerCase();
    const barcode = String(firstValue(row, ['codigo de barras', 'barcode']) ?? '').trim();
    const name = String(firstValue(row, ['nome', 'produto']) ?? '').trim().toLowerCase();
    const product = products.find((item) => (id && item.id === id) || (barcode && item.barcode === barcode) || (sku && String(item.sku ?? '').toLowerCase() === sku) || (name && item.name.toLowerCase() === name));
    if (!product) return { line: index + 2, mode: 'SET', error: 'Produto não encontrado. Informe ID, código, barras ou nome exato.' };
    const rawMode = normalizeHeader(firstValue(row, ['modo do estoque', 'modo']));
    const mode: StockMode = rawMode.includes('adicionar') || rawMode === 'add' || rawMode === 'entrada' ? 'ADD' : 'SET';
    const newStock = parseBrazilianNumber(firstValue(row, ['novo estoque', 'entrada', 'nova quantidade']));
    const newCost = parseBrazilianNumber(firstValue(row, ['novo custo', 'custo novo']));
    const newPrice = parseBrazilianNumber(firstValue(row, ['novo preco', 'preco novo', 'novo preço']));
    if (![newStock, newCost, newPrice].some(Number.isFinite)) return { line: index + 2, product, mode, error: 'Nenhuma alteração foi preenchida.' };
    if ([newStock, newCost, newPrice].some((value) => Number.isFinite(value) && value < 0)) return { line: index + 2, product, mode, error: 'Valores negativos não são permitidos.' };
    return { line: index + 2, product, mode, ...(Number.isFinite(newStock) ? { newStock } : {}), ...(Number.isFinite(newCost) ? { newCost } : {}), ...(Number.isFinite(newPrice) ? { newPrice } : {}) };
  });
}

export function InventoryImportModal({ token, products, showToast, onClose, onSaved }: { token: string; products: StockToolProduct[]; showToast: ToastFn; onClose: () => void; onSaved: () => void }) {
  const [rows, setRows] = React.useState<ImportRow[]>([]);
  const [fileLabel, setFileLabel] = React.useState('');
  const [saving, setSaving] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const valid = rows.filter((row) => !row.error && row.product);
  const errors = rows.filter((row) => row.error);
  async function readFile(file: File) {
    try {
      const raw = await readSpreadsheetRows(file);
      setRows(parseImportRows(raw, products));
      setFileLabel(file.name);
    } catch { showToast('Não foi possível ler a planilha.', 'error'); }
  }
  function downloadErrors() {
    const csv = [['Linha', 'Produto', 'Erro'], ...errors.map((row) => [row.line, row.product?.name ?? '', row.error ?? ''])].map((values) => values.map(csvEscape).join(';')).join('\r\n');
    triggerBlob(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }), fileName('erros-importacao-estoque', 'csv'));
  }
  async function confirmImport() {
    if (!valid.length) return showToast('Não há linhas válidas para importar.', 'error');
    setSaving(true);
    const response = await fetch(`${API_URL}/stock/bulk-update`, { method: 'POST', headers: apiHeaders(token), body: JSON.stringify({ source: 'SPREADSHEET_IMPORT', items: valid.map((row) => ({ productId: row.product!.id, expectedStock: row.product!.stock, expectedUpdatedAt: row.product!.updatedAt, stockMode: row.mode, ...(row.newStock !== undefined ? { newStock: row.newStock } : {}), ...(row.newCost !== undefined ? { newCostPrice: row.newCost } : {}), ...(row.newPrice !== undefined ? { newSalePrice: row.newPrice } : {}) })) }) });
    const result = await response.json(); setSaving(false);
    if (!response.ok || !result.success) return showToast(result.error?.message ?? 'Não foi possível importar a planilha.', 'error');
    showToast(`${result.data.updated} produto(s) importados com sucesso.`); onSaved(); onClose();
  }
  return <Overlay title="Importar planilha de estoque" subtitle="Revise tudo antes de confirmar; nenhuma linha é aplicada automaticamente." onClose={onClose} footer={<><button className="bulk-secondary" onClick={onClose}>Cancelar</button><button className="bulk-primary" disabled={saving || !valid.length} onClick={confirmImport}><Upload size={17}/>{saving ? 'Importando...' : `Importar ${valid.length} linha(s)`}</button></>}>
    <input ref={inputRef} type="file" hidden accept=".xlsx,.csv" onChange={(event: React.ChangeEvent<HTMLInputElement>) => event.target.files?.[0] && readFile(event.target.files[0])}/>
    <div className="import-downloads"><button onClick={() => exportWorkbook(products, 'CURRENT')}><FileSpreadsheet size={18}/><span><strong>Baixar estoque atual</strong><small>Planilha pronta para preencher</small></span></button><button onClick={() => exportWorkbook([], 'EMPTY')}><Download size={18}/><span><strong>Baixar modelo vazio</strong><small>Preencher manualmente</small></span></button><button onClick={() => exportWorkbook([], 'EXAMPLE')}><Check size={18}/><span><strong>Baixar exemplo</strong><small>Veja como preencher</small></span></button></div>
    <button className="import-drop" onClick={() => inputRef.current?.click()}><Upload size={28}/><strong>{fileLabel || 'Escolher Excel ou CSV'}</strong><small>Formatos aceitos: .xlsx e .csv</small></button>
    {rows.length > 0 && <><div className="import-summary"><article><span>Linhas</span><strong>{rows.length}</strong></article><article className="ok"><span>Válidas</span><strong>{valid.length}</strong></article><article className={errors.length ? 'bad' : 'ok'}><span>Com erro</span><strong>{errors.length}</strong></article></div>{errors.length > 0 && <div className="import-errors"><header><strong>Linhas que precisam de correção</strong><button onClick={downloadErrors}>Baixar erros</button></header>{errors.slice(0, 12).map((row) => <div key={row.line}><b>Linha {row.line}</b><span>{row.product?.name ?? 'Produto não identificado'}</span><small>{row.error}</small></div>)}</div>}</>}
  </Overlay>;
}

export function StockPrintModal({ products, currentSearch, onClose }: { products: StockToolProduct[]; currentSearch: string; onClose: () => void }) {
  const [scope, setScope] = React.useState<'ALL' | 'CATEGORY' | 'OUT' | 'LOW' | 'SEARCH'>('ALL');
  const [category, setCategory] = React.useState('');
  const [blankCount, setBlankCount] = React.useState(true);
  const categories = [...new Set(products.map((item) => item.category ?? 'GENERAL'))].sort();
  function selected() {
    if (scope === 'CATEGORY') return products.filter((item) => (item.category ?? 'GENERAL') === category);
    if (scope === 'OUT') return products.filter((item) => item.stock <= 0);
    if (scope === 'LOW') return products.filter((item) => item.minimumStock > 0 && item.stock <= item.minimumStock);
    if (scope === 'SEARCH') { const term = currentSearch.toLowerCase(); return products.filter((item) => [item.name, item.sku, item.barcode].some((value) => String(value ?? '').toLowerCase().includes(term))); }
    return products;
  }
  function print() {
    const rows = selected();
    const popup = window.open('', '_blank', 'width=1000,height=780');
    if (!popup) return;
    popup.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>Estoque GestorKey</title><style>body{font-family:Arial,sans-serif;color:#172536;padding:28px}h1{margin:0;font-size:24px}.meta{margin:7px 0 24px;color:#667585;font-size:12px}table{width:100%;border-collapse:collapse;font-size:12px}th,td{padding:9px 8px;border:1px solid #d9dee3;text-align:left}th{background:#f1f3f5}.num{text-align:right}.blank{width:120px}@media print{button{display:none}}</style></head><body><h1>Lista de estoque</h1><div class="meta">Gerado em ${new Date().toLocaleString('pt-BR')} · ${rows.length} produto(s)</div><table><thead><tr><th>Código</th><th>Produto</th><th>Categoria</th><th class="num">Atual</th><th class="num">Mínimo</th>${blankCount ? '<th class="blank">Contagem</th>' : ''}</tr></thead><tbody>${rows.map((item) => `<tr><td>${item.sku ?? item.barcode ?? '—'}</td><td>${item.name}</td><td>${CATEGORY_LABELS[item.category ?? 'GENERAL'] ?? item.category ?? ''}</td><td class="num">${quantity(item.stock)}</td><td class="num">${item.minimumStock > 0 ? quantity(item.minimumStock) : '—'}</td>${blankCount ? '<td></td>' : ''}</tr>`).join('')}</tbody></table><script>window.onload=()=>window.print()</script></body></html>`);
    popup.document.close();
  }
  return <Overlay title="Imprimir lista de estoque" subtitle="Escolha exatamente o que precisa contar ou conferir." onClose={onClose} footer={<><button className="bulk-secondary" onClick={onClose}>Cancelar</button><button className="bulk-primary" onClick={print}><Printer size={17}/>Abrir impressão</button></>}>
    <div className="print-options">{[['ALL','Estoque completo'],['CATEGORY','Por categoria'],['OUT','Somente sem estoque'],['LOW','Estoque baixo ou crítico'],['SEARCH','Resultado da busca atual']].map(([value,label]) => <label key={value}><input type="radio" name="scope" checked={scope === value} onChange={() => setScope(value as typeof scope)}/><span>{label}</span></label>)}</div>
    {scope === 'CATEGORY' && <label className="print-category"><span>Categoria</span><select value={category} onChange={(event: React.ChangeEvent<HTMLSelectElement>) => setCategory(event.target.value)}><option value="">Escolha</option>{categories.map((value) => <option key={value} value={value}>{CATEGORY_LABELS[value] ?? value}</option>)}</select></label>}
    <label className="print-blank"><input type="checkbox" checked={blankCount} onChange={(event: React.ChangeEvent<HTMLInputElement>) => setBlankCount(event.target.checked)}/><span>Adicionar coluna vazia para contagem manual</span></label>
  </Overlay>;
}

export function InventoryHistoryModal({ token, onClose }: { token: string; onClose: () => void }) {
  const [items, setItems] = React.useState<InventoryBatch[]>([]);
  const [loading, setLoading] = React.useState(true);
  React.useEffect(() => { fetch(`${API_URL}/stock/bulk-history`, { headers: { Authorization: `Bearer ${token}` } }).then((response) => response.json()).then((result) => { if (result.success) setItems(result.data.items); }).finally(() => setLoading(false)); }, [token]);
  const labels: Record<string, string> = { BULK_ENTRY: 'Entrada em massa', BULK_INVENTORY: 'Inventário em massa', SPREADSHEET_IMPORT: 'Importação por planilha', PERCENT_ADJUSTMENT: 'Reajuste percentual' };
  return <Overlay title="Histórico de atualizações em massa" subtitle="Veja quem alterou, quando e quais valores foram modificados." onClose={onClose} wide footer={<button className="bulk-secondary" onClick={onClose}>Fechar</button>}>
    {loading ? <div className="bulk-empty">Carregando histórico...</div> : !items.length ? <div className="bulk-empty">Nenhuma atualização em massa registrada.</div> : <div className="inventory-history">{items.map((batch) => <details key={batch.id}><summary><span><strong>{labels[batch.source] ?? batch.source}</strong><small>{new Date(batch.createdAt).toLocaleString('pt-BR')} · {batch.createdByName ?? 'Usuário'}</small></span><b>{batch.items.length} item(ns)</b><ChevronDown size={17}/></summary><div>{batch.items.map((item) => <article key={item.id}><strong>{item.productName}</strong><span>Estoque: {quantity(item.stockBefore)} → {quantity(item.stockAfter)}</span><span>Custo: {money(item.costBefore)} → {money(item.costAfter)}</span><span>Preço: {money(item.saleBefore)} → {money(item.saleAfter)}</span></article>)}</div></details>)}</div>}
  </Overlay>;
}

export function StockTools({ token, products, currentSearch, role, showToast, onSaved }: { token: string; products: StockToolProduct[]; currentSearch: string; role: string; showToast: ToastFn; onSaved: () => void }) {
  const [bulk, setBulk] = React.useState(false);
  const [importing, setImporting] = React.useState(false);
  const [printing, setPrinting] = React.useState(false);
  const [history, setHistory] = React.useState(false);
  const allowed = ['OWNER', 'ADMIN', 'MANAGER', 'SUPER_ADMIN'].includes(role);
  const canChangePrices = ['OWNER', 'ADMIN', 'SUPER_ADMIN'].includes(role);
  return <>
    <div className="stock-tools desktop-stock-tools"><button onClick={() => setBulk(true)} disabled={!allowed}><SlidersHorizontal size={17}/>Atualizar em massa</button><button onClick={() => setImporting(true)}><Upload size={17}/>Importar planilha</button><div className="stock-download-menu"><button><Download size={17}/>Exportar<ChevronDown size={14}/></button><div><button onClick={() => exportWorkbook(products, 'CURRENT')}>Excel com estoque atual</button><button onClick={() => exportCsv(products)}>CSV com estoque atual</button><button onClick={() => exportWorkbook([], 'EMPTY')}>Modelo vazio</button><button onClick={() => exportWorkbook([], 'EXAMPLE')}>Exemplo preenchido</button></div></div><button onClick={() => setPrinting(true)}><Printer size={17}/>Imprimir</button><button onClick={() => setHistory(true)}><History size={17}/>Histórico</button></div>
    <div className="mobile-stock-tools"><div><SlidersHorizontal size={20}/><span><strong>Atualização em massa</strong><small>Função disponível somente pelo computador.</small></span></div><button onClick={() => setImporting(true)}><Upload size={17}/>Importar planilha</button><button onClick={() => exportWorkbook(products, 'CURRENT')}><Download size={17}/>Baixar lista</button><button onClick={() => setPrinting(true)}><Printer size={17}/>Imprimir</button></div>
    {bulk && <BulkInventoryModal token={token} products={products} canChangePrices={canChangePrices} showToast={showToast} onClose={() => setBulk(false)} onSaved={onSaved}/>} 
    {importing && <InventoryImportModal token={token} products={products} showToast={showToast} onClose={() => setImporting(false)} onSaved={onSaved}/>} 
    {printing && <StockPrintModal products={products} currentSearch={currentSearch} onClose={() => setPrinting(false)}/>} 
    {history && <InventoryHistoryModal token={token} onClose={() => setHistory(false)}/>} 
  </>;
}
