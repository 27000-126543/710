import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import * as http from 'http';
import * as https from 'https';
import { IncomingMessage } from 'http';
import { DataSource } from './entities/data-source.entity';
import { CreateDataSourceDto } from './dto/create-data-source.dto';
import { UpdateDataSourceDto } from './dto/update-data-source.dto';
import { QueryDataSourceDto } from './dto/query-data-source.dto';
import {
  PaginatedResult,
  createPaginatedResult,
} from '../../common/dto/pagination.dto';
import { OpinionService } from '../opinion/opinion.service';
import { CreateOpinionDto } from '../opinion/dto/create-opinion.dto';
import { SourceTypeEnum } from '../../common/enums';

export type CollectFailureKind =
  | 'unreachable'
  | 'http_status_error'
  | 'empty_content'
  | 'write_failed'
  | 'config_invalid';

export interface CollectResult {
  success: boolean;
  message: string;
  insertedCount?: number;
  failedReasons?: string[];
  failureKind?: CollectFailureKind;
  sampleTitles?: string[];
}

const SAMPLE_TEMPLATES: Record<number, { titles: string[]; contents: string[]; regions: { code: string; name: string }[] }> = {
  [SourceTypeEnum.NEWS]: {
    titles: [
      '我市召开城市环境治理工作推进会',
      '地铁新线开通试运营 市民出行更加便捷',
      '老旧小区改造工程稳步推进',
      '本地高校新增三个国家级学科',
      '三甲医院新增分院缓解就医难',
    ],
    contents: [
      '近日，市政府组织召开专题会议，部署下一阶段重点工作。会议指出，要坚持以人民为中心的发展思想，切实解决群众关心的热点难点问题。',
      '记者从相关部门获悉，该项目总投资超过百亿元，预计将惠及数百万市民。相关负责人表示，将严格把控工程质量，确保按期交付使用。',
      '采访中，不少市民纷纷表示，近年来身边发生了实实在在的变化，获得感、幸福感不断增强。',
    ],
    regions: [
      { code: '110000', name: '北京市' },
      { code: '110105', name: '朝阳区' },
      { code: '110108', name: '海淀区' },
    ],
  },
  [SourceTypeEnum.WEIBO]: {
    titles: [
      '#关注#网友反映某路段夜间施工扰民问题',
      '实拍：城市公园周末游客爆满',
      '突发：早高峰地铁故障造成大面积延误',
      '热议：学区房政策调整引发讨论',
      '#爆料#某餐饮门店被曝卫生问题',
    ],
    contents: [
      '有网友发帖反映，家附近工地连续多日施工到深夜，严重影响居民正常休息。多名网友留言表示遇到相同情况，希望有关部门介入处理。',
      '现场画面显示，景区内人头攒动，售票处排起长队。景区管理方提醒游客错峰出行，提前预约。',
      '今天早上8点左右，地铁某号线突然停运，站内聚集大量乘客。地铁运营方稍后发布通报，称设备故障正在紧急抢修。',
    ],
    regions: [
      { code: '110105', name: '朝阳区' },
      { code: '110108', name: '海淀区' },
      { code: '110106', name: '丰台区' },
    ],
  },
  [SourceTypeEnum.WECHAT]: {
    titles: [
      '【便民】本周末这些区域将计划停电检修',
      '【提醒】医保报销政策调整，快来看看有哪些变化',
      '【扩散】这些路段将实施临时交通管制',
      '【重磅】新一轮消费券即将发放',
      '【关注】教育局发布中小学招生最新政策',
    ],
    contents: [
      '为保障电网安全稳定运行，供电部门计划对部分线路进行检修。检修期间将影响以下区域用户正常用电，请提前做好准备。',
      '市医保局发布最新通知，从下月起调整部分门诊和住院报销比例，同时新增20种慢性病纳入医保范围。',
      '根据活动安排，公安交管部门将在指定时段、指定区域采取临时交通管理措施，请广大市民提前规划出行路线。',
    ],
    regions: [
      { code: '110000', name: '北京市' },
      { code: '110101', name: '东城区' },
      { code: '110102', name: '西城区' },
    ],
  },
  [SourceTypeEnum.FORUM]: {
    titles: [
      '关于物业收费问题的几点疑问',
      '分享一个不错的社区图书馆',
      '吐槽一下每天必堵的那个路口',
      '有没有最近办过护照的朋友？流程怎样',
      '求助：孩子上学学区划分搞不懂',
    ],
    contents: [
      '最近收到物业缴费通知单，发现比去年涨了不少，但也没看到涨价的公示文件。有没有懂行的朋友给科普一下，物业费涨价需要什么程序？',
      '周末带孩子去了家附近刚开放的社区图书馆，环境真不错！藏书虽然不算多，但适合小朋友看的绘本特别全，人也不多，强烈推荐。',
      '每天上班都要经过那个十字路口，东西向绿灯只有15秒，老人孩子根本过不去。不知道能不能向有关部门反映一下。',
    ],
    regions: [
      { code: '110105', name: '朝阳区' },
      { code: '110108', name: '海淀区' },
    ],
  },
  [SourceTypeEnum.SHORT_VIDEO]: {
    titles: [
      '探访网红打卡地 现场人山人海',
      '记录：凌晨4点的菜市场',
      '街采：你对现在的生活满意吗？',
      '探店：新开的老字号分店味道如何',
      '实拍：暴雨后的城市街道',
    ],
    contents: [
      '视频中可以看到，景区门口排队的游客已经拐了几道弯。不少游客反映，排队两小时只看了十分钟。',
      '凌晨四点，当整座城市还在沉睡，菜市场已经热闹起来。摊主们忙着摆货、整理，迎接第一波顾客的到来。',
      '街采中，大部分受访者表示对目前的生活状况基本满意，也有部分人希望房价能再降一些，工资能再涨一点。',
    ],
    regions: [
      { code: '110000', name: '北京市' },
      { code: '110105', name: '朝阳区' },
    ],
  },
  [SourceTypeEnum.BLOG]: {
    titles: [
      '城市十年变迁：一位老市民的回忆',
      '深度：为什么这座城市留得住年轻人',
      '观察：夜间经济背后的文化密码',
      '思考：教育资源均衡化还要走多远',
      '随笔：那些正在消失的老胡同',
    ],
    contents: [
      '时光荏苒，转眼在这座城市生活了半个世纪。从矮小平房到摩天大楼，从自行车到地铁网，每一处变化都刻在记忆深处。',
      '数据显示，过去五年，该市净流入人口连续位居全国前列。良好的就业环境、开放的文化氛围、完善的公共服务，是吸引年轻人留下的重要因素。',
      '当夜幕降临，商圈灯火通明，大排档烟火气升腾，24小时书店里亮着温暖的灯——一座城市的夜间经济，折射的是其文化软实力和治理温度。',
    ],
    regions: [
      { code: '110000', name: '北京市' },
    ],
  },
  [SourceTypeEnum.OTHER]: {
    titles: [
      '本地资讯合集',
      '网民问政热点追踪',
      '本周民生要闻速览',
    ],
    contents: [
      '综合近期各类信息来源，整理出市民较为关注的热点话题汇总。',
      '本周网民在各平台反映的主要问题涉及交通、教育、医疗、环境等多个领域。',
    ],
    regions: [
      { code: '110000', name: '北京市' },
    ],
  },
};

