import React, { useState } from 'react';
import { WebsiteStructureResponse, UserInput, PartADetails, KeywordRule, SeoArticleConfig, CategoryConfig, GenerateTarget, ArticleStructure, CategoryStructure, TagStructure, PartB, TagConfig, SingleTagConfig, PartBVariableConfig, VariableSectionItemConfig, VariableArticleStructure, PartBConfig } from '../types';
import { Layout, FileText, Globe, Layers, Tag, Copy, Check, Loader2, Sparkles, Grid, PenTool, MapPin, Briefcase, MessageSquare, ChevronDown, ChevronRight, Play, RefreshCw, ClipboardCopy, Edit3, AlertCircle, ScanText, CheckCircle2, ShieldAlert } from 'lucide-react';
import SmartTextEditor, { CheckMode } from './SmartTextEditor';

interface OutputDisplayProps {
  data: WebsiteStructureResponse;
  input: UserInput;
  mode: 'partA' | 'partB' | 'all';
  onGenerate: (target: GenerateTarget) => void;
  isLoading: string | null;
  canGenerate: boolean;
  onGoToInput: () => void;
  partADetails: PartADetails;
  onSimpleChange: (key: keyof PartADetails, field: keyof KeywordRule, value: any) => void;
  onSeoChange: (seoKey: keyof PartADetails, partKey: any, field: keyof KeywordRule, value: any) => void;
  onSeoInstructionChange: (seoKey: keyof PartADetails, instructionKey: any, value: string) => void;
  onSeoMainSubInfoChange: (seoKey: keyof PartADetails, value: string) => void;
  onCategoryDetailChange: (catKey: keyof PartADetails, partKey: keyof CategoryConfig, field: keyof KeywordRule, value: any) => void;
  onCategoryMainSubInfoChange: (catKey: keyof PartADetails, value: string) => void;
  onCategoryInstructionChange: (catKey: keyof PartADetails, value: string) => void;
  onCategoryPartInstructionChange: (catKey: keyof PartADetails, instructionKey: keyof CategoryConfig, value: string) => void;
  onTagDetailChange: (index: number, partKey: keyof SingleTagConfig, field: keyof KeywordRule, value: any) => void;
  onTagThemeChange: (index: number, value: string) => void;
  onTagInstructionChange: (value: string) => void;
  onTagPartInstructionChange: (index: number, instructionKey: keyof SingleTagConfig, value: string) => void;
  
  onPartBDetailChange: (sectionKey: Exclude<keyof PartBConfig, 'variable'>, partKey: string, field: keyof KeywordRule, value: any) => void;
  onPartBInstructionChange: (sectionKey: Exclude<keyof PartBConfig, 'variable'>, value: string) => void;
  onPartBSectionNameChange: (value: string) => void;
  onPartBVariableTitleChange: (value: string) => void;
  onPartBVariableH1Change: (field: keyof KeywordRule, value: any) => void;
  onPartBVariableItemChange: (index: number, partKey: 'h2' | 'body', field: keyof KeywordRule, value: any) => void;
  onDataUpdate: (section: 'partA' | 'partB', path: (string | number)[], value: any) => void;
}

// --- Sub Components ---

const CharCount = ({ text }: { text?: string }) => {
  if (!text) return null;
  return <span className="text-[11px] text-slate-400 font-normal ml-2 select-none">({text.length}文字)</span>;
};

