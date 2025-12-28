import React, { useState } from 'react';
import InputForm from './components/InputForm';
import OutputDisplay from './components/OutputDisplay';
import { generateWebsiteStructure } from './services/geminiService';
import { UserInput, WebsiteStructureResponse, PartADetails, KeywordRule, SeoArticleConfig, CategoryConfig, GenerateTarget, PartA, TagConfig, SingleTagConfig, PartBVariableConfig, VariableSectionItemConfig, PartBConfig, PartBSectionConfig, PartBSimpleConfig, PartBMVConfig, PartB } from './types';
import { LayoutTemplate, Layers, Globe, Grid, PenTool } from 'lucide-react';

const initialInput: UserInput = {
  storeName: '',
  region: '',
  industry: '',
  siteName: '',
  readerName: '',
  hearing: '',
  ngWords: '',
};

// ... (Rest of initial configs omitted for brevity, keeping same structure)
const defaultRule: KeywordRule = {
  text: '',
  useRegion: true,
  useIndustry: true,
  useSub: true,
};

const mkRule = () => ({ ...defaultRule });

const mkVariableRule = (): KeywordRule => ({
  text: '',
  useRegion: false,
  useIndustry: false,
  useSub: false,
});

const mkSeoConfig = (): SeoArticleConfig => ({
  mainSubInfo: '',
  h1_instruction: '',
  sec1_instruction: '',
  sec2_instruction: '',
  sec3_instruction: '',
  sec4_instruction: '',
  // H1: Region ON, Industry ON, Sub ON (Default)
  h1: mkRule(),
  
  // Section 1: H2 (Region OFF, Industry OFF, Sub ON), Body (Region ON, Industry OFF, Sub ON)
  sec1_h2: { ...mkRule(), useRegion: false, useIndustry: false, useSub: true },
  sec1_body: { ...mkRule(), useRegion: true, useIndustry: false, useSub: true },
  
  // Section 2: H2 (Region OFF, Industry OFF, Sub OFF), Body (Region ON, Industry ON, Sub ON)
  sec2_h2: { ...mkRule(), useRegion: false, useIndustry: false, useSub: false },
  sec2_body: mkRule(), // Default
  
  // Section 3: H2 (Region OFF, Industry OFF, Sub OFF), Body (Region ON, Industry ON, Sub ON)
  sec3_h2: { ...mkRule(), useRegion: false, useIndustry: false, useSub: false },
  sec3_body: mkRule(), // Default
  
  // Section 4: H2 (Region OFF, Industry OFF, Sub ON), Body (Region ON, Industry ON, Sub ON)
  sec4_h2: { ...mkRule(), useRegion: false, useIndustry: false, useSub: true },
  sec4_body: mkRule(), // Default
});

// Specific Config for Cushion Page
const mkCushionConfig = (): SeoArticleConfig => ({
  mainSubInfo: '',
  h1_instruction: '',
  sec1_instruction: '',
  sec2_instruction: '',
  sec3_instruction: '',
  sec4_instruction: '',
  
  // H1: Region ON, Industry ON, Sub OFF
  h1: { ...mkRule(), useRegion: true, useIndustry: true, useSub: false },
  
  // Section 1
  // H2: Region OFF, Industry ON, Sub OFF
  sec1_h2: { ...mkRule(), useRegion: false, useIndustry: true, useSub: false },
  // Body: Region ON, Industry ON, Sub OFF
  sec1_body: { ...mkRule(), useRegion: true, useIndustry: true, useSub: false },
  
  // Section 2
  // H2: Region OFF, Industry OFF, Sub ON
  sec2_h2: { ...mkRule(), useRegion: false, useIndustry: false, useSub: true },
  // Body: Region ON, Industry OFF, Sub ON
  sec2_body: { ...mkRule(), useRegion: true, useIndustry: false, useSub: true },
  
  // Section 3
  // H2: Region OFF, Industry OFF, Sub ON
  sec3_h2: { ...mkRule(), useRegion: false, useIndustry: false, useSub: true },
  // Body: Region ON, Industry OFF, Sub ON
  sec3_body: { ...mkRule(), useRegion: true, useIndustry: false, useSub: true },
  
  // Section 4
  // H2: Region OFF, Industry OFF, Sub ON
  sec4_h2: { ...mkRule(), useRegion: false, useIndustry: false, useSub: true },
  // Body: Region ON, Industry OFF, Sub ON
  sec4_body: { ...mkRule(), useRegion: true, useIndustry: false, useSub: true },
});

