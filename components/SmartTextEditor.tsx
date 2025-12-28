import React, { useMemo, useState } from 'react';
import { AlertTriangle, Lightbulb, ShieldAlert, Ruler, CheckCircle2, Minimize2, RefreshCw, Maximize2, Loader2 } from 'lucide-react';
import { refineText } from '../services/geminiService';

export type CheckMode = 'none' | 'check';

interface SmartTextEditorProps {
  value: string;
  onChange: (val: string) => void;
  multiline?: boolean;
  className?: string;
  rows?: number;
  checkMode?: CheckMode;
  minChars?: number;
  maxChars?: number;
}

// 薬機法・景表法・ルールブック（文体禁止事項）に基づくNGワードリスト
const YAKKI_RULES = [
  // ==========================================
  // 1. 文体・禁止表現（ルールブックより）
  // ==========================================
  { word: "ですね", desc: "禁止表現（同意・共感）。「～でしょう」などに言い換え" },
  { word: "ですよね", desc: "禁止表現（同意・共感）。断定を避ける表現へ" },
  { word: "なのです", desc: "禁止表現（詠嘆・強調）。通常の「～です」等へ" },
  { word: "ますよ", desc: "禁止表現（詠嘆・強調）。通常の「～ます」等へ" },
  { word: "ましょう", desc: "禁止表現（上から目線・指示）。「目指せます」「可能です」等へ" },
  { word: "ください", desc: "禁止表現（命令形に近い）。「お待ちしております」「承っております」等へ" },
  { word: "ことができます", desc: "冗長表現（文字数稼ぎNG）。「できます」「可能です」へ短縮" },
  { word: "ていくことができ", desc: "冗長表現（文字数稼ぎNG）。「ていけます」へ短縮" },
  { word: "させていただきます", desc: "過度な敬語。「いたします」等へ簡潔に" },
  { word: "こちら", desc: "指示語NG。レイアウト変更で矛盾するため具体的名称へ" },
  { word: "そちら", desc: "指示語NG。レイアウト変更で矛盾するため具体的名称へ" },
  { word: "あちら", desc: "指示語NG。レイアウト変更で矛盾するため具体的名称へ" },
  { word: "たり", desc: "「～たり～たり」の反復で使用必須。単独使用は文法NG" },

  // ==========================================
  // 2. 薬機法・景表法・特定NGワード
  // ==========================================
  { word: "HIFU", desc: "使用不可（医療行為）。「高密度焦点式超音波」も不可" },
  { word: "ハイフ", desc: "使用不可（医療行為）。" },
  { word: "予防", desc: "「防ぐ」「保護する」などへ" },
  { word: "治療", desc: "「ケア」「柔らげる」などへ" },
  { word: "治る", desc: "「ケア」「整える」などへ" },
  { word: "治す", desc: "「ケア」「整える」などへ" },
  { word: "完治", desc: "使用不可。「気にならなくなる」などへ" },
  { word: "完全", desc: "効果効能への使用NG（「完全に治る」）。設備（「完全個室」）はOK" },
  { word: "改善", desc: "「整える」「柔らげる」などへ" },
  { word: "解消", desc: "「整える」「柔らげる」などへ" },
  { word: "解決", desc: "「ケア」「整える」などへ" },
  { word: "矯正", desc: "「整える」などへ" },
  { word: "正常化", desc: "「整える」などへ" },
  { word: "療法", desc: "「ケア」などへ" },
  { word: "効く", desc: "「アプローチする」「整える」などへ" },
  { word: "効果", desc: "「実感」「変化」などへ（「効果」の断定はNG）" },
  { word: "副作用", desc: "「身体への負担」などへ" },
  { word: "即効", desc: "「なじみが良い」「すぐに試せる」などへ（時間の明記はNG）" },
  { word: "絶対", desc: "使用不可（確実性の保証は違法）" },
  { word: "必ず", desc: "使用不可（確実性の保証は違法）" },
  { word: "約束", desc: "使用不可（結果の保証は違法）" },
  { word: "100%", desc: "使用不可" },
  { word: "No.1", desc: "客観的調査データがない限り使用不可" },
  { word: "世界一", desc: "客観的調査データがない限り使用不可" },
  { word: "日本一", desc: "客観的調査データがない限り使用不可" },
  { word: "最大", desc: "最大級表現は客観的根拠が必要" },
  { word: "最高", desc: "最大級表現は客観的根拠が必要" },
  { word: "最上", desc: "最大級表現は客観的根拠が必要" },
  { word: "最新", desc: "すぐに古くなるため使用不可（「新導入」などは可）" },
  { word: "最先端", desc: "すぐに古くなるため使用不可" },
  { word: "絶賛", desc: "自社商品への使用NG（自画自賛）。口コミ引用なら可" },
  { word: "絶品", desc: "自社商品への使用NG（自画自賛）。口コミ引用なら可" },
  { word: "親切", desc: "自称NG。「親切だと言われる」等、客観的表現へ" },
  { word: "親身", desc: "自称NG。「親身な対応を心がける」等は可" },
  { word: "おすすめ", desc: "単独使用NG。必ず「理由」を添えること" },
  { word: "安心", desc: "安全性を保証する表現として使うのはNG" },
  { word: "安全", desc: "安全性を保証する表現として使うのはNG" },
  { word: "緩和", desc: "「柔らげる」などへ" },
  { word: "軽減", desc: "「柔らげる」などへ" },
  { word: "浸透", desc: "「角質層まで」の注釈がない場合はNG" },
  { word: "アンチエイジング", desc: "「年齢に応じたケア」「エイジングケア」へ" },
  { word: "若返", desc: "「若々しい印象」「ハリのある」などへ" },
  { word: "再生", desc: "「整える」などへ" },
  { word: "細胞", desc: "「肌」「角質層」などへ" },
  { word: "ホルモン", desc: "「女性のリズム」「身体のバランス」などへ" },
  { word: "新陳代謝", desc: "「肌のリズム」「身体のリズム」などへ" },
  { word: "免疫", desc: "「身体の調子」「コンディション」などへ" },
  { word: "デトックス", desc: "「リフレッシュ」「すっきり」などへ" },
  { word: "毒素", desc: "使用不可。「汚れ」「古い角質」などへ" },
  { word: "老廃物", desc: "「汚れ」「古い角質」などへ" },
  { word: "小顔", desc: "「肌をひきしめる」「整える」などへ" },
  { word: "リフトアップ", desc: "「ハリを与える」「ひきしめる」などへ" },
  { word: "美白", desc: "「日やけによるシミを防ぐ」「明るい肌」など" },
  { word: "ダイエット", desc: "「理想の体を目指す」などへ（単なる減量はNG）" },
  { word: "痩せ", desc: "「スッキリする」「軽やかになる」などへ" },
  { word: "マッサージ", desc: "「トリートメント」「リラクゼーション」などへ" },

  // ==========================================
  // 3. 薬機法：具体的症状名・疾患名（PDF資料より）
  // ==========================================
  // 基本的に疾患名は使用NG。特定の部位や悩みに言い換える必要あり。
  
  // 皮膚・美容系
  { word: "アトピー", desc: "使用不可（疾患名）。「敏感な肌」などへ" },
  { word: "アレルギー", desc: "使用不可（疾患名）。" },
  { word: "化膿", desc: "使用不可。" },
  { word: "かぶれ", desc: "使用不可。" },
  { word: "花粉症", desc: "「季節のムズムズ」「季節の悩み」などへ" },
  { word: "くびれ", desc: "内臓（膵臓など）のくびれ表現はNG。ウエストはOKだが文脈注意" },
  { word: "怪我", desc: "使用不可。" },
  { word: "ケガ", desc: "使用不可。" },
  { word: "毛玉", desc: "動物の毛玉対策も表現注意。" },
  { word: "色素沈着", desc: "使用不可。" },
  { word: "脂性肌", desc: "「テカリが気になる」「ギトギトしやすい」などへ" },
  { word: "湿疹", desc: "使用不可。" },
  { word: "セルライト", desc: "使用不可。" },
  { word: "ただれ", desc: "使用不可。" },
  { word: "たるみ", desc: "「もたつき」「ハリを与える」などへ" },
  { word: "糖化", desc: "使用不可。" },
  { word: "二重あご", desc: "使用不可。" },
  { word: "妊娠線", desc: "使用不可。" },
  { word: "発汗", desc: "使用不可。" },
  { word: "腫れ", desc: "使用不可。" },
  { word: "皮脂分泌", desc: "使用不可。" },
  { word: "敏感肌", desc: "単体使用はNG。「敏感肌用化粧水」等の事実はOK。" },
  { word: "揺らぎ肌", desc: "使用不可。" },
  { word: "あせも", desc: "使用不可。" },
  { word: "膿", desc: "使用不可。" },
  { word: "円形脱毛症", desc: "使用不可。" },
  { word: "肝斑", desc: "使用不可。" },
  { word: "乾燥肌", desc: "文脈によるが「乾燥した肌」は可。" },
  { word: "肌荒れ", desc: "サプリ等で訴求NG。「キメの乱れ」などへ" },
  { word: "日焼け", desc: "サプリ等で防止訴求はNG。" },
  { word: "発疹", desc: "使用不可。" },
  { word: "ニキビ", desc: "化粧品で「防ぐ」は可だが「治る」は不可。" },
  { word: "シミ", desc: "化粧品で「防ぐ」は可だが「消える」は不可。" },

  // 身体不調・痛み系
  { word: "倦怠感", desc: "使用不可。" },
  { word: "頭痛", desc: "「頭の重さ」「ズキズキ」などへ" },
  { word: "生理痛", desc: "使用不可。" },
  { word: "だるさ", desc: "「重さ」などへ" },
  { word: "冷え", desc: "使用不可。" },
  { word: "冷え性", desc: "使用不可。" },
  { word: "貧血", desc: "使用不可。" },
  { word: "不眠", desc: "「休まらない」「夜の悩み」などへ" },
  { word: "むくみ", desc: "使用不可。" },
  { word: "腰痛", desc: "「腰の違和感」「腰まわり」などへ" },
  { word: "肩こり", desc: "「肩のハリ」「肩の違和感」などへ" },
  { word: "痛み", desc: "「違和感」「悩み」などへ（除去の確約はNG）" },
  { word: "疲れ", desc: "「リフレッシュ」「休息」などへ（回復断定はNG）" },
  { word: "疲労回復", desc: "「リフレッシュ」「休息」などへ" },
  { word: "眼精疲労", desc: "使用不可。" },
  { word: "筋肉痛", desc: "使用不可。" },
  { word: "こむら返り", desc: "使用不可。" },
  { word: "坐骨神経痛", desc: "使用不可。" },
  { word: "神経痛", desc: "使用不可。" },
  { word: "寝違え", desc: "使用不可。" },
  { word: "捻挫", desc: "使用不可。" },
  { word: "突き指", desc: "使用不可。" },
  { word: "肉離れ", desc: "使用不可。" },
  { word: "片頭痛", desc: "使用不可。" },
  { word: "めまい", desc: "使用不可。" },

  // 婦人科・ホルモン系
  { word: "更年期障害", desc: "「年齢に応じた悩み」「ゆらぎ」などへ" },
  { word: "不妊", desc: "使用不可。" },
  { word: "閉経", desc: "使用不可。" },
  { word: "過多月経", desc: "使用不可。" },
  { word: "月経困難症", desc: "使用不可。" },
  { word: "月経不順", desc: "使用不可。" },
  { word: "月経前症候群", desc: "使用不可。" },
  { word: "産褥", desc: "使用不可。" },
  { word: "子宮がん", desc: "使用不可。" },
  { word: "子宮筋腫", desc: "使用不可。" },
  { word: "子宮内膜症", desc: "使用不可。" },
  { word: "多嚢胞性卵巣症候群", desc: "使用不可。" },
  { word: "男性不妊", desc: "使用不可。" },
  { word: "つわり", desc: "使用不可。" },
  { word: "乳腺炎", desc: "使用不可。" },
  { word: "不育症", desc: "使用不可。" },
  { word: "避妊", desc: "使用不可。" },
  { word: "ピル", desc: "使用不可。" },

  // 重篤な疾患・その他疾患
  { word: "鬱", desc: "使用不可（疾患名）。" },
  { word: "うつ病", desc: "使用不可（疾患名）。" },
  { word: "癌", desc: "使用不可（疾患名）。" },
  { word: "ガン", desc: "使用不可（疾患名）。" },
  { word: "がん", desc: "使用不可（疾患名）。" },
  { word: "感染症", desc: "使用不可。" },
  { word: "下痢", desc: "「お腹の調子」などへ" },
  { word: "骨折", desc: "使用不可。" },
  { word: "精神疾患", desc: "使用不可。" },
  { word: "糖尿病", desc: "使用不可。" },
  { word: "認知症", desc: "使用不可。" },
  { word: "脳梗塞", desc: "使用不可。" },
  { word: "脳卒中", desc: "使用不可。" },
  { word: "メタボ", desc: "使用不可。" },
  { word: "メタボリック", desc: "使用不可。" },
  { word: "火傷", desc: "使用不可。" },
  { word: "ヤケド", desc: "使用不可。" },
  { word: "悪性リンパ腫", desc: "使用不可。" },
  { word: "ウイルス", desc: "使用不可。" },
  { word: "外傷", desc: "使用不可。" },
  { word: "外反母趾", desc: "使用不可。" },
  { word: "顎関節症", desc: "使用不可。" },
  { word: "カルシウム", desc: "成分名は可だが効果訴求は不可。" },
  { word: "関節炎", desc: "使用不可。" },
  { word: "狂犬病", desc: "使用不可。" },
  { word: "金属アレルギー", desc: "使用不可。" },
  { word: "緊張型頭痛", desc: "使用不可。" },
  { word: "頚椎症", desc: "使用不可。" },
  { word: "腱鞘炎", desc: "使用不可。" },
  { word: "高血圧", desc: "使用不可。" },
  { word: "口内炎", desc: "使用不可。" },
  { word: "五十肩", desc: "使用不可。" },
  { word: "四十肩", desc: "使用不可。" },
  { word: "骨密度", desc: "使用不可。" },
  { word: "コロナ", desc: "使用不可。" },
  { word: "再生医療", desc: "使用不可。" },
  { word: "自己免疫疾患", desc: "使用不可。" },
  { word: "歯周病", desc: "使用不可。" },
  { word: "歯肉炎", desc: "使用不可。" },
  { word: "斜視", desc: "使用不可。" },
  { word: "ジャンパー膝", desc: "使用不可。" },
  { word: "食物アレルギー", desc: "使用不可。" },
  { word: "食欲不振", desc: "使用不可。" },
  { word: "自律神経失調症", desc: "使用不可。" },
  { word: "心疾患", desc: "使用不可。" },
  { word: "睡眠障害", desc: "使用不可。" },
  { word: "スポーツ障害", desc: "使用不可。" },
  { word: "脊柱管狭窄症", desc: "使用不可。" },
  { word: "切迫早産", desc: "使用不可。" },
  { word: "側弯症", desc: "使用不可。" },
  { word: "ヘルニア", desc: "使用不可。" },
  { word: "鼠径ヘルニア", desc: "使用不可。" },
  { word: "脱臼", desc: "使用不可。" },
  { word: "脱毛症", desc: "使用不可。" },
  { word: "多発性硬化症", desc: "使用不可。" },
  { word: "打撲", desc: "使用不可。" },
  { word: "知覚過敏", desc: "使用不可。" },
  { word: "テニス肘", desc: "使用不可。" },
  { word: "透析", desc: "使用不可。" },
  { word: "ドライアイ", desc: "使用不可。" },
  { word: "ドライマウス", desc: "使用不可。" },
  { word: "乳酸菌", desc: "成分名は可だが効果訴求は不可。" },
  { word: "脳血管障害", desc: "使用不可。" },
  { word: "脳出血", desc: "使用不可。" },
  { word: "梅毒", desc: "使用不可。" },
  { word: "パニック障害", desc: "使用不可。" },
  { word: "ばね指", desc: "使用不可。" },
  { word: "飛蚊症", desc: "使用不可。" },
  { word: "不安障害", desc: "使用不可。" },
  { word: "不正咬合", desc: "使用不可。" },
  { word: "不眠症", desc: "使用不可。" },
  { word: "変形性関節症", desc: "使用不可。" },
  { word: "巻き爪", desc: "使用不可。" },
  { word: "むし歯", desc: "使用不可。" },
  { word: "虫歯", desc: "使用不可。" },
  { word: "野球肩", desc: "使用不可。" },
  { word: "野球肘", desc: "使用不可。" },
  { word: "薬剤アレルギー", desc: "使用不可。" },
  { word: "梨状筋症候群", desc: "使用不可。" },
  { word: "流産", desc: "使用不可。" },
  { word: "淋菌感染症", desc: "使用不可。" },
  { word: "老眼", desc: "使用不可。" },
  { word: "ワクチン", desc: "使用不可。" },
  { word: "AGA", desc: "使用不可。" },
  { word: "ED", desc: "使用不可。" },
];

