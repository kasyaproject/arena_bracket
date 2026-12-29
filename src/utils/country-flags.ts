export interface CountryFlag {
  code: string
  name: string
  svg: string
}

function encodeSvg(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

function hStripes(colors: string[]): string {
  const h = 40 / colors.length
  return encodeSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40">${colors
      .map((c, i) => `<rect y="${i * h}" width="60" height="${h + 0.5}" fill="${c}"/>`)
      .join('')}</svg>`,
  )
}

function vStripes(colors: string[]): string {
  const w = 60 / colors.length
  return encodeSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40">${colors
      .map((c, i) => `<rect x="${i * w}" width="${w + 0.5}" height="40" fill="${c}"/>`)
      .join('')}</svg>`,
  )
}

export const COUNTRY_FLAGS: CountryFlag[] = [
  { code: 'ID', name: 'Indonesia', svg: hStripes(['#ce1126', '#ffffff']) },
  {
    code: 'MY',
    name: 'Malaysia',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#ffffff"/><g fill="#cc0001"><rect y="0" width="60" height="3.2"/><rect y="6.4" width="60" height="3.2"/><rect y="12.8" width="60" height="3.2"/><rect y="19.2" width="60" height="3.2"/><rect y="25.6" width="60" height="3.2"/><rect y="32" width="60" height="3.2"/></g><rect width="30" height="22" fill="#010066"/><circle cx="13" cy="11" r="6" fill="#ffcc00"/><circle cx="15.2" cy="11" r="4.8" fill="#010066"/><circle cx="20.5" cy="11" r="3" fill="#ffcc00"/></svg>',
    ),
  },
  {
    code: 'SG',
    name: 'Singapura',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="20" fill="#ef3340"/><rect y="20" width="60" height="20" fill="#ffffff"/><circle cx="13" cy="10" r="6" fill="#ffffff"/><circle cx="15.5" cy="10" r="5" fill="#ef3340"/><circle cx="20" cy="8" r="1.2" fill="#ffffff"/><circle cx="22.5" cy="10" r="1.2" fill="#ffffff"/><circle cx="20" cy="12" r="1.2" fill="#ffffff"/></svg>',
    ),
  },
  {
    code: 'PH',
    name: 'Filipina',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="20" fill="#0038a8"/><rect y="20" width="60" height="20" fill="#ce1126"/><polygon points="0,0 26,20 0,40" fill="#ffffff"/><circle cx="9.5" cy="20" r="4.2" fill="#fcd116"/></svg>',
    ),
  },
  {
    code: 'TH',
    name: 'Thailand',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#a51931"/><rect y="6.6" width="60" height="26.8" fill="#ffffff"/><rect y="13.3" width="60" height="13.4" fill="#2d2a4a"/></svg>',
    ),
  },
  {
    code: 'VN',
    name: 'Vietnam',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#da251d"/><polygon points="30,9 33,18 42,18 35,23 37,32 30,27 23,32 25,23 18,18 27,18" fill="#ffff00"/></svg>',
    ),
  },
  {
    code: 'JP',
    name: 'Jepang',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#ffffff"/><circle cx="30" cy="20" r="11" fill="#bc002d"/></svg>',
    ),
  },
  {
    code: 'KR',
    name: 'Korea Selatan',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#ffffff"/><path d="M30,10 A10,10 0 0,1 30,30 A5,5 0 0,1 30,20 A5,5 0 0,0 30,10" fill="#cd2e3a"/><path d="M30,30 A10,10 0 0,1 30,10 A5,5 0 0,1 30,20 A5,5 0 0,0 30,30" fill="#0047a0"/></svg>',
    ),
  },
  {
    code: 'CN',
    name: 'Tiongkok',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#de2910"/><polygon points="12,6 13.8,11.5 19.5,11.5 14.9,14.8 16.6,20.3 12,17 7.4,20.3 9.1,14.8 4.5,11.5 10.2,11.5" fill="#ffde00"/></svg>',
    ),
  },
  {
    code: 'TW',
    name: 'Taiwan',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#fe0000"/><rect width="30" height="20" fill="#000095"/><circle cx="15" cy="10" r="5" fill="#ffffff"/></svg>',
    ),
  },
  {
    code: 'IN',
    name: 'India',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="13.4" fill="#ff9933"/><rect y="13.3" width="60" height="13.4" fill="#ffffff"/><rect y="26.6" width="60" height="13.4" fill="#138808"/><circle cx="30" cy="20" r="4.5" fill="none" stroke="#000080" stroke-width="1.5"/></svg>',
    ),
  },
  {
    code: 'AU',
    name: 'Australia',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#00008b"/><rect width="28" height="18" fill="#012169"/><path d="M0,9 H28 M14,0 V18" stroke="#ffffff" stroke-width="4"/><path d="M0,9 H28 M14,0 V18" stroke="#c8102e" stroke-width="2.2"/><circle cx="44" cy="14" r="2.2" fill="#ffffff"/><circle cx="48" cy="24" r="2.2" fill="#ffffff"/><circle cx="40" cy="29" r="2.2" fill="#ffffff"/><circle cx="14" cy="30" r="3" fill="#ffffff"/></svg>',
    ),
  },
  {
    code: 'US',
    name: 'Amerika Serikat',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#ffffff"/><g fill="#b22234"><rect y="0" width="60" height="3.2"/><rect y="6.4" width="60" height="3.2"/><rect y="12.8" width="60" height="3.2"/><rect y="19.2" width="60" height="3.2"/><rect y="25.6" width="60" height="3.2"/><rect y="32" width="60" height="3.2"/><rect y="36.8" width="60" height="3.2"/></g><rect width="26" height="21" fill="#3c3b6e"/></svg>',
    ),
  },
  {
    code: 'GB',
    name: 'Inggris (UK)',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#012169"/><path d="M0,0 L60,40 M60,0 L0,40" stroke="#ffffff" stroke-width="7"/><path d="M0,0 L60,40 M60,0 L0,40" stroke="#c8102e" stroke-width="3"/><path d="M0,20 H60 M30,0 V40" stroke="#ffffff" stroke-width="10"/><path d="M0,20 H60 M30,0 V40" stroke="#c8102e" stroke-width="6"/></svg>',
    ),
  },
  { code: 'DE', name: 'Jerman', svg: hStripes(['#000000', '#dd0000', '#ffce00']) },
  { code: 'FR', name: 'Prancis', svg: vStripes(['#002395', '#ffffff', '#ed2939']) },
  { code: 'NL', name: 'Belanda', svg: hStripes(['#ae1c28', '#ffffff', '#21468b']) },
  { code: 'IT', name: 'Italia', svg: vStripes(['#009246', '#ffffff', '#ce2b37']) },
  {
    code: 'ES',
    name: 'Spanyol',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#aa151b"/><rect y="10" width="60" height="20" fill="#f1bf00"/></svg>',
    ),
  },
  {
    code: 'BR',
    name: 'Brasil',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#009c3b"/><polygon points="30,5 54,20 30,35 6,20" fill="#ffdf00"/><circle cx="30" cy="20" r="8" fill="#002776"/></svg>',
    ),
  },
  { code: 'RU', name: 'Rusia', svg: hStripes(['#ffffff', '#0039a6', '#d52b1e']) },
  { code: 'UA', name: 'Ukraina', svg: hStripes(['#005bbb', '#ffd500']) },
  { code: 'PL', name: 'Polandia', svg: hStripes(['#ffffff', '#dc143c']) },
  {
    code: 'TR',
    name: 'Turki',
    svg: encodeSvg(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 40"><rect width="60" height="40" fill="#e30a17"/><circle cx="24" cy="20" r="9" fill="#ffffff"/><circle cx="26.5" cy="20" r="7.2" fill="#e30a17"/><polygon points="34,20 37.5,21.2 35.5,18.2 35.5,21.8 37.5,18.8" fill="#ffffff"/></svg>',
    ),
  },
]

const FLAG_BY_CODE = new Map(COUNTRY_FLAGS.map((flag) => [flag.code, flag]))

export function isFlagLogo(logoUrl: string | null | undefined): boolean {
  return Boolean(logoUrl && logoUrl.startsWith('flag:'))
}

export function getFlagFromLogo(logoUrl: string | null | undefined): CountryFlag | null {
  if (!logoUrl || !logoUrl.startsWith('flag:')) return null
  const code = logoUrl.slice(5).toUpperCase()
  return FLAG_BY_CODE.get(code) ?? null
}

export function toFlagLogoValue(code: string): string {
  return `flag:${code.toUpperCase()}`
}
