import { Injectable, Logger } from '@nestjs/common';
import { SentimentEnum } from '../../common/enums';
import { AnalyzeTextDto, AnalyzeOptionsDto } from './dto/analyze-text.dto';
import { BatchAnalyzeDto } from './dto/batch-analyze.dto';

interface AnalyzeResult {
  sentiment: SentimentEnum;
  sentimentScore: number;
  keywords: string[];
  entities: string[];
  summary: string;
}

interface BatchAnalyzeResultItem {
  id: string;
  result: AnalyzeResult;
}

const STOP_WORDS = new Set([
  '的', '了', '在', '是', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也',
  '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这', '那', '他',
  '她', '它', '们', '这个', '那个', '什么', '怎么', '为什么', '可以', '可能', '应该', '如果',
  '因为', '所以', '但是', '而且', '或者', '虽然', '然而', '以及', '还是', '已经', '正在',
  '将', '被', '把', '让', '使', '从', '向', '对', '与', '及', '等', '把', '被', '让',
  'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'can', 'shall', 'of', 'in', 'on', 'at',
  'to', 'for', 'with', 'by', 'from', 'and', 'or', 'but', 'so', 'if',
]);

const POSITIVE_WORDS = new Map<string, number>([
  ['好', 2], ['优秀', 3], ['棒', 2], ['赞', 2], ['喜欢', 2], ['满意', 2],
  ['支持', 2], ['感谢', 2], ['开心', 2], ['高兴', 2], ['成功', 3],
  ['进步', 2], ['改善', 2], ['解决', 2], ['积极', 2], ['正面', 2],
  ['excellent', 3], ['good', 2], ['great', 2], ['wonderful', 3],
  ['amazing', 3], ['love', 3], ['like', 2], ['happy', 2], ['positive', 2],
]);

const NEGATIVE_WORDS = new Map<string, number>([
  ['坏', -2], ['差', -2], ['糟糕', -3], ['讨厌', -2], ['不满', -2],
  ['反对', -2], ['投诉', -2], ['愤怒', -3], ['失望', -2], ['失败', -3],
  ['问题', -1], ['隐患', -2], ['风险', -2], ['事故', -3], ['污染', -2],
  ['疫情', -2], ['危机', -3], ['纠纷', -2], ['违规', -2], ['违法', -3],
  ['bad', -2], ['poor', -2], ['terrible', -3], ['hate', -3],
  ['dislike', -2], ['angry', -3], ['negative', -2], ['disappointed', -2],
]);

const ENTITY_PATTERNS = [
  { regex: /[\u4e00-\u9fa5]{2,4}(省|市|区|县|镇|乡|街道|村)/g, type: 'region' },
  { regex: /[\u4e00-\u9fa5]{2,}(公司|集团|企业|工厂|学校|医院|政府|局|处|科|办|中心|所|院)/g, type: 'org' },
  { regex: /[\u4e00-\u9fa5]{2,3}(书记|市长|县长|区长|镇长|局长|处长|科长|主任|院长|校长|总经理|董事长|CEO)/g, type: 'person' },
  { regex: /\d{4}[-/]\d{1,2}[-/]\d{1,2}/g, type: 'date' },
  { regex: /\d{1,3}(?:\.\d{1,3}){3}/g, type: 'ip' },
  { regex: /1[3-9]\d{9}/g, type: 'phone' },
];

@Injectable()
export class SemanticService {
  private readonly logger = new Logger(SemanticService.name);

  extractKeywords(text: string): string[] {
    const words: string[] = [];

    const chinesePattern = /[\u4e00-\u9fa5]{2,}/g;
    const englishPattern = /[a-zA-Z]{2,}/g;

    const chineseMatches = text.match(chinesePattern) || [];
    const englishMatches = text.match(englishPattern) || [];

    words.push(...chineseMatches, ...englishMatches);

    const wordFreq = new Map<string, number>();
    words.forEach((word) => {
      const lowerWord = word.toLowerCase();
      if (!STOP_WORDS.has(lowerWord)) {
        wordFreq.set(lowerWord, (wordFreq.get(lowerWord) || 0) + 1);
      }
    });

    const scoredWords: { word: string; score: number }[] = [];
    wordFreq.forEach((freq, word) => {
      const lengthBonus = word.length >= 3 ? 1.5 : 1;
      const posBonus = POSITIVE_WORDS.has(word) ? 2 : 1;
      const negBonus = NEGATIVE_WORDS.has(word) ? 2 : 1;
      const score = freq * lengthBonus * Math.max(posBonus, negBonus);
      scoredWords.push({ word, score });
    });

    scoredWords.sort((a, b) => b.score - a.score);
    return scoredWords.slice(0, 10).map((item) => item.word);
  }

