// Logo önizleme sayfası — beğenirsen sisteme entegre ederiz
export default function LogoPreview() {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center gap-16 p-8">
      <h1 className="text-2xl font-bold text-gray-700">AutoStock Cloud — Logo Önizleme</h1>

      {/* Koyu arka plan üzerinde */}
      <div className="flex gap-12 items-center">
        <div className="bg-[#0f172a] rounded-2xl p-10 flex flex-col items-center gap-4">
          <AutoStockLogo size={80} />
          <span className="text-white/40 text-xs">Koyu arka plan</span>
        </div>
        <div className="bg-white rounded-2xl p-10 shadow-lg flex flex-col items-center gap-4">
          <AutoStockLogo size={80} />
          <span className="text-gray-400 text-xs">Beyaz arka plan</span>
        </div>
        <div className="bg-blue-600 rounded-2xl p-10 flex flex-col items-center gap-4">
          <AutoStockLogoWhite size={80} />
          <span className="text-blue-200 text-xs">Mavi arka plan</span>
        </div>
      </div>

      {/* Farklı boyutlar */}
      <div className="bg-white rounded-2xl p-8 shadow-lg flex items-end gap-8">
        {[24, 36, 48, 64, 96].map(s => (
          <div key={s} className="flex flex-col items-center gap-2">
            <AutoStockLogo size={s} />
            <span className="text-xs text-gray-400">{s}px</span>
          </div>
        ))}
      </div>

      {/* Yatay versiyon */}
      <div className="bg-white rounded-2xl p-8 shadow-lg flex flex-col gap-6 items-center">
        <p className="text-sm text-gray-400 font-medium">Yatay versiyon</p>
        <AutoStockLogoHorizontal />
      </div>
    </div>
  );
}

// Ana logo — ikon
export function AutoStockLogo({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="grad1" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>
        <linearGradient id="grad2" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>

      {/* Arka plan yuvarlak kare */}
      <rect width="48" height="48" rx="12" fill="url(#grad1)" />

      {/* Araç gövdesi */}
      <path
        d="M8 28 L10 22 L14 18 L34 18 L38 22 L40 28 L40 33 L8 33 Z"
        fill="white"
        opacity="0.95"
      />

      {/* Araç üstü / kabin */}
      <path
        d="M15 18 L17 13 L31 13 L33 18 Z"
        fill="white"
        opacity="0.7"
      />

      {/* Sol tekerlek */}
      <circle cx="15" cy="33" r="4.5" fill="url(#grad2)" />
      <circle cx="15" cy="33" r="2" fill="white" opacity="0.9" />

      {/* Sağ tekerlek */}
      <circle cx="33" cy="33" r="4.5" fill="url(#grad2)" />
      <circle cx="33" cy="33" r="2" fill="white" opacity="0.9" />

      {/* Ön cam */}
      <path
        d="M18 18 L19.5 14 L28.5 14 L30 18 Z"
        fill="url(#grad1)"
        opacity="0.6"
      />

      {/* Grafik çizgi — "stock" sembolü */}
      <polyline
        points="10,10 14,7 18,9 22,5 26,8"
        stroke="white"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.9"
      />
      <circle cx="26" cy="8" r="1.5" fill="white" opacity="0.9" />
    </svg>
  );
}

// Beyaz versiyon (koyu arka plan için)
export function AutoStockLogoWhite({ size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="48" height="48" rx="12" fill="white" opacity="0.15" />
      <path d="M8 28 L10 22 L14 18 L34 18 L38 22 L40 28 L40 33 L8 33 Z" fill="white" opacity="0.95" />
      <path d="M15 18 L17 13 L31 13 L33 18 Z" fill="white" opacity="0.7" />
      <circle cx="15" cy="33" r="4.5" fill="white" opacity="0.3" />
      <circle cx="15" cy="33" r="2" fill="white" opacity="0.9" />
      <circle cx="33" cy="33" r="4.5" fill="white" opacity="0.3" />
      <circle cx="33" cy="33" r="2" fill="white" opacity="0.9" />
      <path d="M18 18 L19.5 14 L28.5 14 L30 18 Z" fill="white" opacity="0.4" />
      <polyline points="10,10 14,7 18,9 22,5 26,8" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
      <circle cx="26" cy="8" r="1.5" fill="white" opacity="0.9" />
    </svg>
  );
}

// Yatay logo (ikon + yazı)
export function AutoStockLogoHorizontal({ dark = false }) {
  return (
    <div className="flex items-center gap-3">
      <AutoStockLogo size={44} />
      <div className="flex flex-col leading-none">
        <span style={{
          fontSize: 20,
          fontWeight: 800,
          letterSpacing: '-0.5px',
          background: 'linear-gradient(135deg, #2563eb, #0ea5e9)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>
          AutoStock
        </span>
        <span style={{
          fontSize: 10,
          fontWeight: 500,
          letterSpacing: '2px',
          color: '#94a3b8',
          textTransform: 'uppercase',
          marginTop: 1
        }}>
          Cloud
        </span>
      </div>
    </div>
  );
}
