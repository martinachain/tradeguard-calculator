
import React, { useState, useEffect, useCallback } from 'react';
import { Calculator, History, TrendingUp, TrendingDown, Info, Trash2, Languages, ShieldCheck, Target, ArrowRight } from 'lucide-react';
import { OrderSide, CalculationResult, Language } from './types';

const translations = {
  en: {
    title: "TradeGuard",
    subtitle: "Trading Risk & Target Utility",
    long: "Long Position",
    short: "Short Position",
    tpslTitle: "TP/SL Calculator",
    extTitle: "Price Extension Targets",
    entryPrice: "Entry Price",
    target: "Target %",
    calculate: "Calculate",
    maPrice: "MA Price",
    refPriceLow: "Lowest Price",
    refPriceHigh: "Highest Price",
    target1: "Target 1",
    target2: "Target 2",
    target3: "Target 3",
    history: "Recent History",
    clear: "Clear All",
    emptyHistory: "No data recorded",
    entry: "Entry",
    tp: "Take Profit",
    sl: "Stop Loss",
    footer: "Educational tool only. Trade at your own risk.",
    riskWarning: "Trading involves high risk. Invest responsibly.",
    calcTPSL: "Calculate TP/SL",
    calcExt: "Calculate Targets",
    latestResult: "Latest Calculation"
  },
  zh: {
    title: "交易卫士",
    subtitle: "专业交易风险与目标管理工具",
    long: "做多",
    short: "做空",
    tpslTitle: "止盈止损计算",
    extTitle: "涨跌幅满足位计算",
    entryPrice: "入场价格",
    target: "止盈止损 %",
    calculate: "计算",
    maPrice: "均线价格",
    refPriceLow: "最低价格",
    refPriceHigh: "最高价格",
    target1: "第一满足位",
    target2: "第二满足位",
    target3: "第三满足位",
    history: "历史记录",
    clear: "清空",
    emptyHistory: "暂无历史数据",
    entry: "入场价",
    tp: "止盈位",
    sl: "止损位",
    footer: "本工具仅供参考  交易需谨慎",
    riskWarning: "交易包含重大风险  切勿投入超过承受能力的资金",
    calcTPSL: "计算止盈止损",
    calcExt: "计算满足位",
    latestResult: "计算结果"
  }
};

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>(() => {
    const saved = localStorage.getItem('trade_lang');
    return (saved as Language) || 'zh';
  });
  
  const [side, setSide] = useState<OrderSide>(OrderSide.LONG);
  
  // States for TPSL
  const [entryPrice, setEntryPrice] = useState<string>('');
  const [percentage, setPercentage] = useState<number>(3);
  const [latestTpslResult, setLatestTpslResult] = useState<CalculationResult | null>(null);
  
  // States for Extension
  const [maPrice, setMaPrice] = useState<string>('');
  const [refPrice, setRefPrice] = useState<string>('');
  const [latestExtResult, setLatestExtResult] = useState<CalculationResult | null>(null);

  const [history, setHistory] = useState<CalculationResult[]>([]);

  const t = translations[lang];

  useEffect(() => {
    localStorage.setItem('trade_lang', lang);
  }, [lang]);

  useEffect(() => {
    const saved = localStorage.getItem('trade_history');
    if (saved) {
      try { setHistory(JSON.parse(saved)); } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('trade_history', JSON.stringify(history));
  }, [history]);

  const calcTPSL = () => {
    const price = parseFloat(entryPrice);
    if (isNaN(price) || price <= 0) return;

    const multiplier = percentage / 100;
    const tp = side === OrderSide.LONG ? price * (1 + multiplier) : price * (1 - multiplier);
    const sl = side === OrderSide.LONG ? price * (1 - multiplier) : price * (1 + multiplier);

    const newResult: CalculationResult = {
      id: crypto.randomUUID(),
      mode: 'TPSL',
      entryPrice: price,
      percentage,
      side,
      takeProfit: tp,
      stopLoss: sl,
      timestamp: Date.now(),
    };

    setLatestTpslResult(newResult);
    setHistory(prev => [newResult, ...prev.slice(0, 29)]);
  };

  const calcExtension = () => {
    const ma = parseFloat(maPrice);
    const ref = parseFloat(refPrice);
    if (isNaN(ma) || isNaN(ref)) return;

    const delta = Math.abs(ma - ref);
    const targets = side === OrderSide.LONG 
      ? [ma + delta, ma + delta * 2, ma + delta * 3]
      : [ma - delta, ma - delta * 2, ma - delta * 3];

    const newResult: CalculationResult = {
      id: crypto.randomUUID(),
      mode: 'EXTENSION',
      maPrice: ma,
      lowestPrice: side === OrderSide.LONG ? ref : undefined,
      targets,
      side,
      timestamp: Date.now(),
    };

    setLatestExtResult(newResult);
    setHistory(prev => [newResult, ...prev.slice(0, 29)]);
  };

  // Red for LONG (Rise), Green for SHORT (Fall)
  const primaryColor = side === OrderSide.LONG ? 'bg-rose-600' : 'bg-emerald-600';
  const primaryTextColor = side === OrderSide.LONG ? 'text-rose-500' : 'text-emerald-500';
  const primaryHoverColor = side === OrderSide.LONG ? 'hover:bg-rose-700' : 'hover:bg-emerald-700';

  return (
    <div className="min-h-screen bg-white text-slate-800 flex flex-col items-center p-4 md:p-8 transition-colors duration-500 font-sans">
      {/* Header */}
      <header className="w-full max-w-5xl flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl shadow-md transition-colors ${primaryColor}`}>
            <Calculator className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {t.title}
            </h1>
            <p className="text-xs text-slate-500 font-medium">{t.subtitle}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setLang(l => l === 'en' ? 'zh' : 'en')} 
            className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-sm font-semibold hover:bg-white transition-colors shadow-sm"
          >
            <Languages className="w-4 h-4 text-slate-400" />
            {lang === 'en' ? '中文' : 'English'}
          </button>
        </div>
      </header>

      {/* Side Switcher */}
      <div className="w-full max-w-5xl mb-8">
        <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-200 max-w-md mx-auto shadow-sm">
          <button
            onClick={() => {
              setSide(OrderSide.LONG);
              setLatestTpslResult(null);
              setLatestExtResult(null);
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${
              side === OrderSide.LONG ? 'bg-rose-600 text-white shadow-lg scale-[1.02]' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            {t.long}
          </button>
          <button
            onClick={() => {
              setSide(OrderSide.SHORT);
              setLatestTpslResult(null);
              setLatestExtResult(null);
            }}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all ${
              side === OrderSide.SHORT ? 'bg-emerald-600 text-white shadow-lg scale-[1.02]' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <TrendingDown className="w-5 h-5" />
            {t.short}
          </button>
        </div>
      </div>

      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Calculators Column */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Card 1: TP/SL */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md overflow-hidden">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
              <ShieldCheck className={`w-5 h-5 ${primaryTextColor}`} />
              {t.tpslTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.entryPrice}</label>
                <input
                  type="number"
                  value={entryPrice}
                  onChange={(e) => setEntryPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-300 transition-all mono text-lg"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.target}</label>
                <div className="relative">
                  <input
                    type="number"
                    value={percentage}
                    onChange={(e) => setPercentage(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-300 transition-all mono text-lg"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">%</span>
                </div>
              </div>
            </div>
            <button
              onClick={calcTPSL}
              disabled={!entryPrice}
              className={`w-full py-4 rounded-xl font-bold text-white transition-all shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${primaryColor} ${primaryHoverColor}`}
            >
              {t.calcTPSL}
            </button>

            {/* In-Card Result for TP/SL */}
            {latestTpslResult && (
              <div className="mt-8 pt-8 border-t border-slate-100 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-black uppercase tracking-widest text-slate-400">{t.latestResult}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{new Date(latestTpslResult.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    <div className="text-[10px] text-slate-400 font-bold uppercase mb-1">{t.entry}</div>
                    <div className="text-xl font-bold text-slate-700 mono">{latestTpslResult.entryPrice}</div>
                  </div>
                  {/* For LONG, TP is Red (Rise), for SHORT, TP is Green (Fall/Profit) */}
                  <div className={`p-4 rounded-2xl border ${side === OrderSide.LONG ? 'bg-rose-50 border-rose-100' : 'bg-emerald-50 border-emerald-100'}`}>
                    <div className={`text-[10px] font-bold uppercase mb-1 ${side === OrderSide.LONG ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {t.tp} ({(latestTpslResult.percentage)}%)
                    </div>
                    <div className={`text-xl font-bold mono ${side === OrderSide.LONG ? 'text-rose-600' : 'text-emerald-600'}`}>
                      {latestTpslResult.takeProfit?.toFixed(4)}
                    </div>
                  </div>
                  {/* For LONG, SL is Green (Fall), for SHORT, SL is Red (Rise/Loss) */}
                  <div className={`p-4 rounded-2xl border ${side === OrderSide.LONG ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
                    <div className={`text-[10px] font-bold uppercase mb-1 ${side === OrderSide.LONG ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {t.sl} ({(latestTpslResult.percentage)}%)
                    </div>
                    <div className={`text-xl font-bold mono ${side === OrderSide.LONG ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {latestTpslResult.stopLoss?.toFixed(4)}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Card 2: Price Extension */}
          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md overflow-hidden">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2 text-slate-800">
              <Target className={`w-5 h-5 ${primaryTextColor}`} />
              {t.extTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.maPrice}</label>
                <input
                  type="number"
                  value={maPrice}
                  onChange={(e) => setMaPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-300 transition-all mono text-lg"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  {side === OrderSide.LONG ? t.refPriceLow : t.refPriceHigh}
                </label>
                <input
                  type="number"
                  value={refPrice}
                  onChange={(e) => setRefPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-slate-300 transition-all mono text-lg"
                />
              </div>
            </div>
            <button
              onClick={calcExtension}
              disabled={!maPrice || !refPrice}
              className={`w-full py-4 rounded-xl font-bold text-white transition-all shadow-md active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed ${primaryColor} ${primaryHoverColor}`}
            >
              {t.calcExt}
            </button>

            {/* In-Card Result for Extension */}
            {latestExtResult && (
              <div className="mt-8 pt-8 border-t border-slate-100 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-black uppercase tracking-widest text-slate-400">{t.latestResult}</span>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  {latestExtResult.targets?.map((tgt, i) => (
                    <div key={i} className={`p-4 rounded-2xl border relative overflow-hidden group hover:scale-[1.02] transition-transform ${side === OrderSide.LONG ? 'bg-rose-50 border-rose-100' : 'bg-emerald-50 border-emerald-100'}`}>
                      <div className={`text-[10px] font-black uppercase mb-1 ${side === OrderSide.LONG ? 'text-rose-600' : 'text-emerald-600'}`}>{t[`target${i+1}` as keyof typeof t]}</div>
                      <div className={`text-xl font-bold mono ${side === OrderSide.LONG ? 'text-rose-700' : 'text-emerald-700'}`}>{tgt.toFixed(4)}</div>
                      <div className="absolute bottom-1 right-2 opacity-10">
                         {side === OrderSide.LONG ? <TrendingUp className="w-8 h-8 text-rose-300" /> : <TrendingDown className="w-8 h-8 text-emerald-300" />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Sidebar History */}
        <div className="lg:col-span-4 space-y-6">
          <aside className="bg-white border border-slate-200 rounded-2xl flex flex-col h-[700px] overflow-hidden shadow-md">
            <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="font-bold text-slate-700 flex items-center gap-2">
                <History className="w-4 h-4 text-slate-400" />
                {t.history}
              </h2>
              {history.length > 0 && (
                <button onClick={() => {
                  setHistory([]);
                  setLatestTpslResult(null);
                  setLatestExtResult(null);
                }} className="text-xs font-bold text-slate-500 hover:text-rose-500 transition-colors">
                  {t.clear}
                </button>
              )}
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
              {history.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-30">
                  <Info className="w-10 h-10 mb-2" />
                  <p className="text-sm font-medium">{t.emptyHistory}</p>
                </div>
              ) : (
                history.map(item => (
                  <div key={item.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50 hover:border-slate-300 transition-all relative group shadow-sm">
                    <button 
                      onClick={() => setHistory(h => h.filter(x => x.id !== item.id))} 
                      className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-rose-500 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    
                    <div className="flex items-center gap-2 mb-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${item.side === OrderSide.LONG ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                        {item.side === OrderSide.LONG ? 'LONG' : 'SHORT'}
                      </span>
                      <span className="text-[10px] text-slate-400 font-bold mono">
                        {new Date(item.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}
                      </span>
                    </div>

                    {item.mode === 'TPSL' ? (
                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="flex flex-col">
                          <span className="text-[9px] text-slate-400 font-bold uppercase">{t.entry}</span>
                          <span className="mono text-xs text-slate-700 font-bold">{item.entryPrice}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className={`text-[9px] font-black uppercase ${item.side === OrderSide.LONG ? 'text-rose-600' : 'text-emerald-600'}`}>{t.tp}</span>
                          <span className={`mono text-xs font-bold ${item.side === OrderSide.LONG ? 'text-rose-600' : 'text-emerald-600'}`}>{item.takeProfit?.toFixed(4)}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className={`text-[9px] font-black uppercase ${item.side === OrderSide.LONG ? 'text-emerald-600' : 'text-rose-600'}`}>{t.sl}</span>
                          <span className={`mono text-xs font-bold ${item.side === OrderSide.LONG ? 'text-emerald-600' : 'text-rose-600'}`}>{item.stopLoss?.toFixed(4)}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex justify-between text-[10px] font-bold text-slate-400 border-b border-slate-200 pb-1">
                          <span>MA: <span className="text-slate-600">{item.maPrice}</span></span>
                          <span>REF: <span className="text-slate-600">{item.lowestPrice || item.maPrice}</span></span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center">
                          {item.targets?.map((tgt, i) => (
                            <div key={i} className="flex flex-col">
                              <span className={`text-[9px] font-black uppercase ${item.side === OrderSide.LONG ? 'text-rose-600' : 'text-emerald-600'}`}>T{i+1}</span>
                              <span className="mono text-[10px] text-slate-700 font-bold">{tgt.toFixed(4)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      </main>

      <footer className="w-full max-w-5xl mt-12 pt-8 border-t border-slate-100 flex flex-col items-center gap-2 text-slate-400 text-xs text-center">
        <p className="font-bold">© {new Date().getFullYear()} {t.title} • {t.footer}</p>
        <p className="max-w-xl opacity-80 leading-relaxed">{t.riskWarning}</p>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cbd5e1; }
      `}</style>
    </div>
  );
};

export default App;
