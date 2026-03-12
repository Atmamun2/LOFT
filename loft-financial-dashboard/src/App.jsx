import { useState } from 'react';
import {
  FileText, TrendingUp, Calendar, Plus, Search, Filter,
  ArrowRight, ArrowDownRight, ArrowUpRight, CheckCircle, Activity,
  PieChart, BarChart3, Layers, Clock, Edit, Trash2, ChevronRight,
  Database, RefreshCw, Zap, X
} from 'lucide-react';
import { useTransactions } from './hooks/useTransactions';
import { useFinancialStatements } from './hooks/useFinancialStatements';

const TYPE_CONFIG = {
  INCOME:         { label: 'Income',      tab: 'Income',      icon: ArrowDownRight, iconColor: 'text-green-600', bg: 'bg-green-100', amountColor: 'text-green-600', badge: 'bg-green-100 text-green-700' },
  EXPENSE:        { label: 'Expense',     tab: 'Expense',     icon: ArrowUpRight,   iconColor: 'text-red-600',   bg: 'bg-red-100',   amountColor: 'text-slate-900', badge: 'bg-red-100 text-red-700'   },
  ASSET_PURCHASE: { label: 'Investment',  tab: 'Investment',  icon: ArrowRight,     iconColor: 'text-blue-600',  bg: 'bg-blue-100',  amountColor: 'text-slate-900', badge: 'bg-blue-100 text-blue-700'  },
  LIABILITY_INC:  { label: 'Transfer',    tab: 'Transfer',    icon: ArrowRight,     iconColor: 'text-purple-600',bg: 'bg-purple-100',amountColor: 'text-slate-900', badge: 'bg-purple-100 text-purple-700'},
};

const IMPACTED = {
  INCOME:         ['Balance Sheet', 'Income Statement', 'Cash Flow'],
  EXPENSE:        ['Balance Sheet', 'Income Statement', 'Cash Flow'],
  ASSET_PURCHASE: ['Balance Sheet', 'Cash Flow'],
  LIABILITY_INC:  ['Balance Sheet', 'Cash Flow'],
};

const TABS = ['All', 'Income', 'Expense', 'Investment', 'Transfer'];

