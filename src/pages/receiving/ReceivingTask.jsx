import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Copy, X, Minus, Plus, ScanLine, Wifi, Settings, User } from 'lucide-react';
import FnFunctionsMenu from '@/components/wms/FnFunctionsMenu';
import MtBindOverlay from '@/components/wms/MtBindOverlay';
import DocumentListOverlay from '@/components/wms/DocumentListOverlay';
import ReceivingBottomNav from '@/components/wms/ReceivingBottomNav';

// ── Mock data ─────────────────────────────────────────────────────────────────
const EAN_DB = {
  '3182550788526': { product_code: 'VETROYKMP0003', name: 'Royal Canin Vet Gastro Intestinal Low Fat 420G', category: 'RC VET', destination_zone: 'H2 System' },
  '3182550644449': { product_code: 'RCCAT0012', name: 'Royal Canin Indoor Adult 2kg', category: 'RC CAT', destination_zone: 'H3 System' },
  '5900951254001': { product_code: 'KARMADOG0055', name: 'Karma Dog Adult Chicken 15kg', category: 'KARMA', destination_zone: 'Komplekt.' },
  '5900951312008': { product_code: 'KARMACAT0021', name: 'Karma Cat Indoor Tuna 2kg', category: 'KARMA', destination_zone: 'Antres.' },
};