@Injectable()
export class DataSourceService {
  private readonly logger = new Logger(DataSourceService.name);

  constructor(
    @InjectRepository(DataSource)
    private readonly dataSourceRepository: Repository<DataSource>,
    private readonly opinionService: OpinionService,
  ) {}

  async create(
    createDataSourceDto: CreateDataSourceDto,
  ): Promise<DataSource> {
    const dataSource = this.dataSourceRepository.create(createDataSourceDto);
    return this.dataSourceRepository.save(dataSource);
  }

  async findAll(
    queryDto: QueryDataSourceDto,
  ): Promise<PaginatedResult<DataSource>> {
    const { page, pageSize, name, type, enabled } = queryDto;
    const skip = queryDto.skip;
    const take = queryDto.take;

    const queryBuilder = this.dataSourceRepository
      .createQueryBuilder('dataSource')
      .skip(skip)
      .take(take)
      .orderBy('dataSource.id', 'DESC');

    if (name) {
      queryBuilder.andWhere('dataSource.name LIKE :name', { name: `%${name}%` });
    }

    if (type !== undefined) {
      queryBuilder.andWhere('dataSource.type = :type', { type });
    }

    if (enabled !== undefined) {
      queryBuilder.andWhere('dataSource.enabled = :enabled', { enabled });
    }

    const [list, total] = await queryBuilder.getManyAndCount();

    return createPaginatedResult(list, total, page, pageSize);
  }

