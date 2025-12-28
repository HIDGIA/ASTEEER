import { GoogleGenAI, Schema, Type } from "@google/genai";
import { UserInput, PartADetails, GenerateTarget, KeywordRule, SeoArticleConfig, CategoryConfig, TagConfig, SingleTagConfig, PartBSectionConfig } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// --- Constants for Strict Character Counts ---
const CHAR_COUNTS = {
  H1: 32,
  H2: 25,
  BODY: 250,
  COMMON_TITLE: 20,
  CAT_NAME: 20,
  CAT_DESC: 60,
};

// Strict counts for Cushion Page specifically
const CHAR_COUNTS_CUSHION = {
  H1: 35, // 30-35
  H2: 18, // 15-18
  BODY: 180, // 170-180
};

// Strict counts for Category Page
const CHAR_COUNTS_CATEGORY = {
  H1_MAX: 35, // 30-35
  H1_MIN: 30,
  H2_MAX: 18, // 15-18
  H2_MIN: 15,
  BODY1_MAX: 150, // 140-150
  BODY1_MIN: 140,
  BODY2_MAX: 210, // 200-210
  BODY2_MIN: 200,
  LINK_MAX: 15, // 12-15
  LINK_MIN: 12
};

// Strict counts for Tags
const CHAR_COUNTS_TAG = {
  BODY1_MAX: 150, // 140-150
  BODY1_MIN: 140,
  BODY2_MAX: 110, // 100-110
  BODY2_MIN: 100
};

// Strict counts for Variable Part B
const CHAR_COUNTS_VAR = {
  H1_MAX: 35, // 30-35
  H1_MIN: 30,
  H2_MAX: 18, // 15-18
  H2_MIN: 15,
  BODY_MAX: 180, // 170-180
  BODY_MIN: 170
};

// Strict counts for Part B (Top Page)
const CHAR_COUNTS_PART_B = {
  META_MIN: 12, META_MAX: 15,
  H1_MIN: 30, H1_MAX: 35,
  MV_MAIN_MIN: 10, MV_MAIN_MAX: 14,
  MV_SUB_MIN: 10, MV_SUB_MAX: 18,
  
  // All H2 sections
  H2_MIN: 15, H2_MAX: 18,
  
  // Bodies
  INTRO_BODY_MIN: 240, INTRO_BODY_MAX: 250,
  SMALL_BODY_MIN: 70, SMALL_BODY_MAX: 80, // Blog, Column, Access
  CUSHION_BODY_MIN: 90, CUSHION_BODY_MAX: 100
};

// Helper to format strict char limit string with range
const limitStrRange = (min: number, max: number) => `【文字数制限厳守: ${min}文字以上${max}文字以内】。情報の取捨選択を行い、必ずこの範囲内に収めてください。超過は許されません。`;

// Helper to format strict char limit string (default range is -10)
const limitStr = (target: number) => `【文字数制限厳守: ${target - 10}文字以上${target}文字以内】。必ずこの範囲内に収めてください。超過は許されません。`;

// --- PDF Guidelines Rules ---
const PDF_STRICT_RULES = `
### 【PDFガイドラインに基づく執筆禁止・注意事項】 (絶対厳守)

以下のルールは、Webライティング品質および法的遵守のために必須です。違反しないように執筆してください。

**1. 全体・文体の禁止事項**
- **「上から目線」の回避**: 「～しましょう」「目指しましょう」「改善しましょう」という表現は、お客様に対して上から目線になるため禁止です。「～いただけます」「～を目指せます」などに言い換えてください。
- **冗長表現の禁止（字数稼ぎNG）**: 
  - NG: 「～することができます」 → OK: 「～できます」「～可能です」
  - NG: 「～していくことができます」 → OK: 「～していけます」
  - 意味のない言葉で文字数を稼がないでください。
- **指示語の禁止**: 「こちら」「そちら」などの指示語は、Webレイアウトが変わると矛盾するため使用禁止です。
- **ページ名の記述不要**: 「ギャラリーページ」「アクセスページ」など、ページ名を文章中に書く必要はありません。

**2. NGワード・特定表現のルール**
- **HIFU（ハイフ）**: 医療行為に該当する可能性があるため、絶対に使用禁止です。「高密度焦点式超音波」も不可。
- **「完全」の使用制限**: 効果・効能に対して「完全」を使うのはNG（例：「完全に治る」）。設備等（例：「完全個室」）はOK。
- **最大級表現の禁止**: 「最大」「最高」「No.1」「日本一」「世界一」「最先端」「最新」は、客観的根拠（エビデンス）がない限り使用禁止です。「最新の美容機器」なども、すぐに古くなるためNGです。
- **自画自賛表現の禁止**:
  - **「絶賛」「絶品」**: 自社商品に対して使用禁止（口コミ引用なら可）。
  - **「親切」「親身」「丁寧」**: 自分たちで「親切なスタッフ」と謳うのはNG。「お客様から親切だとお声をいただく」等の表現にすること。
  - **「おすすめ」**: 単に使用するのではなく、必ず「おすすめの理由」を添えてください。
- **「絶対」「約束」**: 「100%の満足を約束」「絶対に治る」など、確実性を保証する表現は法律違反のため禁止です。

**3. 表現のトーン＆マナー**
- **「ください」の乱用回避**: 「ご来店ください」「お問い合わせください」は命令形に近いため、「お待ちしています」「ご相談を承っております」など、柔らかい表現を使用してください。
- **「好評」の使い方**: 形容詞的（「好評な〇〇」）ではなく、名詞的（「好評を博している」「ご好評いただいている」）に使用してください。
- **「美味しい」**: 「美味しい〇〇を提供」ではなく、「美味しいと思っていただけるよう～」など、お客様主体の表現にしてください。
- **過度な敬語NG**: 「～させていただく」「～ていただく」の多用は避け、「～いたします」「～しております」と簡潔にしてください。

**4. 助詞・文法**
- **「～たり」**: 「～たり」を使う場合は、必ず「～たり、～たり」と繰り返して使用してください。単独使用は文法誤りです。
- **体言止め**: 文中での体言止めは禁止です（見出しは可）。また、「～を、」「～が、」のような助詞止めも禁止です。
`;

