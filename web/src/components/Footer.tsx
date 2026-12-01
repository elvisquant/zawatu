import { Link, useLocation } from 'react-router'
import { SITE } from '../content/site'
import type { Lang } from '../content/types'
import { localePath, pagePath, useLang, useT } from '../i18n/lang'
import { FeatherIcon } from './FeatherIcon'
import { Logo } from './Logo'
import { L, cx } from './ui'

const LANGUAGES: [Lang, string][] = [
  ['en', 'English'],
  ['fr', 'Français'],
]

export function Footer() {
  const t = useT()
  const lang = useLang()
  const { pathname } = useLocation()
  const page = pagePath(pathname)
  const external = { target: '_blank', rel: 'noopener noreferrer' } as const

  return (
    <footer className="site-footer">
      <span className="site-footer__glow" aria-hidden="true" />
      <div className="container">
        <div className="site-footer__top">
          <div className="site-footer__brand">
            <Logo height={26} />
            <p>{t.footer.tagline}</p>
            <ul className="site-footer__social" aria-label={t.footer.social}>
              <li>
                <a href={`mailto:${SITE.email}`} aria-label={t.footer.email}>
                  <FeatherIcon name="mail" size={18} />
                </a>
              </li>
              <li>
                <a href={SITE.whatsappUrl} aria-label="WhatsApp" {...external}>
                  <FeatherIcon name="message-circle" size={18} />
                </a>
              </li>
              <li>
                <a href={SITE.linkedin} aria-label="LinkedIn" {...external}>
                  <FeatherIcon name="linkedin" size={18} />
                </a>
              </li>
              <li>
                <a href={SITE.facebook} aria-label="Facebook" {...external}>
                  <FeatherIcon name="facebook" size={18} />
                </a>
              </li>
            </ul>
          </div>

          <nav className="site-footer__cols" aria-label="Footer">
            <div>
              <h2 className="site-footer__heading">{t.footer.practice}</h2>
              <ul>
                {t.services.map((s) => (
                  <li key={s.slug}>
                    <L to={`services/${s.slug}/`}>{s.title}</L>
                  </li>
                ))}
                <li>
                  <L to="consultation/">{t.review.title}</L>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="site-footer__heading">{t.footer.library}</h2>
              <ul>
                {t.nav.zafMenu.items.map((item) => (
                  <li key={item.to}>
                    <L to={item.to}>{item.title}</L>
                  </li>
                ))}
                <li>
                  <L to="zaf/changelog/">{t.zaf.releaseHistory}</L>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="site-footer__heading">{t.footer.company}</h2>
              <ul>
                <li>
                  <L to="about/">{t.nav.about}</L>
                </li>
                <li>
                  <L to="approach/">{t.nav.approach}</L>
                </li>
                <li>
                  <L to="blog/">{t.nav.journal}</L>
                </li>
                <li>
                  <L to="contact/">{t.nav.contact}</L>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <ul className="site-footer__contact">
          <li>
            <a href={`mailto:${SITE.email}`} className="footer-card">
              <span className="footer-card__icon">
                <FeatherIcon name="mail" size={18} />
              </span>
              <span>
                <span className="footer-card__label">{t.footer.email}</span>
                <span className="footer-card__value">{SITE.email}</span>
              </span>
              <FeatherIcon name="arrow-up-right" size={16} className="footer-card__go" />
            </a>
          </li>
          <li>
            <a href={SITE.whatsappUrl} className="footer-card" {...external}>
              <span className="footer-card__icon">
                <FeatherIcon name="message-circle" size={18} />
              </span>
              <span>
                <span className="footer-card__label">WhatsApp</span>
                <span className="footer-card__value">{SITE.whatsappDisplay}</span>
              </span>
              <FeatherIcon name="arrow-up-right" size={16} className="footer-card__go" />
            </a>
          </li>
          <li>
            <div className="footer-card">
              <span className="footer-card__icon">
                <FeatherIcon name="map-pin" size={18} />
              </span>
              <span>
                <span className="footer-card__label">{t.footer.office}</span>
                <span className="footer-card__value">
                  {SITE.address.building} · {SITE.address.floor}, {SITE.address.country}
                </span>
              </span>
            </div>
          </li>
        </ul>

        <div className="site-footer__bottom">
          <p className="site-footer__rights">
            {t.footer.rights}
            <span aria-hidden="true">·</span>
            <L to="transparency/">{t.footer.privacy}</L>
          </p>
          <nav className="locale" aria-label={t.footer.language}>
            <FeatherIcon name="globe" size={16} />
            {LANGUAGES.map(([code, name]) => (
              <Link
                key={code}
                to={localePath(code, page)}
                hrefLang={code}
                lang={code}
                className={cx('locale__link', lang === code && 'is-active')}
                aria-current={lang === code ? 'true' : undefined}
              >
                {name}
              </Link>
            ))}
          </nav>
          <button type="button" className="to-top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            {t.common.backToTop}
            <FeatherIcon name="arrow-up" size={16} />
          </button>
        </div>
      </div>
      <div className="site-footer__mark" aria-hidden="true">
        <Logo height={240} />
      </div>
    </footer>
  )
}
