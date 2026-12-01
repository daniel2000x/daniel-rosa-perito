import { useEffect, useRef, useState } from 'react'
import { RadarLink } from './RadarNews'

const links = [
  ['#inicio', 'Início'],
  ['#explorar-pericia', 'Explorar Perícia'],
  ['#como-funciona', 'Como Funciona'],
  ['#sobre', 'Sobre'],
  ['#atuacao', 'Atuação'],
  ['#cobertura', 'Atuação Nacional'],
  ['#noticias', 'Atualizações'],
  ['#contato', 'Contato'],
]
const contato = 'https://wa.me/5579998657281?text=Ol%C3%A1%20Daniel%2C%20entrei%20em%20contato%20atrav%C3%A9s%20do%20seu%20site.'

export default function PremiumHeader() {
  const [aberto, setAberto] = useState(false)
  const toggle = useRef(null)
  const header = useRef(null)
  useEffect(() => {
    if (!aberto) return undefined
    const media = window.matchMedia('(min-width: 1181px)')
    const fecharAoClicarFora = (evento) => {
      if (!header.current?.contains(evento.target)) setAberto(false)
    }
    const fecharAoRedimensionar = () => { if (media.matches) setAberto(false) }
    document.addEventListener('pointerdown', fecharAoClicarFora)
    media.addEventListener('change', fecharAoRedimensionar)
    return () => {
      document.removeEventListener('pointerdown', fecharAoClicarFora)
      media.removeEventListener('change', fecharAoRedimensionar)
    }
  }, [aberto])
  function fechar() { setAberto(false) }
  function lidarTeclado(evento) {
    if (evento.key === 'Escape' && aberto) {
      fechar()
      toggle.current?.focus()
    }
  }
  return (
    <header ref={header} className="header" onKeyDown={lidarTeclado}>
      <div className="container header-content">
        <a href="#inicio" className="logo" onClick={fechar}>
          <div className="logo-icon" aria-hidden="true">DR.</div>
          <div className="logo-text">
            <strong>Daniel Rosa</strong>
            <span>Perito Judicial em TI</span>
          </div>
        </a>
        <button ref={toggle} type="button" className="premium-menu-toggle" aria-expanded={aberto} aria-controls="premium-navigation" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} onClick={() => setAberto(v => !v)}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
            {aberto ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
        <nav id="premium-navigation" className={`menu${aberto ? ' is-open' : ''}`} aria-label="Navegação principal">
          {links.map(([href, label]) => (
            <a href={href} key={href} onClick={() => {
              if (aberto) {
                fechar()
                const alvo = document.getElementById(href.slice(1))
                if (alvo) {
                  alvo.setAttribute('tabindex', '-1')
                  alvo.focus({ preventScroll: true })
                }
              }
            }}>{label}</a>
          ))}
          <div className="premium-mobile-actions">
            <RadarLink />
            <a href={contato} target="_blank" rel="noopener noreferrer" className="button-secondary">WhatsApp</a>
          </div>
        </nav>
        <div className="dr-header-actions">
          <RadarLink />
          <a href={contato} target="_blank" rel="noopener noreferrer" className="button-secondary">Entrar em contato</a>
        </div>

      </div>
    </header>
  )
}