interface AnalysisResult {
  hasRedEnding: boolean;
  hasYellowEnding: boolean;
  complianceHitCount: number;
  segments: {
    text: string;
    style: {
      endingColor?: 'red' | 'yellow';
      complianceRule?: typeof YAKKI_RULES[0];
    }
  }[];
}

const analyzeAll = (text: string): AnalysisResult => {
  if (!text) return { hasRedEnding: false, hasYellowEnding: false, complianceHitCount: 0, segments: [] };

  // 1. Initialize character style array
  const charStyles = new Array(text.length).fill(null).map(() => ({
    endingColor: undefined as 'red' | 'yellow' | undefined,
    complianceRule: undefined as typeof YAKKI_RULES[0] | undefined
  }));

  // 2. Analyze Ending (Sentence Structure)
  const sentenceRegex = /[^。]+([。\n]|$)/g;
  const sentenceItems = [];
  let match;
  while ((match = sentenceRegex.exec(text)) !== null) {
    sentenceItems.push({ text: match[0], start: match.index, end: match.index + match[0].length });
  }
  if (sentenceItems.length === 0 && text.length > 0) {
     sentenceItems.push({ text: text, start: 0, end: text.length });
  }

  const sentencesWithEndings = sentenceItems.map(item => {
    const clean = item.text.replace(/[。、\s\n「」]/g, '');
    const ending = clean.length >= 2 ? clean.slice(-2) : clean;
    return { ...item, ending };
  });

  let runLength = 0;
  let lastEnding = '';
  const runCounts = sentencesWithEndings.map(item => {
    if (item.ending && item.ending === lastEnding) {
      runLength++;
    } else {
      runLength = 1;
      lastEnding = item.ending;
    }
    return runLength;
  });

  let hasRedEnding = false;
  let hasYellowEnding = false;

  sentencesWithEndings.forEach((item, i) => {
    const runCount = runCounts[i];
    let color: 'red' | 'yellow' | undefined;
    
    // Logic: Look ahead to see if this sentence is part of a 3+ run (red) or 2 run (yellow)
    // Actually, we should color all items involved in the run.
    // The previous logic accumulated colors. Let's do that.
    // But since we iterate once, we can just check if runCounts[i] triggers backward coloring.
    // Simpler: iterate runs again.
  });
  
  // Re-apply colors based on run counts properly
  const endingColors = new Array(sentencesWithEndings.length).fill(undefined);
  for (let i = 0; i < sentencesWithEndings.length; i++) {
     const runCount = runCounts[i];
     if (runCount >= 3) {
        hasRedEnding = true;
        for (let j = 0; j < runCount; j++) {
           if (i - j >= 0) endingColors[i - j] = 'red';
        }
     } else if (runCount === 2) {
        hasYellowEnding = true;
        for (let j = 0; j < runCount; j++) {
           if (i - j >= 0 && endingColors[i - j] !== 'red') endingColors[i - j] = 'yellow';
        }
     }
  }

  // Apply ending colors to charStyles
  sentencesWithEndings.forEach((item, i) => {
     const color = endingColors[i];
     if (color) {
        for (let k = item.start; k < item.end; k++) {
           charStyles[k].endingColor = color;
        }
     }
  });

  // 3. Analyze Compliance (NG Words)
  const sortedRules = [...YAKKI_RULES].sort((a, b) => b.word.length - a.word.length);
  const compliancePattern = new RegExp(`(${sortedRules.map(r => r.word).join('|')})`, 'g');
  let compMatch;
  let complianceHitCount = 0;

  while ((compMatch = compliancePattern.exec(text)) !== null) {
      complianceHitCount++;
      const word = compMatch[0];
      const start = compMatch.index;
      const end = start + word.length;
      const rule = YAKKI_RULES.find(r => r.word === word);
      
      for (let k = start; k < end; k++) {
         charStyles[k].complianceRule = rule;
      }
  }

  // 4. Flatten charStyles into segments
  const segments = [];
  if (text.length > 0) {
    let currentStyle = charStyles[0];
    let currentText = text[0];

    for (let i = 1; i < text.length; i++) {
       const style = charStyles[i];
       const isSameStyle = style.endingColor === currentStyle.endingColor && style.complianceRule === currentStyle.complianceRule;
       
       if (isSameStyle) {
          currentText += text[i];
       } else {
          segments.push({ text: currentText, style: currentStyle });
          currentText = text[i];
          currentStyle = style;
       }
    }
    segments.push({ text: currentText, style: currentStyle });
  }

  return { hasRedEnding, hasYellowEnding, complianceHitCount, segments };
};