  calcSentimentScore(text: string): number {
    let score = 0;
    let matchCount = 0;

    const lowerText = text.toLowerCase();

    POSITIVE_WORDS.forEach((weight, word) => {
      const regex = new RegExp(word, 'gi');
      const matches = lowerText.match(regex);
      if (matches) {
        score += weight * matches.length;
        matchCount += matches.length;
      }
    });

    NEGATIVE_WORDS.forEach((weight, word) => {
      const regex = new RegExp(word, 'gi');
      const matches = lowerText.match(regex);
      if (matches) {
        score += weight * matches.length;
        matchCount += matches.length;
      }
    });

    if (matchCount === 0) {
      return 0;
    }

    const normalizedScore = score / (matchCount * 3);
    return Math.max(-1, Math.min(1, normalizedScore));
  }

  private extractEntities(text: string): string[] {
    const entities: string[] = [];
    const seen = new Set<string>();

    ENTITY_PATTERNS.forEach(({ regex }) => {
      const matches = text.match(regex) || [];
      matches.forEach((match) => {
        if (!seen.has(match)) {
          seen.add(match);
          entities.push(match);
        }
      });
    });

    return entities.slice(0, 10);
  }

  generateSummary(text: string, maxLen: number = 200): string {
    if (text.length <= maxLen) {
      return text;
    }

    const sentenceEndPattern = /[。！？.!?\n]/;
    const sentences = text.split(sentenceEndPattern).filter((s) => s.trim().length > 0);

    if (sentences.length === 0) {
      return text.slice(0, maxLen);
    }

    const keywords = this.extractKeywords(text);
    const keywordSet = new Set(keywords.slice(0, 5));

    const scoredSentences = sentences.map((sentence, index) => {
      let score = 0;
      if (index === 0) score += 3;
      if (index <= 2) score += 1;

      const lowerSentence = sentence.toLowerCase();
      keywordSet.forEach((keyword) => {
        if (lowerSentence.includes(keyword)) {
          score += 2;
        }
      });

      const posMatches = [...lowerSentence.matchAll(/[。，,、；;：:（）()《》""''\s]/g)].length;
      score += Math.min(posMatches, 3) * 0.5;

      return { sentence: sentence.trim(), score, index };
    });

    scoredSentences.sort((a, b) => b.score - a.score);

    const topSentences = scoredSentences.slice(0, 3);
    topSentences.sort((a, b) => a.index - b.index);

    let summary = topSentences.map((s) => s.sentence).join('。');
    if (!summary.endsWith('。')) {
      summary += '。';
    }

    if (summary.length > maxLen) {
      summary = summary.slice(0, maxLen - 1) + '…';
    }

    return summary;
  }

  analyzeText(text: string, options?: AnalyzeOptionsDto): AnalyzeResult {
    const opts: AnalyzeOptionsDto = {
      needKeywords: true,
      needEntities: true,
      needSummary: true,
      needSentiment: true,
      ...options,
    };

    let sentimentScore = 0;
    let sentiment = SentimentEnum.NEUTRAL;
    let keywords: string[] = [];
    let entities: string[] = [];
    let summary = '';

    if (opts.needSentiment) {
      sentimentScore = this.calcSentimentScore(text);
      if (sentimentScore > 0.1) {
        sentiment = SentimentEnum.POSITIVE;
      } else if (sentimentScore < -0.1) {
        sentiment = SentimentEnum.NEGATIVE;
      }
    }

    if (opts.needKeywords) {
      keywords = this.extractKeywords(text);
    }

    if (opts.needEntities) {
      entities = this.extractEntities(text);
    }

    if (opts.needSummary) {
      summary = this.generateSummary(text);
    }

    return {
      sentiment,
      sentimentScore,
      keywords,
      entities,
      summary,
    };
  }

  batchAnalyze(batchDto: BatchAnalyzeDto): BatchAnalyzeResultItem[] {
    return batchDto.items.map((item) => ({
      id: item.id,
      result: this.analyzeText(item.text),
    }));
  }
}
