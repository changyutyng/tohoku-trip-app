"use client";

import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { MapPin, Phone, CheckCircle, Camera, Plus, DollarSign, Calendar, Navigation } from 'lucide-react';

// 初始化 Supabase
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

export default function TravelApp() {
  const [activeTab, setActiveTab] = useState('itinerary');
  const [day, setDay] = useState(1);
  const [itinerary, setItinerary] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // 從 Supabase 抓取行程
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      const { data, error } = await supabase
        .from('itinerary')
        .select('*')
        .order('day', { ascending: true })
        .order('time', { ascending: true });
      
      if (!error && data) setItinerary(data);
      setLoading(false);
    }
    fetchData();
  }, []);

  const dailyItems = itinerary.filter(item => item.day === day);

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-sans text-slate-900">
      {/* Header */}
      <header className="bg-indigo-600 p-6 text-white shadow-lg sticky top-0 z-50 rounded-b-3xl">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Navigation className="fill-white" size={28} /> 東北自駕冒險
          </h1>
          <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium">2026.06</div>
        </div>
      </header>

      <main className="p-4 max-w-md mx-auto">
        
        {/* Tab Switcher */}
        <div className="flex bg-white rounded-2xl shadow-sm mb-6 p-1.5 border border-slate-200">
          {['itinerary', 'expenses', 'shopping'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-bold rounded-xl capitalize transition-all ${
                activeTab === tab ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400'
              }`}
            >
              {tab === 'itinerary' ? '行程' : tab === 'expenses' ? '共同記帳' : 'AI 清單'}
            </button>
          ))}
        </div>

        {/* --- 行程表視圖 (Itinerary View) --- */}
        {activeTab === 'itinerary' && (
          <div className="space-y-6">
            <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar">
              {[1, 2, 3, 4, 5].map((d) => (
                <button 
                  key={d}
                  onClick={() => setDay(d)}
                  className={`px-8 py-3 rounded-2xl border-2 font-bold flex-shrink-0 transition-all ${
                    day === d 
                    ? 'bg-indigo-50 border-indigo-600 text-indigo-700 shadow-sm' 
                    : 'bg-white border-slate-100 text-slate-400'
                  }`}
                >
                  D{d}
                </button>
              ))}
            </div>
            
            <div className="space-y-4 relative before:absolute before:left-6 before:top-0 before:bottom-0 before:w-0.5 before:bg-slate-200">
              {loading ? (
                <p className="text-center text-slate-400 py-10 italic">載入行程中...</p>
              ) : dailyItems.map((item, idx) => (
                <div key={idx} className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 ml-10 relative">
                  <div className={`absolute -left-10 top-6 w-8 h-8 rounded-full border-4 border-slate-50 flex items-center justify-center text-white text-[10px] font-bold ${
                    item.category === 'food' ? 'bg-orange-400' : 
                    item.category === 'shop' ? 'bg-pink-400' : 'bg-green-400'
                  }`}>
                    {item.category === 'food' ? '食' : item.category === 'shop' ? '購' : '景'}
                  </div>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-black text-indigo-500 tracking-tighter uppercase">{item.time}</span>
                      <h3 className="font-extrabold text-slate-800 text-xl leading-tight mt-1">{item.location_name}</h3>
                      <p className="text-sm text-slate-400 mt-2 font-medium">✨ {item.note}</p>
                    </div>
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${item.phone}`} 
                      className="bg-indigo-600 p-4 rounded-2xl text-white shadow-md active:scale-90 transition-transform"
                    >
                      <MapPin size={24} />
                    </a>
                  </div>
                  {item.phone && (
                    <div className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-2 text-xs font-bold text-slate-400">
                      <Phone size={14} className="text-indigo-300" /> {item.phone}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* --- AI 購物清單視圖 (Shopping List View) --- */}
        {activeTab === 'shopping' && (
          <div className="space-y-6">
            <div className="bg-indigo-50 p-6 rounded-3xl border-2 border-indigo-100 border-dashed text-center">
              <Camera size={40} className="mx-auto text-indigo-600 mb-2" />
              <p className="text-sm font-bold text-indigo-700">丟入照片，AI 自動分類</p>
              <p className="text-xs text-indigo-400 mt-1">美妝、藥品、零食一鍵搞定</p>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-6 rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300 bg-white aspect-square active:bg-slate-50 transition-colors">
                <Plus size={48} strokeWidth={3} />
                <span className="text-xs font-black mt-3">新增商品</span>
              </div>
            </div>
          </div>
        )}

        {/* --- 記帳視圖 (Expenses View) --- */}
        {activeTab === 'expenses' && (
          <div className="space-y-6 text-center py-10">
            <DollarSign size={64} className="mx-auto text-slate-200 mb-4" />
            <h3 className="font-bold text-slate-400 italic">記帳功能即將上線...</h3>
            <p className="text-xs text-slate-300">請連結您的 Supabase 後端以啟用多人同步</p>
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center bg-slate-900 px-6 py-4 rounded-full shadow-2xl gap-8 z-50 border border-white/10 backdrop-blur-xl bg-opacity-90">
        <Calendar className="text-indigo-400" size={24} onClick={() => setActiveTab('itinerary')} />
        <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center -mt-12 border-4 border-slate-900 shadow-indigo-500/50 shadow-lg text-white active:scale-95 transition-all">
          <Camera size={28} strokeWidth={2.5} />
        </div>
        <DollarSign className="text-slate-500" size={24} onClick={() => setActiveTab('expenses')} />
      </div>
    </div>
  );
}
