
import React, { useState, useEffect, useCallback } from 'react';
import { fetchLatestAINews, parseAISummary } from './services/geminiService';
import { AIState, Category, NewsItem, GroundingSource, Language } from './types';
import { NewsSkeleton } from './components/Skeleton';
import { 
  Search, 
  Cpu, 
  FlaskConical, 
  Box, 
  ShieldCheck, 
  RefreshCcw, 
  ExternalLink,
  TrendingUp,
  ChevronRight,
  Languages,
  ArrowRight,
  Flame,
  LayoutGrid
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  XAxis
} from 'recharts';

const TRANSLATIONS = {
  en: {
    title: 'AI Nexus',
    subtitle: 'Daily',
    searchPlaceholder: 'Search trends...',
    refresh: 'Refresh',
    refreshing: 'Syncing...',
    dailyBriefing: 'Industry Outlook',
    heroTitle: 'AI Pulse',
    heroSub: 'Gathering intelligence...',
    impactScore: 'Impact Dist.',
    focusAreas: 'Focus Areas',
    verifiedSources: 'Intelligence Sources',
    topStories: 'Daily Feed',
    noSources: 'No sources available.',
    noMatches: 'No matches found',
    noMatchesSub: 'Try broadening your search.',
    impact: 'Impact',
    searchPro: 'Search Pro',
    error: 'Fetch failed. Please try again.',
    categories: {
      All: 'Latest',
      Research: 'Research',
      Product: 'Products',
      Hardware: 'Hardware',
      Policy: 'Policy'
    }
  },
  zh: {
    title: 'AI 趋势',
    subtitle: '日报',
    searchPlaceholder: '搜索动态...',
    refresh: '刷新',
    refreshing: '同步中...',
    dailyBriefing: '行业深度综述',
    heroTitle: 'AI 脉动',
    heroSub: '正在搜集情报...',
    impactScore: '影响分布',
    focusAreas: '核心领域',
    verifiedSources: '情报来源',
    topStories: '今日资讯',
    noSources: '暂无来源。',
    noMatches: '未找到内容',
    noMatchesSub: '请尝试其他关键词。',
    impact: '影响力',
    searchPro: '深度搜索',
    error: '加载失败，请重试。',
    categories: {
      All: '最新',
      Research: '学术',
      Product: '产品',
      Hardware: '算力',
      Policy: '监管'
    }
  }
};