function fmt(n) {
  return Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fmtShort(n) {
  return Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

export default function App() {
  const { transactions, addTransaction, networkState, lastSync } = useTransactions();
  const { balanceSheet, incomeStatement, cashFlow } = useFinancialStatements(transactions);

  const [activeTab, setActiveTab]         = useState('All');
  const [search, setSearch]               = useState('');
  const [selectedTxn, setSelectedTxn]     = useState(null);
  const [showNewTxn, setShowNewTxn]       = useState(false);
  const [newForm, setNewForm]             = useState({ description: '', amount: '', type: 'INCOME', category: '' });

  const netWorth   = balanceSheet.assets.total - balanceSheet.liabilities.total;
  const netIncome  = incomeStatement.netIncome;
  const netCash    = cashFlow.netCashFlow;

  const filtered = transactions.filter(t => {
    const cfg = TYPE_CONFIG[t.type];
    if (activeTab !== 'All' && cfg?.tab !== activeTab) return false;
    if (search && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  function handleAdd(e) {
    e.preventDefault();
    if (!newForm.description || !newForm.amount) return;
    addTransaction({
      description: newForm.description,
      amount: parseFloat(newForm.amount),
      type: newForm.type,
      category: newForm.category || TYPE_CONFIG[newForm.type]?.label,
    });
    setNewForm({ description: '', amount: '', type: 'INCOME', category: '' });
    setShowNewTxn(false);
  }

  function handleDelete(id) {
    // visual only - hook doesn't support delete yet
    setSelectedTxn(null);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Top Navigation ── */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center">
              <Database className="text-white" size={22} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">LOFT Dashboard</h1>
              <p className="text-xs text-slate-500">Ledger of Financial Transactions</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-100 rounded-lg">
              <Clock className="text-slate-600" size={15} />
              <span className="text-sm text-slate-700">
                {networkState === 'syncing' ? 'Syncing…' : `Last sync: ${lastSync}`}
              </span>
            </div>
            <button
              onClick={() => setShowNewTxn(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 font-semibold text-sm"
            >
              <Plus size={17} />
              New Transaction
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto p-6 space-y-6">

        {/* ── Concept Banner ── */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 text-white">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold mb-1">Single Source of Truth</h2>
              <p className="text-indigo-100 text-sm">One transaction → Three statements automatically updated</p>
            </div>
            <Zap className="text-yellow-300" size={44} />
          </div>
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border-2 border-white/30">
              <Database className="mb-3" size={28} />
              <h3 className="font-bold text-base mb-1">Central Ledger</h3>
              <p className="text-sm text-indigo-100">Immutable transaction log</p>
            </div>
            <div className="flex items-center justify-center">
              <ArrowRight className="text-white/60" size={32} />
            </div>
            <div className="col-span-2 grid grid-rows-3 gap-2">
              {[
                { Icon: FileText,   label: 'Balance Sheet',       sub: 'Assets, Liabilities, Equity' },
                { Icon: TrendingUp, label: 'Income Statement',     sub: 'Revenue & Expenses'          },
                { Icon: Activity,   label: 'Cash Flow Statement',  sub: 'Cash Movement'               },
              ].map(({ Icon, label, sub }) => (
                <div key={label} className="bg-white/10 backdrop-blur-sm rounded-lg px-4 py-2 flex items-center gap-3">
                  <Icon size={18} />
                  <div>
                    <p className="font-semibold text-sm">{label}</p>
                    <p className="text-xs text-indigo-100">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Metric Cards ── */}
        <div className="grid grid-cols-3 gap-6">
          {/* Net Worth */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900">Net Worth</h3>
              <PieChart className="text-indigo-600" size={20} />
            </div>
            <div className={`text-3xl font-bold mb-2 ${netWorth >= 0 ? 'text-slate-900' : 'text-red-600'}`}>
              {netWorth < 0 ? '-' : ''}${fmtShort(netWorth)}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Assets</span>
                <span className="font-semibold text-slate-900">${fmtShort(balanceSheet.assets.total)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Liabilities</span>
                <span className="font-semibold text-slate-900">${fmtShort(balanceSheet.liabilities.total)}</span>
              </div>
            </div>
          </div>

          {/* Monthly Income */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900">Monthly Income</h3>
              <TrendingUp className="text-green-600" size={20} />
            </div>
            <div className={`text-3xl font-bold mb-2 ${netIncome >= 0 ? 'text-slate-900' : 'text-red-600'}`}>
              {netIncome < 0 ? '-' : ''}${fmtShort(netIncome)}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-200 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Revenue</span>
                <span className="font-semibold text-green-600">${fmtShort(incomeStatement.revenue)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Expenses</span>
                <span className="font-semibold text-red-600">${fmtShort(incomeStatement.expenses)}</span>
              </div>
            </div>
          </div>

          {/* Cash Flow */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-900">Cash Flow</h3>
              <Activity className="text-blue-600" size={20} />
            </div>
            <div className={`text-3xl font-bold mb-2 ${netCash >= 0 ? 'text-slate-900' : 'text-red-600'}`}>
              {netCash < 0 ? '-' : ''}${fmtShort(netCash)}
            </div>
            <div className={`flex items-center gap-2 text-sm mb-4`}>
              <span className={`flex items-center gap-1 font-medium ${netCash >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {netCash >= 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
                {netCash >= 0 ? 'Positive' : 'Negative'}
              </span>
              <span className="text-slate-500">net flow</span>
            </div>
            <div className="pt-4 border-t border-slate-200 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Operating</span>
                <span className={`font-semibold ${cashFlow.operating >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {cashFlow.operating >= 0 ? '+' : '-'}${fmtShort(cashFlow.operating)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Investing</span>
                <span className={`font-semibold ${cashFlow.investing >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {cashFlow.investing >= 0 ? '+' : '-'}${fmtShort(cashFlow.investing)}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Financing</span>
                <span className={`font-semibold ${cashFlow.financing >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {cashFlow.financing >= 0 ? '+' : '-'}${fmtShort(cashFlow.financing)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Transaction Ledger ── */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200">
          <div className="border-b border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <Database className="text-indigo-600" size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Transaction Ledger</h3>
                  <p className="text-sm text-slate-500">Single source of truth for all financial data</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="text"
                    placeholder="Search transactions…"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 w-52"
                  />
                </div>
                <button className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 flex items-center gap-2 text-sm text-slate-600">
                  <Filter size={16} />
                  Filter
                </button>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              {TABS.map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <BarChart3 className="mx-auto mb-3 text-slate-300" size={40} />
                <p className="font-medium">No transactions yet</p>
                <p className="text-sm mt-1">Click "New Transaction" to get started</p>
              </div>
            ) : (
              filtered.map(txn => {
                const cfg = TYPE_CONFIG[txn.type] || TYPE_CONFIG.INCOME;
                const Icon = cfg.icon;
                const impacts = IMPACTED[txn.type] || [];
                const date = new Date(txn.timestamp);
                const dateStr = date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
                const timeStr = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
                const isIncome = txn.type === 'INCOME';
                return (
                  <div
                    key={txn.id}
                    onClick={() => setSelectedTxn(txn)}
                    className="p-4 hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <div className={`w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 ${cfg.bg}`}>
                          <Icon className={cfg.iconColor} size={22} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                            <span className="font-semibold text-slate-900 truncate">{txn.description}</span>
                            <span className="text-xs px-2 py-0.5 bg-slate-100 text-slate-500 rounded font-mono flex-shrink-0">
                              TXN-{txn.id.slice(-6)}
                            </span>
                          </div>
                          <div className="flex items-center gap-4 text-xs text-slate-500 mb-1">
                            <span className="flex items-center gap-1">
                              <Calendar size={12} />
                              {dateStr} at {timeStr}
                            </span>
                            <span className="flex items-center gap-1">
                              <Layers size={12} />
                              {cfg.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs text-slate-400">Updates:</span>
                            {impacts.map(s => (
                              <span key={s} className="text-xs px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded border border-indigo-100">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-right">
                          <div className={`text-base font-bold ${isIncome ? 'text-green-600' : 'text-slate-900'}`}>
                            {isIncome ? '+' : '-'}${fmt(txn.amount)}
                          </div>
                          <div className="text-xs text-slate-500">{txn.category || cfg.label}</div>
                        </div>
                        <ChevronRight className="text-slate-300" size={18} />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {transactions.length > 0 && (
            <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-xl">
              <p className="text-sm text-slate-500">
                Showing {filtered.length} of {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
              </p>
            </div>
          )}
        </div>

        {/* ── Three Financial Statements ── */}
        <div className="grid grid-cols-3 gap-6">

          {/* Balance Sheet */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="border-b border-slate-200 p-4 bg-slate-50 rounded-t-xl">
              <div className="flex items-center gap-2 mb-1">
                <FileText className="text-indigo-600" size={18} />
                <h3 className="font-bold text-slate-900">Balance Sheet</h3>
              </div>
              <p className="text-xs text-slate-500">Auto-updated from ledger entries</p>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-700">Assets</span>
                  <span className="text-sm font-bold text-slate-900">${fmt(balanceSheet.assets.total)}</span>
                </div>
                <div className="space-y-1.5 pl-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Cash & Bank</span>
                    <span className="text-slate-800">${fmt(balanceSheet.assets.cash)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Equipment / Assets</span>
                    <span className="text-slate-800">${fmt(balanceSheet.assets.equipment)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Investments</span>
                    <span className="text-slate-800">${fmt(balanceSheet.assets.investments)}</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-700">Liabilities</span>
                  <span className="text-sm font-bold text-slate-900">${fmt(balanceSheet.liabilities.total)}</span>
                </div>
                <div className="space-y-1.5 pl-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Loans</span>
                    <span className="text-slate-800">${fmt(balanceSheet.liabilities.loans)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Credit Cards</span>
                    <span className="text-slate-800">${fmt(balanceSheet.liabilities.creditCards)}</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-600">Equity</span>
                  <span className="text-slate-800">${fmt(balanceSheet.equity)}</span>
                </div>
              </div>
              <div className="pt-2 border-t-2 border-slate-300">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-900">Net Worth</span>
                  <span className={`font-bold ${netWorth >= 0 ? 'text-indigo-600' : 'text-red-600'}`}>
                    {netWorth < 0 ? '-' : ''}${fmt(netWorth)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Income Statement */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="border-b border-slate-200 p-4 bg-slate-50 rounded-t-xl">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="text-green-600" size={18} />
                <h3 className="font-bold text-slate-900">Income Statement</h3>
              </div>
              <p className="text-xs text-slate-500">Auto-updated from ledger entries</p>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-700">Revenue</span>
                  <span className="text-sm font-bold text-green-600">${fmt(incomeStatement.revenue)}</span>
                </div>
                <div className="space-y-1.5 pl-3">
                  {transactions.filter(t => t.type === 'INCOME').slice(0, 4).map(t => (
                    <div key={t.id} className="flex justify-between text-sm">
                      <span className="text-slate-500 truncate max-w-[130px]">{t.description}</span>
                      <span className="text-slate-800">${fmt(t.amount)}</span>
                    </div>
                  ))}
                  {transactions.filter(t => t.type === 'INCOME').length === 0 && (
                    <p className="text-xs text-slate-400 italic">No income recorded</p>
                  )}
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-700">Expenses</span>
                  <span className="text-sm font-bold text-red-600">${fmt(incomeStatement.expenses)}</span>
                </div>
                <div className="space-y-1.5 pl-3">
                  {transactions.filter(t => t.type === 'EXPENSE').slice(0, 4).map(t => (
                    <div key={t.id} className="flex justify-between text-sm">
                      <span className="text-slate-500 truncate max-w-[130px]">{t.description}</span>
                      <span className="text-slate-800">${fmt(t.amount)}</span>
                    </div>
                  ))}
                  {transactions.filter(t => t.type === 'EXPENSE').length === 0 && (
                    <p className="text-xs text-slate-400 italic">No expenses recorded</p>
                  )}
                </div>
              </div>
              <div className="pt-2 border-t-2 border-slate-300">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-900">Net Income</span>
                  <span className={`font-bold ${netIncome >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {netIncome < 0 ? '-' : ''}${fmt(netIncome)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Cash Flow Statement */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200">
            <div className="border-b border-slate-200 p-4 bg-slate-50 rounded-t-xl">
              <div className="flex items-center gap-2 mb-1">
                <Activity className="text-blue-600" size={18} />
                <h3 className="font-bold text-slate-900">Cash Flow</h3>
              </div>
              <p className="text-xs text-slate-500">Auto-updated from ledger entries</p>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-700">Operating</span>
                  <span className={`text-sm font-bold ${cashFlow.operating >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {cashFlow.operating >= 0 ? '+' : '-'}${fmt(cashFlow.operating)}
                  </span>
                </div>
                <div className="space-y-1.5 pl-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Cash from Income</span>
                    <span className="text-green-600">+${fmt(incomeStatement.revenue)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Cash for Expenses</span>
                    <span className="text-red-600">-${fmt(incomeStatement.expenses)}</span>
                  </div>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-700">Investing</span>
                  <span className={`text-sm font-bold ${cashFlow.investing >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {cashFlow.investing >= 0 ? '+' : '-'}${fmt(cashFlow.investing)}
                  </span>
                </div>
                <div className="space-y-1.5 pl-3">
                  {transactions.filter(t => t.type === 'ASSET_PURCHASE').map(t => (
                    <div key={t.id} className="flex justify-between text-sm">
                      <span className="text-slate-500 truncate max-w-[130px]">{t.description}</span>
                      <span className="text-red-600">-${fmt(t.amount)}</span>
                    </div>
                  ))}
                  {transactions.filter(t => t.type === 'ASSET_PURCHASE').length === 0 && (
                    <p className="text-xs text-slate-400 italic">No investing activities</p>
                  )}
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-slate-700">Financing</span>
                  <span className={`text-sm font-bold ${cashFlow.financing >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {cashFlow.financing >= 0 ? '+' : '-'}${fmt(cashFlow.financing)}
                  </span>
                </div>
                <div className="space-y-1.5 pl-3">
                  {transactions.filter(t => t.type === 'LIABILITY_INC').map(t => (
                    <div key={t.id} className="flex justify-between text-sm">
                      <span className="text-slate-500 truncate max-w-[130px]">{t.description}</span>
                      <span className="text-green-600">+${fmt(t.amount)}</span>
                    </div>
                  ))}
                  {transactions.filter(t => t.type === 'LIABILITY_INC').length === 0 && (
                    <p className="text-xs text-slate-400 italic">No financing activities</p>
                  )}
                </div>
              </div>
              <div className="pt-2 border-t-2 border-slate-300">
                <div className="flex justify-between">
                  <span className="font-bold text-slate-900">Net Cash Flow</span>
                  <span className={`font-bold ${netCash >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {netCash < 0 ? '-' : ''}${fmt(netCash)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Transaction Detail Modal ── */}
      {selectedTxn && (() => {
        const cfg = TYPE_CONFIG[selectedTxn.type] || TYPE_CONFIG.INCOME;
        const impacts = IMPACTED[selectedTxn.type] || [];
        const isIncome = selectedTxn.type === 'INCOME';
        return (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedTxn(null)}>
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto" onClick={e => e.stopPropagation()}>
              <div className="sticky top-0 bg-white border-b border-slate-200 p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xl font-bold text-slate-900">Transaction Details</h3>
                  <button onClick={() => setSelectedTxn(null)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500">
                    <X size={18} />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full font-mono">
                    TXN-{selectedTxn.id.slice(-6)}
                  </span>
                  <span className="text-sm text-slate-500">
                    {new Date(selectedTxn.timestamp).toLocaleString()}
                  </span>
                </div>
              </div>
              <div className="p-6 space-y-5">
                <div className="bg-slate-50 rounded-lg p-4 grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Description</label>
                    <p className="font-semibold text-slate-900">{selectedTxn.description}</p>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Amount</label>
                    <p className={`text-2xl font-bold ${isIncome ? 'text-green-600' : 'text-slate-900'}`}>
                      {isIncome ? '+' : '-'}${fmt(selectedTxn.amount)}
                    </p>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Category</label>
                    <p className="font-semibold text-slate-900">{selectedTxn.category || cfg.label}</p>
                  </div>
                  <div>
                    <label className="text-xs text-slate-500 mb-1 block">Type</label>
                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${cfg.badge}`}>
                      {cfg.label}
                    </span>
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
                    <RefreshCw className="text-indigo-600" size={16} />
                    Automatic Updates to Financial Statements
                  </h4>
                  <div className="space-y-2">
                    {impacts.map(s => (
                      <div key={s} className="flex items-center gap-3 p-3 bg-indigo-50 border border-indigo-100 rounded-lg">
                        <CheckCircle className="text-indigo-600 flex-shrink-0" size={18} />
                        <div>
                          <p className="font-semibold text-slate-900 text-sm">{s}</p>
                          <p className="text-xs text-slate-500">Updated automatically from this transaction</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-2 border-t border-slate-200">
                  <button className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center justify-center gap-2 text-sm">
                    <Edit size={16} />
                    Edit Transaction
                  </button>
                  <button
                    onClick={() => handleDelete(selectedTxn.id)}
                    className="flex-1 px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 flex items-center justify-center gap-2 text-sm"
                  >
                    <Trash2 size={16} />
                    Delete Transaction
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ── New Transaction Modal ── */}
      {showNewTxn && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowNewTxn(false)}>
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full" onClick={e => e.stopPropagation()}>
            <div className="border-b border-slate-200 p-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">New Transaction</h3>
                <p className="text-sm text-slate-500 mt-0.5">All three statements will update automatically</p>
              </div>
              <button onClick={() => setShowNewTxn(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500">
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Salary, Rent, Stock purchase…"
                  value={newForm.description}
                  onChange={e => setNewForm(f => ({ ...f, description: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Amount ($)</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={newForm.amount}
                  onChange={e => setNewForm(f => ({ ...f, amount: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Type</label>
                <select
                  value={newForm.type}
                  onChange={e => setNewForm(f => ({ ...f, type: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="INCOME">Income</option>
                  <option value="EXPENSE">Expense</option>
                  <option value="ASSET_PURCHASE">Investment / Asset Purchase</option>
                  <option value="LIABILITY_INC">Transfer / Liability Increase</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category (optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Salary, Groceries, Stocks…"
                  value={newForm.category}
                  onChange={e => setNewForm(f => ({ ...f, category: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="bg-indigo-50 rounded-lg p-3 text-xs text-indigo-700">
                <strong>Will update:</strong> {IMPACTED[newForm.type]?.join(', ')}
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowNewTxn(false)} className="flex-1 px-4 py-2 border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 text-sm font-medium">
                  Cancel
                </button>
                <button type="submit" className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium flex items-center justify-center gap-2">
                  <Plus size={16} />
                  Add Transaction
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