// --- Compliance Rules (Yakki-ho & Keihyo-ho) ---
const COMPLIANCE_RULES = `
## コンプライアンス遵守ルール（薬機法・景表法・ヒットワード） (厳守)

以下のルールに基づき、Webサイトのコンテンツを執筆してください。これらは法律およびガイドラインにより厳しく規制されています。

### 【基本方針：断定表現と効果保証の回避】
**「確定できない未来を保証するような表現」は禁止です。**
消費者や顧客に対して、サービスの効果が100%確実であるかのような誤解を与える表現は避けてください。

1. **断定的な表現の禁止**
   - NG: 「〇〇が改善します」「ハツラツとした生活が送れます」「効果をもたらします」「肩こりを改善します」
   - 理由: 個人差があるため、断定は虚偽・誇大広告とみなされるリスクがある。

2. **効果・効能の訴求表現の回避と「言い換えテクニック」**
   直接的な効果効能（「治る」「解消する」）が言えない場合、以下の**補足ワード**を使用して表現をぼやかしてください。
   
   **推奨される文末表現（許容範囲）:**
   - **「～へ導く」**
   - **「～を目指す」**
   - **「～をお手伝いする / サポートする / 手伝う」**
   - **「～を整える」**
   - **「～を図る」**
   
   **NG表現（対象ワード） - 文脈により使用注意:**
   - 「改善」「解消」「緩和」「軽減」「解決」
   
   **使用例:**
   - NG: 「腰痛を解消します」
   - OK: 「腰のお悩みに寄り添い、快適な生活を目指します」
   - OK: 「身体のめぐりを整え、健やかな状態へ導きます」

3. **「事実・状況説明」と「効果効能」の区別**
   施術やサービスの内容を説明する際は、「事実（何をするか）」や「状態（どう整えるか）」にとどめ、「結果（どう治るか）」を約束しないこと。
   
   - **OK（事実・状況説明）**: 「コリをほぐす」「身体のめぐりを整える」「リラックスできる空間を提供する」
   - **NG（効果・効能訴求）**: 「頭痛を治す」「痛みをケアする（対象が症状名）」「疲れが取れる」
   
   ※「ケア」という言葉自体はOKですが、対象が「具体的症状・疾患名（頭痛など）」の場合はNGです。「身体をケア」「髪をケア」はOKです。

### 【言い換え例文集】 (厳守)
症状の具体例を明記せず、どういう未来になるかを言及する表現に言い換えてください。以下の左側のワードは使用を避け、右側の表現を使用してください。

| 元のワード (NG) | 言い換え例 (OK) |
| :--- | :--- |
| **予防** | 防ぐ、保護する |
| **治療、治る** | 柔らげる、穏やかにする、整える、ケア |
| **改善** | 整える、柔らげる、穏やかにする、ケア |
| **小顔** | 顔をひきしめる、整える |
| **リフトアップ** | フェイスラインをひきしめる、整える、ハリを与える |
| **療法** | ケア、保護する、防ぐ |
| **くすみが取れる** | (くすみの要因を明確にする)「くすみのもとになる古い角質層による汚れを～」「乾燥によってくすんでみえる肌にうるおいを与え明るい印象へ導く」 |
| **たるみ** | もたつき、ハリを与える |
| **新陳代謝を促進** | 肌/身体のリズムを整える |
| **副作用がない** | 身体への負担が少ない |
| **解消** | 柔らげる、穏やかにする、整える、ケア、軽減する |
| **矯正** | 整える、ひきしめる |
| **効く** | 保つ、防ぐ、与える、整える、ひきしめる、補う、保護する、柔らげる、軽減する、ハリ、ツヤ、滑らか |
| **正常化** | 整える |
| **ダイエットをする** | 着たい服が似合う体を目指す |
| **エステサロンでマッサージ** | トリートメント、リラクゼーション |
| **美白** | 日やけによるしみ・そばかすを防ぐ、明るい肌を演出など |


### 【Aパート（固定）執筆ルール】 (追加PDFより厳守)

**1. 共通タイトル (partA_common)**
- **文字数**: 20文字以内厳守。
- **都道府県ルールの適用**: 地域キーワードが「地名(市区町村郡)・駅名・通り名・ランドマーク名」の場合、その地名が属する「都道府県名」を先頭に付けてください。（例：「渋谷」→「東京都渋谷」）

**2. H1見出し (SEO記事・カテゴリ)**
- **基本構成**: 「(業種キーワード)」は「(地域キーワード)」の「(サイト名)」 | 「(サブキーワード/強み)」
- **文字数対策**: そのままだと20文字未満になる場合が多いため、以下のように情報を追加して長くしてください。
  - 「(業種)」は「(地域)」の「(ページ内容に合わせた言葉)」(サイト名) | (サブキーワード)
- **内容**: 短すぎる言葉は避け、ウリや強みを打ち出してください。（例：NG「リンパケア」→OK「リンパケアで健康的な生活」）

**3. H2中見出し (SEO記事)**
- **体言止め**: 必ず**体言止め（名詞終わり）**で記載してください。（例：～への導き、～を目指すケア）
  - NG: ～を目指して、～の方へ
- **重複回避**: 同一ページ内で文末の言葉（「～サポート」「～ケア」「～提供」「～施術」など）がかぶらないようにしてください。

**4. 地域キーワードの表記ルール (重要)**
- **H1見出し**: 「都道府県名、地域キーワード」の形式（間に読点を入れる）に補完してください。（例：「愛媛県、松山市」）
- **H2・本文など（H1以外）**: ユーザーが入力した「地域キーワード」を**そのまま**使用してください。
  - **禁止事項**: 入力されたキーワードに都道府県名が含まれていない場合、**勝手に都道府県名を付け足さないでください**。（例：入力「松山市」→ 出力は「松山市」のみ。「愛媛県松山市」や「愛媛県、松山市」とするのは禁止）
`;

const PREFECTURE_RULE_PROMPT = `
### 共通タイトル執筆ルール (厳守)

出力形式:
原則として以下の形式で作成してください。

1. **通常の場合**:
   - ルール適用あり: [都道府県名][地域キーワード]の[業種キーワード]なら[ホームページ表示名]
   - ルール適用なし: [地域キーワード]の[業種キーワード]なら[ホームページ表示名]

2. **求人案件の場合** (業種が求人関連の場合、または「求人」キーワードが強く意識される場合):
   - ルール適用あり: [都道府県名][地域キーワード]の[業種キーワード]の求人なら[ホームページ表示名]
   - ルール適用なし: [地域キーワード]で[業種キーワード]の求人なら[ホームページ表示名]

### 都道府県ルールの適用判定 (AI判断)

**基本ルール**: 地域キーワードが「地名(市区町村郡)・駅名・通り名・ランドマーク名」の場合、その地名が属する「都道府県名」を先頭に付けてください。
(例: 「渋谷」→「東京都渋谷」、「札幌」→「北海道札幌」)

**例外 (都道府県名を付けないケース)**:
1. 地域キーワードが「都道府県」そのものの場合 (例: 「神奈川県」 → そのまま)
2. 地域キーワードが「都道府県」か「市区町村郡」か判別できない場合 (例: 「福島」「大阪」 → そのまま)
3. 地域キーワードと店舗住所(文脈から推測)の都道府県が異なる場合 (例: キーワード「東京」だが店舗は「千葉」など)
4. 地域キーワードが地名ではない場合 (例: 「オンライン」「通販」)

**注意事項**:
- [都道府県名]と[地域キーワード]の間には**読点(、)を入れない**でください。
`;

