
export interface UserInput {
  storeName: string;
  region: string;
  industry: string;
  siteName: string;
  readerName: string;
  hearing: string;
  ngWords: string;
}

// Basic rule set for a single text block
export interface KeywordRule {
  text: string;
  useRegion: boolean;
  useIndustry: boolean;
  useSub: boolean;
}

// Configuration for SEO Articles (9 granular parts)
export interface SeoArticleConfig {
  mainSubInfo: string; // Shared sub-info text for the whole article
  
  // Specific instructions for regeneration
  h1_instruction: string;
  sec1_instruction: string;
  sec2_instruction: string;
  sec3_instruction: string;
  sec4_instruction: string;

  h1: KeywordRule;
  sec1_h2: KeywordRule;
  sec1_body: KeywordRule;
  sec2_h2: KeywordRule;
  sec2_body: KeywordRule;
  sec3_h2: KeywordRule;
  sec3_body: KeywordRule;
  sec4_h2: KeywordRule;
  sec4_body: KeywordRule;
}

// Configuration for Categories (5 parts)
export interface CategoryConfig {
  mainSubInfo: string;
  instruction: string; // Global instruction

  // Granular instructions
  h1_instruction: string;
  h2_instruction: string;
  body1_instruction: string;
  body2_instruction: string;
  linkText_instruction: string;

  h1: KeywordRule;
  h2: KeywordRule;
  body1: KeywordRule;
  body2: KeywordRule;
  linkText: KeywordRule;
}

// Configuration for Single Blog Tag
export interface SingleTagConfig {
  body1_instruction: string;
  body2_instruction: string;
  body1: KeywordRule;
  body2: KeywordRule;
}

// Configuration for Blog Tags (Collection)
export interface TagConfig {
  instruction: string;
  items: SingleTagConfig[]; // Array of 12 items
}

// Configuration for Part B Variable Section
export interface VariableSectionItemConfig {
  h2: KeywordRule;
  body: KeywordRule;
}

export interface PartBVariableConfig {
  title: string; // "FAQ", etc.
  h1: KeywordRule;
  items: VariableSectionItemConfig[]; // 6 items
}

// New Granular Config for Part B Sections
export interface PartBSectionConfig {
  instruction: string;
  h2: KeywordRule;   // For headings
  body: KeywordRule; // For content
}

export interface PartBMVConfig {
  instruction: string;
  main: KeywordRule;
  sub: KeywordRule;
}

export interface PartBSimpleConfig {
  instruction: string;
  rule: KeywordRule;
}

// Refined Part B Configuration
export interface PartBConfig {
  metaTitle: PartBSimpleConfig;
  h1: PartBSimpleConfig;
  mvCatch: PartBMVConfig;
  
  seoIntro: PartBSectionConfig;
  blog: PartBSectionConfig;
  column: PartBSectionConfig;
  access: PartBSectionConfig;
  cushionLink: PartBSectionConfig;
  freeEntry: PartBSectionConfig & { name: string }; // New Free Entry Section
  
  variable: PartBVariableConfig;
}

export interface PartADetails {
  common: KeywordRule;
  // SEO Articles
  seo1: SeoArticleConfig;
  seo2: SeoArticleConfig;
  seo3: SeoArticleConfig;
  seo4: SeoArticleConfig;
  cushion: SeoArticleConfig;
  // Categories - Detailed Config
  cat1: CategoryConfig;
  cat2: CategoryConfig;
  cat3: CategoryConfig;
  cat4: CategoryConfig;
  cat5: CategoryConfig;
  
  blogTags: TagConfig;
  
  // Part B Config
  partB: PartBConfig;
}

export interface SectionContent {
  heading: string;
  content: string;
}

export interface ArticleStructure {
  h1: string;
  sections: {
    h2: string;
    body: string;
  }[];
}

export interface CategoryStructure {
  h1: string;
  h2: string;
  body1: string;
  body2: string;
  linkText: string;
}

export interface TagStructure {
  body1: string;
  body2: string;
}

export interface VariableArticleStructure {
  h1: string;
  items: {
    h2: string;
    body: string;
  }[];
}

export interface PartA {
  commonTitle: string;
  seoArticles: ArticleStructure[];
  cushionPage: ArticleStructure;
  categories: CategoryStructure[];
  blogTags: TagStructure[];
}

export interface PartB {
  metaTitle: string;
  h1: string;
  mvCatch: {
    main: string;
    sub: string;
  };
  sections: {
    seoIntro: SectionContent; // SEOライティング（総合紹介）
    blog: SectionContent;
    column: SectionContent;
    access: SectionContent;
    cushionLink: SectionContent; // SEOクッション導線
    freeEntry: SectionContent; // New Free Entry
  };
  variable?: VariableArticleStructure;
}

export interface WebsiteStructureResponse {
  partA?: PartA;
  partB?: PartB;
}

// New type for granular generation targets
export type GenerateTarget = 
  | 'partB' // Part B (Top page)
  | 'partB_variable' // Part B (Variable article)
  | 'partA_common'
  | 'partA_seo1'
  | 'partA_seo2'
  | 'partA_seo3'
  | 'partA_seo4'
  | 'partA_cushion'
  | 'partA_cat1'
  | 'partA_cat2'
  | 'partA_cat3'
  | 'partA_cat4'
  | 'partA_cat5'
  | 'partA_tags'
  | string; // Allow dynamic targets like partA_seo1_h1
