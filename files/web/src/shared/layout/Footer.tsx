import { Link, NavLink } from 'react-router-dom'
import {
  CONTACT_MANAGER_INFO,
  FOOTER_NAV_LINKS,
  SERVICE_INFORMATION,
  type NavLinkItem,
} from '@/shared/config/navigation'
import BrandLogo from '@/shared/ui/BrandLogo'

function FooterNavItem({ id, to, label, end }: NavLinkItem) {
  return (
    <li>
      <NavLink
        id={`footer-nav-${id}`}
        to={to}
        end={end}
        className={({ isActive }) =>
          `inline-block py-1 text-sm transition-colors no-underline ${
            isActive
              ? 'text-teal-200 font-semibold'
              : 'text-white/75 hover:text-white'
          }`
        }
      >
        {label}
      </NavLink>
    </li>
  )
}

const CURRENT_YEAR = new Date().getFullYear()

function Footer() {
  return (
    <footer className="bg-navy-900 text-white border-t border-navy">
      <div className="lw-container py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 lg:gap-8">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo id="footer-brand-link" theme="dark" />

            <p className="text-body-sm text-white/75 leading-relaxed max-w-sm">
              Platform pelaporan kerusakan infrastruktur dan fasilitas umum yang
              memudahkan masyarakat menyampaikan keluhan lingkungan secara
              digital, tertib, dan terpantau tindak lanjutnya.
            </p>

            <div className="pt-1">
              <Link
                id="footer-cta-panduan"
                to="/panduan"
                className="btn btn-outline-on-dark btn-sm"
              >
                Pelajari Alur Pelaporan
              </Link>
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h2 className="text-eyebrow text-teal-200">Navigasi</h2>
            <nav aria-label="Navigasi Footer">
              <ul className="space-y-1">
                {FOOTER_NAV_LINKS.map((item) => (
                  <FooterNavItem
                    key={item.id}
                    id={item.id}
                    to={item.to}
                    label={item.label}
                    end={item.end}
                  />
                ))}
              </ul>
            </nav>
          </div>

          <div className="md:col-span-4 space-y-5">
            <div className="space-y-2.5">
              <h2 className="text-eyebrow text-teal-200">Layanan &amp; Kontak</h2>
              <dl className="space-y-2.5 text-sm">
                {SERVICE_INFORMATION.slice(0, 2).map((info) => (
                  <div key={info.label}>
                    <dt className="text-xs text-white/55">{info.label}</dt>
                    <dd className="text-white/90">{info.value}</dd>
                  </div>
                ))}
                {CONTACT_MANAGER_INFO.slice(2, 4).map((contact) => (
                  <div key={contact.label}>
                    <dt className="text-xs text-white/55">{contact.label}</dt>
                    <dd className="text-white/90">{contact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>
            &copy; {CURRENT_YEAR}{' '}
            <strong className="text-white font-semibold">LaporWarga</strong>.
            Seluruh hak cipta dilindungi.
          </p>
          <p className="text-center sm:text-right">
            Layanan Pengaduan Infrastruktur &amp; Fasilitas Umum Lingkungan
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
