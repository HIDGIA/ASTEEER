
import React from 'react';
import { UserInput } from '../types';
import { AlertCircle, PenTool } from 'lucide-react';

interface InputFormProps {
  input: UserInput;
  onChange: (key: keyof UserInput, value: any) => void;
  error: string | null;
}

const InputForm: React.FC<InputFormProps> = ({ input, onChange, error }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-8 flex flex-col h-full md:h-auto">
      <div className="mb-8 pb-4 border-b border-slate-100">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <PenTool className="w-5 h-5 text-indigo-600" />
          基本情報入力
        </h2>
        <p className="text-sm text-slate-500 mt-2">
          Webサイトのコンテンツを執筆するための基本情報を入力してください。
          <br />
          入力後、上部のタブから作成したいパート（Aパート・Bパート）を選択して生成できます。
        </p>
      </div>

      <div className="space-y-6 flex-1">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">店舗情報 <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={input.storeName}
              onChange={(e) => onChange('storeName', e.target.value)}
              placeholder="例: リラクゼーションサロン 癒やし"
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 bg-slate-50 focus:bg-white placeholder:text-slate-400"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">ホームページ名 <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={input.siteName}
              onChange={(e) => onChange('siteName', e.target.value)}
              placeholder="例: 癒やし公式Web"
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 bg-slate-50 focus:bg-white placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">地域キーワード <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={input.region}
              onChange={(e) => onChange('region', e.target.value)}
              placeholder="例: 東京都渋谷区, 恵比寿"
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 bg-slate-50 focus:bg-white placeholder:text-slate-400"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">業種キーワード <span className="text-red-500">*</span></label>
            <input
              type="text"
              value={input.industry}
              onChange={(e) => onChange('industry', e.target.value)}
              placeholder="例: マッサージ, 整体"
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 bg-slate-50 focus:bg-white placeholder:text-slate-400"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              読者の呼び方
              <span className="ml-2 text-xs font-normal text-slate-400 bg-slate-100 px-2 py-0.5 rounded">任意</span>
            </label>
            <input
              type="text"
              value={input.readerName}
              onChange={(e) => onChange('readerName', e.target.value)}
              placeholder="例: お客様, 患者様, あなた"
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 bg-slate-50 focus:bg-white placeholder:text-slate-400"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-2">
              NGワード
              <span className="ml-2 text-xs font-normal text-slate-400 bg-slate-100 px-2 py-0.5 rounded">任意</span>
            </label>
            <input
              type="text"
              value={input.ngWords}
              onChange={(e) => onChange('ngWords', e.target.value)}
              placeholder="使用してはいけない言葉 (カンマ区切り)"
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 bg-slate-50 focus:bg-white placeholder:text-slate-400"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">
            ヒアリング内容・こだわり (文字起こしデータ)
            <span className="ml-2 text-xs font-normal text-slate-400 bg-slate-100 px-2 py-0.5 rounded">任意</span>
          </label>
          <textarea
            value={input.hearing}
            onChange={(e) => onChange('hearing', e.target.value)}
            rows={6}
            placeholder="文字起こしデータや、店舗のこだわり、アピールポイントがあれば入力してください。
入力がない場合は、業種の一般的な内容で執筆します。"
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-y text-slate-900 bg-slate-50 focus:bg-white placeholder:text-slate-400 leading-relaxed"
          />
        </div>

        {error && (
           <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm flex items-start gap-3 border border-red-100">
             <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
             <span className="font-medium">{error}</span>
           </div>
        )}
      </div>
    </div>
  );
};

export default InputForm;
