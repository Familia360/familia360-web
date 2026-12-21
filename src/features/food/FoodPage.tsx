import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  BellRing,
  CalendarDays,
  Check,
  ChefHat,
  ChevronRight,
  Clock3,
  Heart,
  Lightbulb,
  Package,
  Plus,
  Search,
  ShoppingBasket,
  ShoppingCart,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import './food-page.css';

type FoodView = 'Resumo' | 'Despensa' | 'Compras' | 'Receitas';
type Product = { id: number; name: string; quantity: number; unit: string; threshold: number; emoji: string; expiresIn?: number };
type ShoppingItem = { id: number; name: string; checked: boolean };

const initialProducts: Product[] = [
  { id: 1, name: 'Leite', quantity: 2, unit: 'unidades', threshold: 2, emoji: '🥛', expiresIn: 3 },
  { id: 2, name: 'Pão', quantity: 1, unit: 'unidade', threshold: 2, emoji: '🥖', expiresIn: 1 },
  { id: 3, name: 'Ovos', quantity: 6, unit: 'unidades', threshold: 3, emoji: '🥚', expiresIn: 8 },
  { id: 4, name: 'Tomate', quantity: 500, unit: 'g', threshold: 300, emoji: '🍅', expiresIn: 4 },
  { id: 5, name: 'Massa', quantity: 1, unit: 'embalagem', threshold: 1, emoji: '🍝' },
  { id: 6, name: 'Iogurtes', quantity: 4, unit: 'unidades', threshold: 2, emoji: '🥣', expiresIn: 2 },
];

const initialShopping: ShoppingItem[] = [
  { id: 1, name: 'Leite', checked: true },
  { id: 2, name: 'Pão', checked: true },
  { id: 3, name: 'Tomate', checked: false },
  { id: 4, name: 'Fruta da época', checked: false },
  { id: 5, name: 'Iogurtes', checked: false },
  { id: 6, name: 'Detergente', checked: false },
];

const recipes = [
  { id: 1, title: 'Esparguete à bolonhesa', detail: '30 min · Fácil', emoji: '🍝', ingredients: ['Massa', 'Tomate'] },
  { id: 2, title: 'Omelete de tomate', detail: '15 min · Fácil', emoji: '🍳', ingredients: ['Ovos', 'Tomate'] },
  { id: 3, title: 'Tostas de ovo', detail: '12 min · Fácil', emoji: '🥪', ingredients: ['Pão', 'Ovos'] },
];

const tips = [
  'Guarde os tomates fora do frigorífico para manterem o sabor por mais tempo.',
  'Coloque os produtos com validade mais próxima à frente da prateleira.',
  'Congele pão fatiado e retire apenas as porções de que precisa.',
];

function nextShoppingDate() {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  const daysUntilSaturday = (6 - date.getDay() + 7) % 7 || 7;
  date.setDate(date.getDate() + daysUntilSaturday);
  return new Intl.DateTimeFormat('pt-PT', { weekday: 'long', day: 'numeric', month: 'short' }).format(date);
}