const SEO_BODY_REF = `
### 本文執筆の参考例文（トーン＆マナー）
以下の例文の構成や文体を参考にしてください。

「日々の生活で感じる身体の重みや違和感は、深部の緊張が原因であるケースが少なくありません。手技だけでは届きにくいポイントに対しては、鍼灸を用いた施術が役立ちます。個々の身体の状態を丁寧に見極め、鍼やお灸を用いたメニューを提案いたします。筋肉の緊張や慢性的な痛み、可動域の制限など、横須賀市にて不調を感じている方が健やかな毎日を過ごせるようサポートしますので、些細な悩みでも遠慮なくご相談ください。」
`;

// --- Schemas ---

const sectionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    heading: { type: Type.STRING },
    content: { type: Type.STRING, description: "具体的な本文、説明文、キャッチコピーなど" },
  },
  required: ["heading", "content"],
};

// Schema for just H1
const h1OnlySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    h1: { type: Type.STRING },
  },
  required: ["h1"],
};

// Schema for just one section
const sectionOnlySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    h2: { type: Type.STRING },
    body: { type: Type.STRING, description: `具体的で詳細な本文記事。` },
  },
  required: ["h2", "body"],
};

const commonTitleSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    commonTitle: { type: Type.STRING, description: "共通タイトル" },
  },
  required: ["commonTitle"],
};

// Granular Schemas for Variable Part
const h2OnlySchema: Schema = {
  type: Type.OBJECT,
  properties: { h2: { type: Type.STRING } },
  required: ["h2"],
};
const bodyOnlySchema: Schema = {
  type: Type.OBJECT,
  properties: { body: { type: Type.STRING } },
  required: ["body"],
};

// Granular Schemas for Part B Standard
const partBMetaSchema: Schema = { type: Type.OBJECT, properties: { metaTitle: { type: Type.STRING } }, required: ["metaTitle"] };
const partBH1Schema: Schema = { type: Type.OBJECT, properties: { h1: { type: Type.STRING } }, required: ["h1"] };
const partBMVMainSchema: Schema = { type: Type.OBJECT, properties: { main: { type: Type.STRING } }, required: ["main"] };
const partBMVSubSchema: Schema = { type: Type.OBJECT, properties: { sub: { type: Type.STRING } }, required: ["sub"] };
const partBHeadingSchema: Schema = { type: Type.OBJECT, properties: { heading: { type: Type.STRING } }, required: ["heading"] };
const partBContentSchema: Schema = { type: Type.OBJECT, properties: { content: { type: Type.STRING } }, required: ["content"] };


const articleSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    h1: { type: Type.STRING },
    sections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          h2: { type: Type.STRING },
          body: { type: Type.STRING, description: `各見出しに対応する具体的で詳細な本文記事。` },
        },
        required: ["h2", "body"],
      },
    },
  },
  required: ["h1", "sections"],
};

// Updated Category Schema
const categorySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    h1: { type: Type.STRING },
    h2: { type: Type.STRING },
    body1: { type: Type.STRING, description: `本文1。${limitStrRange(CHAR_COUNTS_CATEGORY.BODY1_MIN, CHAR_COUNTS_CATEGORY.BODY1_MAX)}` },
    body2: { type: Type.STRING, description: `本文2。${limitStrRange(CHAR_COUNTS_CATEGORY.BODY2_MIN, CHAR_COUNTS_CATEGORY.BODY2_MAX)}` },
    linkText: { type: Type.STRING, description: `リンクテキスト。${limitStrRange(CHAR_COUNTS_CATEGORY.LINK_MIN, CHAR_COUNTS_CATEGORY.LINK_MAX)}` },
  },
  required: ["h1", "h2", "body1", "body2", "linkText"],
};

// Updated Tags Schema (removed name)
const tagsSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      body1: { type: Type.STRING, description: `本文1。${limitStrRange(CHAR_COUNTS_TAG.BODY1_MIN, CHAR_COUNTS_TAG.BODY1_MAX)}` },
      body2: { type: Type.STRING, description: `本文2。${limitStrRange(CHAR_COUNTS_TAG.BODY2_MIN, CHAR_COUNTS_TAG.BODY2_MAX)}` },
    },
    required: ["body1", "body2"],
  },
};

// Variable Part B Schema
const variableArticleSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    h1: { type: Type.STRING, description: `H1見出し。${limitStrRange(CHAR_COUNTS_VAR.H1_MIN, CHAR_COUNTS_VAR.H1_MAX)}` },
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          h2: { type: Type.STRING, description: `H2見出し。${limitStrRange(CHAR_COUNTS_VAR.H2_MIN, CHAR_COUNTS_VAR.H2_MAX)}` },
          body: { type: Type.STRING, description: `本文。${limitStrRange(CHAR_COUNTS_VAR.BODY_MIN, CHAR_COUNTS_VAR.BODY_MAX)}` },
        },
        required: ["h2", "body"],
      },
    },
  },
  required: ["h1", "items"],
};