// Button Toggles Only (For SEO Rows)
const KeywordToggles = ({ 
  rule, 
  onChange, 
  disabled, 
  hideSub = false
}: { 
  rule: KeywordRule, 
  onChange: (field: keyof KeywordRule, value: boolean) => void,
  disabled: boolean,
  hideSub?: boolean
}) => {
  if (!rule) return null;
  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => onChange('useRegion', !rule.useRegion)}
        disabled={disabled}
        className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border transition-all ${
          rule.useRegion
            ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
            : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        <MapPin className="w-3 h-3" />
        地域 {rule.useRegion ? 'ON' : 'OFF'}
      </button>

      <button
          onClick={() => onChange('useIndustry', !rule.useIndustry)}
          disabled={disabled}
          className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border transition-all ${
            rule.useIndustry
              ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
              : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
        <Briefcase className="w-3 h-3" />
        業種 {rule.useIndustry ? 'ON' : 'OFF'}
      </button>

      {!hideSub && (
        <button
            onClick={() => onChange('useSub', !rule.useSub)}
            disabled={disabled}
            className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border transition-all ${
              rule.useSub
                ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
          >
          <MessageSquare className="w-3 h-3" />
          サブ {rule.useSub ? 'ON' : 'OFF'}
        </button>
      )}
    </div>
  );
};

const formatForCopy = (label: string, content: any): string => {
  let text = `${label}\n`;
  if (!content) return text;

  if (typeof content === 'string') {
     text += `${content}\n`;
  } else if (Array.isArray(content)) {
     // Tags or list
     content.forEach((t: any) => {
        if (t.body1) text += `本文1: ${t.body1}\n`;
        if (t.body2) text += `本文2: ${t.body2}\n`;
        text += `\n`;
     });
  } else if (typeof content === 'object') {
     // Check for Part B Structure
     if ('metaTitle' in content) {
        text += `メタタイトル: ${content.metaTitle}\n\n`;
        text += `H1: ${content.h1}\n\n`;
        text += `MVキャッチ:\n大見出し: ${content.mvCatch.main}\n小見出し: ${content.mvCatch.sub}\n\n`;
        if (content.sections) {
          if (content.sections.seoIntro) text += `■SEOライティング（総合紹介）\nH2中見出し: ${content.sections.seoIntro.heading}\n本文: ${content.sections.seoIntro.content}\n\n`;
          if (content.sections.blog) text += `■ブログ\nH2中見出し: ${content.sections.blog.heading}\n本文: ${content.sections.blog.content}\n\n`;
          if (content.sections.column) text += `■コラム\nH2中見出し: ${content.sections.column.heading}\n本文: ${content.sections.column.content}\n\n`;
          if (content.sections.access) text += `■アクセス\nH2中見出し: ${content.sections.access.heading}\n本文: ${content.sections.access.content}\n\n`;
          if (content.sections.cushionLink) text += `■SEOクッション導線\nH2中見出し: ${content.sections.cushionLink.heading}\n本文: ${content.sections.cushionLink.content}\n\n`;
          if (content.sections.freeEntry) text += `■${content.sections.freeEntry.heading || '自由項目'}\nH2中見出し: ${content.sections.freeEntry.heading}\n本文: ${content.sections.freeEntry.content}\n\n`;
        }
     }
     // Check for Variable Part B (h1, items)
     else if ('h1' in content && 'items' in content) {
        text += `H1: ${content.h1}\n\n`;
        content.items.forEach((item: any, i: number) => {
           text += `項目${i+1}\n`;
           text += `H2: ${item.h2}\n`;
           text += `本文: ${item.body}\n\n`;
        });
     }
     // Check for SEO Article (sections array exists)
     else if ('sections' in content) {
        if (content.h1) text += `H1見出し\n${content.h1}\n\n`;
        if (Array.isArray(content.sections)) {
            content.sections.forEach((s: any, i: number) => {
                if (s.h2 || s.body) {
                   text += `セクション${i+1}\n`;
                   if (s.h2) text += `${s.h2}\n`;
                   if (s.body) text += `${s.body}\n`;
                   text += `\n`;
                }
            });
        }
     } 
     // Check for Category (h1, h2, body1, body2, linkText)
     else if ('h1' in content && 'h2' in content && 'body1' in content) {
        text += `H1: ${content.h1}\n\n`;
        text += `H2: ${content.h2}\n\n`;
        text += `本文1: ${content.body1}\n\n`;
        text += `本文2: ${content.body2}\n\n`;
        text += `リンクテキスト: ${content.linkText}\n`;
     }
  }
  return text;
};

const CheckControls = ({ checkMode, setCheckMode }: { checkMode: CheckMode, setCheckMode: (m: CheckMode) => void }) => {
  return (
    <div className="flex bg-slate-100 p-1 rounded-lg gap-1 border border-slate-200">
      <button 
        onClick={() => setCheckMode(checkMode === 'check' ? 'none' : 'check')} 
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${checkMode === 'check' ? 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700' : 'text-slate-600 hover:text-slate-800 hover:bg-slate-200'}`}
        title="文章チェック（文末・薬機法・文字数）"
      >
        <ScanText className="w-3.5 h-3.5" />
        文章チェック
      </button>
    </div>
  );
};

// --- Extracted TimelineRow to prevent re-renders ---
const TimelineRow = ({ 
  title, 
  partKey, 
  instructionKey, 
  subTarget, 
  count, 
  children,
  articleId,
  isLoading,
  canGenerate,
  onGenerate,
  config,
  onChange,
  onInstructionChange,
  hideSubInput = false,
  hideKeywords = false,
  hideSub = false, // Prop to hide sub toggles completely
  placeholder // New prop for custom placeholder
}: { 
  title: string, 
  partKey?: any, 
  instructionKey?: any, 
  subTarget?: string, 
  count?: string, 
  children?: React.ReactNode,
  articleId: string,
  isLoading: string | null,
  canGenerate: boolean,
  onGenerate: (target: GenerateTarget) => void,
  config: SeoArticleConfig | CategoryConfig | TagConfig | SingleTagConfig | any, // Relaxed type
  onChange: (partKey: any, field: keyof KeywordRule, value: any) => void,
  onInstructionChange?: (instructionKey: any, value: string) => void,
  hideSubInput?: boolean,
  hideKeywords?: boolean,
  hideSub?: boolean,
  placeholder?: string
}) => {
  const targetId = subTarget ? `${articleId}_${subTarget}` : articleId;
  const isPartLoading = isLoading === targetId;
  const showRefresh = subTarget && onGenerate;
  const rule = partKey && config ? (config as any)[partKey]?.rule || (config as any)[partKey] as KeywordRule : (config?.rule || null);
  const showControls = rule && (!hideKeywords || (instructionKey && onInstructionChange));

  return (
    <div className="relative pl-6 pb-6 last:pb-0 border-l-2 border-indigo-100">
      <div className="absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-200 border-2 border-white ring-1 ring-indigo-50"></div>
      
      {/* Label & Controls */}
      <div className="mb-2">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">{title}</span>
            {showRefresh && (
                <button
                onClick={() => onGenerate(targetId)}
                disabled={!canGenerate || !!isLoading}
                className={`p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-indigo-600 transition-colors ${isPartLoading ? 'animate-spin text-indigo-600' : ''} disabled:opacity-50 disabled:cursor-not-allowed`}
                title="この部分だけ再生成"
                >
                <RefreshCw className="w-3.5 h-3.5" />
                </button>
            )}
          </div>
          {count && <span className="text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-400">{count}</span>}
        </div>
        
        {/* Controls (Only if partKey provided) */}
        {showControls && (
          <div className="bg-slate-50 p-2 rounded border border-slate-100 mb-2">
              {!hideKeywords && (
                <>
                  <KeywordToggles 
                    rule={rule} 
                    onChange={(field, val) => onChange(partKey, field, val)} 
                    disabled={!canGenerate}
                    hideSub={hideSub}
                  />
                  
                  {!hideSubInput && !hideSub && (
                    <div className="mt-2">
                      <input
                          type="text"
                          value={rule.text}
                          onChange={(e) => onChange(partKey, 'text', e.target.value)}
                          placeholder={placeholder || "追加指示・キーワード"}
                          disabled={!canGenerate || !rule.useSub}
                          className={`w-full text-xs px-2 py-1.5 border rounded outline-none transition-all text-slate-900 ${
                              !rule.useSub
                              ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                              : 'border-slate-300 focus:ring-1 focus:ring-indigo-500 bg-white placeholder:text-slate-300'
                          }`}
                      />
                    </div>
                  )}
                </>
              )}

              {instructionKey && onInstructionChange && (
                <div className={`mt-2 ${!hideKeywords ? 'pt-2 border-t border-slate-200' : ''}`}>
                   <div className="relative">
                      <Edit3 className="w-3 h-3 text-slate-400 absolute left-2 top-2.5" />
                      <input
                        type="text"
                        value={((config as any)[instructionKey] || (config as any).instruction) as string}
                        onChange={(e) => onInstructionChange(instructionKey, e.target.value)}
                        placeholder="再生成時の追加指示 (任意)"
                        className="w-full text-xs pl-7 pr-2 py-2 border border-slate-300 rounded focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 outline-none bg-white placeholder:text-slate-300 disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed"
                        disabled={!canGenerate}
                      />
                   </div>
                </div>
              )}
          </div>
        )}
      </div>

      {/* Generated Content Display */}
      {children && (
        <div className={`mt-2 text-sm text-slate-700 bg-white border border-slate-200 rounded p-1 leading-relaxed shadow-sm transition-opacity ${isPartLoading ? 'opacity-50' : 'opacity-100'}`}>
            {children}
        </div>
      )}
    </div>
  );
};

const BlogTagsGenerator = ({
  label,
  articleId,
  config,
  onChange,
  onThemeChange,
  onInstructionChange,
  onPartInstructionChange, 
  onGenerate,
  isLoading,
  canGenerate,
  tagData,
  onUpdate
}: any) => {
  const hasContent = !!(tagData && tagData.length > 0 && tagData[0].body1);
  const isSelfLoading = isLoading === articleId;
  const [copied, setCopied] = useState(false);
  const [checkMode, setCheckMode] = useState<CheckMode>('none');

  const tagsToRender = Array.from({ length: 12 }, (_, i) => tagData?.[i] || { body1: '', body2: '' });
  const handleCopy = () => { if (!tagData) return; const text = formatForCopy(label, tagData); navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const defaultKeywordRule: KeywordRule = { text: '', useRegion: false, useIndustry: false, useSub: false };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden mb-6 transition-all hover:shadow-md">
       <div className="bg-slate-50 px-5 py-4 border-b border-slate-200">
         <div className="flex items-center justify-between mb-4">
           <div className="flex items-center gap-3"><div className={`p-1.5 rounded-lg ${hasContent ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-600'}`}>{hasContent ? <Check className="w-4 h-4" /> : <Tag className="w-4 h-4" />}</div><div><h4 className="font-bold text-slate-800">{label}</h4><span className="text-xs text-slate-500">{hasContent ? '生成完了' : '未生成'}</span></div></div>
           <div className="flex items-center gap-2">
             <button onClick={() => onGenerate(articleId)} disabled={!canGenerate || !!isLoading} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${isSelfLoading ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : hasContent ? 'bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200'}`}>{isSelfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}{hasContent ? '再生成する' : '生成する'}</button>
             {hasContent && <CheckControls checkMode={checkMode} setCheckMode={setCheckMode} />}
             {hasContent && (<button onClick={handleCopy} className={`p-2 rounded-lg border transition-all ${copied ? 'bg-green-100 text-green-600 border-green-200' : 'bg-white text-slate-400 border-slate-200 hover:text-indigo-600 hover:border-indigo-200'}`} title="内容をコピー">{copied ? <Check className="w-5 h-5" /> : <ClipboardCopy className="w-5 h-5" />}</button>)}
           </div>
         </div>
        <div className="relative"><Edit3 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" /><input type="text" value={config.instruction} onChange={(e) => onInstructionChange(e.target.value)} placeholder="全体への追加指示 (任意)" disabled={!canGenerate} className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none transition-all bg-white text-slate-900 placeholder:text-slate-300 disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed" /></div>
       </div>
       <div className="p-6 space-y-8">
          {tagsToRender.map((t: any, i: number) => {
            let tagLabel = "";
            let showBody2 = true;
            let showThemeInput = false;
            if (i === 0) { tagLabel = "地域タグ"; showBody2 = false; } else if (i === 1) { tagLabel = "業種タグ"; showBody2 = false; } else { tagLabel = `タグ ${i-1}`; showThemeInput = true; }
            const itemConfig = config.items[i] || { body1: defaultKeywordRule, body2: defaultKeywordRule, body1_instruction: '', body2_instruction: '' };
            return (
              <div key={i} className="border border-slate-200 rounded-lg p-4 bg-slate-50/30">
                <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2"><span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2 py-1 rounded">{tagLabel}</span></div>
                    {showThemeInput && (<div className="relative mt-2"><MessageSquare className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" /><input type="text" value={itemConfig.body1.text} onChange={(e) => onThemeChange(i, e.target.value)} placeholder="タグのテーマ (サブ情報)" disabled={!canGenerate} className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none transition-all bg-white text-slate-900 placeholder:text-slate-300 disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed" /></div>)}
                </div>
                <TimelineRow title="本文 1" partKey="body1" instructionKey="body1_instruction" count="140~150文字" articleId={articleId} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={itemConfig} onChange={(pk: any, f: any, v: any) => onChange(i, pk, f, v)} onInstructionChange={(k: any, v: any) => onPartInstructionChange(i, k, v)} hideSubInput={showThemeInput}>{t.body1 && (<div className="p-2"><SmartTextEditor value={t.body1} onChange={(val) => onUpdate([i, 'body1'], val)} multiline rows={4} className="text-slate-600" checkMode={checkMode} minChars={140} maxChars={150} /><CharCount text={t.body1} /></div>)}</TimelineRow>
                  {showBody2 && (<TimelineRow title="本文 2" partKey="body2" instructionKey="body2_instruction" count="100~110文字" articleId={articleId} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={itemConfig} onChange={(pk: any, f: any, v: any) => onChange(i, pk, f, v)} onInstructionChange={(k: any, v: any) => onPartInstructionChange(i, k, v)} hideSubInput={showThemeInput}>{t.body2 && (<div className="p-2"><SmartTextEditor value={t.body2} onChange={(val) => onUpdate([i, 'body2'], val)} multiline rows={3} className="text-slate-600" checkMode={checkMode} minChars={100} maxChars={110} /><CharCount text={t.body2} /></div>)}</TimelineRow>)}
              </div>
            );
          })}
       </div>
    </div>
  );
};

const PartBVariableGenerator = ({ config, onChangeH1, onChangeItem, onTitleChange, onGenerate, isLoading, canGenerate, data, onUpdate }: any) => {
    const hasContent = !!data?.h1;
    const [copied, setCopied] = useState(false);
    const [checkMode, setCheckMode] = useState<CheckMode>('none');

    const handleCopy = () => { if (!data) return; const text = formatForCopy(`可変ページ（${config.title || '自由項目'}）`, data); navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };
    const itemsToRender = Array.from({ length: 6 }, (_, i) => data?.items?.[i] || { h2: '', body: '' });
    return (
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden mb-6 transition-all hover:shadow-md">
        <div className="bg-slate-50 px-5 py-4 border-b border-slate-200">
           <div className="flex items-center justify-between mb-4"><div className="flex items-center gap-3"><div className={`p-1.5 rounded-lg ${hasContent ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-600'}`}>{hasContent ? <Check className="w-4 h-4" /> : <Layers className="w-4 h-4" />}</div><div><h4 className="font-bold text-slate-800">可変ページ</h4><span className="text-xs text-slate-500">{hasContent ? '生成完了' : '未生成'}</span></div></div>
           <div className="flex items-center gap-2">
             <button onClick={() => onGenerate('partB_variable')} disabled={!canGenerate || !!isLoading} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${isLoading === 'partB_variable' ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : hasContent ? 'bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200'}`}>{isLoading === 'partB_variable' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}{hasContent ? '再生成する' : '生成する'}</button>
             {hasContent && <CheckControls checkMode={checkMode} setCheckMode={setCheckMode} />}
             {hasContent && (<button onClick={handleCopy} className={`p-2 rounded-lg border transition-all ${copied ? 'bg-green-100 text-green-600 border-green-200' : 'bg-white text-slate-400 border-slate-200 hover:text-indigo-600 hover:border-indigo-200'}`} title="内容をコピー">{copied ? <Check className="w-5 h-5" /> : <ClipboardCopy className="w-5 h-5" />}</button>)}
           </div>
           </div>
           <div className="relative"><span className="text-xs font-bold text-slate-500 mb-1 block">項目名（例：よくある質問）</span><input type="text" value={config.title} onChange={(e) => onTitleChange(e.target.value)} placeholder="※ここに出力したい内容を入れてください。" disabled={!canGenerate} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none transition-all bg-white text-slate-900 placeholder:text-slate-300 disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed" /></div>
        </div>
        <div className="p-6">
           <TimelineRow title="H1見出し" partKey="h1" count="30~35文字" articleId="partB_variable" subTarget="h1" isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config} onChange={(pk:any, field:any, value:any) => onChangeH1(field, value)} hideKeywords={true}>{data?.h1 && <div className="p-2"><SmartTextEditor value={data.h1} onChange={(val) => onUpdate(['h1'], val)} className="font-bold text-lg text-indigo-900" checkMode={checkMode} minChars={30} maxChars={35} /><CharCount text={data.h1} /></div>}</TimelineRow>
           {itemsToRender.map((item: any, i: number) => (
              <div key={i} className="mt-6 pt-6 border-t border-slate-100">
                 <div className="mb-2"><span className="text-xs font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded">項目 {i+1}</span></div>
                 <div className="space-y-4 pl-4 border-l-2 border-slate-100">
                     <TimelineRow title={`H2中見出し (${i+1})`} partKey="h2" count="15~18文字" articleId="partB_variable" subTarget={`item${i}_h2`} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config.items[i]} onChange={(pk:any, field:any, value:any) => onChangeItem(i, 'h2', field, value)} hideKeywords={true}>{item.h2 && <div className="p-2"><SmartTextEditor value={item.h2} onChange={(val) => onUpdate(['items', i, 'h2'], val)} className="font-bold text-indigo-800" checkMode={checkMode} minChars={15} maxChars={18} /><CharCount text={item.h2} /></div>}</TimelineRow>
                     <TimelineRow title={`本文 (${i+1})`} partKey="body" count="170~180文字" articleId="partB_variable" subTarget={`item${i}_body`} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config.items[i]} onChange={(pk:any, field:any, value:any) => onChangeItem(i, 'body', field, value)} hideKeywords={true}>{item.body && <div className="p-2"><SmartTextEditor value={item.body} onChange={(val) => onUpdate(['items', i, 'body'], val)} multiline rows={4} className="text-slate-600" checkMode={checkMode} minChars={170} maxChars={180} /><CharCount text={item.body} /></div>}</TimelineRow>
                 </div>
              </div>
           ))}
        </div>
      </div>
    );
};

const SeoArticleGenerator = ({ label, articleId, config, data, onGenerate, isLoading, canGenerate, onChange, onInstructionChange, onMainSubInfoChange, onUpdate, isCushion = false }: any) => {
  const hasContent = !!data?.h1;
  const isSelfLoading = isLoading === articleId;
  const [copied, setCopied] = useState(false);
  const [checkMode, setCheckMode] = useState<CheckMode>('none');

  const handleCopy = () => { if (!data) return; const text = formatForCopy(label, data); navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  const sectionsToRender = [1, 2, 3, 4];
  const placeholder = isCushion ? "サブ入力" : undefined;

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden mb-6 transition-all hover:shadow-md">
      <div className="bg-slate-50 px-5 py-4 border-b border-slate-200"><div className="flex items-center justify-between mb-4"><div className="flex items-center gap-3"><div className={`p-1.5 rounded-lg ${hasContent ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-600'}`}>{hasContent ? <Check className="w-4 h-4" /> : <FileText className="w-4 h-4" />}</div><div><h4 className="font-bold text-slate-800">{label}</h4><span className="text-xs text-slate-500">{hasContent ? '生成完了' : '未生成'}</span></div></div>
      <div className="flex items-center gap-2">
        <button onClick={() => onGenerate(articleId)} disabled={!canGenerate || !!isLoading} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${isSelfLoading ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : hasContent ? 'bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200'}`}>{isSelfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}{hasContent ? '再生成する' : '生成する'}</button>
        {hasContent && <CheckControls checkMode={checkMode} setCheckMode={setCheckMode} />}
        {hasContent && (<button onClick={handleCopy} className={`p-2 rounded-lg border transition-all ${copied ? 'bg-green-100 text-green-600 border-green-200' : 'bg-white text-slate-400 border-slate-200 hover:text-indigo-600 hover:border-indigo-200'}`} title="内容をコピー">{copied ? <Check className="w-5 h-5" /> : <ClipboardCopy className="w-5 h-5" />}</button>)}
      </div></div>
      {!isCushion && (
        <div className="relative"><span className="text-xs font-bold text-slate-500 mb-1 block">記事全体のテーマ（サブ情報）</span><input type="text" value={config.mainSubInfo} onChange={(e) => onMainSubInfoChange(e.target.value)} placeholder="※このキーワードが記事全体のサブ情報として適用されます" disabled={!canGenerate} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none transition-all bg-white text-slate-900 placeholder:text-slate-300 disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed" /></div>
      )}
      </div>
      <div className="p-6">
         <TimelineRow title="H1見出し" partKey="h1" instructionKey="h1_instruction" count={isCushion ? "30~35文字" : "30~35文字"} articleId={articleId} subTarget="h1" isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config} onChange={(pk:any, f:any, v:any) => onChange(pk, f, v)} onInstructionChange={(k:any, v:any) => onInstructionChange(k, v)} hideSubInput={!isCushion} placeholder={placeholder}>{data?.h1 && <div className="p-2"><SmartTextEditor value={data.h1} onChange={(val) => onUpdate(['h1'], val)} className="font-bold text-lg text-indigo-900" checkMode={checkMode} minChars={30} maxChars={35} /><CharCount text={data.h1} /></div>}</TimelineRow>
         {sectionsToRender.map((num) => {
            const sectionData = data?.sections?.[num-1] || { h2: '', body: '' };
            return (
              <div key={num} className="mt-8 pt-6 border-t border-slate-100"><div className="mb-4"><span className="text-xs font-bold bg-slate-100 text-slate-600 px-2 py-1 rounded">セクション {num}</span></div><div className="mb-4 bg-slate-50/50 p-3 rounded-lg border border-slate-100"><div className="relative"><Edit3 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" /><input type="text" value={config[`sec${num}_instruction`]} onChange={(e) => onInstructionChange(`sec${num}_instruction`, e.target.value)} placeholder={`セクション${num}への追加指示`} className="w-full pl-8 pr-3 py-2 text-xs border border-slate-200 rounded focus:ring-1 focus:ring-indigo-500 outline-none bg-white disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed" disabled={!canGenerate} /></div></div>
                  <div className="pl-4 border-l-2 border-slate-100 space-y-4"><TimelineRow title={`H2見出し (${num})`} partKey={`sec${num}_h2`} count="15~18文字" articleId={articleId} subTarget={`sec${num}`} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config} onChange={(pk:any, f:any, v:any) => onChange(pk, f, v)} hideSubInput={!isCushion} placeholder={placeholder}>{sectionData.h2 && <div className="p-2"><SmartTextEditor value={sectionData.h2} onChange={(val) => onUpdate(['sections', num-1, 'h2'], val)} className="font-bold text-indigo-800" checkMode={checkMode} minChars={15} maxChars={18} /><CharCount text={sectionData.h2} /></div>}</TimelineRow><TimelineRow title={`本文 (${num})`} partKey={`sec${num}_body`} count="170~180文字" articleId={articleId} subTarget={`sec${num}`} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config} onChange={(pk:any, f:any, v:any) => onChange(pk, f, v)} hideSubInput={!isCushion} placeholder={placeholder}>{sectionData.body && <div className="p-2"><SmartTextEditor value={sectionData.body} onChange={(val) => onUpdate(['sections', num-1, 'body'], val)} multiline rows={6} className="text-slate-600" checkMode={checkMode} minChars={170} maxChars={180} /><CharCount text={sectionData.body} /></div>}</TimelineRow></div></div>
            );
         })}
      </div>
    </div>
  );
};

const CategoryGenerator = ({ label, articleId, config, data, onGenerate, isLoading, canGenerate, onChange, onInstructionChange, onMainSubInfoChange, onPartInstructionChange, onUpdate }: any) => {
  const hasContent = !!data?.h1;
  const isSelfLoading = isLoading === articleId;
  const [copied, setCopied] = useState(false);
  const [checkMode, setCheckMode] = useState<CheckMode>('none');

  const handleCopy = () => { if (!data) return; const text = formatForCopy(label, data); navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden mb-6 transition-all hover:shadow-md">
       <div className="bg-slate-50 px-5 py-4 border-b border-slate-200">
         <div className="flex items-center justify-between mb-4">
           <div className="flex items-center gap-3"><div className={`p-1.5 rounded-lg ${hasContent ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-600'}`}>{hasContent ? <Check className="w-4 h-4" /> : <Grid className="w-4 h-4" />}</div><div><h4 className="font-bold text-slate-800">{label}</h4><span className="text-xs text-slate-500">{hasContent ? '生成完了' : '未生成'}</span></div></div>
           <div className="flex items-center gap-2">
             <button onClick={() => onGenerate(articleId)} disabled={!canGenerate || !!isLoading} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${isSelfLoading ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : hasContent ? 'bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200'}`}>{isSelfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}{hasContent ? '再生成する' : '生成する'}</button>
             {hasContent && <CheckControls checkMode={checkMode} setCheckMode={setCheckMode} />}
             {hasContent && (<button onClick={handleCopy} className={`p-2 rounded-lg border transition-all ${copied ? 'bg-green-100 text-green-600 border-green-200' : 'bg-white text-slate-400 border-slate-200 hover:text-indigo-600 hover:border-indigo-200'}`} title="内容をコピー">{copied ? <Check className="w-5 h-5" /> : <ClipboardCopy className="w-5 h-5" />}</button>)}
           </div>
         </div>
         <div className="relative"><span className="text-xs font-bold text-slate-500 mb-1 block">カテゴリ全体のテーマ（サブ情報）</span><input type="text" value={config.mainSubInfo} onChange={(e) => onMainSubInfoChange(e.target.value)} placeholder="※このキーワードがカテゴリ全体のサブ情報として適用されます" disabled={!canGenerate} className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none transition-all bg-white text-slate-900 placeholder:text-slate-300 disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed" /></div>
         <div className="relative mt-2"><Edit3 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" /><input type="text" value={config.instruction} onChange={(e) => onInstructionChange(e.target.value)} placeholder="全体への追加指示 (任意)" disabled={!canGenerate} className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-indigo-500 outline-none transition-all bg-white text-slate-900 placeholder:text-slate-300 disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed" /></div>
       </div>
       <div className="p-6">
         <TimelineRow title="H1見出し" partKey="h1" instructionKey="h1_instruction" count="30~35文字" articleId={articleId} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config} onChange={(pk:any, f:any, v:any) => onChange('h1', f, v)} onInstructionChange={(k:any, v:any) => onPartInstructionChange('h1_instruction', v)}>{data?.h1 && <div className="p-2"><SmartTextEditor value={data.h1} onChange={(val) => onUpdate(['h1'], val)} className="font-bold text-lg text-indigo-900" checkMode={checkMode} minChars={30} maxChars={35} /><CharCount text={data.h1} /></div>}</TimelineRow>
         <div className="mt-4 pt-4 border-t border-slate-100">
           <TimelineRow title="H2見出し" partKey="h2" instructionKey="h2_instruction" count="15~18文字" articleId={articleId} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config} onChange={(pk:any, f:any, v:any) => onChange('h2', f, v)} onInstructionChange={(k:any, v:any) => onPartInstructionChange('h2_instruction', v)}>{data?.h2 && <div className="p-2"><SmartTextEditor value={data.h2} onChange={(val) => onUpdate(['h2'], val)} className="font-bold text-indigo-800" checkMode={checkMode} minChars={15} maxChars={18} /><CharCount text={data.h2} /></div>}</TimelineRow>
         </div>
         <div className="mt-4 pt-4 border-t border-slate-100">
           <TimelineRow title="本文1" partKey="body1" instructionKey="body1_instruction" count="140~150文字" articleId={articleId} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config} onChange={(pk:any, f:any, v:any) => onChange('body1', f, v)} onInstructionChange={(k:any, v:any) => onPartInstructionChange('body1_instruction', v)}>{data?.body1 && <div className="p-2"><SmartTextEditor value={data.body1} onChange={(val) => onUpdate(['body1'], val)} multiline rows={4} className="text-slate-600" checkMode={checkMode} minChars={140} maxChars={150} /><CharCount text={data.body1} /></div>}</TimelineRow>
         </div>
         <div className="mt-4 pt-4 border-t border-slate-100">
           <TimelineRow title="本文2" partKey="body2" instructionKey="body2_instruction" count="200~210文字" articleId={articleId} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config} onChange={(pk:any, f:any, v:any) => onChange('body2', f, v)} onInstructionChange={(k:any, v:any) => onPartInstructionChange('body2_instruction', v)}>{data?.body2 && <div className="p-2"><SmartTextEditor value={data.body2} onChange={(val) => onUpdate(['body2'], val)} multiline rows={6} className="text-slate-600" checkMode={checkMode} minChars={200} maxChars={210} /><CharCount text={data.body2} /></div>}</TimelineRow>
         </div>
         <div className="mt-4 pt-4 border-t border-slate-100">
           <TimelineRow title="リンクテキスト" partKey="linkText" instructionKey="linkText_instruction" count="12~15文字" articleId={articleId} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config} onChange={(pk:any, f:any, v:any) => onChange('linkText', f, v)} onInstructionChange={(k:any, v:any) => onPartInstructionChange('linkText_instruction', v)}>{data?.linkText && <div className="p-2"><SmartTextEditor value={data.linkText} onChange={(val) => onUpdate(['linkText'], val)} className="text-indigo-600 font-medium underline" checkMode={checkMode} minChars={12} maxChars={15} /><CharCount text={data.linkText} /></div>}</TimelineRow>
         </div>
       </div>
    </div>
  );
};

const PartBStandardGenerator = ({ config, data, onGenerate, isLoading, canGenerate, onChange, onInstructionChange, onSectionNameChange, onUpdate }: any) => {
  const hasContent = !!data?.h1;
  const isSelfLoading = isLoading === 'partB';
  const [copied, setCopied] = useState(false);
  const [checkMode, setCheckMode] = useState<CheckMode>('none');

  const handleCopy = () => { if (!data) return; const text = formatForCopy("Bパート（TOPページ）", data); navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  
  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden mb-6 transition-all hover:shadow-md">
      <div className="bg-slate-50 px-5 py-4 border-b border-slate-200">
         <div className="flex items-center justify-between">
           <div className="flex items-center gap-3"><div className={`p-1.5 rounded-lg ${hasContent ? 'bg-green-100 text-green-600' : 'bg-indigo-100 text-indigo-600'}`}>{hasContent ? <Check className="w-4 h-4" /> : <Globe className="w-4 h-4" />}</div><div><h4 className="font-bold text-slate-800">TOPページ構成</h4><span className="text-xs text-slate-500">{hasContent ? '生成完了' : '未生成'}</span></div></div>
           <div className="flex items-center gap-2">
             <button onClick={() => onGenerate('partB')} disabled={!canGenerate || !!isLoading} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${isSelfLoading ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : hasContent ? 'bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200'}`}>{isSelfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}{hasContent ? '再生成する' : '生成する'}</button>
             {hasContent && <CheckControls checkMode={checkMode} setCheckMode={setCheckMode} />}
             {hasContent && (<button onClick={handleCopy} className={`p-2 rounded-lg border transition-all ${copied ? 'bg-green-100 text-green-600 border-green-200' : 'bg-white text-slate-400 border-slate-200 hover:text-indigo-600 hover:border-indigo-200'}`} title="内容をコピー">{copied ? <Check className="w-5 h-5" /> : <ClipboardCopy className="w-5 h-5" />}</button>)}
           </div>
         </div>
      </div>
      <div className="p-6 space-y-6">
         <TimelineRow title="メタタイトル" partKey="metaTitle" instructionKey="instruction" count="12~15文字" articleId="partB" subTarget="metaTitle" isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config} onChange={(pk:any, f:any, v:any) => onChange('metaTitle', 'rule', f, v)} onInstructionChange={(k:any, v:any) => onInstructionChange('metaTitle', v)} hideSub={true}>{data?.metaTitle && <div className="p-2"><SmartTextEditor value={data.metaTitle} onChange={(val) => onUpdate(['metaTitle'], val)} className="font-bold text-slate-800" checkMode={checkMode} minChars={12} maxChars={15} /><CharCount text={data.metaTitle} /></div>}</TimelineRow>
         <TimelineRow title="H1見出し" partKey="h1" instructionKey="instruction" count="30~35文字" articleId="partB" subTarget="h1" isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config} onChange={(pk:any, f:any, v:any) => onChange('h1', 'rule', f, v)} onInstructionChange={(k:any, v:any) => onInstructionChange('h1', v)} hideSub={true}>{data?.h1 && <div className="p-2"><SmartTextEditor value={data.h1} onChange={(val) => onUpdate(['h1'], val)} className="font-bold text-lg text-indigo-900" checkMode={checkMode} minChars={30} maxChars={35} /><CharCount text={data.h1} /></div>}</TimelineRow>
         
         <div className="border border-indigo-50 bg-indigo-50/30 rounded-lg p-4">
            <h5 className="text-sm font-bold text-indigo-900 mb-4">MVキャッチコピー</h5>
            <div className="space-y-4">
                <TimelineRow title="大見出し" partKey="main" count="10~14文字" articleId="partB" subTarget="mvCatch_main" isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config.mvCatch} onChange={(pk:any, f:any, v:any) => onChange('mvCatch', pk, f, v)} hideSub={true}>{data?.mvCatch?.main && <div className="p-2"><SmartTextEditor value={data.mvCatch.main} onChange={(val) => onUpdate(['mvCatch', 'main'], val)} className="font-bold text-lg text-indigo-800" checkMode={checkMode} minChars={10} maxChars={14} /><CharCount text={data.mvCatch.main} /></div>}</TimelineRow>
                <TimelineRow title="小見出し" partKey="sub" count="10~18文字" articleId="partB" subTarget="mvCatch_sub" isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config.mvCatch} onChange={(pk:any, f:any, v:any) => onChange('mvCatch', pk, f, v)} hideSub={true}>{data?.mvCatch?.sub && <div className="p-2"><SmartTextEditor value={data.mvCatch.sub} onChange={(val) => onUpdate(['mvCatch', 'sub'], val)} className="text-slate-600" checkMode={checkMode} minChars={10} maxChars={18} /><CharCount text={data.mvCatch.sub} /></div>}</TimelineRow>
                <div className="mt-2"><input type="text" value={config.mvCatch.instruction} onChange={(e) => onInstructionChange('mvCatch', e.target.value)} placeholder="MVキャッチへの追加指示 (任意)" className="w-full text-xs px-3 py-2 border border-slate-300 rounded outline-none disabled:opacity-50 disabled:bg-slate-50 disabled:cursor-not-allowed" disabled={!canGenerate} /></div>
            </div>
         </div>

         {['seoIntro', 'blog', 'column', 'access', 'cushionLink', 'freeEntry'].map((secKey) => {
             const labelMap: any = { seoIntro: 'SEOライティング（総合紹介）', blog: 'ブログ', column: 'コラム', access: 'アクセス', cushionLink: 'SEOクッション導線', freeEntry: config.freeEntry.name || '自由項目' };
             const label = labelMap[secKey];
             const isFree = secKey === 'freeEntry';
             
             // Dynamic body limits based on section type
             let minBody = 70;
             let maxBody = 80;
             if (secKey === 'seoIntro') { minBody = 240; maxBody = 250; }
             else if (secKey === 'cushionLink') { minBody = 90; maxBody = 100; }

             return (
                 <div key={secKey} className="border-t border-slate-100 pt-6">
                    <div className="flex items-center justify-between mb-4">
                        <span className="font-bold text-slate-800 text-sm">{label}</span>
                        {isFree && <input type="text" value={config.freeEntry.name} onChange={(e) => onSectionNameChange(e.target.value)} placeholder="項目名" className="text-xs border rounded px-2 py-1 ml-2" />}
                    </div>
                    <div className="space-y-4 pl-4 border-l-2 border-slate-100">
                        <TimelineRow title="H2中見出し" partKey="h2" instructionKey="instruction" count="15~18文字" articleId="partB" subTarget={`${secKey}_heading`} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config[secKey]} onChange={(pk:any, f:any, v:any) => onChange(secKey, pk, f, v)} onInstructionChange={(k:any, v:any) => onInstructionChange(secKey, v)} hideSub={true}>{data?.sections?.[secKey]?.heading && <div className="p-2"><SmartTextEditor value={data.sections[secKey].heading} onChange={(val) => onUpdate(['sections', secKey, 'heading'], val)} className="font-bold text-indigo-800" checkMode={checkMode} minChars={15} maxChars={18} /><CharCount text={data.sections[secKey].heading} /></div>}</TimelineRow>
                        <TimelineRow title="本文" partKey="body" count={`${minBody}~${maxBody}文字`} articleId="partB" subTarget={`${secKey}_content`} isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={config[secKey]} onChange={(pk:any, f:any, v:any) => onChange(secKey, pk, f, v)} hideSub={true}>{data?.sections?.[secKey]?.content && <div className="p-2"><SmartTextEditor value={data.sections[secKey].content} onChange={(val) => onUpdate(['sections', secKey, 'content'], val)} multiline rows={4} className="text-slate-600" checkMode={checkMode} minChars={minBody} maxChars={maxBody} /><CharCount text={data.sections[secKey].content} /></div>}</TimelineRow>
                    </div>
                 </div>
             )
         })}
      </div>
    </div>
  );
};