export function FoodPage() {
  const [view, setView] = useState<FoodView>('Resumo');
  const [products, setProducts] = useState(initialProducts);
  const [shopping, setShopping] = useState(initialShopping);
  const [query, setQuery] = useState('');
  const [newItem, setNewItem] = useState('');
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [savedRecipes, setSavedRecipes] = useState<number[]>([]);
  const [tipIndex, setTipIndex] = useState(0);

  const normalizedQuery = query.trim().toLocaleLowerCase('pt-PT');
  const filteredProducts = useMemo(() => products.filter(product => `${product.name} ${product.unit}`.toLocaleLowerCase('pt-PT').includes(normalizedQuery)), [normalizedQuery, products]);
  const filteredShopping = useMemo(() => shopping.filter(item => item.name.toLocaleLowerCase('pt-PT').includes(normalizedQuery)), [normalizedQuery, shopping]);
  const lowStock = products.filter(product => product.quantity <= product.threshold);
  const expiring = products.filter(product => product.expiresIn !== undefined && product.expiresIn <= 3);
  const pendingShopping = shopping.filter(item => !item.checked).length;
  const recipesWithStock = recipes.filter(recipe => recipe.ingredients.some(ingredient => products.some(product => product.name === ingredient && product.quantity > 0)));

  function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get('name') || '').trim();
    const quantity = Number(data.get('quantity'));
    const unit = String(data.get('unit') || 'unidades');
    if (!name || !Number.isFinite(quantity) || quantity < 0) return;
    setProducts(current => [...current, { id: Date.now(), name, quantity, unit, threshold: 1, emoji: '🧺' }]);
    setAddProductOpen(false);
    setView('Despensa');
  }

  function addShoppingItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newItem.trim();
    if (!name) return;
    setShopping(current => [...current, { id: Date.now(), name, checked: false }]);
    setNewItem('');
  }

  function toggleShoppingItem(id: number) {
    const item = shopping.find(entry => entry.id === id);
    if (!item) return;
    const buyingNow = !item.checked;
    setShopping(current => current.map(entry => entry.id === id ? { ...entry, checked: buyingNow } : entry));
    setProducts(current => {
      const existing = current.find(product => product.name.toLocaleLowerCase('pt-PT') === item.name.toLocaleLowerCase('pt-PT'));
      if (!existing) return buyingNow ? [...current, { id: Date.now(), name: item.name, quantity: 1, unit: 'unidade', threshold: 1, emoji: '🧺' }] : current;
      const change = buyingNow ? 1 : -1;
      return current.map(product => product.id === existing.id ? { ...product, quantity: Math.max(0, product.quantity + change) } : product);
    });
  }

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  return (
    <main className="food-page">
      <header className="food-heading">
        <div className="food-heading-copy"><span className="food-heading-art" aria-hidden="true">🛒</span><div><p className="food-eyebrow">A DESPENSA DA FAMÍLIA</p><h1>Alimentação</h1><p>Gere o seu stock e saiba o que comprar</p></div></div>
        <div className="food-heading-actions">
          <button className="food-primary-button" onClick={() => setAddProductOpen(true)}><Plus size={16} />Adicionar produto</button>
          <button className="food-action-button" onClick={() => setView('Compras')}><ShoppingCart size={16} />Lista de compras</button>
          <button className="food-action-button" onClick={() => setView('Receitas')}><ChefHat size={17} />Receitas</button>
        </div>
      </header>

      <div className="food-toolbar">
        <nav className="food-tabs" aria-label="Secções de alimentação">{(['Resumo', 'Despensa', 'Compras', 'Receitas'] as const).map(item => <button key={item} className={view === item ? 'active' : ''} onClick={() => setView(item)}>{item}</button>)}</nav>
        <label className="food-search"><Search size={15} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Pesquisar na alimentação..." aria-label="Pesquisar produtos e compras" />{query && <button type="button" aria-label="Limpar pesquisa" onClick={() => setQuery('')}><X size={13} /></button>}</label>
      </div>

      <section className="food-summary" aria-label="Resumo da alimentação">
        <FoodMetric icon={Package} value={String(products.length)} title="Produtos em stock" detail="na despensa" tone="mint" onClick={() => setView('Despensa')} />
        <FoodMetric icon={CalendarDays} value={String(expiring.length)} title="A expirar" detail="produtos nos próximos 3 dias" tone="amber" onClick={() => scrollTo('food-alerts')} />
        <FoodMetric icon={ShoppingCart} value={`${pendingShopping} itens`} title="Para comprar" detail="na lista partilhada" tone="coral" onClick={() => setView('Compras')} />
        <FoodMetric icon={Utensils} value="€48" title="Gasto este mês" detail="↓ 8% face ao mês passado" tone="mint" onClick={() => setView('Compras')} />
      </section>

      {view === 'Resumo' ? <>
        <section className="food-overview-grid">
          <FoodPanel id="food-stock" icon={Package} title="Stock em casa" action="Ver despensa" onAction={() => setView('Despensa')}>
            <div className="food-stock-list">{filteredProducts.slice(0, 6).map(product => {
              const isLow = product.quantity <= product.threshold;
              const fill = Math.min(100, Math.max(12, product.quantity / Math.max(product.threshold * 2, 1) * 100));
              return <div className="food-stock-row" key={product.id}><span className="food-product-emoji" aria-hidden="true">{product.emoji}</span><span className="food-product-copy"><strong>{product.name}</strong><small>{product.quantity} {product.unit}</small></span><span className="food-stock-meter" aria-label={`Nível de stock ${Math.round(fill)} por cento`}><i className={isLow ? 'low' : ''} style={{ width: `${fill}%` }} /></span><span className={`food-status ${isLow ? 'low' : ''}`}>{isLow ? 'Baixo' : 'OK'}</span></div>;
            })}{filteredProducts.length === 0 && <p className="food-empty">Sem produtos para esta pesquisa.</p>}</div>
          </FoodPanel>

          <FoodPanel id="food-alerts" icon={BellRing} title="Alertas importantes" action="Ver despensa" onAction={() => setView('Despensa')}>
            <div className="food-alert-list">{[...lowStock.map(product => ({ product, message: product.quantity <= 0 ? 'Em falta' : 'Stock baixo', detail: product.quantity <= 0 ? 'Adicione à lista de compras' : `Restam ${product.quantity} ${product.unit}` })), ...expiring.map(product => ({ product, message: 'A terminar a validade', detail: product.expiresIn === 1 ? 'Expira amanhã' : `Expira em ${product.expiresIn} dias` }))].slice(0, 4).map(({ product, message, detail }) => <button className="food-alert-row" key={`${product.id}-${message}`} onClick={() => setView('Despensa')}><span className="food-alert-emoji" aria-hidden="true">{product.emoji}</span><span><strong>{product.name}</strong><small>{message} · {detail}</small></span><ChevronRight size={16} /></button>)}</div>
          </FoodPanel>

          <FoodPanel id="food-shopping" icon={ShoppingCart} title="Lista de compras" badge={`${pendingShopping} itens`} action="Ver lista" onAction={() => setView('Compras')}>
            <div className="food-quick-list">{filteredShopping.slice(0, 5).map(item => <label className={`food-check-row${item.checked ? ' checked' : ''}`} key={item.id}><input type="checkbox" checked={item.checked} onChange={() => toggleShoppingItem(item.id)} /><span>{item.name}</span></label>)}{filteredShopping.length === 0 && <p className="food-empty">A lista está vazia.</p>}</div>
            <button className="food-list-add" onClick={() => setView('Compras')}><ShoppingCart size={14} />Abrir lista partilhada</button>
          </FoodPanel>
        </section>

        <section className="food-bottom-grid">
          <FoodPanel icon={CalendarDays} title="Próximas compras" action="Ver lista" onAction={() => setView('Compras')}>
            <button className="food-next-trip" onClick={() => setView('Compras')}><span className="food-trip-icon"><ShoppingCart size={22} /></span><span><small>Próxima ida às compras</small><strong>{nextShoppingDate()}</strong><small>{pendingShopping} itens na lista</small></span><ChevronRight size={17} /></button>
          </FoodPanel>
          <FoodPanel icon={ChefHat} title="Receitas sugeridas" action="Ver todas" onAction={() => setView('Receitas')}>
            <div className="food-recipe-preview">{recipesWithStock.slice(0, 2).map(recipe => <div className="food-recipe-row" key={recipe.id}><span className="food-recipe-art" aria-hidden="true">{recipe.emoji}</span><span><strong>{recipe.title}</strong><small><Clock3 size={12} />{recipe.detail}</small></span><button aria-label={`${savedRecipes.includes(recipe.id) ? 'Remover dos favoritos' : 'Guardar'} ${recipe.title}`} onClick={() => setSavedRecipes(current => current.includes(recipe.id) ? current.filter(id => id !== recipe.id) : [...current, recipe.id])}><Heart size={16} fill={savedRecipes.includes(recipe.id) ? 'currentColor' : 'none'} /></button></div>)}</div>
          </FoodPanel>
          <aside className="food-tip"><span className="food-tip-icon"><Lightbulb size={22} /></span><span className="food-tip-copy"><strong>Dica da Familia360</strong><p>{tips[tipIndex]}</p></span><button onClick={() => setTipIndex(index => (index + 1) % tips.length)} aria-label="Ver outra dica"><ArrowRight size={16} /></button><span className="food-tip-leaf" aria-hidden="true">🌱</span></aside>
        </section>
      </> : view === 'Despensa' ? <PantryView products={filteredProducts} onAdd={() => setAddProductOpen(true)} /> : view === 'Compras' ? <ShoppingView items={filteredShopping} newItem={newItem} onNewItem={setNewItem} onSubmit={addShoppingItem} onToggle={toggleShoppingItem} /> : <RecipesView savedRecipes={savedRecipes} onToggleSaved={id => setSavedRecipes(current => current.includes(id) ? current.filter(saved => saved !== id) : [...current, id])} />}

      {addProductOpen && <AddFoodProductDialog onClose={() => setAddProductOpen(false)} onSubmit={addProduct} />}
    </main>
  );
}