const partBProperties = {
  metaTitle: { type: Type.STRING, description: `${limitStrRange(CHAR_COUNTS_PART_B.META_MIN, CHAR_COUNTS_PART_B.META_MAX)}` },
  h1: { type: Type.STRING, description: `${limitStrRange(CHAR_COUNTS_PART_B.H1_MIN, CHAR_COUNTS_PART_B.H1_MAX)}` },
  mvCatch: {
    type: Type.OBJECT,
    properties: {
      main: { type: Type.STRING, description: `メインキャッチ。${limitStrRange(CHAR_COUNTS_PART_B.MV_MAIN_MIN, CHAR_COUNTS_PART_B.MV_MAIN_MAX)}` },
      sub: { type: Type.STRING, description: `サブキャッチ。${limitStrRange(CHAR_COUNTS_PART_B.MV_SUB_MIN, CHAR_COUNTS_PART_B.MV_SUB_MAX)}` },
    },
    required: ["main", "sub"],
  },
  sections: {
    type: Type.OBJECT,
    properties: {
      seoIntro: {
        type: Type.OBJECT,
        properties: {
          heading: { type: Type.STRING, description: `H2見出し。${limitStrRange(CHAR_COUNTS_PART_B.H2_MIN, CHAR_COUNTS_PART_B.H2_MAX)}` },
          content: { type: Type.STRING, description: `本文。${limitStrRange(CHAR_COUNTS_PART_B.INTRO_BODY_MIN, CHAR_COUNTS_PART_B.INTRO_BODY_MAX)}` },
        },
        required: ["heading", "content"]
      },
      blog: {
        type: Type.OBJECT,
        properties: {
          heading: { type: Type.STRING, description: `H2見出し。${limitStrRange(CHAR_COUNTS_PART_B.H2_MIN, CHAR_COUNTS_PART_B.H2_MAX)}` },
          content: { type: Type.STRING, description: `本文。${limitStrRange(CHAR_COUNTS_PART_B.SMALL_BODY_MIN, CHAR_COUNTS_PART_B.SMALL_BODY_MAX)}` },
        },
        required: ["heading", "content"]
      },
      column: {
        type: Type.OBJECT,
        properties: {
          heading: { type: Type.STRING, description: `H2見出し。${limitStrRange(CHAR_COUNTS_PART_B.H2_MIN, CHAR_COUNTS_PART_B.H2_MAX)}` },
          content: { type: Type.STRING, description: `本文。${limitStrRange(CHAR_COUNTS_PART_B.SMALL_BODY_MIN, CHAR_COUNTS_PART_B.SMALL_BODY_MAX)}` },
        },
        required: ["heading", "content"]
      },
      access: {
        type: Type.OBJECT,
        properties: {
          heading: { type: Type.STRING, description: `H2見出し。${limitStrRange(CHAR_COUNTS_PART_B.H2_MIN, CHAR_COUNTS_PART_B.H2_MAX)}` },
          content: { type: Type.STRING, description: `本文。${limitStrRange(CHAR_COUNTS_PART_B.SMALL_BODY_MIN, CHAR_COUNTS_PART_B.SMALL_BODY_MAX)}` },
        },
        required: ["heading", "content"]
      },
      cushionLink: {
        type: Type.OBJECT,
        properties: {
          heading: { type: Type.STRING, description: `H2見出し。${limitStrRange(CHAR_COUNTS_PART_B.H2_MIN, CHAR_COUNTS_PART_B.H2_MAX)}` },
          content: { type: Type.STRING, description: `本文。${limitStrRange(CHAR_COUNTS_PART_B.CUSHION_BODY_MIN, CHAR_COUNTS_PART_B.CUSHION_BODY_MAX)}` },
        },
        required: ["heading", "content"]
      },
      freeEntry: {
        type: Type.OBJECT,
        properties: {
          heading: { type: Type.STRING, description: `H2見出し。${limitStrRange(CHAR_COUNTS_PART_B.H2_MIN, CHAR_COUNTS_PART_B.H2_MAX)}` },
          content: { type: Type.STRING, description: `本文。${limitStrRange(CHAR_COUNTS_PART_B.SMALL_BODY_MIN, CHAR_COUNTS_PART_B.SMALL_BODY_MAX)}` },
        },
        required: ["heading", "content"]
      },
    },
    required: ["seoIntro", "blog", "column", "access", "cushionLink", "freeEntry"],
  },
};

const partBStandardSchema: Schema = {
  type: Type.OBJECT,
  properties: partBProperties,
  required: ["metaTitle", "h1", "mvCatch", "sections"],
};

// --- Helper Functions ---

const buildConstraints = (rule: KeywordRule, input: UserInput, overrideText?: string, isBody: boolean = false): string => {
  const constraints: string[] = [];
  // Strict check for Body/H2 to NOT add prefecture
  const strictRegionNote = "（※重要：入力された文字列を**完全一致**で使用すること。「都道府県名」を勝手に補完・付与することは**厳禁**です。）";
  const suffix = isBody ? `（※文頭使用禁止）${strictRegionNote}` : strictRegionNote;

  // Region Rule
  if (input.region) {
    if (rule.useRegion) {
      constraints.push(`「${input.region}」を文中に【1回だけ】使用${suffix}`);
    } else {
      constraints.push(`「${input.region}」は使用禁止（都道府県名の付与も禁止）`);
    }
  }

  // Industry Rule
  if (input.industry) {
    if (rule.useIndustry) {
      constraints.push(`「${input.industry}」を文中に【1回だけ】使用`);
    } else {
      constraints.push(`「${input.industry}」は使用禁止`);
    }
  }

  // Sub Rule
  const subText = overrideText || rule.text;
  if (subText) {
    if (rule.useSub) {
      constraints.push(`「${subText}」を文中に【1回だけ】使用`);
    } else {
      // If explicit text exists but check is off, forbid it to be strict
      constraints.push(`「${subText}」は使用禁止`);
    }
  }

  if (constraints.length === 0) return "特になし";
  return constraints.join("、");
};

// Simplified Constraint Builder for Part B (No Sub)
const buildConstraintsPartB = (rule: KeywordRule, input: UserInput, isBody: boolean = false): string => {
  const constraints: string[] = [];
  const strictRegionNote = "（※重要：入力された文字列を**完全一致**で使用すること。「都道府県名」を勝手に補完・付与することは**厳禁**です。）";
  const suffix = isBody ? `（※文頭使用禁止）${strictRegionNote}` : strictRegionNote;

  // Region Rule
  if (input.region) {
    if (rule.useRegion) {
      constraints.push(`「${input.region}」を文中に【1回だけ】使用${suffix}`);
    } else {
      constraints.push(`「${input.region}」は使用禁止`);
    }
  }

  // Industry Rule
  if (input.industry) {
    if (rule.useIndustry) {
      constraints.push(`「${input.industry}」を文中に【1回だけ】使用${suffix}`);
    } else {
      constraints.push(`「${input.industry}」は使用禁止`);
    }
  }

  if (constraints.length === 0) return "特になし";
  return constraints.join("、");
};

