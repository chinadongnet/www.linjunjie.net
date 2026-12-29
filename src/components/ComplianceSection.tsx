import { ExternalLink, GitPullRequest, Globe, MessageSquareWarning, Server, ShieldCheck } from 'lucide-react';
import { COMPLIANCE_PILLARS, SITE_META } from '../data/profile';

interface ComplianceSectionProps {
  t: (text: string) => string;
}

export function ComplianceSection({ t }: ComplianceSectionProps) {
  return (
    <div>
      <header className="section-header">
        <div>
          <h1 className="section-title font-serif">{t('站点合规规范、开源贡献与 GitHub 联系')}</h1>
          <p className="section-desc">
            {t(
              '公开透明说明 www.linjunjie.net 的非官方独立定位、五项低风险纯文字合规准则、海外纯静态部署架构，以及面向所有人的 GitHub 公开贡献与侵权下架通道（无需发送邮件）。'
            )}
          </p>
        </div>
        <span className="tag tag-ok">
          <ShieldCheck size={14} /> {t('极低风险纯文字模式 · GitHub 开源共创')}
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
            {t('海外静态架构与开源 CI 防线')}
          </h2>
          <ul style={{ margin: 0, paddingLeft: '1.15rem', fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
            <li style={{ marginBottom: '0.4rem' }}>
              <strong>{t('海外静态托管')}：</strong>
              {t('全站为纯静态 HTML/CSS/JS 构建产物，部署于中国大陆以外的 Cloudflare 全球边缘节点，无需大陆服务器与 ICP 备案。')}
            </li>
            <li style={{ marginBottom: '0.4rem' }}>
              <strong>{t('浏览器级内容安全策略（CSP）')}：</strong>
              {t('通过 HTTP 响应头强制禁用第三方音视频加载（media-src none）、第三方内嵌框架（frame-src none）与表单提交（form-action none），联网请求（connect-src）仅单源白名单锁定只读 https://api.github.com 用于展示开源仓库实时 Star 数。')}
            </li>
            <li style={{ marginBottom: '0.4rem' }}>
              <strong>{t('受保护的 main 分支与自动化合规门禁')}：</strong>
              {t('任何外部贡献均须通过 GitHub Pull Request 提交，并自动通过 GitHub Actions 合规扫描（零盗版域名、零外部图片/音视频、零官方混淆词及简讯字数上限）后方可合并发布。')}
            </li>
            <li>
              <strong>{t('零隐私追踪')}：</strong>
              {t('不植入任何第三方统计代码、广告联盟脚本或跨站 Cookie。')}
            </li>
          </ul>
        </section>

        <section className="panel">
          <h2 className="panel-title font-serif">
            <GitPullRequest size={18} style={{ color: 'var(--accent)' }} />
            {t('通过 GitHub 联系、公开贡献与侵权下架')}
          </h2>
          <p style={{ margin: '0 0 0.75rem', fontSize: '0.87rem', color: 'var(--ink-secondary)' }}>
            {t(
              '本站完全开源并欢迎任何人通过 GitHub 公开补充客观资料、修正错误或优化交互；权利人或相关方如有版权下架、合规移除或联系需求，同样无需发送邮件，直接通过 GitHub Issue 提交即可：'
            )}
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', marginBottom: '0.85rem' }}>
            <a
              href={SITE_META.githubTakedownUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
              style={{ justifyContent: 'space-between' }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <MessageSquareWarning size={15} />
                {t('提交版权 / 侵权下架与合规移除通知（GitHub Issue）')}
              </span>
              <ExternalLink size={14} />
            </a>
            <a
              href={SITE_META.githubCorrectionUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn"
              style={{ justifyContent: 'space-between' }}
            >
              <span>{t('提交客观资料补充 / 事实勘误 / 建议（GitHub Issue）')}</span>
              <ExternalLink size={14} />
            </a>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              <a
                href={SITE_META.githubRepoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
                style={{ flex: '1 1 180px' }}
              >
                <GitPullRequest size={14} />
                {t('前往 GitHub 仓库 Fork / 提 PR')}
                <ExternalLink size={12} />
              </a>
              <a
                href={SITE_META.githubContributingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-sm"
                style={{ flex: '1 1 160px' }}
              >
                {t('阅读公开贡献指南')}
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.4rem', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
            <Globe size={14} style={{ flexShrink: 0, marginTop: '0.18rem' }} />
            <span>
              {t('合规移除或事实勘误核实后将在 48 小时内修订或删除。注：本站合规原则基于通用公开法务常识整理，不构成正式法律意见。')}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