function FoodMetric({ icon: Icon, value, title, detail, tone, onClick }: { icon: typeof Package; value: string; title: string; detail: string; tone: string; onClick: () => void }) {
  return <button className={`food-metric ${tone}`} onClick={onClick}><span className="food-metric-icon"><Icon size={22} /></span><span className="food-metric-copy"><strong>{value}</strong><b>{title}</b><small>{detail}</small></span></button>;
}

function FoodPanel({ id, icon: Icon, title, action, onAction, badge, children }: { id?: string; icon: typeof Package; title: string; action: string; onAction: () => void; badge?: string; children: React.ReactNode }) {
  return <article className="food-panel" id={id}><header className="food-panel-heading"><h2><Icon size={18} />{title}</h2><span className="food-panel-actions">{badge && <small>{badge}</small>}<button onClick={onAction}>{action}<ArrowRight size={14} /></button></span></header>{children}</article>;
}

function PantryView({ products, onAdd }: { products: Product[]; onAdd: () => void }) {
  return <section className="food-detail-view"><header className="food-detail-heading"><div><p className="food-eyebrow">ALIMENTAÇÃO · DESPENSA</p><h2>Stock em casa</h2><p>Quantidades disponíveis e produtos a acompanhar.</p></div><button className="food-primary-button" onClick={onAdd}><Plus size={15} />Adicionar produto</button></header><div className="food-pantry-list">{products.map(product => { const missing = product.quantity <= 0; const low = product.quantity <= product.threshold; const expiry = product.expiresIn === undefined ? 'Sem data de validade' : product.expiresIn === 1 ? 'Expira amanhã' : `Validade em ${product.expiresIn} dias`; return <article className="food-pantry-row" key={product.id}><span className="food-product-emoji">{product.emoji}</span><span className="food-product-copy"><strong>{product.name}</strong><small>{expiry}</small></span><span className="food-pantry-quantity"><strong>{product.quantity}</strong><small>{product.unit}</small></span><span className={`food-status ${low ? 'low' : ''}`}>{missing ? 'Em falta' : low ? 'Baixo' : 'Disponível'}</span></article>})}{products.length === 0 && <p className="food-empty">Não foram encontrados produtos.</p>}</div></section>;
}

