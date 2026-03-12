import { useState } from 'react';
import {
  FileText, TrendingUp, Calendar, Plus, Search, Filter,
  ArrowRight, ArrowDownRight, ArrowUpRight, CheckCircle, Activity,
  PieChart, BarChart3, Layers, Clock, Edit, Trash2, ChevronRight,
  Database, RefreshCw, Zap, X, LogOut, User, AlertCircle,
  TrendingDown, DollarSign, Banknote, LineChart
} from 'lucide-react';
import { useAuth }          from './hooks/useAuth';
import { useTransactions }  from './hooks/useTransactions';
import { useFinancialStatements } from './hooks/useFinancialStatements';

const TYPE_CONFIG = {
  INCOME:         { label:'Income',     tab:'Income',     icon:ArrowDownRight, iconColor:'text-green-600',  bg:'bg-green-100',  badge:'bg-green-100 text-green-700'  },
  EXPENSE:        { label:'Expense',    tab:'Expense',    icon:ArrowUpRight,   iconColor:'text-red-600',    bg:'bg-red-100',    badge:'bg-red-100 text-red-700'      },
  ASSET_PURCHASE: { label:'Investment', tab:'Investment', icon:LineChart,      iconColor:'text-blue-600',   bg:'bg-blue-100',   badge:'bg-blue-100 text-blue-700'    },
  LIABILITY_INC:  { label:'Transfer',   tab:'Transfer',   icon:ArrowRight,     iconColor:'text-purple-600', bg:'bg-purple-100', badge:'bg-purple-100 text-purple-700'},
};
const IMPACTED = {
  INCOME:         ['Balance Sheet','Income Statement','Cash Flow'],
  EXPENSE:        ['Balance Sheet','Income Statement','Cash Flow'],
  ASSET_PURCHASE: ['Balance Sheet','Cash Flow'],
  LIABILITY_INC:  ['Balance Sheet','Cash Flow'],
};
const IMPACT_EXPLAIN = {
  INCOME: {
    headline:'This grows your wealth.',
    color:'bg-green-50 border-green-200',
    bullets:[
      {icon:TrendingUp,  color:'text-green-600', text:'Revenue ↑ — recorded on Income Statement, raises Net Income'},
      {icon:DollarSign,  color:'text-green-600', text:'Cash ↑ — your bank balance increases on the Balance Sheet'},
      {icon:PieChart,    color:'text-green-600', text:'Net Worth ↑ — Equity grows by the full amount'},
      {icon:Activity,    color:'text-green-600', text:'Operating Cash Flow ↑ — cash is coming in from operations'},
    ],
  },
  EXPENSE: {
    headline:'This reduces your wealth.',
    color:'bg-red-50 border-red-200',
    bullets:[
      {icon:TrendingDown,color:'text-red-600',   text:'Expenses ↑ — reduces Net Income on the Income Statement'},
      {icon:DollarSign,  color:'text-red-600',   text:'Cash ↓ — your bank balance decreases on the Balance Sheet'},
      {icon:PieChart,    color:'text-red-600',   text:'Net Worth ↓ — Equity is reduced by the full amount'},
      {icon:Activity,    color:'text-red-600',   text:'Operating Cash Flow ↓ — cash is flowing out of operations'},
    ],
  },
  ASSET_PURCHASE: {
    headline:"You're converting cash into an asset — Net Worth stays the same.",
    color:'bg-blue-50 border-blue-200',
    bullets:[
      {icon:DollarSign,  color:'text-orange-600',text:'Cash ↓ but Equipment ↑ — total assets stay the same'},
      {icon:PieChart,    color:'text-slate-500', text:'Net Worth unchanged — swapping one asset type for another'},
      {icon:Activity,    color:'text-red-600',   text:'Investing Cash Flow ↓ — capital is deployed into assets'},
      {icon:BarChart3,   color:'text-blue-600',  text:'No Income Statement impact — this is a capital transaction'},
    ],
  },
  LIABILITY_INC: {
    headline:"Borrowing money: cash in, debt in — Net Worth stays the same.",
    color:'bg-purple-50 border-purple-200',
    bullets:[
      {icon:DollarSign,  color:'text-green-600', text:'Cash ↑ — you receive funds on the Balance Sheet'},
      {icon:Banknote,    color:'text-red-600',   text:'Loans ↑ — your liabilities increase by the same amount'},
      {icon:PieChart,    color:'text-slate-500', text:'Net Worth unchanged — assets and liabilities rise equally'},
      {icon:Activity,    color:'text-purple-600',text:'Financing Cash Flow ↑ — reflects the debt raised'},
    ],
  },
};
const TABS = ['All','Income','Expense','Investment','Transfer'];
const fmt      = n => Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const fmtShort = n => Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:0});
const delta    = n => n>=0 ? `+$${fmt(n)}` : `-$${fmt(n)}`;