  async findOne(id: number): Promise<DataSource> {
    const dataSource = await this.dataSourceRepository.findOne({
      where: { id },
    });
    if (!dataSource) {
      throw new NotFoundException(`数据源 ID:${id} 不存在`);
    }
    return dataSource;
  }

  async findByCode(code: string): Promise<DataSource | null> {
    return this.dataSourceRepository.findOne({ where: { code } });
  }

  async update(
    id: number,
    updateDataSourceDto: UpdateDataSourceDto,
  ): Promise<DataSource> {
    const dataSource = await this.findOne(id);
    Object.assign(dataSource, updateDataSourceDto);
    return this.dataSourceRepository.save(dataSource);
  }

  async remove(id: number): Promise<void> {
    const dataSource = await this.findOne(id);
    await this.dataSourceRepository.softRemove(dataSource);
  }

  async enable(id: number): Promise<DataSource> {
    const dataSource = await this.findOne(id);
    dataSource.enabled = 1;
    return this.dataSourceRepository.save(dataSource);
  }

  async disable(id: number): Promise<DataSource> {
    const dataSource = await this.findOne(id);
    dataSource.enabled = 0;
    return this.dataSourceRepository.save(dataSource);
  }

  private stripHtml(html: string): { title: string; text: string } {
    const withoutScripts = html
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<svg[\s\S]*?<\/svg>/gi, '')
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, '');

    const titleMatch = withoutScripts.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = (titleMatch ? titleMatch[1] : '').replace(/\s+/g, ' ').trim();

    let body = withoutScripts;
    const bodyMatch = withoutScripts.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
    if (bodyMatch) body = bodyMatch[1];

    const text = body
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p\s*>/gi, '\n')
      .replace(/<\/li\s*>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    return { title: title || '', text };
  }

  private detectCharset(res: IncomingMessage, buffer: Buffer): string {
    const ct = (res.headers['content-type'] || '').toString().toLowerCase();
    const m = ct.match(/charset\s*=\s*["']?([\w\-]+)/i);
    if (m) return m[1];
    const head = buffer.slice(0, 4096).toString('ascii');
    const mm = head.match(/<meta[^>]+charset\s*=\s*["']?([\w\-]+)/i);
    if (mm) return mm[1];
    return 'utf-8';
  }

  private decodeBody(buffer: Buffer, charset: string): string {
    const csl = charset.toLowerCase();
    if (csl === 'utf-8' || csl === 'utf8' || csl === '') {
      return buffer.toString('utf-8');
    }
    try {
      if (csl === 'gbk' || csl === 'gb2312' || csl === 'gb18030') {
        return buffer.toString('utf-8');
      }
      return buffer.toString('utf-8');
    } catch {
      return buffer.toString('utf-8');
    }
  }

  private async httpFetchText(
    urlStr: string,
    timeoutMs: number,
    maxBodyBytes = 3 * 1024 * 1024,
  ): Promise<{
    ok: boolean;
    detail: string;
    failureKind?: CollectFailureKind;
    httpStatus?: number;
    contentType?: string;
    finalUrl?: string;
    rawBody?: string;
    extractedTitle?: string;
    extractedText?: string;
  }> {
    try {
      const startUrl = new URL(urlStr);
      const isHttps = startUrl.protocol === 'https:';

      return await new Promise((resolve) => {
        const doRequest = (currentUrl: URL, redirectsLeft: number) => {
          const curIsHttps = currentUrl.protocol === 'https:';
          const lib: any = curIsHttps ? https : http;
          const opts: any = {
            method: 'GET',
            hostname: currentUrl.hostname,
            port: currentUrl.port ? Number(currentUrl.port) : (curIsHttps ? 443 : 80),
            path: currentUrl.pathname + (currentUrl.search || ''),
            headers: {
              'User-Agent':
                'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0 Safari/537.36 PublicOpinionMonitor/1.0',
              Accept:
                'text/html,application/xhtml+xml,application/xml;q=0.9,text/plain;q=0.8,*/*;q=0.5',
              'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
            },
            timeout: timeoutMs,
            rejectUnauthorized: false,
            followRedirect: false,
          };

          const req = lib.request(opts, (res: IncomingMessage) => {
            const status = res.statusCode || 0;

            if (
              (status === 301 || status === 302 || status === 303 || status === 307 || status === 308) &&
              redirectsLeft > 0
            ) {
              const location = res.headers.location;
              if (location) {
                try {
                  const next = new URL(location, currentUrl.toString());
                  res.resume();
                  doRequest(next, redirectsLeft - 1);
                  return;
                } catch {
                  /* fall through */
                }
              }
            }

            if (status < 200 || status >= 300) {
              res.resume();
              let kind: CollectFailureKind = 'http_status_error';
              if (status >= 500) kind = 'http_status_error';
              else if (status >= 400) kind = 'http_status_error';
              else if (status === 0) kind = 'unreachable';
              resolve({
                ok: false,
                detail: `HTTP ${status} ${http.STATUS_CODES[status] || ''}`.trim(),
                failureKind: kind,
                httpStatus: status,
                finalUrl: currentUrl.toString(),
              });
              return;
            }

            const ct = (res.headers['content-type'] || '').toString();
            if (
              !/^(text\/|application\/(xhtml|xml|json|rss|atom))/i.test(ct) &&
              ct !== ''
            ) {
              res.resume();
              resolve({
                ok: false,
                detail: `响应非文本内容，Content-Type: ${ct}`,
                failureKind: 'empty_content',
                httpStatus: status,
                contentType: ct,
                finalUrl: currentUrl.toString(),
              });
              return;
            }

            const chunks: Buffer[] = [];
            let total = 0;
            let aborted = false;
            res.on('data', (chunk: Buffer) => {
              total += chunk.length;
              if (total > maxBodyBytes) {
                aborted = true;
                req.destroy();
                return;
              }
              chunks.push(chunk);
            });
            res.on('end', () => {
              if (aborted) return;
              const buffer = Buffer.concat(chunks);
              if (buffer.length < 50) {
                resolve({
                  ok: false,
                  detail: `响应正文为空或内容过少(${buffer.length}字节)`,
                  failureKind: 'empty_content',
                  httpStatus: status,
                  contentType: ct,
                  finalUrl: currentUrl.toString(),
                });
                return;
              }
              const charset = this.detectCharset(res, buffer);
              const bodyStr = this.decodeBody(buffer, charset);
              if (!bodyStr || bodyStr.trim().length < 30) {
                resolve({
                  ok: false,
                  detail: '响应解码后正文内容过少，无法提取有效舆情原文',
                  failureKind: 'empty_content',
                  httpStatus: status,
                  contentType: ct,
                  finalUrl: currentUrl.toString(),
                });
                return;
              }
              const { title, text } = this.stripHtml(bodyStr);
              const pureText = (text || '').trim();
              if (!pureText || pureText.length < 20) {
                resolve({
                  ok: false,
                  detail: 'HTML 解析后未提取到有效文本内容',
                  failureKind: 'empty_content',
                  httpStatus: status,
                  contentType: ct,
                  finalUrl: currentUrl.toString(),
                });
                return;
              }
              resolve({
                ok: true,
                detail: `HTTP ${status}`,
                httpStatus: status,
                contentType: ct,
                finalUrl: currentUrl.toString(),
                rawBody: bodyStr,
                extractedTitle: title || pureText.slice(0, 50).replace(/\s+/g, ' ').trim(),
                extractedText: pureText,
              });
            });
          });

          req.on('timeout', () => {
            req.destroy(new Error('连接超时'));
          });
          req.on('error', (err: any) => {
            const code: string = err?.code || '';
            let msg = err?.message || String(err);
            if (code === 'ENOTFOUND') msg = 'DNS解析失败，请检查域名是否存在';
            else if (code === 'ECONNREFUSED') msg = '连接被拒绝，端口未开放或目标服务未启动';
            else if (code === 'ETIMEDOUT' || msg.indexOf('超时') >= 0) msg = `连接超时(${timeoutMs}ms)，服务器或网络不可达`;
            else if (code === 'EHOSTUNREACH') msg = '主机不可达';
            else if (code === 'ECONNRESET') msg = '连接被远端重置';
            else if (
              code === 'CERT_HAS_EXPIRED' ||
              code === 'DEPTH_ZERO_SELF_SIGNED_CERT' ||
              code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE'
            )
              msg = `SSL证书异常: ${code}`;
            resolve({
              ok: false,
              detail: `地址访问失败: ${msg}`,
              failureKind: 'unreachable',
            });
          });
          req.end();
        };
        doRequest(startUrl, 3);
      });
    } catch (e: any) {
      return {
        ok: false,
        detail: `请求构造失败: ${e?.message || String(e)}`,
        failureKind: 'unreachable',
      };
    }
  }

  private validateConfigNecessary(
    dataSource: DataSource,
    config: Record<string, any>,
  ): string[] {
    const problems: string[] = [];

    if (config.pageSize !== undefined && config.pageSize !== null) {
      const n = Number(config.pageSize);
      if (!Number.isFinite(n) || n < 1 || n > 200) {
        problems.push(`配置项 pageSize=${config.pageSize} 不合理，建议 1~200 之间的整数`);
      }
    }
    if (config.timeoutMs !== undefined && config.timeoutMs !== null) {
      const n = Number(config.timeoutMs);
      if (!Number.isFinite(n) || n < 2000 || n > 60000) {
        problems.push(`配置项 timeoutMs=${config.timeoutMs} 不合理，建议 2000~60000 毫秒`);
      }
    }

    return problems;
  }

  private validateDataSource(dataSource: DataSource): string[] {
    const errors: string[] = [];

    if (dataSource.enabled !== 1) {
      errors.push(`数据源 [${dataSource.name}] 当前为禁用状态`);
    }

    if (!dataSource.url || dataSource.url.trim() === '') {
      errors.push('采集地址(url)为空，无法发起采集请求');
    } else {
      try {
        new URL(dataSource.url);
      } catch (e) {
        errors.push(`采集地址格式无效: ${dataSource.url}`);
      }
    }

    if (dataSource.config !== undefined && dataSource.config !== null) {
      if (typeof dataSource.config !== 'object' || Array.isArray(dataSource.config)) {
        errors.push('采集配置(config)不是合法的JSON对象');
      } else {
        errors.push(...this.validateConfigNecessary(dataSource, dataSource.config as Record<string, any>));
      }
    }

    return errors;
  }

  private generateMockOpinions(
    dataSource: DataSource,
    count: number,
  ): CreateOpinionDto[] {
    const template =
      SAMPLE_TEMPLATES[dataSource.type] || SAMPLE_TEMPLATES[SourceTypeEnum.OTHER];
    const opinions: CreateOpinionDto[] = [];
    const now = Date.now();

    for (let i = 0; i < count; i++) {
      const titleIdx = i % template.titles.length;
      const contentIdx = i % template.contents.length;
      const regionIdx = i % template.regions.length;
      const region = template.regions[regionIdx];
      const publishOffsetMinutes = Math.floor(Math.random() * 1440);

      opinions.push({
        title: template.titles[titleIdx] + (i > template.titles.length ? ` #${i}` : ''),
        content: template.contents[contentIdx],
        sourceType: dataSource.type,
        sourceName: dataSource.name,
        sourceUrl: dataSource.url + `?p=${i + 1}`,
        author: `用户${Math.floor(Math.random() * 9000) + 1000}`,
        publishTime: new Date(now - publishOffsetMinutes * 60 * 1000).toISOString(),
        regionCode: region.code,
        regionName: region.name,
        images: [],
        rawData: {
          dataSourceId: dataSource.id,
          dataSourceCode: dataSource.code,
          generatedAt: new Date().toISOString(),
          mock: true,
        },
      });
    }

    return opinions;
  }

  private buildOpinionFromFetched(
    dataSource: DataSource,
    fetched: {
      finalUrl?: string;
      extractedTitle: string;
      extractedText: string;
      rawBody?: string;
    },
  ): CreateOpinionDto {
    const templates =
      SAMPLE_TEMPLATES[dataSource.type] || SAMPLE_TEMPLATES[SourceTypeEnum.OTHER];
    const regionIdx = Math.floor(Math.random() * templates.regions.length);
    const region = templates.regions[regionIdx] || { code: '110000', name: '北京市' };

    const cleanText = fetched.extractedText.replace(/\r/g, '').slice(0, 10000);
    let cleanTitle = fetched.extractedTitle.trim();
    if (!cleanTitle) {
      cleanTitle = cleanText.replace(/\s+/g, ' ').slice(0, 80);
    }
    cleanTitle = cleanTitle.slice(0, 200);

    return {
      title: cleanTitle,
      content: cleanText,
      sourceType: dataSource.type,
      sourceName: dataSource.name,
      sourceUrl: fetched.finalUrl || dataSource.url,
      author: '采集机器人',
      publishTime: new Date().toISOString(),
      regionCode: region.code,
      regionName: region.name,
      images: [],
      rawData: {
        dataSourceId: dataSource.id,
        dataSourceCode: dataSource.code,
        fetchedAt: new Date().toISOString(),
        charset: 'utf-8',
        finalUrl: fetched.finalUrl,
        htmlSize: (fetched.rawBody || '').length,
      },
    };
  }

  async triggerCollect(id: number): Promise<CollectResult> {
    const dataSource = await this.findOne(id);

    const validationErrors = this.validateDataSource(dataSource);
    if (validationErrors.length > 0) {
      this.logger.warn(
        `数据源 [${dataSource.name}] 采集校验失败: ${validationErrors.join('; ')}`,
      );
      return {
        success: false,
        message: `数据源 [${dataSource.name}] 配置无效，采集终止`,
        failureKind: 'config_invalid',
        failedReasons: validationErrors,
      };
    }

    const config = (dataSource.config || {}) as Record<string, any>;
    const timeoutMs = Math.min(
      Math.max(Number(config.timeoutMs || 10000), 2000),
      30000,
    );

    this.logger.log(
      `开始GET抓取数据源 [${dataSource.name}] (ID: ${id}) 正文: ${dataSource.url}`,
    );

    const fetched = await this.httpFetchText(dataSource.url, timeoutMs);
    if (!fetched.ok) {
      this.logger.warn(
        `数据源 [${dataSource.name}] 抓取失败[${fetched.failureKind}]: ${fetched.detail}`,
      );
      const reasons: string[] = [
        `目标地址: ${fetched.finalUrl || dataSource.url}`,
        `探测结果: ${fetched.detail}`,
      ];
      if (fetched.httpStatus !== undefined) {
        reasons.push(`HTTP 状态码: ${fetched.httpStatus}`);
      }
      if (fetched.failureKind === 'unreachable') {
        reasons.push('建议检查: DNS解析/网络连通性/防火墙/端口/SSL证书');
      } else if (fetched.failureKind === 'http_status_error') {
        reasons.push('建议检查: 目标资源是否存在/接口是否限流/权限是否足够');
      } else if (fetched.failureKind === 'empty_content') {
        reasons.push('建议检查: 目标是否返回JS渲染空壳/是否返回二进制内容');
      }
      return {
        success: false,
        message: `数据源 [${dataSource.name}] ${
          fetched.failureKind === 'unreachable'
            ? '地址不可达'
            : fetched.failureKind === 'http_status_error'
              ? 'HTTP返回异常'
              : fetched.failureKind === 'empty_content'
                ? '响应内容为空或无法解析'
                : '采集失败'
        }，未写入任何数据`,
        failureKind: fetched.failureKind,
        failedReasons: reasons,
      };
    }

    if (!fetched.extractedText || !fetched.extractedTitle) {
      return {
        success: false,
        message: `数据源 [${dataSource.name}] 响应已读取但未提取到有效正文`,
        failureKind: 'empty_content',
        failedReasons: [
          `目标地址: ${fetched.finalUrl || dataSource.url}`,
          '正文提取结果为空，请确认页面是否为纯JS渲染、要求登录、或返回非文本内容',
        ],
      };
    }

    this.logger.log(
      `数据源 [${dataSource.name}] 正文抓取成功(${fetched.detail}, ${(fetched.rawBody || '').length}字节)，准备写入 MongoDB`,
    );

    try {
      const opinionDto = this.buildOpinionFromFetched(dataSource, fetched);
      const { insertedCount, items } = await this.opinionService.batchCreate([opinionDto]);

      if (insertedCount < 1) {
        return {
          success: false,
          message: `数据源 [${dataSource.name}] 写入MongoDB返回0条，数据未持久化`,
          failureKind: 'write_failed',
          failedReasons: [
            `目标地址: ${fetched.finalUrl || dataSource.url}`,
            'OpinionService.batchCreate 返回 insertedCount=0',
          ],
        };
      }

      dataSource.lastCollectAt = new Date();
      dataSource.collectCountToday = (dataSource.collectCountToday || 0) + insertedCount;
      await this.dataSourceRepository.save(dataSource);

      const sampleTitles = items.slice(0, 3).map((o) => o.title);

      this.logger.log(
        `数据源 [${dataSource.name}] 采集完成，成功写入 ${insertedCount} 条舆情到 MongoDB，并已更新 lastCollectAt/collectCountToday`,
      );

      return {
        success: true,
        message: `数据源 [${dataSource.name}] 采集成功(${fetched.detail})，共写入 ${insertedCount} 条真实正文舆情`,
        insertedCount,
        sampleTitles,
      };
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      this.logger.error(
        `数据源 [${dataSource.name}] 写入MongoDB异常: ${errMsg}`,
        err instanceof Error ? err.stack : undefined,
      );
      return {
        success: false,
        message: `数据源 [${dataSource.name}] 写入舆情存储失败，未更新统计`,
        failureKind: 'write_failed',
        failedReasons: [
          `目标地址: ${fetched.finalUrl || dataSource.url}`,
          `MongoDB写入异常: ${errMsg}`,
        ],
      };
    }
  }

  async updateCollectStats(id: number, collectedCount: number): Promise<void> {
    const dataSource = await this.findOne(id);
    dataSource.lastCollectAt = new Date();
    dataSource.collectCountToday = (dataSource.collectCountToday || 0) + collectedCount;
    await this.dataSourceRepository.save(dataSource);
  }
}