function ShoppingView({ items, newItem, onNewItem, onSubmit, onToggle }: { items: ShoppingItem[]; newItem: string; onNewItem: (value: string) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void; onToggle: (id: number) => void }) {
  return <section className="food-detail-view"><header className="food-detail-heading"><div><p className="food-eyebrow">ALIMENTAÇÃO · LISTA PARTILHADA</p><h2>Lista de compras</h2><p>Atualizada por todos os membros da família.</p></div><span className="food-trip-date"><CalendarDays size={15} />{nextShoppingDate()}</span></header><form className="food-add-shopping" onSubmit={onSubmit}><input value={newItem} onChange={event => onNewItem(event.target.value)} placeholder="Adicionar produto à lista..." aria-label="Novo produto para comprar" maxLength={80} /><button className="food-primary-button" type="submit"><Plus size={15} />Adicionar</button></form><div className="food-shopping-list">{items.map(item => <label className={`food-check-row large${item.checked ? ' checked' : ''}`} key={item.id}><input type="checkbox" checked={item.checked} onChange={() => onToggle(item.id)} /><span>{item.name}</span>{item.checked && <small><Check size={13} />Comprado</small>}</label>)}{items.length === 0 && <p className="food-empty">Não há artigos nesta lista.</p>}</div></section>;
}