const OutputDisplay: React.FC<OutputDisplayProps> = ({ 
  data, input, mode, onGenerate, isLoading, canGenerate, onGoToInput, partADetails,
  onSimpleChange, onSeoChange, onSeoInstructionChange, onSeoMainSubInfoChange,
  onCategoryDetailChange, onCategoryMainSubInfoChange, onCategoryInstructionChange, onCategoryPartInstructionChange,
  onTagDetailChange, onTagThemeChange, onTagInstructionChange, onTagPartInstructionChange,
  onPartBDetailChange, onPartBInstructionChange, onPartBSectionNameChange, onPartBVariableTitleChange, onPartBVariableH1Change, onPartBVariableItemChange, onDataUpdate
}) => {
  const showPartA = mode === 'partA' || mode === 'all';
  const showPartB = mode === 'partB' || mode === 'all';

  if (!input.storeName && !input.region) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-slate-400 bg-white/50 rounded-xl border-2 border-dashed border-slate-200">
        <PenTool className="w-12 h-12 mb-4 text-slate-300" />
        <p className="font-bold">まだ情報がありません</p>
        <button onClick={onGoToInput} className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors">
          基本情報を入力する
        </button>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto pr-2 pb-20">
      <div className="max-w-5xl mx-auto space-y-12">
        
        {/* Warning if basic info is incomplete */}
        {!canGenerate && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <span className="text-sm font-bold">基本情報（店舗名、地域、業種、サイト名）をすべて入力すると、生成ボタンが有効になります。</span>
          </div>
        )}

        {showPartA && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center gap-2 pb-2 border-b-2 border-indigo-100">
               <Layers className="w-5 h-5 text-indigo-600" />
               <h2 className="text-lg font-bold text-indigo-900">Aパート (固定ページ)</h2>
             </div>

             {/* Common Title */}
             <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
               <div className="flex items-center justify-between mb-4">
                 <h3 className="font-bold text-slate-800">共通タイトル</h3>
                 <button 
                   onClick={() => onGenerate('partA_common')} 
                   disabled={!canGenerate || !!isLoading} 
                   className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed ${isLoading === 'partA_common' ? 'bg-slate-100 text-slate-400 cursor-not-allowed' : data.partA?.commonTitle ? 'bg-white text-indigo-600 border border-indigo-200 hover:bg-indigo-50' : 'bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200'}`}
                 >
                   {isLoading === 'partA_common' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                   {data.partA?.commonTitle ? '再生成する' : '生成する'}
                 </button>
               </div>
               <TimelineRow title="タイトル" partKey="common" count="20文字以内" articleId="partA_common" isLoading={isLoading} canGenerate={canGenerate} onGenerate={onGenerate} config={partADetails.common} onChange={(pk:any, f:any, v:any) => onSimpleChange('common', f, v)} hideSub={true}>{data.partA?.commonTitle && <div className="p-2"><SmartTextEditor value={data.partA.commonTitle} onChange={(val) => onDataUpdate('partA', ['commonTitle'], val)} className="font-bold text-lg" checkMode='none' maxChars={20} /><CharCount text={data.partA.commonTitle} /></div>}</TimelineRow>
             </div>
             
             {/* SEO Articles */}
             {[1, 2, 3, 4].map(num => (
               <SeoArticleGenerator key={`seo${num}`} label={`SEO記事 ${num}`} articleId={`partA_seo${num}`} config={(partADetails as any)[`seo${num}`]} data={data.partA?.seoArticles?.[num-1]} onGenerate={onGenerate} isLoading={isLoading} canGenerate={canGenerate} onChange={(pk:any, f:any, v:any) => onSeoChange(`seo${num}` as any, pk, f, v)} onInstructionChange={(k:any, v:any) => onSeoInstructionChange(`seo${num}` as any, k, v)} onMainSubInfoChange={(v:any) => onSeoMainSubInfoChange(`seo${num}` as any, v)} onUpdate={(path: any, val: any) => onDataUpdate('partA', ['seoArticles', num-1, ...path], val)} />
             ))}

             {/* Cushion Page */}
             <SeoArticleGenerator label="SEOクッションページ" articleId="partA_cushion" config={partADetails.cushion} data={data.partA?.cushionPage} onGenerate={onGenerate} isLoading={isLoading} canGenerate={canGenerate} onChange={(pk:any, f:any, v:any) => onSeoChange('cushion', pk, f, v)} onInstructionChange={(k:any, v:any) => onSeoInstructionChange('cushion', k, v)} onUpdate={(path: any, val: any) => onDataUpdate('partA', ['cushionPage', ...path], val)} isCushion={true} />
             
             {/* Categories */}
             {[1, 2, 3, 4, 5].map(num => (
               <CategoryGenerator key={`cat${num}`} label={`カテゴリ ${num}`} articleId={`partA_cat${num}`} config={(partADetails as any)[`cat${num}`]} data={data.partA?.categories?.[num-1]} onGenerate={onGenerate} isLoading={isLoading} canGenerate={canGenerate} onChange={(pk:any, f:any, v:any) => onCategoryDetailChange(`cat${num}` as any, pk, f, v)} onInstructionChange={(v:any) => onCategoryInstructionChange(`cat${num}` as any, v)} onMainSubInfoChange={(v:any) => onCategoryMainSubInfoChange(`cat${num}` as any, v)} onPartInstructionChange={(k:any, v:any) => onCategoryPartInstructionChange(`cat${num}` as any, k, v)} onUpdate={(path: any, val: any) => onDataUpdate('partA', ['categories', num-1, ...path], val)} />
             ))}

             {/* Blog Tags */}
             <BlogTagsGenerator label="ブログタグ（全12個）" articleId="partA_tags" config={partADetails.blogTags} tagData={data.partA?.blogTags} onGenerate={onGenerate} isLoading={isLoading} canGenerate={canGenerate} onChange={onTagDetailChange} onThemeChange={onTagThemeChange} onInstructionChange={onTagInstructionChange} onPartInstructionChange={onTagPartInstructionChange} onUpdate={(path: any, val: any) => onDataUpdate('partA', ['blogTags', ...path], val)} />
          </div>
        )}

        {showPartB && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="flex items-center gap-2 pb-2 border-b-2 border-indigo-100">
               <Globe className="w-5 h-5 text-indigo-600" />
               <h2 className="text-lg font-bold text-indigo-900">Bパート (可変・TOP)</h2>
             </div>
             
             <PartBStandardGenerator config={partADetails.partB} data={data.partB} onGenerate={onGenerate} isLoading={isLoading} canGenerate={canGenerate} onChange={onPartBDetailChange} onInstructionChange={onPartBInstructionChange} onSectionNameChange={onPartBSectionNameChange} onUpdate={(path: any, val: any) => onDataUpdate('partB', path, val)} />

             <PartBVariableGenerator config={partADetails.partB.variable} data={data.partB?.variable} onGenerate={onGenerate} isLoading={isLoading} canGenerate={canGenerate} onChangeH1={onPartBVariableH1Change} onChangeItem={onPartBVariableItemChange} onTitleChange={onPartBVariableTitleChange} onUpdate={(path: any, val: any) => onDataUpdate('partB', ['variable', ...path], val)} />
          </div>
        )}
      </div>
    </div>
  );
};

export default OutputDisplay;