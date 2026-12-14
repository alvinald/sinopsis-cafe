import Link from "next/link";
import { Logo } from "@/components/logo";

const navLinks = [
  { to: "/", label: "Beranda" },
  { to: "/menu", label: "Menu" },
];

// Footer tiga kolom: brand, navigasi, dan alamat kafe.
export function PublicFooter() {
  return (
    <footer className="bg-stone-900 text-stone-400">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-5 md:grid-cols-4">
          {/* Brand */}
          <div>
            <Logo variant="light" />
            <p className="mt-4 text-sm leading-relaxed text-stone-400">
              Tempat nyaman untuk ngopi, menikmati sajian hangat, dan ditemani
              alunan live musik. Mampir kapan saja, kami buka setiap hari.
            </p>
          </div>

          {/* Link navigasi */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-stone-300">
              Navigasi
            </h3>
            <ul className="space-y-2 text-sm">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    href={link.to}
                    className="text-stone-400 transition-colors hover:text-amber-400"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kontak */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-stone-300">
              Kontak
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href="https://wa.me/62811958426?text=Halo%20Sinopsis%20Coffee"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-amber-500 transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
                  </svg>
                  <span>WhatsApp</span>
                </a>
              </li>
              <li>
                <a
                  href="https://www.tiktok.com/@sinopsis_ttcoffee"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-amber-500 transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                  </svg>
                  <span>@sinopsis_ttcoffee</span>
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com/official.sinopsis"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-amber-500 transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <span>@official.sinopsis</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Alamat kafe */}
          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-widest text-stone-300">
              Kunjungi Kami
            </h3>
            <ul className="space-y-2 text-sm text-stone-400">
              <li>
                <a
                  href="https://maps.app.goo.gl/e4H4bGVUqjY2ohwR6"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 hover:text-amber-500 transition-colors"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5 shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span>Google Maps</span>
                </a>
              </li>
              <li>
                Jl. Mawar Luar No.20, RT.9/RW.12, Lagoa, Kec. Koja Jakarta
                Utara, Indonesia
              </li>
              <li className="pt-1">Setiap Hari: 12.00 – 00.00</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-stone-800 pt-6 text-center text-xs text-stone-600">
          © {new Date().getFullYear()} Sinopsis Coffee. Seluruh hak cipta dilindungi.
        </div>
      </div>
    </footer>
  );
}
