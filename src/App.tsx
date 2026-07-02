import React, { useState, useEffect, useRef } from 'react';
import { AppProvider, useApp } from './components/AppContext';
import { ToastContainer } from './components/ToastContainer';
import { TOOLS_DATA } from './data/toolsData';
import { ToolWorkspace } from './components/ToolWorkspace';
import { DynamicIcon } from './components/DynamicIcon';
import { ToolCategory } from './types';
import { 
  Search, Sun, Moon, Sparkles, Shield, Activity, FileText, 
  Trash2, Heart, HelpCircle, ArrowRight, CornerDownRight, 
  Github, Twitter, Mail, Check, Download, History, Monitor, ChevronRight, UploadCloud
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function Dashboard() {
  const { 
    theme, 
    toggleTheme, 
    history, 
    clearHistory, 
    favorites, 
    toggleFavorite, 
    recentTools,
    addToast
  } = useApp();

  // Navigation states
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);

  // Search input ref
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing inside an input/textarea
      const activeEl = document.activeElement;
      if (activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA')) {
        if (e.key === 'Escape') {
          (activeEl as HTMLInputElement).blur();
        }
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
        addToast('info', 'Search Focused', 'Type to search tools immediately.');
      } else if (e.key.toLowerCase() === 't') {
        toggleTheme();
      } else if (e.key === 'Escape' && activeToolId) {
        setActiveToolId(null);
        addToast('info', 'Returned Home', 'Workspace closed.');
      } else if (e.key.toLowerCase() === 'h') {
        const historySec = document.getElementById('history-section');
        if (historySec) {
          historySec.scrollIntoView({ behavior: 'smooth' });
          addToast('info', 'Navigated', 'Scrolling to recent downloads.');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeToolId, toggleTheme, addToast]);

  // Handle homepage quick drag & drop file auto-select tool routing
  const handleHomeFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files) as File[];
    if (files.length === 0) return;

    const extension = files[0].name.split('.').pop()?.toLowerCase();
    
    // Guess appropriate tool based on file type
    if (['jpg', 'jpeg', 'png'].includes(extension || '')) {
      setActiveToolId('ocr');
      addToast('success', 'Image Uploaded', 'Routing you to the advanced OCR tool.');
    } else if (extension === 'pdf') {
      setActiveToolId('compress');
      addToast('success', 'PDF Uploaded', 'Routing you to the Custom PDF Compressor.');
    } else {
      addToast('warning', 'Routing Alert', 'Please select a tool from below to process this format.');
    }
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail) return;
    addToast('success', 'Subscription Saved!', 'Thank you for subscribing to PDFNest updates.');
    setNewsletterEmail('');
  };

  // Filter tools
  const filteredTools = TOOLS_DATA.filter((tool) => {
    const matchesSearch = 
      tool.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.shortDescription.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = 
      selectedCategory === 'all' || 
      tool.category === selectedCategory ||
      (selectedCategory === 'frequent' && favorites.includes(tool.id));

    return matchesSearch && matchesCategory;
  });

  // Unique categories list for tab filters
  const categoriesList: { id: ToolCategory | 'all'; name: string }[] = [
    { id: 'all', name: 'All Tools' },
    { id: 'frequent', name: '⭐ Favorites' },
    { id: 'compress', name: 'Compress' },
    { id: 'merge', name: 'Merge/Split' },
    { id: 'convert', name: 'Convert' },
    { id: 'images', name: 'Images' },
    { id: 'ocr', name: 'OCR' },
    { id: 'security', name: 'Security' },
    { id: 'editing', name: 'Editing' },
  ];

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${
      theme === 'dark' ? 'bg-black text-gray-100' : 'bg-gray-50/50 text-gray-900'
    }`}>
      
      {/* Header / Navigation bar */}
      <header className="sticky top-0 z-40 bg-white/70 dark:bg-black/70 backdrop-blur-md border-b border-gray-100 dark:border-gray-900">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between gap-4">
          
          {/* Logo brand */}
          <div 
            onClick={() => {
              setActiveToolId(null);
              setSearchQuery('');
              setSelectedCategory('all');
            }}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-purple-600 to-orange-500 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:rotate-6 transition-transform">
              <span className="font-extrabold text-lg">P</span>
            </div>
            <div>
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-blue-600 via-purple-600 to-orange-500 bg-clip-text text-transparent">
                PDFNest
              </span>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 font-bold tracking-widest uppercase">Client-Side Tools</p>
            </div>
          </div>

          {/* Quick inline search bar */}
          {!activeToolId && (
            <div className="hidden md:flex items-center gap-2 max-w-md w-full bg-gray-100 dark:bg-gray-900 px-4 py-2.5 rounded-2xl border border-transparent focus-within:border-blue-500/30 focus-within:bg-white dark:focus-within:bg-gray-950 transition-all">
              <Search className="w-4 h-4 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search PDF tools... (Press '/' to focus)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent border-none text-sm outline-none font-medium placeholder-gray-400"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="text-xs font-semibold text-gray-400 hover:text-gray-600"
                >
                  Clear
                </button>
              )}
            </div>
          )}

          {/* Secondary Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowShortcutsModal(true)}
              className="p-3 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
              title="Keyboard Shortcuts"
            >
              <HelpCircle className="w-5 h-5" />
            </button>

            <button
              onClick={toggleTheme}
              className="p-3 rounded-2xl bg-gray-100 dark:bg-gray-900 border border-gray-200/50 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:scale-105 active:scale-95 transition-all cursor-pointer"
              title={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
            >
              {theme === 'light' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
            </button>
            
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noreferrer"
              className="hidden sm:flex p-3 rounded-2xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400"
            >
              <Github className="w-5 h-5" />
            </a>
          </div>
        </div>
      </header>

      {/* Main app body router container */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {activeToolId ? (
            <motion.div
              key="workspace"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <ToolWorkspace
                toolId={activeToolId}
                onBack={() => {
                  setActiveToolId(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </motion.div>
          ) : (
            <motion.div
              key="landing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              {/* Dynamic Interactive Background Floating Nodes */}
              <div className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-32 bg-radial from-blue-500/5 via-transparent to-transparent">
                <div className="absolute top-1/4 left-10 w-72 h-72 bg-gradient-to-tr from-blue-500/10 to-indigo-500/10 rounded-full blur-3xl -z-10 animate-pulse" />
                <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-gradient-to-tr from-purple-500/10 to-orange-500/10 rounded-full blur-3xl -z-10 animate-pulse delay-700" />
                
                <div className="max-w-7xl mx-auto px-4">
                  
                  {/* Hero Copywriting */}
                  <div className="text-center max-w-3xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 text-xs font-bold text-blue-600 dark:text-blue-400 mb-6 uppercase tracking-wider shadow-sm shadow-blue-500/5">
                      <Sparkles className="w-3.5 h-3.5" />
                      100% Secure & Client-Side Sandbox Processing
                    </div>
                    
                    <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">
                      Every PDF Tool You Need{' '}
                      <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-orange-500 bg-clip-text text-transparent">
                        in One Place
                      </span>
                    </h1>
                    
                    <p className="text-base sm:text-xl text-gray-600 dark:text-gray-300 mt-6 leading-relaxed max-w-2xl mx-auto">
                      Merge, compress, split, rotate, lock, and OCR scans instantly inside your browser tab. Your confidential documents never touch external servers.
                    </p>

                    {/* Quick Access Action Pills */}
                    <div className="flex flex-wrap justify-center gap-3 mt-8">
                      {[
                        { id: 'compress', name: 'Compress PDF' },
                        { id: 'merge', name: 'Merge PDF' },
                        { id: 'ocr', name: 'OCR to PDF' },
                        { id: 'edit', name: 'Edit Canvas' },
                        { id: 'protect', name: 'Protect' }
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setActiveToolId(item.id)}
                          className="px-5 py-2.5 rounded-2xl text-xs font-bold bg-white dark:bg-gray-900 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 shadow-sm hover:scale-105 transition-all cursor-pointer"
                        >
                          {item.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Drag-Drop Target Upload Landing Spot */}
                  <div className="mt-12 max-w-3xl mx-auto">
                    <div
                      onDragOver={(e) => { e.preventDefault(); }}
                      onDrop={handleHomeFileDrop}
                      className="rounded-3xl border-3 border-dashed border-gray-200 dark:border-gray-800 p-10 text-center bg-white/40 dark:bg-black/30 backdrop-blur-sm shadow-xl relative overflow-hidden group hover:border-blue-500/50 transition-all cursor-pointer"
                      onClick={() => searchInputRef.current?.focus()}
                    >
                      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-orange-500" />
                      <UploadCloud className="w-12 h-12 text-gray-400 mx-auto mb-4 group-hover:translate-y-[-4px] transition-transform" />
                      <h3 className="text-lg font-extrabold text-gray-800 dark:text-white">Have a file ready?</h3>
                      <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
                        Drag and drop it here. We will instantly analyze and open the correct tool for you.
                      </p>
                    </div>
                  </div>

                  {/* Statistics banner */}
                  <div className="mt-16 sm:mt-24 grid grid-cols-2 md:grid-cols-4 gap-4 p-8 bg-white/60 dark:bg-gray-900/40 backdrop-blur-md rounded-3xl border border-gray-100 dark:border-gray-800 max-w-4xl mx-auto shadow-sm">
                    <div className="text-center">
                      <p className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400">1 Million+</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-semibold">Files Processed</p>
                    </div>
                    <div className="text-center border-l border-gray-100 dark:border-gray-800">
                      <p className="text-2xl sm:text-3xl font-black text-purple-600 dark:text-purple-400">100+</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-semibold">Tools Sandbox</p>
                    </div>
                    <div className="text-center border-l border-gray-100 dark:border-gray-800">
                      <p className="text-2xl sm:text-3xl font-black text-orange-500">100%</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-semibold">Secure Encryption</p>
                    </div>
                    <div className="text-center border-l border-gray-100 dark:border-gray-800">
                      <p className="text-2xl sm:text-3xl font-black text-emerald-500">Fast</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-semibold">Local Processing</p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Favorites Panel (Dynamic Highlight if added) */}
              {favorites.length > 0 && (
                <div className="max-w-7xl mx-auto px-4 mb-10">
                  <div className="flex items-center gap-2 mb-6">
                    <Heart className="w-5 h-5 text-amber-500 fill-amber-500" />
                    <h3 className="text-lg font-black text-gray-900 dark:text-white">Your Favorited Toolbench</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
                    {TOOLS_DATA.filter((t) => favorites.includes(t.id)).map((tool) => (
                      <div
                        key={tool.id}
                        id={`tool-card-fav-${tool.id}`}
                        onClick={() => setActiveToolId(tool.id)}
                        className="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 hover:border-blue-500/40 hover:shadow-lg hover:shadow-blue-500/5 cursor-pointer transition-all flex items-start gap-4 relative group"
                      >
                        <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${tool.color} text-white flex items-center justify-center shadow-md shrink-0`}>
                          <DynamicIcon name={tool.icon} className="w-5 h-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-bold text-gray-900 dark:text-white truncate">{tool.name}</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-1">{tool.shortDescription}</p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(tool.id);
                          }}
                          className="absolute top-4 right-4 text-amber-500"
                        >
                          ★
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Filtering bar */}
              <div id="tools-section" className="max-w-7xl mx-auto px-4 py-8">
                
                {/* Search query in Mobile */}
                <div className="flex md:hidden items-center gap-2 bg-white dark:bg-gray-900 px-4 py-3 rounded-2xl border border-gray-100 dark:border-gray-800 mb-6">
                  <Search className="w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search all tools..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-transparent border-none text-sm outline-none font-medium placeholder-gray-400"
                  />
                </div>

                {/* Filter categories tabs scrollbar */}
                <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-200/50 dark:scrollbar-thumb-gray-800">
                  {categoriesList.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-5 py-3 rounded-2xl text-xs font-bold whitespace-nowrap border transition-all cursor-pointer ${
                        selectedCategory === cat.id
                          ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/10'
                          : 'bg-white dark:bg-gray-950 border-gray-100 dark:border-gray-900 hover:border-gray-300 dark:hover:border-gray-700 text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>

                {/* Grid tools cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 mt-8">
                  {filteredTools.map((tool) => {
                    const isFav = favorites.includes(tool.id);
                    return (
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        key={tool.id}
                        id={`tool-card-${tool.id}`}
                        onClick={() => setActiveToolId(tool.id)}
                        className="rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 p-6 shadow-sm hover:shadow-xl hover:border-blue-500/30 hover:shadow-blue-500/5 transition-all cursor-pointer relative group flex flex-col justify-between"
                      >
                        <div>
                          {/* Card Icon Header */}
                          <div className="flex justify-between items-start mb-6">
                            <div className={`p-3 rounded-2xl bg-gradient-to-tr ${tool.color} text-white shadow-md shadow-blue-500/5`}>
                              <DynamicIcon name={tool.icon} className="w-6 h-6" />
                            </div>
                            
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(tool.id);
                              }}
                              className={`p-1.5 rounded-lg border text-xs transition-colors ${
                                isFav 
                                  ? 'border-amber-500/20 bg-amber-500/10 text-amber-500' 
                                  : 'border-gray-200 dark:border-gray-800 text-gray-400 hover:text-amber-500'
                              }`}
                            >
                              ★
                            </button>
                          </div>

                          <h3 className="text-lg font-extrabold text-gray-900 dark:text-white mb-2 tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                            {tool.name}
                          </h3>
                          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                            {tool.shortDescription}
                          </p>
                        </div>

                        {/* Stretched Action indicator */}
                        <div className="mt-6 pt-4 border-t border-gray-50 dark:border-gray-800/50 flex items-center justify-between text-[11px] font-bold text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          <span className="uppercase tracking-wider">Launch Tool</span>
                          <ChevronRight className="w-4 h-4 translate-x-[-4px] group-hover:translate-x-0 transition-transform" />
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {filteredTools.length === 0 && (
                  <div className="text-center py-20 bg-white dark:bg-gray-950 rounded-3xl border border-dashed border-gray-200 dark:border-gray-800 max-w-xl mx-auto">
                    <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">No PDF Tools Found</h3>
                    <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                      We couldn't find any tools matching your keyword "{searchQuery}". Try searching general concepts like "compress" or "merge".
                    </p>
                    <button
                      onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                      className="mt-6 px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 text-white"
                    >
                      Clear Search Filters
                    </button>
                  </div>
                )}
              </div>

              {/* History Section */}
              {history.length > 0 && (
                <div id="history-section" className="max-w-4xl mx-auto px-4 py-12 border-t border-gray-100 dark:border-gray-900">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                      <History className="w-5 h-5 text-purple-600" />
                      Recent Downloads History
                    </h3>
                    <button
                      onClick={clearHistory}
                      className="text-xs font-semibold text-rose-500 hover:underline flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Clear History Log
                    </button>
                  </div>

                  <div className="flex flex-col gap-3">
                    {history.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-900 rounded-2xl shadow-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <FileText className="w-8 h-8 text-blue-600" />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold truncate max-w-xs sm:max-w-md">{item.fileName}</p>
                            <p className="text-[10px] text-gray-400 mt-1">
                              Processed via {item.toolName} • {(item.fileSize / 1024).toFixed(1)} KB • {new Date(item.timestamp).toLocaleTimeString()}
                            </p>
                          </div>
                        </div>

                        {item.downloadUrl && (
                          <a
                            href={item.downloadUrl}
                            download={item.fileName}
                            className="p-2.5 rounded-xl bg-gray-100 hover:bg-blue-50 hover:text-blue-600 dark:bg-gray-900 text-gray-600 dark:text-gray-300 shrink-0 transition-colors"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Modern responsive Footer */}
      <footer className="border-t border-gray-100 dark:border-gray-900 bg-white dark:bg-black py-16">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          
          {/* Column 1: brand info */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 via-purple-600 to-orange-500 flex items-center justify-center text-white font-extrabold text-sm">
                P
              </div>
              <span className="text-lg font-black bg-gradient-to-r from-blue-600 via-purple-600 to-orange-500 bg-clip-text text-transparent">
                PDFNest
              </span>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed max-w-sm">
              Your comprehensive desktop-grade offline PDF workbench. Compress, merge, secure, and OCR paper layouts locally inside your browser sandbox. No file indexing, zero metadata footprints.
            </p>
            <div className="flex gap-4 mt-6">
              <a href="#" className="p-2 rounded-xl bg-gray-100 dark:bg-gray-900 text-gray-500 hover:text-blue-500"><Twitter className="w-4 h-4" /></a>
              <a href="#" className="p-2 rounded-xl bg-gray-100 dark:bg-gray-900 text-gray-500 hover:text-blue-500"><Github className="w-4 h-4" /></a>
              <a href="#" className="p-2 rounded-xl bg-gray-100 dark:bg-gray-900 text-gray-500 hover:text-blue-500"><Mail className="w-4 h-4" /></a>
            </div>
          </div>

          {/* Column 2: Legal / Info links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Integrity & Policies</h4>
            <ul className="flex flex-col gap-2.5 text-xs text-gray-500 dark:text-gray-400">
              <li><a href="#" className="hover:text-blue-600">Privacy Protection Pledge</a></li>
              <li><a href="#" className="hover:text-blue-600">Terms of Local Sandbox Usage</a></li>
              <li><a href="#" className="hover:text-blue-600">Client-Side Architecture</a></li>
              <li><a href="#" className="hover:text-blue-600">API Credentials</a></li>
            </ul>
          </div>

          {/* Column 3: Newsletter form */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Stay Synchronized</h4>
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-4">
              Sign up for our monthly newsletter to receive client-side utility updates and security releases.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex gap-2">
              <input
                type="email"
                placeholder="Enter email address"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 text-xs bg-gray-50 dark:bg-gray-950 focus:outline-none focus:border-blue-500"
              />
              <button
                type="submit"
                className="p-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 shadow-md flex items-center justify-center shrink-0 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 pt-8 border-t border-gray-100 dark:border-gray-900 text-center">
          <p className="text-xs text-gray-400">
            © 2026 PDFNest Inc. • Client-Side PDF Tools. Built for secure, sandboxed file operations.
          </p>
        </div>
      </footer>

      {/* Keyboard Shortcuts Help Modal */}
      <AnimatePresence>
        {showShortcutsModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowShortcutsModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-xs"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative max-w-sm w-full bg-white dark:bg-gray-950 p-6 rounded-3xl border border-gray-100 dark:border-gray-900 shadow-2xl text-left"
            >
              <h3 className="text-lg font-black text-gray-900 dark:text-white mb-4">
                🚀 Keyboard Bench Shortcuts
              </h3>
              
              <div className="flex flex-col gap-3">
                <div className="flex justify-between items-center text-xs p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <span className="text-gray-600 dark:text-gray-400">Focus Search Tools</span>
                  <kbd className="px-2 py-1 bg-white dark:bg-black rounded border border-gray-200 dark:border-gray-800 font-mono font-bold text-[10px] shadow-xs">S</kbd>
                </div>
                <div className="flex justify-between items-center text-xs p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <span className="text-gray-600 dark:text-gray-400">Toggle Theme Mode</span>
                  <kbd className="px-2 py-1 bg-white dark:bg-black rounded border border-gray-200 dark:border-gray-800 font-mono font-bold text-[10px] shadow-xs">T</kbd>
                </div>
                <div className="flex justify-between items-center text-xs p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <span className="text-gray-600 dark:text-gray-400">Scroll to Recent History</span>
                  <kbd className="px-2 py-1 bg-white dark:bg-black rounded border border-gray-200 dark:border-gray-800 font-mono font-bold text-[10px] shadow-xs">H</kbd>
                </div>
                <div className="flex justify-between items-center text-xs p-2.5 bg-gray-50 dark:bg-gray-900 rounded-xl">
                  <span className="text-gray-600 dark:text-gray-400">Return to Homepage</span>
                  <kbd className="px-2 py-1 bg-white dark:bg-black rounded border border-gray-200 dark:border-gray-800 font-mono font-bold text-[10px] shadow-xs">Esc</kbd>
                </div>
              </div>

              <button
                onClick={() => setShowShortcutsModal(false)}
                className="mt-6 w-full py-3 rounded-2xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-900 dark:hover:bg-gray-800 text-xs font-bold transition-all text-gray-700 dark:text-gray-300"
              >
                Close Shortcuts
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Notifications Toaster */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}