const formatSeoInstruction = (name: string, config: SeoArticleConfig, input: UserInput, isCushion = false): string => {
  const commonText = config.mainSubInfo;
  
  // Helper to add extra instruction if present
  const extra = (inst: string) => inst ? `\n       - **追加指示（最優先）**: ${inst}` : "";

  // Define limits based on type (Cushion vs Normal SEO)
  const h1Limit = isCushion ? limitStrRange(30, 35) : limitStr(CHAR_COUNTS.H1);
  const h2Limit = isCushion ? limitStrRange(15, 18) : limitStr(CHAR_COUNTS.H2);
  const bodyLimit = isCushion ? limitStrRange(170, 180) : limitStr(CHAR_COUNTS.BODY);

  // H1 Special Logic for Region
  const h1RegionInst = config.h1.useRegion 
    ? `※H1見出し特例: 地域キーワード「${input.region}」を使用する際は、必ずその地名が属する**『都道府県名』を前に付け、『都道府県名、地域名』（間に読点を入れる）の形式**にしてください。（例: 愛媛県、松山市）`
    : `※H1見出し特例: 地域キーワードは使用禁止です。`;

  return `
    ### ${name}の執筆ルール (厳守)
    
    **構成の注意点:**
    - セクション1〜4の内容（話題・訴求点）が重複しないように構成してください。
    - 金太郎飴のような似通った内容ではなく、セクションごとに明確に異なるテーマや視点を盛り込んでください。
    
    1. **H1見出し**
       - ルール: ${buildConstraints(config.h1, input, commonText, false)}
       - **重要**: ${h1RegionInst}
       - ${h1Limit}${extra(config.h1_instruction)}

    2. **各セクション (全4つ)**
       - **セクション1**
         - 見出し(H2)ルール: ${buildConstraints(config.sec1_h2, input, commonText, false)} / ${h2Limit}
         - 本文ルール: ${buildConstraints(config.sec1_body, input, commonText, true)} / ${bodyLimit}${extra(config.sec1_instruction)}
       
       - **セクション2**
         - 見出し(H2)ルール: ${buildConstraints(config.sec2_h2, input, commonText, false)} / ${h2Limit}
         - 本文ルール: ${buildConstraints(config.sec2_body, input, commonText, true)} / ${bodyLimit}${extra(config.sec2_instruction)}

       - **セクション3**
         - 見出し(H2)ルール: ${buildConstraints(config.sec3_h2, input, commonText, false)} / ${h2Limit}
         - 本文ルール: ${buildConstraints(config.sec3_body, input, commonText, true)} / ${bodyLimit}${extra(config.sec3_instruction)}

       - **セクション4**
         - 見出し(H2)ルール: ${buildConstraints(config.sec4_h2, input, commonText, false)} / ${h2Limit}
         - 本文ルール: ${buildConstraints(config.sec4_body, input, commonText, true)} / ${bodyLimit}${extra(config.sec4_instruction)}

    ※重要: キーワード使用回数は必ず守ってください。「1回だけ」のものは2回以上使わないこと。
    ※重要: H2や本文では、入力された地域名「${input.region}」をそのまま使い、勝手に都道府県を付けないでください。

    ${SEO_BODY_REF}
  `;
};

const formatCategoryInstruction = (name: string, config: CategoryConfig, input: UserInput): string => {
  const commonText = config.mainSubInfo;
  const globalExtra = config.instruction ? `\n    - **全体追加指示**: ${config.instruction}` : "";
  const extra = (inst: string) => inst ? `\n       - **追加指示（最優先）**: ${inst}` : "";

  // H1 Special Logic for Region
  const h1RegionInst = config.h1.useRegion 
    ? `※H1見出し特例: 地域キーワード「${input.region}」を使用する際は、必ずその地名が属する**『都道府県名』を前に付け、『都道府県名、地域名』（間に読点を入れる）の形式**にしてください。（例: 愛媛県、松山市）`
    : `※H1見出し特例: 地域キーワードは使用禁止です。`;

  return `
    ### ${name}の執筆ルール (厳守)

    1. **H1見出し**
       - ${buildConstraints(config.h1, input, commonText, false)}
       - **重要**: ${h1RegionInst}
       - ${limitStrRange(CHAR_COUNTS_CATEGORY.H1_MIN, CHAR_COUNTS_CATEGORY.H1_MAX)}${extra(config.h1_instruction)}

    2. **H2中見出し**
       - ${buildConstraints(config.h2, input, commonText, false)}
       - ${limitStrRange(CHAR_COUNTS_CATEGORY.H2_MIN, CHAR_COUNTS_CATEGORY.H2_MAX)}${extra(config.h2_instruction)}

    3. **本文1**
       - ${buildConstraints(config.body1, input, commonText, true)}
       - ${limitStrRange(CHAR_COUNTS_CATEGORY.BODY1_MIN, CHAR_COUNTS_CATEGORY.BODY1_MAX)}${extra(config.body1_instruction)}

    4. **本文2**
       - ${buildConstraints(config.body2, input, commonText, true)}
       - ${limitStrRange(CHAR_COUNTS_CATEGORY.BODY2_MIN, CHAR_COUNTS_CATEGORY.BODY2_MAX)}${extra(config.body2_instruction)}
    
    5. **リンクテキスト**
       - ${buildConstraints(config.linkText, input, commonText, false)}
       - ${limitStrRange(CHAR_COUNTS_CATEGORY.LINK_MIN, CHAR_COUNTS_CATEGORY.LINK_MAX)}${extra(config.linkText_instruction)}
    
    ※重要: H2や本文では、入力された地域名「${input.region}」をそのまま使い、勝手に都道府県を付けないでください。

    ${globalExtra}
  `;
}

// --- Main Generation Function ---