const mkCategoryConfig = (): CategoryConfig => ({
  mainSubInfo: '',
  instruction: '',
  h1_instruction: '',
  h2_instruction: '',
  body1_instruction: '',
  body2_instruction: '',
  linkText_instruction: '',
  // H1: Region ON, Industry ON, Sub ON (Default)
  h1: mkRule(),
  // H2: Region OFF, Industry OFF, Sub OFF
  h2: { ...mkRule(), useRegion: false, useIndustry: false, useSub: false },
  // Body1: Region ON, Industry OFF, Sub ON
  body1: { ...mkRule(), useRegion: true, useIndustry: false, useSub: true },
  // Body2: Region ON, Industry ON, Sub ON (Default)
  body2: mkRule(),
  // LinkText: Region ON, Industry OFF, Sub ON
  linkText: { ...mkRule(), useRegion: true, useIndustry: false, useSub: true },
});

const mkSingleTagConfig = (): SingleTagConfig => ({
  body1_instruction: '',
  body2_instruction: '',
  body1: mkRule(),
  body2: mkRule(),
});

const mkTagConfig = (): TagConfig => ({
  instruction: '',
  items: Array.from({ length: 12 }, () => mkSingleTagConfig()),
});

const mkVariableItemConfig = (): VariableSectionItemConfig => ({
  h2: mkVariableRule(),
  body: mkVariableRule(),
});

const mkPartBVariableConfig = (): PartBVariableConfig => ({
  title: '',
  h1: mkVariableRule(),
  items: Array.from({ length: 6 }, () => mkVariableItemConfig()),
});

const mkPartBSimple = (): PartBSimpleConfig => ({
  instruction: '',
  rule: mkRule(),
});

const mkPartBMV = (): PartBMVConfig => ({
  instruction: '',
  main: mkRule(),
  sub: mkRule(),
});

const mkPartBSection = (): PartBSectionConfig => ({
  instruction: '',
  h2: mkRule(),
  body: mkRule(),
});

const mkPartBConfig = (): PartBConfig => ({
  metaTitle: mkPartBSimple(),
  h1: mkPartBSimple(),
  mvCatch: mkPartBMV(),
  seoIntro: mkPartBSection(),
  blog: mkPartBSection(),
  column: mkPartBSection(),
  access: mkPartBSection(),
  cushionLink: mkPartBSection(),
  freeEntry: { ...mkPartBSection(), name: 'よくある質問' },
  variable: mkPartBVariableConfig(),
});

const initialPartADetails: PartADetails = {
  common: { ...mkRule(), useSub: false },
  seo1: mkSeoConfig(),
  seo2: mkSeoConfig(),
  seo3: mkSeoConfig(),
  seo4: mkSeoConfig(),
  cushion: mkCushionConfig(),
  cat1: mkCategoryConfig(),
  cat2: mkCategoryConfig(),
  cat3: mkCategoryConfig(),
  cat4: mkCategoryConfig(),
  cat5: mkCategoryConfig(),
  blogTags: mkTagConfig(),
  partB: mkPartBConfig(),
};

const initialPartA: PartA = {
  commonTitle: "",
  seoArticles: [
    { h1: "", sections: [] },
    { h1: "", sections: [] },
    { h1: "", sections: [] },
    { h1: "", sections: [] }
  ],
  cushionPage: { h1: "", sections: [] },
  categories: [
    { h1: "", h2: "", body1: "", body2: "", linkText: "" },
    { h1: "", h2: "", body1: "", body2: "", linkText: "" },
    { h1: "", h2: "", body1: "", body2: "", linkText: "" },
    { h1: "", h2: "", body1: "", body2: "", linkText: "" },
    { h1: "", h2: "", body1: "", body2: "", linkText: "" },
  ],
  blogTags: []
};

const initialPartB: PartB = {
  metaTitle: "",
  h1: "",
  mvCatch: { main: "", sub: "" },
  sections: {
    seoIntro: { heading: "", content: "" },
    blog: { heading: "", content: "" },
    column: { heading: "", content: "" },
    access: { heading: "", content: "" },
    cushionLink: { heading: "", content: "" },
    freeEntry: { heading: "", content: "" },
  },
  variable: { h1: "", items: Array.from({ length: 6 }, () => ({ h2: "", body: "" })) }
};