const CATEGORIES: { label: Category; icon: React.ReactNode }[] = [
  { label: 'All', icon: <Flame size={14} /> },
  { label: 'Research', icon: <FlaskConical size={14} /> },
  { label: 'Product', icon: <Box size={14} /> },
  { label: 'Hardware', icon: <Cpu size={14} /> },
  { label: 'Policy', icon: <ShieldCheck size={14} /> },
];

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('app-language');
    if (saved === 'zh' || saved === 'en') return saved;
    return navigator.language.startsWith('zh') ? 'zh' : 'en';
  });

  const [state, setState] = useState<AIState>({
    dailySummary: "",
    newsItems: [],
    sources: [],
    isSearching: false,
    error: null,
  });
  const [activeCategory, setActiveCategory] = useState<Category>('All');
  const [searchQuery, setSearchQuery] = useState("");

  const t = TRANSLATIONS[language];

  const loadLatestUpdates = useCallback(async (customQuery?: string) => {
    setState(prev => ({ ...prev, isSearching: true, error: null }));
    try {
      const { text, sources } = await fetchLatestAINews(language, customQuery);
      const parsed = await parseAISummary(text, language);
      
      const formattedNews: NewsItem[] = parsed.highlights.map((h: any, idx: number) => ({
        id: `news-${Date.now()}-${idx}`,
        ...h,
        date: new Date().toLocaleDateString(language === 'zh' ? 'zh-CN' : 'en-US', {
          month: 'short',
          day: 'numeric'
        }),
      }));

      setState({
        dailySummary: parsed.dailySummary,
        newsItems: formattedNews,
        sources: sources,
        isSearching: false,
        error: null,
      });
    } catch (err) {
      setState(prev => ({ 
        ...prev, 
        isSearching: false, 
        error: t.error 
      }));
    }
  }, [language, t.error]);

  useEffect(() => {
    loadLatestUpdates();
    localStorage.setItem('app-language', language);
    document.documentElement.lang = language;
  }, [loadLatestUpdates, language]);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'zh' : 'en');
  };

  const filteredNews = activeCategory === 'All' 
    ? state.newsItems 
    : state.newsItems.filter(item => item.category === activeCategory);

  const chartData = state.newsItems.map(item => ({
    name: item.title.length > 6 ? item.title.substring(0, 5) + '..' : item.title,
    impact: item.impact,
    fullName: item.title
  })).slice(0, 10);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      loadLatestUpdates(searchQuery);
    }
  };

  return (
    <div className="min-h-screen pb-24 md:pb-20 overflow-x-hidden transition-colors duration-500 bg-[#020617]">
      {/* Dynamic Mobile Header */}
      <nav className="sticky top-0 z-50 border-b border-white/5 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-14 md:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            <div className="w-8 h-8 md:w-9 md:h-9 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg md:rounded-xl flex items-center justify-center font-bold text-white shadow-lg">
              <TrendingUp size={18} />
            </div>
            <div className="leading-tight">
              <h1 className="text-base md:text-lg font-black tracking-tight">{t.title}</h1>
              <span className="text-[9px] md:text-[10px] uppercase font-bold text-blue-500 tracking-widest">{t.subtitle}</span>
            </div>
          </div>
          
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-sm mx-8 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input 
              type="text" 
              placeholder={t.searchPlaceholder}
              className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-1.5 pl-9 pr-4 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>

          <div className="flex items-center gap-2">
            <button 
              onClick={toggleLanguage}
              className="p-2 bg-slate-900 rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              <Languages size={18} />
            </button>
            <button 
              onClick={() => loadLatestUpdates()}
              disabled={state.isSearching}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs font-bold transition-all shadow-lg active:scale-95"
            >
              <RefreshCcw size={14} className={state.isSearching ? 'animate-spin' : ''} />
              <span className="hidden sm:inline">{state.isSearching ? t.refreshing : t.refresh}</span>
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Categories */}
        <div className="md:hidden flex overflow-x-auto scrollbar-hide px-4 py-3 gap-2 border-t border-white/5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              onClick={() => setActiveCategory(cat.label)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border ${
                activeCategory === cat.label 
                  ? 'bg-blue-600 border-blue-600 text-white' 
                  : 'bg-slate-900 border-white/5 text-slate-500'
              }`}
            >
              {cat.icon}
              {t.categories[cat.label]}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-4 md:py-8">
        {/* Mobile-Friendly Hero Section */}
        <section className="mb-6 md:mb-10">
          <div className="glass-panel p-5 md:p-12 rounded-2xl md:rounded-[40px] overflow-hidden relative border-white/5">
            <div className="absolute top-0 right-0 w-40 md:w-[500px] h-40 md:h-[500px] bg-blue-600/5 blur-3xl -z-10 rounded-full"></div>
            
            <div className="flex flex-col lg:flex-row gap-6 md:gap-12">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3 md:mb-6">
                  <span className="px-2 py-0.5 md:px-3 md:py-1 bg-blue-500/10 text-blue-400 text-[9px] md:text-[10px] font-black rounded-full tracking-widest uppercase border border-blue-500/20">
                    {t.dailyBriefing}
                  </span>
                  <span className="text-slate-500 text-[9px] md:text-[10px] font-bold uppercase tracking-widest">
                    {new Date().toLocaleDateString(language === 'zh' ? 'zh-CN' : 'en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                
                <h2 className="text-2xl md:text-5xl font-black mb-4 md:mb-8 leading-tight tracking-tight text-white">
                  <span className="gradient-text">{t.heroTitle}</span>
                </h2>
                
                {state.isSearching ? (
                  <div className="space-y-2 md:space-y-4">
                    <div className="h-3 md:h-4 bg-slate-800 rounded w-full animate-pulse"></div>
                    <div className="h-3 md:h-4 bg-slate-800 rounded w-11/12 animate-pulse"></div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {state.dailySummary ? (
                      state.dailySummary.split('\n').map((para, i) => (
                        <p key={i} className="text-slate-400 text-sm md:text-lg leading-relaxed font-medium line-clamp-3 md:line-clamp-none">
                          {para}
                        </p>
                      ))
                    ) : (
                      <p className="text-slate-400 text-sm md:text-lg italic opacity-50">{t.heroSub}</p>
                    )}
                  </div>
                )}
              </div>
              
              {/* Desktop Only Chart */}
              <div className="hidden lg:block lg:w-96 shrink-0 h-64 bg-slate-900/40 rounded-[32px] p-6 border border-white/5">
                 <h3 className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                   <TrendingUp size={12} className="text-blue-500" /> {t.impactScore}
                 </h3>
                {state.newsItems.length > 0 && (
                  <ResponsiveContainer width="100%" height="85%">
                    <BarChart data={chartData}>
                      <XAxis dataKey="name" hide />
                      <Tooltip 
                        cursor={{fill: 'rgba(255,255,255,0.03)'}}
                        contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', fontSize: '10px' }}
                      />
                      <Bar dataKey="impact" radius={[3, 3, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#3b82f6' : '#8b5cf6'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="flex flex-col lg:flex-row gap-6 md:gap-10">
          {/* Desktop Sidebar Navigation */}
          <aside className="hidden lg:block lg:w-64 space-y-8 sticky top-24 h-fit">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">
              <ArrowRight size={10} className="text-blue-500" /> {t.focusAreas}
            </h3>
            <div className="flex flex-col gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.label}
                  onClick={() => setActiveCategory(cat.label)}
                  className={`flex items-center gap-4 px-5 py-4 rounded-2xl text-sm font-black transition-all group ${
                    activeCategory === cat.label 
                      ? 'bg-blue-600 text-white shadow-xl shadow-blue-600/30 lg:translate-x-2' 
                      : 'bg-slate-900/60 text-slate-500 hover:bg-slate-800'
                  }`}
                >
                  {cat.icon}
                  {t.categories[cat.label]}
                </button>
              ))}
            </div>
          </aside>

          <section className="flex-1 space-y-4 md:space-y-8">
            <div className="flex items-center justify-between border-b border-white/5 pb-2 md:pb-4">
              <h3 className="text-lg md:text-2xl font-black tracking-tight flex items-center gap-2">
                {t.topStories} 
                <span className="text-[9px] md:text-[11px] bg-blue-600/20 text-blue-400 px-2 py-0.5 rounded-full">
                  {filteredNews.length}
                </span>
              </h3>
            </div>

            <div className="grid gap-3 md:gap-8">
              {state.isSearching ? (
                [1, 2, 3].map((i) => <NewsSkeleton key={i} />)
              ) : filteredNews.length > 0 ? (
                filteredNews.map((news) => (
                  <article key={news.id} className="glass-panel p-4 md:p-10 rounded-xl md:rounded-[40px] hover:border-blue-500/40 transition-all duration-300 border-white/5 shadow-sm">
                    <div className="flex flex-col md:flex-row justify-between gap-4 md:gap-8">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2 md:mb-6">
                          <span className={`px-2 py-0.5 rounded-md text-[8px] md:text-[10px] font-black uppercase tracking-widest ${
                            news.category === 'Research' ? 'bg-indigo-500/10 text-indigo-400' :
                            news.category === 'Product' ? 'bg-emerald-500/10 text-emerald-400' :
                            news.category === 'Hardware' ? 'bg-orange-500/10 text-orange-400' :
                            'bg-pink-500/10 text-pink-400'
                          }`}>
                            {t.categories[news.category]}
                          </span>
                          <span className="text-slate-600 text-[8px] md:text-[10px] font-black uppercase">{news.date}</span>
                        </div>
                        
                        <h4 className="text-base md:text-3xl font-bold mb-2 md:mb-6 text-slate-100 line-clamp-2 md:line-clamp-none">{news.title}</h4>
                        <p className="text-slate-400 text-xs md:text-base leading-relaxed mb-4 md:mb-8 font-medium line-clamp-3 md:line-clamp-none">
                          {news.summary}
                        </p>
                        
                        <div className="flex flex-wrap items-center justify-between sm:justify-start gap-4">
                           <div className="flex items-center gap-2 md:gap-4 bg-slate-950/50 px-3 py-1 md:px-4 md:py-2 rounded-lg md:rounded-2xl border border-white/5">
                              <div className="w-12 md:w-24 h-1 md:h-2 bg-slate-800 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-600" style={{ width: `${news.impact * 10}%` }}></div>
                              </div>
                              <span className="text-[8px] md:text-[11px] font-black text-slate-500 uppercase">{t.impact}: {news.impact}/10</span>
                           </div>
                           
                           <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/5 text-blue-400 text-[10px] font-black uppercase">
                             AI Verified
                           </div>
                        </div>
                      </div>
                      
                      <div className="hidden sm:flex items-end">
                        <button className="w-10 h-10 md:w-14 md:h-14 flex items-center justify-center bg-slate-800 hover:bg-blue-600 rounded-xl md:rounded-2xl transition-all">
                          <ChevronRight size={24} className="text-white" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              ) : (
                <div className="text-center py-16 bg-slate-900/10 rounded-3xl border-2 border-dashed border-white/5">
                  <Search className="text-slate-800 mx-auto mb-4" size={32} />
                  <h5 className="text-slate-500 font-bold">{t.noMatches}</h5>
                </div>
              )}
            </div>

            {/* Mobile Sources List - Now at the end */}
            <div className="md:hidden mt-8 p-4 glass-panel rounded-xl border-white/5">
                <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">{t.verifiedSources}</h3>
                <div className="space-y-3">
                  {state.sources.slice(0, 4).map((source, i) => (
                    <a key={i} href={source.uri} target="_blank" className="flex items-center gap-2 text-[10px] text-slate-400 truncate">
                      <ExternalLink size={10} className="shrink-0 text-blue-500" />
                      <span className="truncate">{source.title}</span>
                    </a>
                  ))}
                </div>
            </div>
          </section>
        </div>
      </main>

      {/* Optimized Mobile Navbar */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[92%] max-w-sm md:hidden bg-slate-950/95 border border-white/10 backdrop-blur-2xl px-2 py-2 rounded-2xl flex justify-between items-center shadow-[0_15px_40px_-5px_rgba(0,0,0,0.8)] z-50">
        <button onClick={() => setActiveCategory('All')} className={`flex-1 flex flex-col items-center gap-1 py-1 rounded-xl transition-all ${activeCategory === 'All' ? 'text-blue-500 bg-blue-500/10' : 'text-slate-500'}`}>
          <LayoutGrid size={20} />
          <span className="text-[8px] font-bold uppercase">{t.categories.All}</span>
        </button>
        <button className="flex-1 flex flex-col items-center gap-1 py-1 text-slate-500">
          <Search size={20} />
          <span className="text-[8px] font-bold uppercase">Search</span>
        </button>
        <button onClick={() => loadLatestUpdates()} className="flex-1 flex flex-col items-center gap-1 py-1 text-slate-500">
          <RefreshCcw size={20} className={state.isSearching ? 'animate-spin text-blue-500' : ''} />
          <span className="text-[8px] font-bold uppercase">Sync</span>
        </button>
        <div className="w-px h-6 bg-white/10 mx-1"></div>
        <button onClick={toggleLanguage} className="flex-[1.5] flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-600/30">
          <Languages size={14} />
          {language === 'en' ? 'ZH' : 'EN'}
        </button>
      </div>

      <footer className="max-w-7xl mx-auto px-4 py-12 md:py-20 text-center opacity-30">
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
          &copy; {new Date().getFullYear()} AI NEXUS DAILY. Gemini AI Interface.
        </p>
      </footer>
    </div>
  );
};

export default App;
