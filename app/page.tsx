 "use client";
import { useEffect, useMemo, useState } from "react";
import { Plus, Trash2, Download, Printer, Save, Shirt, Calculator, Package, TrendingUp } from "lucide-react";

type Design = {
 id:string; name:string; fabric:string; currency:string; meterPrice:number; meters:number;
 sewing:number; trims:number; packaging:number; shipping:number; ads:number;
 paymentFixed:number; paymentPercent:number; photo:number; photoBatch:number;
 overhead:number; margin:number; actualPrice:number; produced:number; sold:number;
 photoDistributed:boolean;
};
const STORE="othman-designs-v1";
const fresh=():Design=>({id:`${Date.now()}-${Math.random().toString(36).slice(2)}`,name:"",fabric:"",currency:"SAR",meterPrice:0,meters:0,sewing:0,trims:0,packaging:0,shipping:0,ads:0,paymentFixed:0,paymentPercent:0,photo:0,photoBatch:1,overhead:0,margin:25,actualPrice:0,produced:0,sold:0,photoDistributed:false});
const money=(v:number,c:string)=>new Intl.NumberFormat("ar-EG",{style:"currency",currency:c,maximumFractionDigits:2}).format(Number.isFinite(v)?v:0);
function NumberField({label,value,onChange,unit}:{label:string;value:number;onChange:(v:number)=>void;unit?:string}) {
 return <label className="field"><span>{label}</span><div className="inputline"><input type="number" min="0" step="0.01" value={value} onChange={e=>onChange(Math.max(0,Number(e.target.value)||0))}/>{unit&&<small>{unit}</small>}</div></label>;
}
function TextField({label,value,onChange,placeholder=""}:{label:string;value:string;onChange:(v:string)=>void;placeholder?:string}) {
 return <label className="field"><span>{label}</span><input value={value} placeholder={placeholder} onChange={e=>onChange(e.target.value)}/></label>;
}
function Panel({title,subtitle,icon,children}:{title:string;subtitle:string;icon:React.ReactNode;children:React.ReactNode}) {
 return <section className="panel"><div className="section-title"><div className="section-icon">{icon}</div><div><h2>{title}</h2><p>{subtitle}</p></div></div>{children}</section>;
}
export default function Home() {
 const [designs,setDesigns]=useState<Design[]>([]);
 const [d,setD]=useState<Design>(()=>fresh());
 const [selected,setSelected]=useState("");
 const [ready,setReady]=useState(false);
 const [toast,setToast]=useState("");
 useEffect(()=>{try{const raw=localStorage.getItem(STORE);if(raw){const a=JSON.parse(raw) as Design[];setDesigns(a);if(a.length){setD(a[0]);setSelected(a[0].id)}}}catch{}setReady(true)},[]);
 useEffect(()=>{if(ready)localStorage.setItem(STORE,JSON.stringify(designs))},[designs,ready]);
 const update=(key:keyof Design,value:string|number|boolean)=>setD(old=>({...old,[key]:value}));
 const fabricCost=d.meterPrice*d.meters;
 const manufacturing=fabricCost+d.sewing+d.trims;
 const photoShare=d.photoDistributed?(d.photoBatch>0?d.photo/d.photoBatch:0):d.photo;
 const base=manufacturing+d.packaging+d.shipping+d.ads+d.paymentFixed+photoShare+d.overhead;
 const fee=d.paymentPercent/100;
 const margin=Math.min(99.9,d.margin)/100;
 const suggested=(1-margin-fee)>0?base/(1-margin-fee):0;
 const salePrice=d.actualPrice>0?d.actualPrice:suggested;
 const feeAmount=salePrice*fee;
 const totalCost=base+feeAmount;
 const profit=salePrice-totalCost;
 const profitMargin=salePrice>0?profit/salePrice*100:0;
 const breakEvenAd=salePrice-feeAmount-(manufacturing+d.packaging+d.shipping+d.paymentFixed+photoShare+d.overhead);
 const roas=breakEvenAd>0?salePrice/breakEvenAd:0;
 const remaining=d.produced-d.sold;
 const soldProfit=profit*d.sold;
 const adScenarios=[80,100,150].map(ad=>{const revised=base-d.ads+ad;return {ad,price:1-margin-fee>0?revised/(1-margin-fee):0,profit:salePrice-(revised+feeAmount)}});
 const notify=(s:string)=>{setToast(s);window.setTimeout(()=>setToast(""),2400)};
 const save=()=>{const item={...d,name:d.name.trim()||"تصميم بدون اسم"};setD(item);setDesigns(old=>old.some(x=>x.id===item.id)?old.map(x=>x.id===item.id?item:x):[item,...old]);setSelected(item.id);notify("تم حفظ التصميم على هذا المتصفح");};
 const newDesign=()=>{const item=fresh();item.currency=d.currency;setD(item);setSelected("");};
 const load=(id:string)=>{const item=designs.find(x=>x.id===id);if(item){setD(item);setSelected(id)}};
 const remove=()=>{if(!window.confirm("هل تريد حذف هذا التصميم؟"))return;setDesigns(old=>old.filter(x=>x.id!==d.id));newDesign();notify("تم حذف التصميم");};
 const exportCsv=()=>{
  const rows=[["البند","القيمة"],["اسم التصميم",d.name],["نوع القماش",d.fabric],["العملة",d.currency],["تكلفة القماش",fabricCost],["الخياطة",d.sewing],["التطريز والإكسسوارات",d.trims],["إجمالي التصنيع",manufacturing],["التغليف",d.packaging],["الشحن",d.shipping],["الإعلان لكل قطعة",d.ads],["رسوم الدفع الثابتة",d.paymentFixed],["رسوم الدفع النسبية %",d.paymentPercent],["التصوير لكل قطعة",photoShare],["المصروفات العامة",d.overhead],["التكلفة الأساسية",base],["سعر البيع المقترح",suggested],["سعر التقييم",salePrice],["إجمالي التكلفة",totalCost],["صافي الربح",profit],["هامش الربح %",profitMargin],["ROAS التعادل",roas],["الإنتاج",d.produced],["المباع",d.sold],["المتبقي",remaining],["ربح القطع المباعة",soldProfit]];
  const csv="\uFEFF"+rows.map(row=>row.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");
  const a=document.createElement("a");const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.href=url;a.download=`${d.name||"othman-report"}.csv`;a.click();URL.revokeObjectURL(url);
 };
 return <main className="wrap">
  <header className="header"><div className="brand"><div className="brand-icon"><Shirt size={21}/></div><div><b>عثمان</b><small>منظومة تسعير العبايات</small></div></div><div className="header-actions"><span className="saved"><i/> حفظ محلي على المتصفح</span><button className="btn light" onClick={()=>window.print()}><Printer size={16}/> طباعة</button></div></header>
  <section className="hero"><div className="kicker">OTHMAN / PRICING STUDIO</div><h1>كل تكلفة واضحة.<br/><em>ولكل عباية سعرها المناسب.</em></h1><p>من تكلفة القماش والتصنيع إلى مصروفات البيع، ثم السعر والربح.</p></section>
  <section className="toolbar panel"><label className="field chooser"><span>التصميم المحفوظ</span><select value={selected} onChange={e=>load(e.target.value)}><option value="">اختر تصميمًا محفوظًا</option>{designs.map(x=><option key={x.id} value={x.id}>{x.name||"تصميم بدون اسم"}</option>)}</select></label><div className="buttons"><button className="btn outline" onClick={newDesign}><Plus size={16}/> تصميم جديد</button><button className="btn primary" onClick={save}><Save size={16}/> حفظ التصميم</button>{designs.some(x=>x.id===d.id)&&<button className="btn delete" onClick={remove} title="حذف"><Trash2 size={16}/></button>}</div></section>
  <section className="meta panel"><TextField label="اسم العباية" value={d.name} onChange={v=>update("name",v)} placeholder="مثال: عباية كلاسيك"/><TextField label="نوع القماش" value={d.fabric} onChange={v=>update("fabric",v)} placeholder="مثال: كريب"/><label className="field"><span>العملة</span><select value={d.currency} onChange={e=>update("currency",e.target.value)}><option value="SAR">ريال سعودي (SAR)</option><option value="EGP">جنيه مصري (EGP)</option><option value="AED">درهم إماراتي (AED)</option><option value="KWD">دينار كويتي (KWD)</option><option value="USD">دولار أمريكي (USD)</option><option value="QAR">ريال قطري (QAR)</option></select></label></section>
  <div className="layout"><div className="forms">
   <Panel title="القماش والتصنيع" subtitle="تكلفة التصنيع الأساسية لكل قطعة." icon={<Shirt size={18}/>}><div className="fields"><NumberField label="سعر متر القماش" value={d.meterPrice} onChange={v=>update("meterPrice",v)} unit={d.currency}/><NumberField label="عدد الأمتار للقطعة" value={d.meters} onChange={v=>update("meters",v)} unit="متر"/><NumberField label="تكلفة الخياطة" value={d.sewing} onChange={v=>update("sewing",v)} unit={d.currency}/><NumberField label="التطريز والإكسسوارات" value={d.trims} onChange={v=>update("trims",v)} unit={d.currency}/></div><div className="subtotal"><span>إجمالي القماش والتصنيع / قطعة</span><b>{money(manufacturing,d.currency)}</b></div></Panel>
   <Panel title="التعبئة والشحن والمصروفات" subtitle="أدخل التكلفة المرتبطة بكل قطعة مباعة." icon={<Package size={18}/>}><div className="fields"><NumberField label="التغليف" value={d.packaging} onChange={v=>update("packaging",v)} unit={d.currency}/><NumberField label="الشحن" value={d.shipping} onChange={v=>update("shipping",v)} unit={d.currency}/><NumberField label="الإعلان لكل قطعة" value={d.ads} onChange={v=>update("ads",v)} unit={d.currency}/><NumberField label="رسوم الدفع الثابتة" value={d.paymentFixed} onChange={v=>update("paymentFixed",v)} unit={d.currency}/><NumberField label="رسوم الدفع من سعر البيع" value={d.paymentPercent} onChange={v=>update("paymentPercent",v)} unit="%"/><NumberField label="المصروفات العامة" value={d.overhead} onChange={v=>update("overhead",v)} unit={d.currency}/><NumberField label="تكلفة التصوير" value={d.photo} onChange={v=>update("photo",v)} unit={d.currency}/><NumberField label="عدد القطع في دفعة التصوير" value={d.photoBatch} onChange={v=>update("photoBatch",Math.max(1,Math.round(v)))} unit="قطعة"/></div><label className="check"><input type="checkbox" checked={d.photoDistributed} onChange={e=>update("photoDistributed",e.target.checked)}/> توزيع تكلفة التصوير على عدد القطع في الدفعة</label><div className="subtotal"><span>مصروفات البيع / قطعة <small>باستثناء رسوم الدفع النسبية</small></span><b>{money(d.packaging+d.shipping+d.ads+d.paymentFixed+photoShare+d.overhead,d.currency)}</b></div></Panel>
   <Panel title="التسعير" subtitle="حدد هامش الربح المستهدف، أو أدخل سعر البيع الفعلي للمقارنة." icon={<Calculator size={18}/>}><div className="fields"><NumberField label="هامش الربح المستهدف" value={d.margin} onChange={v=>update("margin",Math.min(99.9,v))} unit="%"/><NumberField label="سعر البيع الفعلي (اختياري)" value={d.actualPrice} onChange={v=>update("actualPrice",v)} unit={d.currency}/></div><div className="price-box"><div><span>سعر البيع المقترح</span><strong>{money(suggested,d.currency)}</strong></div><small>هامش مستهدف {d.margin}% ورسوم دفع {d.paymentPercent}%</small></div></Panel>
   <Panel title="المخزون" subtitle="تابع الكمية المنتجة والمباعة والمتبقية." icon={<Package size={18}/>}><div className="fields"><NumberField label="عدد القطع المنتجة" value={d.produced} onChange={v=>update("produced",Math.round(v))} unit="قطعة"/><NumberField label="عدد القطع المباعة" value={d.sold} onChange={v=>update("sold",Math.round(v))} unit="قطعة"/></div><div className="stock"><div><span>المتبقي</span><b className={remaining<0?"negative":""}>{remaining}</b></div><div><span>ربح القطع المباعة تقديريًا</span><b>{money(soldProfit,d.currency)}</b></div></div>{remaining<0&&<p className="warning">تنبيه: عدد القطع المباعة أكبر من الإنتاج.</p>}</Panel>
  </div><aside className="results">
   <section className="summary"><div className="summary-head"><span>ملخص الربحية</span><TrendingUp size={18}/></div><strong className="profit-number">{money(profit,d.currency)}</strong><span className="caption">صافي الربح / قطعة</span><hr/><div className="metric"><span>إجمالي تكلفة البيع / قطعة</span><b>{money(totalCost,d.currency)}</b></div><div className="metric"><span>سعر التقييم الحالي</span><b>{money(salePrice,d.currency)}</b></div><div className="metric"><span>هامش الربح الفعلي</span><b>{profitMargin.toFixed(1)}%</b></div><div className="metric"><span>ROAS عند التعادل</span><b>{roas>0?roas.toFixed(2)+"x":"—"}</b></div></section>
   <section className="panel"><h3>مقارنة تكلفة الإعلان</h3><p className="sub">سعر البيع اللازم للحفاظ على هامش الربح المستهدف عند تكلفة إعلان مختلفة.</p><table><thead><tr><th>إعلان / قطعة</th><th>السعر المطلوب</th><th>ربح السعر الحالي</th></tr></thead><tbody>{adScenarios.map(x=><tr key={x.ad}><td>{money(x.ad,d.currency)}</td><td>{x.price>0?money(x.price,d.currency):"—"}</td><td>{money(x.profit,d.currency)}</td></tr>)}</tbody></table></section>
   <section className="panel"><h3>تفصيل التكلفة</h3><p className="sub">القيم التالية لكل قطعة وفق سعر التقييم الحالي.</p>{[["القماش",fabricCost],["الخياطة",d.sewing],["التطريز والإكسسوارات",d.trims],["التغليف",d.packaging],["الشحن",d.shipping],["الإعلان",d.ads],["رسوم الدفع الثابتة",d.paymentFixed],["التصوير والمصروفات العامة",photoShare+d.overhead],["رسوم الدفع النسبية",feeAmount]].map(([label,value])=><div className="cost-row" key={String(label)}><span>{label}</span><b>{money(Number(value),d.currency)}</b></div>)}<div className="cost-row total"><span>إجمالي التكلفة</span><b>{money(totalCost,d.currency)}</b></div><div className="cost-row net"><span>صافي الربح</span><b>{money(profit,d.currency)}</b></div></section>
   <div className="export"><button className="btn primary" onClick={exportCsv}><Download size={16}/> تصدير التقرير CSV</button><button className="btn outline" onClick={()=>window.print()}><Printer size={16}/> طباعة التقرير</button></div>
  </aside></div>
  <section className="panel notes"><h3>طريقة الحساب والافتراضات</h3><p>التكلفة الأساسية = التصنيع + التغليف + الشحن + الإعلان + رسوم الدفع الثابتة + نصيب التصوير + المصروفات العامة. السعر المقترح = التكلفة الأساسية ÷ (1 − هامش الربح المستهدف − رسوم الدفع النسبية). صافي الربح = سعر التقييم − التكلفة الأساسية − رسوم الدفع النسبية. المخزون المتبقي = الإنتاج − المباع.</p><p>النموذج يفترض أن التكاليف المدخلة لكل قطعة، وأن الطلب يحتوي قطعة واحدة. لا تشمل الحسابات الضرائب أو الخصومات أو المرتجعات أو تكلفة الطلبات الملغاة. اختيار العملة يغيّر وحدة العرض فقط ولا يحوّل المبالغ.</p></section>
  <footer><b>عثمان</b><span>حاسبة التكاليف والتسعير والربحية</span><small>التصميمات محفوظة محليًا في هذا المتصفح فقط.</small></footer>
  {toast&&<div className="toast">{toast}</div>}
 </main>;
}