function RecipesView({ savedRecipes, onToggleSaved }: { savedRecipes: number[]; onToggleSaved: (id: number) => void }) {
  return <section className="food-detail-view"><header className="food-detail-heading"><div><p className="food-eyebrow">ALIMENTAÇÃO · IDEIAS PARA A MESA</p><h2>Receitas sugeridas</h2><p>Ideias com base no que já tem em casa.</p></div><span className="food-trip-date"><Sparkles size={15} />{recipes.length} sugestões</span></header><div className="food-recipe-grid">{recipes.map(recipe => <article className="food-recipe-card" key={recipe.id}><span className="food-recipe-card-art" aria-hidden="true">{recipe.emoji}</span><div className="food-recipe-card-copy"><span className="food-recipe-match">Com {recipe.ingredients.join(' e ')}</span><h3>{recipe.title}</h3><small><Clock3 size={13} />{recipe.detail}</small></div><button aria-label={`${savedRecipes.includes(recipe.id) ? 'Remover dos favoritos' : 'Guardar'} ${recipe.title}`} onClick={() => onToggleSaved(recipe.id)}><Heart size={17} fill={savedRecipes.includes(recipe.id) ? 'currentColor' : 'none'} /></button></article>)}</div></section>;
}

function AddFoodProductDialog({ onClose, onSubmit }: { onClose: () => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void }) {
  return <div className="food-modal-backdrop" onMouseDown={event => event.target === event.currentTarget && onClose()}><section className="food-modal" role="dialog" aria-modal="true" aria-labelledby="food-add-title"><button className="food-modal-close" onClick={onClose} aria-label="Fechar"><X size={18} /></button><span className="food-modal-icon"><ShoppingBasket size={21} /></span><p className="food-eyebrow">ALIMENTAÇÃO · DESPENSA</p><h2 id="food-add-title">Adicionar produto</h2><p className="food-modal-copy">Registe um produto e a quantidade disponível em casa.</p><form className="food-modal-form" onSubmit={onSubmit}><label>Produto<input name="name" placeholder="Ex.: Arroz" maxLength={80} required autoFocus /></label><div className="food-modal-row"><label>Quantidade<input name="quantity" type="number" min="0" max="9999" defaultValue="1" required /></label><label>Unidade<select name="unit" defaultValue="unidades"><option>unidades</option><option>kg</option><option>g</option><option>embalagens</option><option>litros</option></select></label></div><div className="food-modal-actions"><button type="button" className="food-modal-cancel" onClick={onClose}>Cancelar</button><button type="submit" className="food-primary-button"><Plus size={14} />Guardar produto</button></div></form></section></div>;
}