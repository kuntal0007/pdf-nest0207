import React, { createContext, useContext, useState, useEffect } from 'react';
import { ToastMessage, FileHistoryItem } from '../types';

interface AppContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  toasts: ToastMessage[];
  addToast: (type: ToastMessage['type'], title: string, description: string) => void;
  removeToast: (id: string) => void;
  history: FileHistoryItem[];
  addHistoryItem: (fileName: string, toolName: string, fileSize: number, status: FileHistoryItem['status'], downloadUrl?: string) => void;
  clearHistory: () => void;
  favorites: string[];
  toggleFavorite: (toolId: string) => void;
  recentTools: string[];
  addRecentTool: (toolId: string) => void;
  shortcutsEnabled: boolean;
  setShortcutsEnabled: (enabled: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('pdfnest-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  // Toasts state
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // File history state
  const [history, setHistory] = useState<FileHistoryItem[]>(() => {
    const saved = localStorage.getItem('pdfnest-history');
    return saved ? JSON.parse(saved) : [];
  });

  // Favorites state
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('pdfnest-favorites');
    return saved ? JSON.parse(saved) : ['compress', 'merge', 'ocr'];
  });

  // Recently used tools state
  const [recentTools, setRecentTools] = useState<string[]>(() => {
    const saved = localStorage.getItem('pdfnest-recent-tools');
    return saved ? JSON.parse(saved) : [];
  });

  // Keyboard shortcuts active
  const [shortcutsEnabled, setShortcutsEnabled] = useState<boolean>(true);

  // Apply theme class to document element
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('pdfnest-theme', theme);
  }, [theme]);

  // Persist history to localStorage
  useEffect(() => {
    localStorage.setItem('pdfnest-history', JSON.stringify(history));
  }, [history]);

  // Persist favorites to localStorage
  useEffect(() => {
    localStorage.setItem('pdfnest-favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Persist recent tools to localStorage
  useEffect(() => {
    localStorage.setItem('pdfnest-recent-tools', JSON.stringify(recentTools));
  }, [recentTools]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    addToast('info', 'Theme Changed', `Switched to ${theme === 'light' ? 'Dark' : 'Light'} Mode`);
  };

  const addToast = (type: ToastMessage['type'], title: string, description: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, title, description }]);
    
    // Auto remove after 4 seconds
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const addHistoryItem = (
    fileName: string,
    toolName: string,
    fileSize: number,
    status: FileHistoryItem['status'],
    downloadUrl?: string
  ) => {
    const newItem: FileHistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      fileName,
      toolName,
      timestamp: Date.now(),
      fileSize,
      status,
      downloadUrl,
    };
    setHistory((prev) => [newItem, ...prev.slice(0, 49)]); // Limit to 50 items
  };

  const clearHistory = () => {
    setHistory([]);
    addToast('success', 'History Cleared', 'Your conversion history has been cleared.');
  };

  const toggleFavorite = (toolId: string) => {
    setFavorites((prev) => {
      const isFav = prev.includes(toolId);
      const updated = isFav ? prev.filter((id) => id !== toolId) : [...prev, toolId];
      addToast(
        'success',
        isFav ? 'Removed from Favorites' : 'Added to Favorites',
        `Tool has been ${isFav ? 'removed from' : 'added to'} your favorites list.`
      );
      return updated;
    });
  };

  const addRecentTool = (toolId: string) => {
    setRecentTools((prev) => {
      const filtered = prev.filter((id) => id !== toolId);
      return [toolId, ...filtered].slice(0, 6); // Keep last 6 tools
    });
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        toasts,
        addToast,
        removeToast,
        history,
        addHistoryItem,
        clearHistory,
        favorites,
        toggleFavorite,
        recentTools,
        addRecentTool,
        shortcutsEnabled,
        setShortcutsEnabled,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