function BeforeAfter({label,before,after,down}){
  const changed=before!==after;
  const color=!changed?'text-slate-500':down?(after<before?'text-red-600':'text-green-600'):(after>before?'text-green-600':'text-red-600');
  return(
    <div className="flex items-center justify-between text-xs">
      <span className="text-slate-500 w-24">{label}</span>
      <div className="flex items-center gap-1">
        <span className="text-slate-500">${fmtShort(before)}</span>
        <ArrowRight size={10} className="text-slate-300"/>
        <span className={`font-semibold ${color}`}>${fmtShort(after)}</span>
      </div>
    </div>
  );
}

function ImpactPreview({type,amount,financials}){
  const exp=IMPACT_EXPLAIN[type]; if(!exp) return null;
  const amt=parseFloat(amount)||0;
  const bs=financials.balanceSheet, inc=financials.incomeStatement, cf=financials.cashFlow;
  const nw=bs.assets.total-bs.liabilities.total;
  const proj={
    INCOME:         {nw:nw+amt,   rev:inc.revenue+amt,    ni:inc.netIncome+amt,  opcf:cf.operating+amt},
    EXPENSE:        {nw:nw-amt,   exp:inc.expenses+amt,   ni:inc.netIncome-amt,  opcf:cf.operating-amt},
    ASSET_PURCHASE: {cash:bs.assets.cash-amt, equip:bs.assets.equipment+amt, invcf:cf.investing-amt},
    LIABILITY_INC:  {cash:bs.assets.cash+amt, loans:bs.liabilities.loans+amt, fincf:cf.financing+amt},
  }[type]||{};
  return(
    <div className={`rounded-lg border p-4 ${exp.color}`}>
      <p className="font-semibold text-slate-800 text-sm mb-3">{exp.headline}</p>
      <ul className="space-y-1.5 mb-4">
        {exp.bullets.map((b,i)=>{const Icon=b.icon; return(
          <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
            <Icon size={14} className={`mt-0.5 flex-shrink-0 ${b.color}`}/>{b.text}
          </li>
        );})}
      </ul>
      {amt>0&&(
        <div className="bg-white/70 rounded-lg p-3">
          <p className="text-xs font-semibold text-slate-600 mb-2">After adding ${fmtShort(amt)}</p>
          <div className="space-y-1">
            {type==='INCOME'&&<><BeforeAfter label="Net Worth" before={nw} after={proj.nw}/><BeforeAfter label="Revenue" before={inc.revenue} after={proj.rev}/><BeforeAfter label="Net Income" before={inc.netIncome} after={proj.ni}/><BeforeAfter label="Oper. CF" before={cf.operating} after={proj.opcf}/></>}
            {type==='EXPENSE'&&<><BeforeAfter label="Net Worth" before={nw} after={proj.nw} down/><BeforeAfter label="Expenses" before={inc.expenses} after={proj.exp} down/><BeforeAfter label="Net Income" before={inc.netIncome} after={proj.ni} down/><BeforeAfter label="Oper. CF" before={cf.operating} after={proj.opcf} down/></>}
            {type==='ASSET_PURCHASE'&&<><BeforeAfter label="Cash" before={bs.assets.cash} after={proj.cash} down/><BeforeAfter label="Equipment" before={bs.assets.equipment} after={proj.equip}/><BeforeAfter label="Invest. CF" before={cf.investing} after={proj.invcf} down/></>}
            {type==='LIABILITY_INC'&&<><BeforeAfter label="Cash" before={bs.assets.cash} after={proj.cash}/><BeforeAfter label="Loans" before={bs.liabilities.loans} after={proj.loans} down/><BeforeAfter label="Finance CF" before={cf.financing} after={proj.fincf}/></>}
          </div>
        </div>
      )}
    </div>
  );
}