const DELIVERY_DB = {
  '3182550788526': { ref: 'DKR-26/0000009320', supplier: 'Royal Canin Poland Sp. z o.o.', total_qty: 1832 },
  '3182550644449': { ref: 'DKR-26/0000009320', supplier: 'Royal Canin Poland Sp. z o.o.', total_qty: 1832 }
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function copyToClipboard(text) {
  navigator.clipboard?.writeText(text || '');
}

export default function ReceivingTask() {
  const { id } = useParams();

  const [user, setUser] = useState(null);
  const [task, setTask] = useState(null);
  const [scans, setScans] = useState([]);

  // Always-visible fields
  const [docRef, setDocRef] = useState('');
  const [ean, setEan] = useState('');

  // Resolved data
  const [delivery, setDelivery] = useState(null); // { ref, supplier, total_qty }
  const [product, setProduct] = useState(null); // { product_code, name, category, destination_zone }

  // Quantity
  const [qty, setQty] = useState(1);

  // Expiry date
  const [expDate, setExpDate] = useState('');

  // PD scan field (bottom)
  const [pdInput, setPdInput] = useState('');

  // State after PD confirmed (for MT bind)
  const [lastPD, setLastPD] = useState(null);
  const [scannedTotal, setScannedTotal] = useState(0);

  // Overlays
  const [showFn, setShowFn] = useState(false);
  const [showMt, setShowMt] = useState(false);
  const [showDoc, setShowDoc] = useState(false);

  // Editing flags
  const [editingDoc, setEditingDoc] = useState(false);
  const [editingEan, setEditingEan] = useState(false);

  // Step indicator label
  const stepLabel = !delivery ? 'Scan EAN or select document (F9)' :
  !product ? 'Scan product EAN' :
  'Scan PD Pallet Code';

  const pdRef = useRef(null);

  useEffect(() => {
    base44.auth.me().then(setUser);
    if (id) {
      base44.entities.Task.filter({ id }).then((res) => {
        if (res.length) {
          const t = res[0];
          setTask(t);
          if (t.delivery_ref) setDocRef(t.delivery_ref);
          if (t.status === 'pending') base44.entities.Task.update(t.id, { status: 'in_progress' });
        }
      });
      base44.entities.PalletScan.filter({ task_id: id }, '-created_date', 50).then((res) => {
        setScans(res);
        setScannedTotal(res.reduce((s, r) => s + (r.quantity || 0), 0));
      });
    }
  }, [id]);

  // ── EAN field: resolve product & delivery ──────────────────────────────────
  const resolveEan = (val) => {
    const v = val.trim();
    setEan(v);
    if (!v) {setProduct(null);return;}
    const prod = EAN_DB[v];
    if (prod) {
      setProduct(prod);
      if (!delivery) {
        const del = DELIVERY_DB[v];
        if (del) {setDelivery(del);setDocRef(del.ref);}
      }
    } else {
      setProduct(null);
    }
  };

  // ── Doc field: resolve delivery ────────────────────────────────────────────
  const resolveDoc = (val) => {
    setDocRef(val);
    // In real app — lookup by ref. Here just set placeholder.
    if (val.trim()) {
      setDelivery({ ref: val.trim(), supplier: '—', total_qty: 0 });
    } else {
      setDelivery(null);
    }
  };

  // ── Document selected from list ────────────────────────────────────────────
  const handleDocSelect = (doc) => {
    setDocRef(doc.ref);
    setDelivery({ ref: doc.ref, supplier: doc.supplier, total_qty: doc.total_qty });
  };

  // ── PD confirmed ───────────────────────────────────────────────────────────
  const handlePdConfirm = async () => {
    const pd = pdInput.trim();
    if (!pd || !product) return;

    const scan = await base44.entities.PalletScan.create({
      task_id: id || 'manual',
      pallet_code: pd,
      product_code: product.product_code,
      ean,
      product_name: product.name,
      quantity: qty,
      destination_zone: product.destination_zone,
      operator_id: user?.email || 'unknown',
      status: 'confirmed',
      notes: `delivery:${docRef}`
    });

    setLastPD(scan);
    setScans((prev) => [scan, ...prev]);
    const newTotal = scannedTotal + qty;
    setScannedTotal(newTotal);

    if (id && task) {
      await base44.entities.Task.update(id, { scanned_qty: newTotal });
    }

    await base44.entities.ActivityLog.create({
      operator_id: user?.email || 'unknown',
      operator_name: user?.full_name || 'Operator',
      action: 'pallet_scanned',
      task_id: id || 'manual',
      task_type: 'receiving',
      delivery_ref: docRef,
      details: `PD: ${pd} EAN: ${ean} QTY: ${qty}${expDate ? ` EXP: ${expDate}` : ''}`
    });

    setPdInput('');
    setQty(1);
    setShowMt(true);
  };

  // ── FN menu ────────────────────────────────────────────────────────────────
  const handleFnSelect = async (key, label) => {
    if (key === 'F9') {setShowDoc(true);return;}
    if (key === 'F1') {setShowDoc(true);return;}
    await base44.entities.ActivityLog.create({
      operator_id: user?.email || 'unknown',
      operator_name: user?.full_name || 'Operator',
      action: `fn_${key.toLowerCase()}`,
      task_id: id || 'manual',
      delivery_ref: docRef,
      details: `${key}: ${label}`
    });
  };

  const handleMtBind = async (mtCode) => {
    if (!lastPD) return;
    await base44.entities.PalletScan.update(lastPD.id, { notes: `delivery:${docRef}|mt:${mtCode}` });
  };

  const totalQty = delivery?.total_qty || task?.total_qty || 0;

  return (
    <div className="min-h-screen bg-wms-bg flex flex-col pb-16 select-none">

      {/* ── Top status bar ── */}
      <div className="bg-wms-surface border-b border-wms-border px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-wms-green" />
          <span className="text-[13px] font-semibold text-wms-text">ASM</span>
          <span className="text-[10px] text-wms-faint font-mono border border-wms-border rounded-sm px-1.5 py-0.5">v2.1</span>
        </div>
        <div className="flex items-center gap-3 text-wms-dim">
          <Wifi size={14} />
          <Settings size={14} />
          <User size={14} />
        </div>
      </div>

      {/* ── Step breadcrumb ── */}
      <div className="bg-wms-surface border-b border-wms-border px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFn(true)}
            className="text-[11px] font-mono font-semibold text-wms-blue border border-wms-blue/50 px-2 py-0.5 rounded-sm hover:bg-wms-blue/10 transition-colors">
            
            FN
          </button>
          <span className="text-wms-faint text-[12px]">›</span>
          <span className="text-[12px] text-wms-text font-medium">{stepLabel}</span>
        </div>
        {totalQty > 0 &&
        <span className="font-mono text-[12px] text-wms-dim">
            <span className="text-wms-text">{scannedTotal}</span>/{totalQty}
          </span>
        }
      </div>

      <div className="flex-1 overflow-y-auto px-3 pt-3 pb-3 space-y-2">

        {/* ── BLOCK 1: Document ── */}
        <div className="bg-wms-surface border border-wms-border rounded-sm p-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              {/* Doc ref field */}
              <div className="flex items-center gap-2">
                {editingDoc ?
                <input
                  autoFocus
                  className="scan-input text-[15px] font-mono font-semibold flex-1 py-1"
                  value={docRef}
                  onChange={(e) => setDocRef(e.target.value)}
                  onBlur={() => {resolveDoc(docRef);setEditingDoc(false);}}
                  onKeyDown={(e) => {if (e.key === 'Enter') {resolveDoc(docRef);setEditingDoc(false);}}} /> :


                <button
                  className="font-mono text-[16px] font-semibold text-wms-text text-left truncate hover:text-white transition-colors"
                  onClick={() => setEditingDoc(true)}>
                  
                    {docRef || <span className="text-wms-faint text-[13px] font-normal">DKR-00/0000000000</span>}
                  </button>
                }
                {docRef && !editingDoc &&
                <button onClick={() => copyToClipboard(docRef)} className="text-wms-faint hover:text-wms-dim shrink-0">
                    <Copy size={13} />
                  </button>
                }
              </div>
              {/* Supplier */}
              <div className="text-[11px] text-wms-dim mt-0.5">
                {delivery?.supplier || <span className="text-wms-faint italic">supplier not set</span>}
              </div>
            </div>
            {delivery &&
            <button onClick={() => {setDelivery(null);setDocRef('');setProduct(null);setEan('');}} className="text-wms-faint hover:text-wms-red transition-colors shrink-0 mt-0.5">
                <X size={14} />
              </button>
            }
          </div>
        </div>

        {/* ── BLOCK 2: Product info ── */}
        <div className={`bg-wms-surface rounded-sm p-3 border ${
          product?.destination_zone === 'H2 System'        ? 'border-l-4 border-wms-green'  :
          product?.destination_zone === 'H3 System'        ? 'border-l-4 border-wms-red'    :
          product?.destination_zone === 'Komplekt.' ? 'border-l-4 border-wms-blue'   :
          product?.destination_zone === 'Antres.'   ? 'border-l-4 border-wms-amber'  :
          'border-wms-border'
        }`}>

          {/* EAN input — always visible */}
          <div className="mb-3">
            <div className="text-[9px] uppercase tracking-wider text-wms-faint mb-1.5">EAN</div>
            <div className="flex items-center gap-2">
              {editingEan ?
              <input
                autoFocus
                className="scan-input font-mono text-[15px] font-semibold flex-1 py-1"
                value={ean}
                onChange={(e) => setEan(e.target.value)}
                onBlur={() => {resolveEan(ean);setEditingEan(false);}}
                onKeyDown={(e) => {if (e.key === 'Enter') {resolveEan(ean);setEditingEan(false);}}} /> :


              <button
                className="font-mono text-[15px] font-semibold text-wms-text text-left truncate hover:text-white transition-colors flex-1"
                onClick={() => setEditingEan(true)}>
                
                  {ean || <span className="text-wms-faint text-[13px] font-normal">0000000000000</span>}
                </button>
              }
              {ean && !editingEan &&
              <button onClick={() => copyToClipboard(ean)} className="text-wms-faint hover:text-wms-dim shrink-0">
                  <Copy size={13} />
                </button>
              }
            </div>
          </div>

          {/* Product details — only when product resolved */}
          {product ?
          <>
              <div className="border-t border-wms-border pt-3 flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="text-[9px] uppercase tracking-wider text-wms-faint mb-1">PRODUCT CODE</div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[15px] font-semibold text-wms-text">{product.product_code}</span>
                    <button onClick={() => copyToClipboard(product.product_code)} className="text-wms-faint hover:text-wms-dim">
                      <Copy size={13} />
                    </button>
                  </div>
                </div>
                {/* Destination */}
                <div className="shrink-0 text-right">
                  <div className="text-[9px] uppercase tracking-wider text-wms-faint mb-1">DEST</div>
                  <div className={`text-white font-mono text-[16px] font-bold px-3 py-1.5 rounded-sm leading-none ${
                    product.destination_zone === 'H2 System'        ? 'bg-wms-green' :
                    product.destination_zone === 'H3 System'        ? 'bg-wms-red'   :
                    product.destination_zone === 'Komplekt.' ? 'bg-wms-blue'  :
                    product.destination_zone === 'Antres.'   ? 'bg-wms-amber' :
                    'bg-wms-green'
                  }`}>
                    {product.destination_zone}
                  </div>
                </div>
              </div>

              <div className="mt-2">
                <div className="text-[13px] font-semibold text-wms-text leading-snug">{product.name}</div>
                <div className="text-[11px] text-wms-dim mt-0.5">{product.category}</div>
              </div>

              {/* Quantity + Progress + Exp Date */}
              <div className="mt-3 pt-3 border-t border-wms-border space-y-3">
                {/* Row 1: qty controls + progress */}
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="text-[9px] uppercase tracking-wider text-wms-faint mb-2">QUANTITY</div>
                    <div className="flex items-center gap-0">
                      



                    
                      <input
                      type="number"
                      className="w-16 h-10 bg-wms-elevated border-t border-b border-wms-border text-center font-mono text-[18px] font-semibold text-wms-text outline-none"
                      value={qty}
                      onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))} />
                      



                    
                    </div>
                  </div>
                  {totalQty > 0 &&
                <div className="text-right">
                      <div className="text-[9px] uppercase tracking-wider text-wms-faint mb-1">PROGRESS</div>
                      <div className="font-mono text-[14px]">
                        <span className="text-wms-text font-semibold">{scannedTotal}</span>
                        <span className="text-wms-faint"> / {totalQty}</span>
                      </div>
                    </div>
                }
                </div>
                {/* Row 2: Expiry date */}
                <div>
                  <div className="text-[9px] uppercase tracking-wider text-wms-faint mb-1.5">EXP DATE</div>
                  <input
                  type="date"
                  className="bg-wms-elevated border border-wms-border rounded-sm px-3 h-10 font-mono text-[14px] text-wms-text outline-none focus:border-wms-blue transition-colors w-full"
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)} />
                
                </div>
              </div>
            </> :

          <div className="border-t border-wms-border pt-3 text-[11px] text-wms-faint italic text-center py-4">
              Scan or enter EAN to load product info
            </div>
          }
        </div>

        {/* ── PD Scan field ── */}
        <div className="flex gap-2 mt-2">
          <div className="flex items-center gap-2 flex-1 bg-wms-elevated border border-wms-border rounded-sm px-3 py-2.5">
            <ScanLine size={14} className="text-wms-faint shrink-0" />
            <input
              ref={pdRef}
              className="bg-transparent flex-1 font-mono text-[14px] text-wms-text outline-none placeholder:text-wms-faint placeholder:font-sans placeholder:text-[12px]"
              placeholder="Scan PD Pallet Code"
              value={pdInput}
              onChange={(e) => setPdInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handlePdConfirm()} />
            
          </div>
          <button
            onClick={handlePdConfirm}
            disabled={!pdInput.trim() || !product}
            className="bg-wms-blue text-white font-semibold text-[14px] px-5 rounded-sm disabled:opacity-30 hover:bg-wms-blue-dim transition-colors">
            
            OK
          </button>
        </div>

        {/* ── Recent scans (compact) ── */}
        {scans.length > 0 &&
        <div>
            <div className="text-[9px] uppercase tracking-wider text-wms-faint mb-1.5 px-0.5">Recent</div>
            <div className="space-y-1">
              {scans.slice(0, 1).map((scan) =>
            <div key={scan.id} className="bg-wms-surface border border-wms-border rounded-sm px-3 py-2 flex items-center justify-between">
                  <div>
                    <span className="font-mono text-[11px] text-wms-text">{scan.pallet_code}</span>
                    <span className="text-[10px] text-wms-faint ml-2">{scan.product_code}</span>
                  </div>
                  <span className="font-mono text-[11px] text-wms-green">×{scan.quantity}</span>
                </div>
            )}
            </div>
          </div>
        }
      </div>

      <ReceivingBottomNav />

      {/* ── Overlays ── */}
      {showFn && <FnFunctionsMenu onClose={() => setShowFn(false)} onSelect={handleFnSelect} />}
      {showDoc && <DocumentListOverlay onClose={() => setShowDoc(false)} onSelect={handleDocSelect} />}
      {showMt && lastPD &&
      <MtBindOverlay
        pdCode={lastPD.pallet_code}
        productCode={product?.product_code}
        deliveryRef={docRef}
        quantity={lastPD.quantity}
        destZone={product?.destination_zone}
        onClose={() => setShowMt(false)}
        onBind={handleMtBind} />

      }
    </div>);

}