const SmartTextEditor: React.FC<SmartTextEditorProps> = ({
  value,
  onChange,
  multiline = false,
  className = "",
  rows = 3,
  checkMode = 'none',
  minChars,
  maxChars
}) => {
  const analysis = useMemo(() => checkMode === 'check' ? analyzeAll(value) : null, [value, checkMode]);
  const [isRefining, setIsRefining] = useState<string | null>(null);
  
  const length = value ? value.length : 0;
  const isTooShort = minChars !== undefined && length < minChars;
  const isTooLong = maxChars !== undefined && length > maxChars;
  const isLengthError = isTooShort || isTooLong;

  const handleRefine = async (mode: 'shorten' | 'paraphrase' | 'lengthen') => {
    if (!value) return;
    setIsRefining(mode);
    try {
      const refinedText = await refineText(value, mode);
      if (refinedText) {
        onChange(refinedText);
      }
    } catch (error) {
      console.error("Refine failed", error);
    } finally {
      setIsRefining(null);
    }
  };

  // Editor Input Component
  const editorInput = multiline ? (
    <textarea
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full bg-transparent hover:bg-slate-50 focus:bg-white border border-transparent hover:border-slate-200 focus:border-indigo-300 rounded p-1.5 focus:ring-2 focus:ring-indigo-100 outline-none transition-all resize-y ${className} ${checkMode !== 'none' ? 'bg-white border-slate-200' : ''}`}
      rows={rows}
      disabled={!!isRefining}
    />
  ) : (
    <input
      type="text"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      className={`w-full bg-transparent hover:bg-slate-50 focus:bg-white border border-transparent hover:border-slate-200 focus:border-indigo-300 rounded px-1.5 py-1 focus:ring-2 focus:ring-indigo-100 outline-none transition-all ${className} ${checkMode !== 'none' ? 'bg-white border-slate-200' : ''}`}
      disabled={!!isRefining}
    />
  );

  if (checkMode === 'check' && analysis) {
    const { hasRedEnding, hasYellowEnding, complianceHitCount, segments } = analysis;
    const hasAnyError = isLengthError || hasRedEnding || complianceHitCount > 0;
    const hasWarning = hasYellowEnding;

    return (
      <div className="space-y-4 animate-in fade-in duration-300">
        <div className="space-y-3">
          <div className="flex items-center justify-between mb-1">
             <span className="text-xs font-bold text-slate-500">文章チェック結果</span>
          </div>

          {/* 1. 文字数チェック */}
          {(minChars !== undefined || maxChars !== undefined) && (
            <div className={`flex items-center gap-2 text-xs px-3 py-2 rounded border ${isLengthError ? 'bg-amber-50 text-amber-800 border-amber-200' : 'bg-green-50 text-green-700 border-green-100'}`}>
               <Ruler className={`w-3.5 h-3.5 ${isLengthError ? 'text-amber-600' : 'text-green-600'}`} />
               <span className="font-bold">現在の文字数: {length}文字</span>
               <span className="mx-1 text-slate-400">|</span>
               <span>規定: {minChars || 0}文字以上 〜 {maxChars || '制限なし'}文字以内</span>
               
               {isLengthError && (
                 <span className="ml-auto font-bold text-amber-600 bg-white px-2 py-0.5 rounded border border-amber-100">
                    {isTooShort ? `${minChars! - length}文字不足` : `${length - maxChars!}文字超過`}
                 </span>
               )}
            </div>
          )}

          {/* 2. アラート・警告表示 */}
          {complianceHitCount > 0 && (
             <div className="flex flex-col gap-2 text-sm text-rose-800 bg-rose-50 p-3 rounded border border-rose-200">
                <div className="flex items-start gap-2 font-bold">
                  <ShieldAlert className="w-5 h-5 flex-shrink-0 text-rose-600" />
                  <span>NGワード（薬機法・ルール違反）が {complianceHitCount} 箇所検出されました</span>
                </div>
                <div className="ml-7 text-xs text-rose-700">
                   具体的な疾患名や、効果効能を断定する表現が含まれています。赤字でハイライトされた箇所を確認し、修正してください。
                </div>
             </div>
          )}
          
          {hasRedEnding && (
             <div className="flex flex-col gap-2 text-sm text-red-800 bg-red-50 p-3 rounded border border-red-200">
                <div className="flex items-start gap-2 font-bold">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-600" />
                  <span>文末表現が3回以上連続しています（修正必須）</span>
                </div>
                <div className="ml-7 text-xs text-red-700">
                   同じ文末（「～です」「～ます」等）が続くと稚拙な印象を与えます。背景色が赤くなっている箇所を言い換えてください。
                </div>
             </div>
          )}
          
          {hasYellowEnding && !hasRedEnding && (
             <p className="flex items-center gap-2 text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded border border-amber-100">
               <AlertTriangle className="w-3.5 h-3.5" />
               <span>文末の連続（2回）を検知しました。必須ではありませんが、調整するとより読みやすくなります。</span>
             </p>
          )}

          {/* 3. ハイライト済みテキスト表示 */}
          <div className={`w-full rounded border p-4 bg-white leading-loose text-sm whitespace-pre-wrap ${className} ${hasAnyError ? 'border-indigo-200 ring-4 ring-slate-50' : 'border-green-200 ring-4 ring-green-50'}`}>
            {segments.map((seg, idx) => {
              let classNameStr = "";
              // Background (Ending Check)
              if (seg.style.endingColor === 'red') classNameStr += " bg-red-100";
              else if (seg.style.endingColor === 'yellow') classNameStr += " bg-yellow-100";
              
              // Text Style (Compliance Check - Overrides/Adds)
              if (seg.style.complianceRule) {
                 // Stronger highlight for compliance
                 classNameStr += " text-rose-800 font-bold border-b-2 border-rose-400 bg-rose-50/80 px-0.5 mx-0.5 rounded-sm decoration-rose-500";
              } else if (seg.style.endingColor) {
                 // Styling for just ending check
                 classNameStr += " text-slate-800 px-0.5 mx-0.5 rounded-sm";
                 if (seg.style.endingColor === 'red') classNameStr += " decoration-red-400 underline decoration-wavy";
              }

              if (seg.style.complianceRule) {
                return (
                   <span key={idx} className={`${classNameStr} relative group cursor-help`}>
                     {seg.text}
                     <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 hidden group-hover:block w-48 p-2 bg-slate-800 text-white text-xs rounded shadow-lg z-10 pointer-events-none text-center font-normal">
                       {seg.style.complianceRule.desc}
                     </span>
                   </span>
                );
              }
              
              return <span key={idx} className={classNameStr}>{seg.text}</span>;
            })}
          </div>
          
          {!hasAnyError && !hasWarning && (
             <p className="flex items-center gap-2 text-xs text-emerald-600 bg-emerald-50 px-3 py-2 rounded border border-emerald-100">
               <CheckCircle2 className="w-3.5 h-3.5" />
               <span>問題は見つかりませんでした。</span>
             </p>
          )}

        </div>
        <div className="pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between mb-2">
             <span className="text-xs font-bold text-slate-500">編集して修正（リアルタイム反映）</span>
             {value && (
               <div className="flex gap-2">
                 <button
                   onClick={() => handleRefine('shorten')}
                   disabled={!!isRefining}
                   className="flex items-center gap-1 px-2 py-1 text-[10px] bg-white border border-slate-200 rounded hover:bg-slate-50 text-slate-600 disabled:opacity-50"
                   title="短くする"
                 >
                   {isRefining === 'shorten' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Minimize2 className="w-3 h-3" />}
                   短く
                 </button>
                 <button
                   onClick={() => handleRefine('paraphrase')}
                   disabled={!!isRefining}
                   className="flex items-center gap-1 px-2 py-1 text-[10px] bg-white border border-slate-200 rounded hover:bg-slate-50 text-slate-600 disabled:opacity-50"
                   title="言い換える"
                 >
                   {isRefining === 'paraphrase' ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                   言い換え
                 </button>
                 <button
                   onClick={() => handleRefine('lengthen')}
                   disabled={!!isRefining}
                   className="flex items-center gap-1 px-2 py-1 text-[10px] bg-white border border-slate-200 rounded hover:bg-slate-50 text-slate-600 disabled:opacity-50"
                   title="長くする"
                 >
                   {isRefining === 'lengthen' ? <Loader2 className="w-3 h-3 animate-spin" /> : <Maximize2 className="w-3 h-3" />}
                   長く
                 </button>
               </div>
             )}
          </div>
          {editorInput}
        </div>
      </div>
    );
  }

  // Standard Edit Mode
  return editorInput;
};

export default SmartTextEditor;