function AuthScreen({auth}){
  const [mode,setMode]=useState('login');
  const [username,setUsername]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [busy,setBusy]=useState(false);
  async function submit(e){
    e.preventDefault(); setBusy(true);
    try{ if(mode==='login') await auth.login(username,password); else await auth.register(username,email,password); }
    catch(err){ auth.setError(err.data?.error||err.message); }
    finally{ setBusy(false); }
  }
  return(
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-2xl">
            <Database className="text-white" size={32}/>
          </div>
          <h1 className="text-3xl font-bold text-white">LOFT</h1>
          <p className="text-indigo-300 mt-1 text-sm">Ledger of Financial Transactions</p>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <div className="flex gap-1 mb-6 bg-slate-100 rounded-lg p-1">
            {['login','register'].map(m=>(
              <button key={m} onClick={()=>{setMode(m);auth.setError('');}}
                className={`flex-1 py-2 rounded-md text-sm font-semibold capitalize transition-colors ${mode===m?'bg-white text-slate-900 shadow-sm':'text-slate-500 hover:text-slate-700'}`}>
                {m==='login'?'Sign In':'Register'}
              </button>
            ))}
          </div>
          {auth.error&&<div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm"><AlertCircle size={16} className="flex-shrink-0"/>{auth.error}</div>}
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
              <input required autoFocus value={username} onChange={e=>setUsername(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. john_doe"/>
            </div>
            {mode==='register'&&<div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input required type="email" value={email} onChange={e=>setEmail(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="you@example.com"/>
            </div>}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input required type="password" value={password} onChange={e=>setPassword(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="••••••••"/>
            </div>
            <button type="submit" disabled={busy}
              className="w-full py-2.5 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors">
              {busy?'Please wait…':mode==='login'?'Sign In':'Create Account'}
            </button>
          </form>
          <div className="mt-5 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-500 mb-2">Try the demo account</p>
            <button onClick={()=>{setUsername('demo');setPassword('demo1234');setMode('login');}}
              className="text-xs px-4 py-1.5 bg-slate-100 rounded-full text-slate-600 hover:bg-slate-200 font-mono">
              demo / demo1234
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App(){
  const auth=useAuth();
  const {transactions,addTransaction,deleteTransaction,networkState,lastSync}=useTransactions(!!auth.user);
  const financials=useFinancialStatements(transactions);
  const [activeTab,setActiveTab]=useState('All');
  const [search,setSearch]=useState('');
  const [selectedTxn,setSelectedTxn]=useState(null);
  const [showNewTxn,setShowNewTxn]=useState(false);
  const [txnError,setTxnError]=useState('');
  const [newForm,setNewForm]=useState({description:'',amount:'',type:'INCOME',category:''});
  const {balanceSheet:bs,incomeStatement:inc,cashFlow:cf}=financials;
  const nw=bs.assets.total-bs.liabilities.total;
  const filtered=transactions.filter(t=>{
    const cfg=TYPE_CONFIG[t.type];
    if(activeTab!=='All'&&cfg?.tab!==activeTab) return false;
    if(search&&!t.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });
  async function handleAdd(e){
    e.preventDefault(); setTxnError('');
    try{
      await addTransaction({description:newForm.description,amount:parseFloat(newForm.amount),type:newForm.type,category:newForm.category||TYPE_CONFIG[newForm.type]?.label});
      setNewForm({description:'',amount:'',type:'INCOME',category:''}); setShowNewTxn(false);
    }catch(err){ setTxnError(err.data?.error||err.message); }
  }
  async function handleDelete(id){
    try{ await deleteTransaction(id); setSelectedTxn(null); }
    catch(err){ alert('Delete failed: '+err.message); }
  }
  if(auth.loading) return(
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="text-center"><div className="w-12 h-12 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-xl mx-auto mb-4 animate-pulse"/><p className="text-slate-500">Loading…</p></div>
    </div>
  );
  if(!auth.user) return <AuthScreen auth={auth}/>;
  return(
    <div className="min-h-screen bg-slate-50">
      {/* Nav */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Database className="text-white" size={22}/>
            </div>
            <div><h1 className="text-xl font-bold text-slate-900">LOFT Dashboard</h1><p className="text-xs text-slate-500">Ledger of Financial Transactions</p></div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm ${networkState==='syncing'?'bg-amber-50 text-amber-700':networkState==='error'?'bg-red-50 text-red-700':'bg-slate-100 text-slate-700'}`}>
              <Clock size={14}/>{networkState==='syncing'?'Syncing…':networkState==='error'?'Sync error':`Synced ${lastSync}`}
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 rounded-lg">
              <User size={14} className="text-slate-500"/><span className="text-sm text-slate-700 font-medium">{auth.user.username}</span>
            </div>
            <button onClick={()=>setShowNewTxn(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 font-semibold text-sm">
              <Plus size={17}/>New Transaction
            </button>
            <button onClick={auth.logout} title="Sign out" className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"><LogOut size={18}/></button>
          </div>
        </div>
      </nav>
      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Banner */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-5">
            <div><h2 className="text-2xl font-bold mb-1">Single Source of Truth</h2><p className="text-indigo-100 text-sm">One transaction → Three statements automatically updated</p></div>
            <Zap className="text-yellow-300" size={44}/>
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border-2 border-white/30">
              <Database className="mb-3" size={28}/><h3 className="font-bold text-base mb-1">Central Ledger</h3><p className="text-sm text-indigo-100">Persisted to Flask / SQLite</p>
            </div>
            <div className="flex items-center justify-center"><ArrowRight className="text-white/60" size={32}/></div>
            <div className="col-span-2 grid grid-rows-3 gap-2">
              {[{Icon:FileText,l:'Balance Sheet',s:'Assets, Liabilities, Equity'},{Icon:TrendingUp,l:'Income Statement',s:'Revenue & Expenses'},{Icon:Activity,l:'Cash Flow Statement',s:'Cash Movement'}].map(({Icon,l,s})=>(
                <div key={l} className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 flex items-center gap-3">
                  <Icon size={18}/><div><p className="font-semibold text-sm">{l}</p><p className="text-xs text-indigo-100">{s}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Metric cards */}
        <div className="grid grid-cols-3 gap-6">
          {[
            {title:'Net Worth',     Icon:PieChart,    val:nw,              color:'text-indigo-600',
             rows:[['Assets',bs.assets.total,'slate'],['Liabilities',bs.liabilities.total,'slate']]},
            {title:'Net Income',    Icon:TrendingUp,  val:inc.netIncome,   color:'text-green-600',
             rows:[['Revenue',inc.revenue,'green'],['Expenses',inc.expenses,'red']]},
            {title:'Net Cash Flow', Icon:Activity,    val:cf.netCashFlow,  color:'text-blue-600',
             rows:[['Operating',cf.operating,'auto'],['Investing',cf.investing,'auto'],['Financing',cf.financing,'auto']]},
          ].map(({title,Icon,val,color,rows})=>(
            <div key={title} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4"><h3 className="font-semibold text-slate-900">{title}</h3><Icon className={color} size={20}/></div>
              <div className={`text-3xl font-bold mb-2 ${val>=0?'text-slate-900':'text-red-600'}`}>{val<0?'-':''}${fmtShort(val)}</div>
              <div className="mt-4 pt-4 border-t border-slate-200 space-y-2">
                {rows.map(([l,v,c])=>(
                  <div key={l} className="flex justify-between text-sm">
                    <span className="text-slate-600">{l}</span>
                    <span className={`font-semibold ${c==='green'?'text-green-600':c==='red'?'text-red-600':c==='auto'?(v>=0?'text-green-600':'text-red-600'):'text-slate-900'}`}>
                      {c==='auto'?delta(v):`$${fmtShort(v)}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        {/* Ledger */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="border-b border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center"><Database className="text-indigo-600" size={20}/></div>
                <div><h3 className="font-bold text-slate-900">Transaction Ledger</h3><p className="text-sm text-slate-500">Persisted to Flask /api/v1 · SQLite</p></div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
                  <input type="text" placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-48"/>
                </div>
                <button className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-2 text-sm text-slate-600"><Filter size={16}/>Filter</button>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              {TABS.map(tab=>(
                <button key={tab} onClick={()=>setActiveTab(tab)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${activeTab===tab?'bg-indigo-100 text-indigo-700':'text-slate-600 hover:bg-slate-100'}`}>{tab}</button>
              ))}
            </div>
          </div>
          <div className="divide-y divide-slate-100">
            {filtered.length===0?(
              <div className="p-12 text-center text-slate-400">
                <BarChart3 className="mx-auto mb-3 text-slate-300" size={40}/>
                <p className="font-medium">{transactions.length===0?'No transactions yet':'No matches'}</p>
                <p className="text-sm mt-1">{transactions.length===0?'Click "New Transaction" to get started':'Try a different filter'}</p>
              </div>
            ):filtered.map(txn=>{
              const cfg=TYPE_CONFIG[txn.type]||TYPE_CONFIG.INCOME;
              const Icon=cfg.icon, impacts=IMPACTED[txn.type]||[];
              const d=new Date(txn.timestamp);
              return(
                <div key={txn.id} onClick={()=>setSelectedTxn(txn)} className="p-4 hover:bg-slate-50 cursor-pointer transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className={`w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 ${cfg.bg}`}><Icon className={cfg.iconColor} size={20}/></div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                          <span className="font-semibold text-slate-900 truncate">{txn.description}</span>
                          <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-400 rounded font-mono">#{txn.id}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-500 mb-1.5">
                          <span className="flex items-center gap-1"><Calendar size={12}/>{d.toLocaleDateString()} {d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}</span>
                          <span className="flex items-center gap-1"><Layers size={12}/>{cfg.label}</span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs text-slate-400">Updates:</span>
                          {impacts.map(s=><span key={s} className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded border border-indigo-100">{s}</span>)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <div className="text-right">
                        <div className={`text-base font-bold ${txn.type==='INCOME'?'text-green-600':'text-slate-900'}`}>{txn.type==='INCOME'?'+':'-'}${fmt(txn.amount)}</div>
                        <div className="text-xs text-slate-400">{txn.category||cfg.label}</div>
                      </div>
                      <ChevronRight className="text-slate-300" size={18}/>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {transactions.length>0&&<div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-xl"><p className="text-sm text-slate-500">Showing {filtered.length} of {transactions.length} transaction{transactions.length!==1?'s':''}</p></div>}
        </div>
        {/* Three statements */}
        <div className="grid grid-cols-3 gap-6">
          {/* Balance Sheet */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="border-b border-slate-200 p-4 bg-slate-50 rounded-t-xl">
              <div className="flex items-center gap-2 mb-1"><FileText className="text-indigo-600" size={18}/><h3 className="font-bold text-slate-900">Balance Sheet</h3></div>
              <p className="text-xs text-slate-500">Auto-updated from ledger entries</p>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2"><span className="text-sm font-semibold text-slate-700">Assets</span><span className="text-sm font-bold text-slate-900">${fmt(bs.assets.total)}</span></div>
                <div className="space-y-1.5 pl-3">
                  {[['Cash & Bank',bs.assets.cash],['Equipment',bs.assets.equipment],['Investments',bs.assets.investments]].map(([l,v])=>(
                    <div key={l} className="flex justify-between text-sm"><span className="text-slate-500">{l}</span><span className="text-slate-800">${fmt(v)}</span></div>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2"><span className="text-sm font-semibold text-slate-700">Liabilities</span><span className="text-sm font-bold text-slate-900">${fmt(bs.liabilities.total)}</span></div>
                <div className="space-y-1.5 pl-3">
                  {[['Loans',bs.liabilities.loans],['Credit Cards',bs.liabilities.creditCards]].map(([l,v])=>(
                    <div key={l} className="flex justify-between text-sm"><span className="text-slate-500">{l}</span><span className="text-slate-800">${fmt(v)}</span></div>
                  ))}
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100"><div className="flex justify-between text-sm"><span className="text-slate-600">Equity</span><span className="text-slate-800">${fmt(bs.equity)}</span></div></div>
              <div className="pt-2 border-t-2 border-slate-300"><div className="flex justify-between"><span className="font-bold text-slate-900">Net Worth</span><span className={`font-bold ${nw>=0?'text-indigo-600':'text-red-600'}`}>{nw<0?'-':''}${fmt(nw)}</span></div></div>
            </div>
          </div>
          {/* Income Statement */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="border-b border-slate-200 p-4 bg-slate-50 rounded-t-xl">
              <div className="flex items-center gap-2 mb-1"><TrendingUp className="text-green-600" size={18}/><h3 className="font-bold text-slate-900">Income Statement</h3></div>
              <p className="text-xs text-slate-500">Auto-updated from ledger entries</p>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2"><span className="text-sm font-semibold text-slate-700">Revenue</span><span className="text-sm font-bold text-green-600">${fmt(inc.revenue)}</span></div>
                <div className="space-y-1.5 pl-3">
                  {transactions.filter(t=>t.type==='INCOME').slice(0,4).map(t=><div key={t.id} className="flex justify-between text-sm"><span className="text-slate-500 truncate max-w-[140px]">{t.description}</span><span className="text-slate-800">${fmt(t.amount)}</span></div>)}
                  {transactions.filter(t=>t.type==='INCOME').length===0&&<p className="text-xs text-slate-400 italic">No income recorded</p>}
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2"><span className="text-sm font-semibold text-slate-700">Expenses</span><span className="text-sm font-bold text-red-600">${fmt(inc.expenses)}</span></div>
                <div className="space-y-1.5 pl-3">
                  {transactions.filter(t=>t.type==='EXPENSE').slice(0,4).map(t=><div key={t.id} className="flex justify-between text-sm"><span className="text-slate-500 truncate max-w-[140px]">{t.description}</span><span className="text-slate-800">${fmt(t.amount)}</span></div>)}
                  {transactions.filter(t=>t.type==='EXPENSE').length===0&&<p className="text-xs text-slate-400 italic">No expenses recorded</p>}
                </div>
              </div>
              <div className="pt-2 border-t-2 border-slate-300"><div className="flex justify-between"><span className="font-bold text-slate-900">Net Income</span><span className={`font-bold ${inc.netIncome>=0?'text-green-600':'text-red-600'}`}>{inc.netIncome<0?'-':''}${fmt(inc.netIncome)}</span></div></div>
            </div>
          </div>
          {/* Cash Flow */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="border-b border-slate-200 p-4 bg-slate-50 rounded-t-xl">
              <div className="flex items-center gap-2 mb-1"><Activity className="text-blue-600" size={18}/><h3 className="font-bold text-slate-900">Cash Flow</h3></div>
              <p className="text-xs text-slate-500">Auto-updated from ledger entries</p>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2"><span className="text-sm font-semibold text-slate-700">Operating</span><span className={`text-sm font-bold ${cf.operating>=0?'text-green-600':'text-red-600'}`}>{delta(cf.operating)}</span></div>
                <div className="space-y-1.5 pl-3">
                  <div className="flex justify-between text-sm"><span className="text-slate-500">Cash from Income</span><span className="text-green-600">+${fmt(inc.revenue)}</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-500">Cash for Expenses</span><span className="text-red-600">-${fmt(inc.expenses)}</span></div>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2"><span className="text-sm font-semibold text-slate-700">Investing</span><span className={`text-sm font-bold ${cf.investing>=0?'text-green-600':'text-red-600'}`}>{delta(cf.investing)}</span></div>
                <div className="space-y-1.5 pl-3">
                  {transactions.filter(t=>t.type==='ASSET_PURCHASE').slice(0,3).map(t=><div key={t.id} className="flex justify-between text-sm"><span className="text-slate-500 truncate max-w-[140px]">{t.description}</span><span className="text-red-600">-${fmt(t.amount)}</span></div>)}
                  {transactions.filter(t=>t.type==='ASSET_PURCHASE').length===0&&<p className="text-xs text-slate-400 italic">No investing activities</p>}
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2"><span className="text-sm font-semibold text-slate-700">Financing</span><span className={`text-sm font-bold ${cf.financing>=0?'text-green-600':'text-red-600'}`}>{delta(cf.financing)}</span></div>
                <div className="space-y-1.5 pl-3">
                  {transactions.filter(t=>t.type==='LIABILITY_INC').slice(0,3).map(t=><div key={t.id} className="flex justify-between text-sm"><span className="text-slate-500 truncate max-w-[140px]">{t.description}</span><span className="text-green-600">+${fmt(t.amount)}</span></div>)}
                  {transactions.filter(t=>t.type==='LIABILITY_INC').length===0&&<p className="text-xs text-slate-400 italic">No financing activities</p>}
                </div>
              </div>
              <div className="pt-2 border-t-2 border-slate-300"><div className="flex justify-between"><span className="font-bold text-slate-900">Net Cash Flow</span><span className={`font-bold ${cf.netCashFlow>=0?'text-green-600':'text-red-600'}`}>{cf.netCashFlow<0?'-':''}${fmt(cf.netCashFlow)}</span></div></div>
            </div>
          </div>
        </div>
      </div>
      {/* Detail modal */}
      {selectedTxn&&(()=>{
        const cfg=TYPE_CONFIG[selectedTxn.type]||TYPE_CONFIG.INCOME, impacts=IMPACTED[selectedTxn.type]||[], exp=IMPACT_EXPLAIN[selectedTxn.type];
        return(
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={()=>setSelectedTxn(null)}>
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto" onClick={e=>e.stopPropagation()}>
              <div className="sticky top-0 bg-white border-b border-slate-200 p-6">
                <div className="flex items-center justify-between mb-3"><h3 className="text-xl font-bold text-slate-900">Transaction Details</h3><button onClick={()=>setSelectedTxn(null)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"><X size={18}/></button></div>
                <div className="flex items-center gap-2"><span className="text-sm px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full font-mono">#{selectedTxn.id}</span><span className="text-sm text-slate-500">{new Date(selectedTxn.timestamp).toLocaleString()}</span></div>
              </div>
              <div className="p-6 space-y-5">
                <div className="bg-slate-50 rounded-lg p-4 grid grid-cols-2 gap-4">
                  <div><label className="text-xs text-slate-500 mb-1 block">Description</label><p className="font-semibold text-slate-900">{selectedTxn.description}</p></div>
                  <div><label className="text-xs text-slate-500 mb-1 block">Amount</label><p className={`text-2xl font-bold ${selectedTxn.type==='INCOME'?'text-green-600':'text-slate-900'}`}>{selectedTxn.type==='INCOME'?'+':'-'}${fmt(selectedTxn.amount)}</p></div>
                  <div><label className="text-xs text-slate-500 mb-1 block">Category</label><p className="font-semibold text-slate-900">{selectedTxn.category||cfg.label}</p></div>
                  <div><label className="text-xs text-slate-500 mb-1 block">Type</label><span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${cfg.badge}`}>{cfg.label}</span></div>
                </div>
                {exp&&<div>
                  <h4 className="font-semibold text-slate-900 mb-3 text-sm flex items-center gap-2"><RefreshCw className="text-indigo-600" size={16}/>Why this transaction matters</h4>
                  <div className={`rounded-lg border p-4 ${exp.color}`}>
                    <p className="font-semibold text-slate-800 text-sm mb-2">{exp.headline}</p>
                    <ul className="space-y-1.5">{exp.bullets.map((b,i)=>{const Icon=b.icon; return(<li key={i} className="flex items-start gap-2 text-xs text-slate-700"><Icon size={13} className={`mt-0.5 flex-shrink-0 ${b.color}`}/>{b.text}</li>);})}</ul>
                  </div>
                </div>}
                <div>
                  <h4 className="font-semibold text-slate-900 mb-3 text-sm flex items-center gap-2"><CheckCircle className="text-indigo-600" size={16}/>Statements updated</h4>
                  <div className="space-y-2">{impacts.map(s=><div key={s} className="flex items-center gap-3 p-3 bg-indigo-50 border border-indigo-100 rounded-lg"><CheckCircle className="text-indigo-600 flex-shrink-0" size={16}/><p className="text-sm font-semibold text-slate-900">{s}</p></div>)}</div>
                </div>
                <div className="flex gap-3 pt-2 border-t border-slate-200">
                  <button className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center justify-center gap-2 text-sm"><Edit size={16}/>Edit</button>
                  <button onClick={()=>handleDelete(selectedTxn.id)} className="flex-1 px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 flex items-center justify-center gap-2 text-sm"><Trash2 size={16}/>Delete</button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      {/* New transaction modal */}
      {showNewTxn&&(
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={()=>setShowNewTxn(false)}>
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[92vh] overflow-auto" onClick={e=>e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-slate-200 p-5 flex items-center justify-between">
              <div><h3 className="text-lg font-bold text-slate-900">New Transaction</h3><p className="text-xs text-slate-500 mt-0.5">All three statements update in real time</p></div>
              <button onClick={()=>setShowNewTxn(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"><X size={18}/></button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-4">
              {txnError&&<div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700 text-sm"><AlertCircle size={15} className="flex-shrink-0"/>{txnError}</div>}
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <input required type="text" placeholder="e.g. Salary, Rent payment…" value={newForm.description} onChange={e=>setNewForm(f=>({...f,description:e.target.value}))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label>
                  <input required type="number" min="0.01" step="0.01" placeholder="0.00" value={newForm.amount} onChange={e=>setNewForm(f=>({...f,amount:e.target.value}))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                  <input type="text" placeholder="e.g. Salary, Groceries…" value={newForm.category} onChange={e=>setNewForm(f=>({...f,category:e.target.value}))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"/>
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-2">Transaction Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(TYPE_CONFIG).map(([key,cfg])=>(
                      <button key={key} type="button" onClick={()=>setNewForm(f=>({...f,type:key}))}
                        className={`px-3 py-2 rounded-lg border text-sm font-medium text-left transition-all flex items-center gap-2 ${newForm.type===key?'border-indigo-500 bg-indigo-50 text-indigo-700':'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                        <cfg.icon size={15} className={newForm.type===key?'text-indigo-600':'text-slate-400'}/>{cfg.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <ImpactPreview type={newForm.type} amount={newForm.amount} financials={financials}/>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={()=>setShowNewTxn(false)} className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-sm font-medium">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium flex items-center justify-center gap-2"><Plus size={16}/>Add Transaction</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