export const generateWebsiteStructure = async (
  input: UserInput, 
  target: GenerateTarget,
  partADetails?: PartADetails
): Promise<any> => {
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  let promptInstruction = "";
  let outputSchema: Schema;
  let systemDetails = "";

  // Common context for all prompts
  const baseContext = `
    ## 入力情報
    1. 店舗情報: ${input.storeName}
    2. 地域: ${input.region}
    3. 業種: ${input.industry}
    4. サイト名: ${input.siteName}
    5. 読者の呼び方: ${input.readerName || "指定なし"}
    6. NGワード: ${input.ngWords || "なし"}
    7. ヒアリング: ${input.hearing || "一般的な内容で執筆"}
    
    ## 全体共通ルール
    - 指定されたキーワード回数（1回のみ、または使用禁止）を厳密に守ってください。
    - **文字数制限の絶対厳守**: 
      - 指定された文字数範囲（例: 30〜35文字）を**1文字でも超えてはいけません**。
      - 指定範囲より長くなるくらいなら、情報を削って短くすることを優先してください。
      - 「〜です。〜ます。」調で長くなる場合は、適宜「〜。」と言い切るか、体言止めを使用して短縮してください。
    - 文字数調整のために不自然な日本語にならないように注意しつつ、範囲内に収めてください。
    - **同じ記事内の各セクションは、内容が重複しないように異なる視点・テーマで執筆してください。**
    - **文末表現の連続制限**: 同じ文末表現（「～です。」「～ます。」「～さい。」など）の使用は、連続2回までとします。3回以上の連続は禁止です。（例：OK「～です。～です。～ます。」 / NG「～です。～です。～です。」）
    ${input.readerName ? `- 読者への呼びかけや三人称が必要な場合は「${input.readerName}」という呼び方を使用してください。` : '- 読者の呼び方が指定されていない場合は、以下の【業種別・読者呼称と留意事項】の表を優先して使用してください。'}

    ${PDF_STRICT_RULES}

    ${COMPLIANCE_RULES}
  `;

  // --- Switch Logic for Granular Generation ---

  // Check for Variable Part B granular matches (e.g. partB_variable_h1)
  const varMatch = target.match(/^partB_variable_(h1|item(\d+)_(h2|body))$/);
  
  // Check for Standard Part B granular matches (e.g. partB_metaTitle, partB_h1, partB_seoIntro_heading)
  const partBStandardMatch = target.match(/^partB_(metaTitle|h1|mvCatch_(main|sub)|([a-zA-Z0-9]+)_(heading|content))$/);

  // Check for Partial Generation (SEO 1-4 OR Cushion)
  const partialSeoMatch = target.match(/^partA_(seo\d+|cushion)_(h1|sec\d+)$/);

  if (varMatch) {
    const [_, subTarget, itemIdxStr, fieldType] = varMatch;
    
    const varConfig = partADetails?.partB?.variable;
    const title = varConfig?.title || "自由項目";

    if (subTarget === 'h1') {
      outputSchema = h1OnlySchema;
      promptInstruction = `【Bパート 可変ページ（${title}）の H1見出し】のみを執筆してください。`;
      if (varConfig) {
        systemDetails = `- H1見出し: ${buildConstraints(varConfig.h1, input, undefined, false)} / ${limitStrRange(CHAR_COUNTS_VAR.H1_MIN, CHAR_COUNTS_VAR.H1_MAX)}`;
      }
    } else if (itemIdxStr && fieldType) {
      const idx = parseInt(itemIdxStr);
      // Determine which schema based on field
      outputSchema = fieldType === 'h2' ? h2OnlySchema : bodyOnlySchema;
      
      const itemLabel = fieldType === 'h2' ? 'H2中見出し' : '本文';
      promptInstruction = `【Bパート 可変ページ（${title}）の 項目${idx+1} (${itemLabel})】のみを執筆してください。`;

      if (varConfig && varConfig.items[idx]) {
        const itemConfig = varConfig.items[idx];
        const rule = fieldType === 'h2' ? itemConfig.h2 : itemConfig.body;
        const isBody = fieldType === 'body';
        const limits = fieldType === 'h2' 
          ? limitStrRange(CHAR_COUNTS_VAR.H2_MIN, CHAR_COUNTS_VAR.H2_MAX) 
          : limitStrRange(CHAR_COUNTS_VAR.BODY_MIN, CHAR_COUNTS_VAR.BODY_MAX);

        systemDetails = `- ${itemLabel}: ${buildConstraints(rule, input, undefined, isBody)} / ${limits}`;
      }
    }

  } else if (partBStandardMatch) {
      const suffix = target.replace('partB_', '');
      const pbConfig = partADetails?.partB;
      const build = (r: KeywordRule, isBody = false) => buildConstraintsPartB(r, input, isBody);
      const extra = (inst: string) => inst ? `\n    - **追加指示**: ${inst}` : "";

      if (suffix === 'metaTitle' && pbConfig) {
          outputSchema = partBMetaSchema;
          promptInstruction = `【Bパート TOPページ】の「メタタイトル」のみを執筆してください。`;
          systemDetails = `- メタタイトルルール: ${build(pbConfig.metaTitle.rule, false)} / ${limitStrRange(CHAR_COUNTS_PART_B.META_MIN, CHAR_COUNTS_PART_B.META_MAX)}${extra(pbConfig.metaTitle.instruction)}`;
      } else if (suffix === 'h1' && pbConfig) {
          outputSchema = partBH1Schema;
          promptInstruction = `【Bパート TOPページ】の「H1見出し」のみを執筆してください。`;
          const h1Rule = pbConfig.h1.rule.useRegion 
            ? `※H1特例: 地域キーワード使用時は「都道府県名、地域名」(読点あり)の形式必須。` 
            : ``;
          systemDetails = `- H1ルール: ${build(pbConfig.h1.rule, false)} ${h1Rule} / ${limitStrRange(CHAR_COUNTS_PART_B.H1_MIN, CHAR_COUNTS_PART_B.H1_MAX)}${extra(pbConfig.h1.instruction)}`;
      } else if (suffix === 'mvCatch_main' && pbConfig) {
          outputSchema = partBMVMainSchema;
          promptInstruction = `【Bパート TOPページ】の「MV大見出し（メインキャッチ）」のみを執筆してください。`;
          systemDetails = `- MVメインルール: ${build(pbConfig.mvCatch.main, false)} / ${limitStrRange(CHAR_COUNTS_PART_B.MV_MAIN_MIN, CHAR_COUNTS_PART_B.MV_MAIN_MAX)}${extra(pbConfig.mvCatch.instruction)}`;
      } else if (suffix === 'mvCatch_sub' && pbConfig) {
          outputSchema = partBMVSubSchema;
          promptInstruction = `【Bパート TOPページ】の「MV小見出し（サブキャッチ）」のみを執筆してください。`;
          systemDetails = `- MVサブルール: ${build(pbConfig.mvCatch.sub, false)} / ${limitStrRange(CHAR_COUNTS_PART_B.MV_SUB_MIN, CHAR_COUNTS_PART_B.MV_SUB_MAX)}${extra(pbConfig.mvCatch.instruction)}`;
      } else {
          // Sections: seoIntro_heading, blog_content, etc.
          const match = suffix.match(/^([a-zA-Z0-9]+)_(heading|content)$/);
          if (match && pbConfig) {
              const [_, sectionId, field] = match;
              const sectionConfig = (pbConfig as any)[sectionId] as PartBSectionConfig & { name?: string };
              const isHeading = field === 'heading';
              
              // Determine limits based on sectionId
              let min = 0, max = 0;
              if (sectionId === 'seoIntro') {
                  min = isHeading ? CHAR_COUNTS_PART_B.H2_MIN : CHAR_COUNTS_PART_B.H2_MAX;
                  max = isHeading ? CHAR_COUNTS_PART_B.H2_MAX : CHAR_COUNTS_PART_B.INTRO_BODY_MAX;
              } else if (sectionId === 'cushionLink') {
                  min = isHeading ? CHAR_COUNTS_PART_B.H2_MIN : CHAR_COUNTS_PART_B.CUSHION_BODY_MIN;
                  max = isHeading ? CHAR_COUNTS_PART_B.H2_MAX : CHAR_COUNTS_PART_B.CUSHION_BODY_MAX;
              } else {
                  // Blog, Column, Access, FreeEntry
                  min = isHeading ? CHAR_COUNTS_PART_B.H2_MIN : CHAR_COUNTS_PART_B.SMALL_BODY_MIN;
                  max = isHeading ? CHAR_COUNTS_PART_B.H2_MAX : CHAR_COUNTS_PART_B.SMALL_BODY_MAX;
              }

              const label = isHeading ? "H2中見出し" : "本文";
              const sectionName = sectionId === 'freeEntry' ? (sectionConfig.name || '自由項目') : sectionId;
              
              outputSchema = isHeading ? partBHeadingSchema : partBContentSchema;
              promptInstruction = `【Bパート TOPページ】の「${sectionName}」セクションの「${label}」のみを執筆してください。`;
              
              const rule = isHeading ? sectionConfig.h2 : sectionConfig.body;
              systemDetails = `- ${label}ルール: ${build(rule, !isHeading)} / ${limitStrRange(min, max)}${extra(sectionConfig.instruction)}`;
          }
      }

  } else if (partialSeoMatch) {
    const [_, typeKeyStr, partType] = partialSeoMatch;
    // typeKeyStr is 'seo1'...'seo4' or 'cushion'
    const typeKey = typeKeyStr as keyof PartADetails;
    const isCushion = typeKeyStr === 'cushion';

    const seoConfig = partADetails ? partADetails[typeKey] as SeoArticleConfig : null;
    const commonText = seoConfig?.mainSubInfo;

    // Helper to extract instruction
    const getInstruction = (key: keyof SeoArticleConfig) => seoConfig ? (seoConfig[key] as string) : "";
    
    // Determine limits based on type
    const limits = isCushion ? CHAR_COUNTS_CUSHION : CHAR_COUNTS;
    const h1LimStr = isCushion ? limitStrRange(30, 35) : limitStr(limits.H1);
    const h2LimStr = isCushion ? limitStrRange(15, 18) : limitStr(limits.H2);
    const bodyLimStr = isCushion ? limitStrRange(170, 180) : limitStr(limits.BODY);

    if (partType === 'h1') {
      outputSchema = h1OnlySchema;
      const instruction = getInstruction('h1_instruction');
      promptInstruction = `【Aパート ${typeKey.toUpperCase()} の H1見出し】のみを執筆してください。`;
      if (seoConfig) {
        // Explicitly inject H1 prefecture rule
        const h1RegionInst = seoConfig.h1.useRegion 
            ? `※H1見出し特例: 地域キーワード「${input.region}」を使用する際は、必ずその地名が属する**『都道府県名』を前に付け、『都道府県名、地域名』（間に読点を入れる）の形式**にしてください。（例: 愛媛県、松山市）`
            : ``;
            
        systemDetails = `- H1執筆ルール: ${buildConstraints(seoConfig.h1, input, commonText, false)}
        - ${h1RegionInst}
        - ${h1LimStr}
        ${instruction ? `- **追加指示（最優先）**: ${instruction}` : ""}`;
      }
    } else {
      // sec1, sec2, etc.
      outputSchema = sectionOnlySchema;
      const secNum = partType.replace('sec', ''); // 1,2,3,4
      promptInstruction = `【Aパート ${typeKey.toUpperCase()} の セクション${secNum} (H2と本文)】のみを執筆してください。このセクション独自の具体的な内容とし、一般的な総論の繰り返しにならないようにすること。`;
      
      const instructionKey = `sec${secNum}_instruction` as keyof SeoArticleConfig;
      const instruction = getInstruction(instructionKey);

      if (seoConfig) {
        // Construct keys dynamically for safe access
        const h2Key = `${partType}_h2` as keyof SeoArticleConfig;
        const bodyKey = `${partType}_body` as keyof SeoArticleConfig;
        
        // We cast to KeywordRule because we know the structure of SeoArticleConfig keys matches
        const h2Rule = seoConfig[h2Key] as KeywordRule;
        const bodyRule = seoConfig[bodyKey] as KeywordRule;

        systemDetails = `
          - セクション${secNum} H2見出し執筆ルール: ${buildConstraints(h2Rule, input, commonText, false)} / ${h2LimStr}
          - セクション${secNum} 本文執筆ルール: ${buildConstraints(bodyRule, input, commonText, true)} / ${bodyLimStr}
          ${instruction ? `- **追加指示（最優先）**: ${instruction}` : ""}
        `;
      }
    }

  } else {
    // Standard Targets
    switch (target) {
      case 'partB':
        outputSchema = {
          type: Type.OBJECT,
          properties: {
            partB: {
              type: Type.OBJECT,
              properties: partBProperties,
              required: ["metaTitle", "h1", "mvCatch", "sections"],
            }
          },
          required: ["partB"],
        };
        promptInstruction = "【Bパート（TOPページ構成）】を執筆してください。以下のルールと構造を厳守してください。";
        
        if (partADetails?.partB) {
          const pb = partADetails.partB;
          const extra = (inst: string) => inst ? `\n    - **追加指示**: ${inst}` : "";
          const build = (r: KeywordRule, isBody = false) => buildConstraintsPartB(r, input, isBody); // No sub text used
          const h1RegionInst = pb.h1.rule.useRegion 
            ? `※H1特例: 地域キーワード使用時は「都道府県名、地域名」(読点あり)の形式必須。` 
            : ``;

          systemDetails = `
            ### TOPページ構成ルール (厳守)
            
            1. **メタタイトル**
               - ${build(pb.metaTitle.rule, false)} ${extra(pb.metaTitle.instruction)}
               - ${limitStrRange(CHAR_COUNTS_PART_B.META_MIN, CHAR_COUNTS_PART_B.META_MAX)}
            
            2. **H1見出し**
               - ${build(pb.h1.rule, false)} ${h1RegionInst} ${extra(pb.h1.instruction)}
               - ${limitStrRange(CHAR_COUNTS_PART_B.H1_MIN, CHAR_COUNTS_PART_B.H1_MAX)}
            
            3. **MVキャッチコピー**
               - メイン: ${build(pb.mvCatch.main, false)} / ${limitStrRange(CHAR_COUNTS_PART_B.MV_MAIN_MIN, CHAR_COUNTS_PART_B.MV_MAIN_MAX)}
               - サブ: ${build(pb.mvCatch.sub, false)} / ${limitStrRange(CHAR_COUNTS_PART_B.MV_SUB_MIN, CHAR_COUNTS_PART_B.MV_SUB_MAX)}
               ${extra(pb.mvCatch.instruction)}
            
            4. **SEOライティング (総合紹介)**
               - H2中見出し: ${build(pb.seoIntro.h2, false)} / ${limitStrRange(CHAR_COUNTS_PART_B.H2_MIN, CHAR_COUNTS_PART_B.H2_MAX)}
               - 本文: ${build(pb.seoIntro.body, true)} / ${limitStrRange(CHAR_COUNTS_PART_B.INTRO_BODY_MIN, CHAR_COUNTS_PART_B.INTRO_BODY_MAX)}
               ${extra(pb.seoIntro.instruction)}
            
            5. **ブログ**
               - H2中見出し: ${build(pb.blog.h2, false)} / ${limitStrRange(CHAR_COUNTS_PART_B.H2_MIN, CHAR_COUNTS_PART_B.H2_MAX)}
               - 本文: ${build(pb.blog.body, true)} / ${limitStrRange(CHAR_COUNTS_PART_B.SMALL_BODY_MIN, CHAR_COUNTS_PART_B.SMALL_BODY_MAX)}
               ${extra(pb.blog.instruction)}

            6. **コラム**
               - H2中見出し: ${build(pb.column.h2, false)} / ${limitStrRange(CHAR_COUNTS_PART_B.H2_MIN, CHAR_COUNTS_PART_B.H2_MAX)}
               - 本文: ${build(pb.column.body, true)} / ${limitStrRange(CHAR_COUNTS_PART_B.SMALL_BODY_MIN, CHAR_COUNTS_PART_B.SMALL_BODY_MAX)}
               ${extra(pb.column.instruction)}

            7. **アクセス**
               - H2中見出し: ${build(pb.access.h2, false)} / ${limitStrRange(CHAR_COUNTS_PART_B.H2_MIN, CHAR_COUNTS_PART_B.H2_MAX)}
               - 本文: ${build(pb.access.body, true)} / ${limitStrRange(CHAR_COUNTS_PART_B.SMALL_BODY_MIN, CHAR_COUNTS_PART_B.SMALL_BODY_MAX)}
               ${extra(pb.access.instruction)}

            8. **SEOクッション導線**
               - H2中見出し: ${build(pb.cushionLink.h2, false)} / ${limitStrRange(CHAR_COUNTS_PART_B.H2_MIN, CHAR_COUNTS_PART_B.H2_MAX)}
               - 本文: ${build(pb.cushionLink.body, true)} / ${limitStrRange(CHAR_COUNTS_PART_B.CUSHION_BODY_MIN, CHAR_COUNTS_PART_B.CUSHION_BODY_MAX)}
               ${extra(pb.cushionLink.instruction)}

            9. **自由項目（${pb.freeEntry.name}）**
               - H2中見出し: ${build(pb.freeEntry.h2, false)} / ${limitStrRange(CHAR_COUNTS_PART_B.H2_MIN, CHAR_COUNTS_PART_B.H2_MAX)}
               - 本文: ${build(pb.freeEntry.body, true)} / ${limitStrRange(CHAR_COUNTS_PART_B.SMALL_BODY_MIN, CHAR_COUNTS_PART_B.SMALL_BODY_MAX)}
               ${extra(pb.freeEntry.instruction)}
          `;
        }
        break;
      
      case 'partA_tags':
        outputSchema = tagsSchema;
        promptInstruction = "【Aパート ブログタグ(全12個)】を執筆してください。出力順序を厳守してください。タグ名(name)は生成しないでください（本文のみ生成）。";
        if (partADetails) {
           const tagConfig = partADetails.blogTags as TagConfig;
           const extra = tagConfig.instruction ? `\n    - **追加指示**: ${tagConfig.instruction}` : "";

           let detailedTagsInstruction = "";
           // Iterate 0 to 11 to build strict instructions for each tag
           for (let i = 0; i < 12; i++) {
              const itemConfig = tagConfig.items[i];
              const isRegion = i === 0;
              const isIndustry = i === 1;
              const isRelated = i >= 2;
              const label = isRegion ? "地域タグ" : isIndustry ? "業種タグ" : `関連タグ${i-1}`;
              
              const body1Rule = buildConstraints(itemConfig.body1, input, undefined, true);
              const body2Rule = buildConstraints(itemConfig.body2, input, undefined, true);

              const body1Inst = itemConfig.body1_instruction ? `\n    - **追加指示**: ${itemConfig.body1_instruction}` : "";
              const body2Inst = itemConfig.body2_instruction ? `\n    - **追加指示**: ${itemConfig.body2_instruction}` : "";

              detailedTagsInstruction += `
              **${i+1}番目: ${label}** (配列インデックス ${i})
              - 本文1: ${body1Rule} / ${limitStrRange(140, 150)}${body1Inst}
              - 本文2: ${!isRelated ? `必ず空文字("")にしてください。` : `${body2Rule} / ${limitStrRange(100, 110)}${body2Inst}`}
              `;
           }

           systemDetails = `
           ### ブログタグ(全12個)の執筆ルール (厳守)
           
           以下の順番で、必ず12個のオブジェクトを含む配列を出力してください。
           **タグ名(name)は含めないでください。**
           
           ${detailedTagsInstruction}

           ${extra}
           `;
        }
        break;

      default:
        throw new Error("Invalid generation target");
    }
  }

  const prompt = `
    あなたはWebサイトの構成作家です。
    ユーザーから提供される基本情報をもとに、Webサイトのコンテンツを執筆します。
    
    ${baseContext}

    ${promptInstruction}

    ${systemDetails}

    JSON形式で出力してください。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: outputSchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    const json = JSON.parse(text);

    // If result wrapper was used (for simple strings)
    if (json.result) return json.result;

    return json;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};

// --- Refinement Function ---
export const refineText = async (text: string, mode: 'shorten' | 'paraphrase' | 'lengthen'): Promise<string> => {
  if (!apiKey) throw new Error("API Key is missing.");
  if (!text) return "";

  let instruction = "";
  if (mode === 'shorten') {
    instruction = "テキストの意味を保ったまま、文字数を減らして簡潔にしてください。情報を圧縮し、無駄な表現を省いてください。";
  } else if (mode === 'paraphrase') {
    instruction = "テキストの意味を保ったまま、別の表現や言い回しを使って書き換えてください。トーン＆マナーを変えずにリライトしてください。";
  } else if (mode === 'lengthen') {
    instruction = "テキストの意味を保ったまま、丁寧に説明や補足を行い、文字数を増やしてください。より具体的で詳細な内容に膨らませてください。";
  }

  const prompt = `
    あなたはWebサイトの構成作家です。
    以下のテキストに対して、指定された修正を行ってください。
    
    **修正前のテキスト**:
    ${text}
    
    **修正指示**:
    ${instruction}
    
    **遵守すべきルール (絶対厳守)**:
    ${PDF_STRICT_RULES}
    ${COMPLIANCE_RULES}
    
    出力形式:
    修正後のテキストのみを出力してください（JSON不要）。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text?.trim() || text;
  } catch (error) {
    console.error("Gemini Refine Error:", error);
    return text;
  }
};