type Tab = 'input' | 'partA' | 'partB' | 'all';

const App: React.FC = () => {
  const [input, setInput] = useState<UserInput>(initialInput);
  const [partADetails, setPartADetails] = useState<PartADetails>(initialPartADetails);
  const [result, setResult] = useState<WebsiteStructureResponse>({ partA: initialPartA, partB: initialPartB });
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('input');

  const handleInputChange = (key: keyof UserInput, value: string) => {
    setInput((prev) => ({ ...prev, [key]: value }));
  };

  const handleSimpleDetailChange = (key: keyof PartADetails, field: keyof KeywordRule, value: any) => {
    setPartADetails((prev) => ({
      ...prev,
      [key]: {
        ...prev[key as any],
        [field]: value
      }
    }));
  };

  const handleSeoDetailChange = (seoKey: keyof PartADetails, partKey: Exclude<keyof SeoArticleConfig, 'mainSubInfo'>, field: keyof KeywordRule, value: any) => {
    setPartADetails((prev) => {
      const currentSeoConfig = prev[seoKey] as SeoArticleConfig;
      if (!(partKey in currentSeoConfig)) return prev;
      const currentPart = currentSeoConfig[partKey];
      if (typeof currentPart === 'object' && currentPart !== null && 'text' in currentPart) {
         return {
          ...prev,
          [seoKey]: {
            ...currentSeoConfig,
            [partKey]: {
              ...currentPart,
              [field]: value
            }
          }
        };
      }
      return prev;
    });
  };

  const handleSeoInstructionChange = (seoKey: keyof PartADetails, instructionKey: keyof SeoArticleConfig, value: string) => {
     setPartADetails((prev) => ({
      ...prev,
      [seoKey]: {
        ...(prev[seoKey] as SeoArticleConfig),
        [instructionKey]: value
      }
    }));
  };

  const handleSeoMainSubInfoChange = (seoKey: keyof PartADetails, value: string) => {
    setPartADetails((prev) => {
      const updates: any = {
        [seoKey]: {
          ...(prev[seoKey] as SeoArticleConfig),
          mainSubInfo: value
        }
      };
      
      // Sync SEO 1-4 with Category 1-4
      const match = seoKey.match(/^seo([1-4])$/);
      if (match) {
        const num = match[1];
        const catKey = `cat${num}` as keyof PartADetails;
        if (prev[catKey]) {
            updates[catKey] = {
              ...(prev[catKey] as CategoryConfig),
              mainSubInfo: value
            };
        }
      }

      return { ...prev, ...updates };
    });
  };

  const handleCategoryDetailChange = (catKey: keyof PartADetails, partKey: keyof CategoryConfig, field: keyof KeywordRule, value: any) => {
    setPartADetails((prev) => {
      const currentConfig = prev[catKey] as CategoryConfig;
      if (typeof currentConfig[partKey] === 'object') {
        return {
          ...prev,
          [catKey]: {
            ...currentConfig,
            [partKey]: {
              ...(currentConfig[partKey] as KeywordRule),
              [field]: value
            }
          }
        }
      }
      return prev;
    });
  };

  const handleCategoryMainSubInfoChange = (catKey: keyof PartADetails, value: string) => {
    setPartADetails((prev) => {
      const updates: any = {
        [catKey]: {
          ...(prev[catKey] as CategoryConfig),
          mainSubInfo: value
        }
      };
      
      // Sync Category 1-4 with SEO 1-4
      const match = catKey.match(/^cat([1-4])$/);
      if (match) {
        const num = match[1];
        const seoKey = `seo${num}` as keyof PartADetails;
        if (prev[seoKey]) {
            updates[seoKey] = {
              ...(prev[seoKey] as SeoArticleConfig),
              mainSubInfo: value
            };
        }
      }

      return { ...prev, ...updates };
    });
  };

  const handleCategoryInstructionChange = (catKey: keyof PartADetails, value: string) => {
    setPartADetails((prev) => ({
      ...prev,
      [catKey]: {
        ...(prev[catKey] as CategoryConfig),
        instruction: value
      }
    }));
  }

  const handleCategoryPartInstructionChange = (catKey: keyof PartADetails, instructionKey: keyof CategoryConfig, value: string) => {
    setPartADetails((prev) => ({
      ...prev,
      [catKey]: {
        ...(prev[catKey] as CategoryConfig),
        [instructionKey]: value
      }
    }));
  };

  const handleTagDetailChange = (index: number, partKey: keyof SingleTagConfig, field: keyof KeywordRule, value: any) => {
    setPartADetails((prev) => {
       const currentConfig = prev.blogTags;
       const newItems = [...currentConfig.items];
       if (!newItems[index]) newItems[index] = mkSingleTagConfig();
       const currentItem = newItems[index];
       const targetPart = currentItem[partKey];
       if (typeof targetPart === 'object' && targetPart !== null) {
          newItems[index] = {
            ...currentItem,
            [partKey]: {
              ...targetPart,
              [field]: value
            }
          };
       }
       return {
         ...prev,
         blogTags: {
           ...currentConfig,
           items: newItems
         }
       };
    });
  };

  const handleTagThemeChange = (index: number, value: string) => {
    setPartADetails((prev) => {
       const currentConfig = prev.blogTags;
       const newItems = [...currentConfig.items];
       if (!newItems[index]) newItems[index] = mkSingleTagConfig();
       const currentItem = newItems[index];
       newItems[index] = {
         ...currentItem,
         body1: { ...currentItem.body1, text: value, useSub: !!value },
         body2: { ...currentItem.body2, text: value, useSub: !!value }
       };
       return {
         ...prev,
         blogTags: {
           ...currentConfig,
           items: newItems
         }
       };
    });
  };

  const handleTagInstructionChange = (value: string) => {
    setPartADetails((prev) => ({
      ...prev,
      blogTags: {
        ...prev.blogTags,
        instruction: value
      }
    }));
  };

  const handleTagPartInstructionChange = (index: number, instructionKey: keyof SingleTagConfig, value: string) => {
    setPartADetails((prev) => {
       const currentConfig = prev.blogTags;
       const newItems = [...currentConfig.items];
       if (!newItems[index]) newItems[index] = mkSingleTagConfig();
       newItems[index] = {
         ...newItems[index],
         [instructionKey]: value
       };
       return {
         ...prev,
         blogTags: {
           ...currentConfig,
           items: newItems
         }
       };
    });
  };

  const handlePartBDetailChange = (
    sectionKey: Exclude<keyof PartBConfig, 'variable'>, 
    partKey: string,
    field: keyof KeywordRule, 
    value: any
  ) => {
    setPartADetails((prev) => ({
      ...prev,
      partB: {
        ...prev.partB,
        [sectionKey]: {
          ...prev.partB[sectionKey],
          [partKey]: {
            ...(prev.partB[sectionKey] as any)[partKey],
            [field]: value
          }
        }
      }
    }));
  };

  const handlePartBInstructionChange = (sectionKey: Exclude<keyof PartBConfig, 'variable'>, value: string) => {
    setPartADetails((prev) => ({
      ...prev,
      partB: {
        ...prev.partB,
        [sectionKey]: {
          ...prev.partB[sectionKey],
          instruction: value
        }
      }
    }));
  };

  const handlePartBSectionNameChange = (value: string) => {
    setPartADetails((prev) => ({
      ...prev,
      partB: {
        ...prev.partB,
        freeEntry: {
          ...prev.partB.freeEntry,
          name: value
        }
      }
    }));
  };

  const handlePartBVariableTitleChange = (value: string) => {
    setPartADetails((prev) => ({
      ...prev,
      partB: {
        ...prev.partB,
        variable: {
          ...prev.partB.variable,
          title: value
        }
      }
    }));
  };

  const handlePartBVariableH1Change = (field: keyof KeywordRule, value: any) => {
    setPartADetails((prev) => ({
      ...prev,
      partB: {
        ...prev.partB,
        variable: {
          ...prev.partB.variable,
          h1: {
            ...prev.partB.variable.h1,
            [field]: value
          }
        }
      }
    }));
  };

  const handlePartBVariableItemChange = (index: number, partKey: 'h2' | 'body', field: keyof KeywordRule, value: any) => {
    setPartADetails((prev) => {
      const newItems = [...prev.partB.variable.items];
      if (!newItems[index]) newItems[index] = mkVariableItemConfig();
      newItems[index] = {
        ...newItems[index],
        [partKey]: {
          ...newItems[index][partKey],
          [field]: value
        }
      };
      return {
        ...prev,
        partB: {
          ...prev.partB,
          variable: {
            ...prev.partB.variable,
            items: newItems
          }
        }
      };
    });
  };

  const handleDataUpdate = (section: 'partA' | 'partB', path: (string | number)[], value: any) => {
    setResult((prev) => {
      if (!prev[section]) return prev;
      const newState = { ...prev };
      const newSection = JSON.parse(JSON.stringify(newState[section]));
      let current = newSection;
      for (let i = 0; i < path.length - 1; i++) {
        current = current[path[i]];
      }
      current[path[path.length - 1]] = value;
      newState[section] = newSection;
      return newState;
    });
  };

  const handleGenerate = async (target: GenerateTarget) => {
    setIsLoading(target);
    setError(null);
    try {
      const generatedData = await generateWebsiteStructure(input, target, partADetails);
      
      setResult((prev) => {
        const currentPartB = prev.partB || initialPartB;

        const newPartA = { ...prev.partA || initialPartA };

        if (target === 'partB') {
          return { ...prev, partB: { ...currentPartB, ...generatedData.partB } };
        } 
        else if (target === 'partB_variable') {
           return { ...prev, partB: { ...currentPartB, variable: generatedData } };
        }
        else if (target.startsWith('partB_variable_')) {
          const currentVariable = currentPartB.variable || { h1: "", items: [] };
          const newVariable = { ...currentVariable };
          const suffix = target.replace('partB_variable_', '');
          if (suffix === 'h1') {
            newVariable.h1 = generatedData.h1;
          } else {
            const match = suffix.match(/^item(\d+)_(h2|body)$/);
            if (match) {
              const idx = parseInt(match[1]);
              const field = match[2] as 'h2' | 'body';
              const newItems = [...(newVariable.items || [])];
              if (!newItems[idx]) newItems[idx] = { h2: '', body: '' };
              newItems[idx] = { ...newItems[idx], [field]: generatedData[field] };
              newVariable.items = newItems;
            }
          }
          return { ...prev, partB: { ...currentPartB, variable: newVariable } };
        }
        else if (target.startsWith('partB_')) {
            // Handle granular partB standard updates
            const suffix = target.replace('partB_', '');
            const newPartB = JSON.parse(JSON.stringify(currentPartB));

            if (suffix === 'metaTitle') {
                newPartB.metaTitle = generatedData.metaTitle;
            } else if (suffix === 'h1') {
                newPartB.h1 = generatedData.h1;
            } else if (suffix.startsWith('mvCatch_')) {
                const field = suffix.replace('mvCatch_', '');
                if (!newPartB.mvCatch) newPartB.mvCatch = {};
                newPartB.mvCatch[field] = generatedData[field];
            } else {
                // Section parts: e.g. seoIntro_heading, blog_content
                const match = suffix.match(/^([a-zA-Z0-9]+)_(heading|content)$/);
                if (match) {
                    const [_, sectionId, field] = match;
                    if (!newPartB.sections) newPartB.sections = {};
                    if (!newPartB.sections[sectionId]) newPartB.sections[sectionId] = {};
                    newPartB.sections[sectionId][field] = generatedData[field]; // Using same key as schema output
                }
            }
            return { ...prev, partB: newPartB };
        }

        const partialMatch = target.match(/^partA_(seo\d+|cushion)_(h1|sec\d+)$/);
        
        if (partialMatch) {
          const typeKey = partialMatch[1]; 
          const partType = partialMatch[2]; 
          
          let articleToUpdate;
          let updateCallback;

          if (typeKey === 'cushion') {
             articleToUpdate = { ...newPartA.cushionPage };
             updateCallback = (updated: any) => { newPartA.cushionPage = updated; };
          } else {
             const idx = parseInt(typeKey.replace('seo', '')) - 1;
             const newArticles = [...newPartA.seoArticles];
             if (!newArticles[idx]) newArticles[idx] = { h1: "", sections: [] };
             articleToUpdate = { ...newArticles[idx] };
             updateCallback = (updated: any) => { 
                newArticles[idx] = updated;
                newPartA.seoArticles = newArticles;
             };
          }

          if (partType === 'h1') {
            articleToUpdate.h1 = generatedData.h1;
          } else {
            const secIdx = parseInt(partType.replace('sec', '')) - 1;
            const newSections = [...(articleToUpdate.sections || [])];
            newSections[secIdx] = generatedData;
            articleToUpdate.sections = newSections;
          }
          
          updateCallback(articleToUpdate);

        } 
        else if (target === 'partA_common') {
          newPartA.commonTitle = generatedData;
        } else if (target === 'partA_cushion') {
          newPartA.cushionPage = generatedData;
        } else if (target === 'partA_tags') {
          newPartA.blogTags = generatedData;
        } else if (target.startsWith('partA_seo')) {
          const idx = parseInt(target.replace('partA_seo', '')) - 1;
          const newArticles = [...newPartA.seoArticles];
          newArticles[idx] = generatedData;
          newPartA.seoArticles = newArticles;
        } else if (target.startsWith('partA_cat')) {
          const idx = parseInt(target.replace('partA_cat', '')) - 1;
          const newCats = [...newPartA.categories];
          newCats[idx] = generatedData;
          newPartA.categories = newCats;
        }

        return { ...prev, partA: newPartA };
      });

    } catch (err) {
      setError("コンテンツの生成に失敗しました。APIキーや入力内容を確認してください。");
      console.error(err);
    } finally {
      setIsLoading(null);
    }
  };

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
  };

  const isFormValid = !!(input.storeName && input.industry && input.region && input.siteName);

  return (
    <div className="min-h-screen flex flex-col h-screen overflow-hidden bg-slate-50">
      {/* Navbar */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex-shrink-0 z-20 shadow-sm relative">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-200">
              <LayoutTemplate className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 leading-none tracking-tight">ASTEER Writing Tool</h1>
              <p className="text-xs text-slate-500 mt-1 font-medium">Professional Web Content Writer</p>
            </div>
          </div>
        </div>
      </header>

      {/* Global Tabs */}
      <div className="bg-white border-b border-slate-200 px-4 md:px-6 flex-shrink-0 z-10 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
        <div className="max-w-7xl mx-auto flex space-x-1 md:space-x-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => handleTabChange('input')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'input'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <PenTool className="w-4 h-4" />
            基本情報
          </button>
          <div className="w-px h-6 bg-slate-200 my-auto mx-2 hidden md:block"></div>
          <button
            onClick={() => handleTabChange('partA')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'partA'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <Layers className="w-4 h-4" />
            Aパート (固定)
          </button>
          <button
            onClick={() => handleTabChange('partB')}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border-b-2 transition-all whitespace-nowrap ${
              activeTab === 'partB'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <Globe className="w-4 h-4" />
            Bパート (可変・TOP)
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 w-full mx-auto overflow-hidden relative">
        <div className="h-full overflow-hidden">
          {activeTab === 'input' && (
            <div className="h-full p-4 md:p-8 overflow-y-auto">
              <div className="max-w-5xl mx-auto h-full">
                <InputForm
                  input={input}
                  onChange={handleInputChange}
                  error={error}
                />
              </div>
            </div>
          )}

          {activeTab !== 'input' && (
            <div className="h-full p-4 md:p-6 overflow-hidden">
              <OutputDisplay 
                data={result} 
                input={input}
                mode={activeTab as 'partA' | 'partB' | 'all'}
                onGenerate={handleGenerate}
                isLoading={isLoading}
                canGenerate={isFormValid}
                onGoToInput={() => handleTabChange('input')}
                partADetails={partADetails}
                onSimpleChange={handleSimpleDetailChange}
                onSeoChange={handleSeoDetailChange}
                onSeoInstructionChange={handleSeoInstructionChange}
                onSeoMainSubInfoChange={handleSeoMainSubInfoChange}
                
                onCategoryDetailChange={handleCategoryDetailChange}
                onCategoryMainSubInfoChange={handleCategoryMainSubInfoChange}
                onCategoryInstructionChange={handleCategoryInstructionChange}
                onCategoryPartInstructionChange={handleCategoryPartInstructionChange}

                onTagDetailChange={handleTagDetailChange}
                onTagThemeChange={handleTagThemeChange}
                onTagInstructionChange={handleTagInstructionChange}
                onTagPartInstructionChange={handleTagPartInstructionChange}
                
                onPartBDetailChange={handlePartBDetailChange}
                onPartBInstructionChange={handlePartBInstructionChange}
                onPartBSectionNameChange={handlePartBSectionNameChange}
                onPartBVariableTitleChange={handlePartBVariableTitleChange}
                onPartBVariableH1Change={handlePartBVariableH1Change}
                onPartBVariableItemChange={handlePartBVariableItemChange}
                onDataUpdate={handleDataUpdate}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;