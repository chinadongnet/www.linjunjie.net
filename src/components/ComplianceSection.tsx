import { Globe, Mail, Server, ShieldCheck } from 'lucide-react';
import { COMPLIANCE_PILLARS, SITE_META } from '../data/profile';

interface ComplianceSectionProps {
  t: (text: string) => string;
}

export function ComplianceSection({ t }: ComplianceSectionProps) {
  return (
    <div>
      <header className="section-header">
        <div>
          <h1 className="section-title font-serif">{t('站点合规规范、技术架构与下架声明')}</h1>
          <p className="section-desc">
            {t(
              '公开透明说明 www.linjunjie.net 的非官方独立定位、五项低风险纯文字合规准则、海外纯静态无备案部署架构及版权/勘误响应通道。'
            )}
          </p>
        </div>
        <span className="tag tag-ok">
          <ShieldCheck size={14} /> {t('极低风险纯文字模式')}
        </span>
      </header>

      <section className="notice-banner">
        <ShieldCheck size={20} style={{ flexShrink: 0, color: 'var(--accent)', marginTop: '0.1rem' }} />
        <div>
          <strong>{t('核心定位声明：')}</strong>
          {t(SITE_META.mandatoryDisclaimer)}
        </div>
      </section>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', marginBottom: '1.5rem' }}>
        {COMPLIANCE_PILLARS.map((pillar) => (
          <section key={pillar.no} className="panel">
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem', marginBottom: '0.45rem' }}>
              <span className="tag tag-accent font-mono">RULE {pillar.no}</span>
              <h2 className="font-serif" style={{ margin: 0, fontSize: '1.15rem' }}>
                {t(pillar.title)}
              </h2>
              <span className="tag tag-ok">{t(pillar.policy)}</span>
            </div>
            <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.2rem', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
              {pillar.details.map((line) => (
                <li key={line} style={{ marginBottom: '0.3rem' }}>
                  {t(line)}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="grid-2">
        <section className="panel">
          <h2 className="panel-title font-serif">
            <Server size={18} style={{ color: 'var(--accent)' }} />
            {t('海外静态架构与工程防线')}
          </h2>
          <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
            <li style={{ marginBottom: '0.4rem' }}>
              <strong>{t('海外静态托管')}：</strong>
              {t('全站为纯静态 HTML/CSS/JS 构建产物，部署于中国大陆以外的全球 CDN 边缘节点，无需大陆服务器与 ICP 备案。')}
            </li>
            <li style={{ marginBottom: '0.4rem' }}>
              <strong>{t('浏览器级内容安全策略（CSP）')}：</strong>
              {t('通过 HTTP 响应头强制禁用第三方音视频加载（media-src none）、第三方内嵌框架（frame-src none）、表单提交（form-action none）及外部联网追踪（connect-src none）。')}
            </li>
            <li style={{ marginBottom: '0.4rem' }}>
              <strong>{t('构建期自动化合规门禁')}：</strong>
              {t('每次打包自动执行合规扫描脚本，校验零盗版网盘域名、零外部图片/音视频嵌入标签、零官方混淆标识及简讯摘要字数上限。')}
            </li>
            <li>
              <strong>{t('零隐私追踪')}：</strong>
              {t('不植入任何第三方统计代码、广告联盟脚本或跨站 Cookie。')}
            </li>
          </ul>
        </section>

        <section className="panel">
          <h2 className="panel-title font-serif">
            <Mail size={18} style={{ color: 'var(--accent)' }} />
            {t('侵权通知、下架处理与事实勘误')}
          </h2>
          <p style={{ margin: '0 0 0.7rem', fontSize: '0.87rem', color: 'var(--ink-secondary)' }}>
            {t(
              '本站所有信息均整理自公开可查的唱片发行目录、颁奖礼名录及权威媒体公开记录。如权利人或相关方认为本站任意文字表述存在侵权、混淆或事实偏差，请随时通过下列邮箱联系处理：'
            )}
          </p>
          <div
            style={{
              padding: '0.85rem 1rem',
              borderRadius: '8px',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg-subtle)',
              marginBottom: '0.75rem'
            }}
          >
            <div style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>{t('侵权通知与勘误专用邮箱')}</div>
            <a
              href={`mailto:${SITE_META.takedownEmail}?subject=${encodeURIComponent('[linjunjie.net] 侵权下架/事实勘误通知')}`}
              className="font-mono"
              style={{ fontSize: '1.05rem', fontWeight: 700 }}
            >
              {SITE_META.takedownEmail}
            </a>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            <Globe size={14} />
            <span>{t('核实后将在 48 小时内及时修订或删除相关条目。注：本站合规原则基于通用公开法务常识整理，不构成正式法律意见。')}</span>
          </div>
        </section>
      </div>
    </div>
  );
}
