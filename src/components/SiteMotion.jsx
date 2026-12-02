import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import './SiteMotion.css'

const consultaMovimentoReduzido = '(prefers-reduced-motion: reduce)'

function observarPreferenciaDeMovimento(atualizar) {
  const preferencia = window.matchMedia(consultaMovimentoReduzido)
  preferencia.addEventListener('change', atualizar)
  return () => preferencia.removeEventListener('change', atualizar)
}

function prefereMovimentoReduzido() {
  return window.matchMedia(consultaMovimentoReduzido).matches
}

function preferenciaInicialNoServidor() {
  return true
}

/** Barra discreta de leitura. Atualiza somente o estilo da barra, sem
 * provocar novos renders da pagina inteira a cada rolagem. */
function SiteMotion() {
  const barraRef = useRef(null)

  useEffect(() => {
    const barra = barraRef.current
    if (!barra) return undefined

    let frame = null

    function atualizar() {
      frame = null
      const documento = document.documentElement
      const percurso = Math.max(0, documento.scrollHeight - window.innerHeight)
      const progresso = percurso > 0
        ? Math.min(1, Math.max(0, window.scrollY / percurso))
        : 0
      barra.style.transform = `scaleX(${progresso})`
    }

    function agendar() {
      if (frame !== null) return
      frame = window.requestAnimationFrame(atualizar)
    }

    atualizar()
    window.addEventListener('scroll', agendar, { passive: true })
    window.addEventListener('resize', agendar)

    return () => {
      window.removeEventListener('scroll', agendar)
      window.removeEventListener('resize', agendar)
      if (frame !== null) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className="site-motion-progress" aria-hidden="true">
      <span ref={barraRef} className="site-motion-progress-fill" />
    </div>
  )
}

/** Contador ativado uma vez, quando o indicador aparece na tela.
 * O valor final fica disponivel imediatamente a leitores de tela. */
export function AnimatedCounter({ value }) {
  const numeroFinal = Number.isFinite(Number(value))
    ? Math.max(0, Math.round(Number(value)))
    : 0
  const movimentoReduzido = useSyncExternalStore(
    observarPreferenciaDeMovimento,
    prefereMovimentoReduzido,
    preferenciaInicialNoServidor,
  )
  const podeAnimar = !movimentoReduzido && numeroFinal > 0 && typeof IntersectionObserver !== 'undefined'

  return (
    <span className="site-animated-counter">
      {podeAnimar
        ? <ContagemAnimada key={numeroFinal} numeroFinal={numeroFinal} />
        : <span aria-hidden="true">{numeroFinal}</span>}
      <span className="site-motion-sr-only">{numeroFinal}</span>
    </span>
  )
}

function ContagemAnimada({ numeroFinal }) {
  const [mostrado, setMostrado] = useState(0)
  const alvoRef = useRef(null)

  useEffect(() => {
    const alvo = alvoRef.current
    if (!alvo) return undefined

    let frame = null
    let inicio = null
    let iniciado = false

    function animar(instante) {
      if (inicio === null) inicio = instante
      const fracao = Math.min(1, (instante - inicio) / 1100)
      const suavizada = 1 - (1 - fracao) ** 3
      setMostrado(Math.round(numeroFinal * suavizada))

      if (fracao < 1) {
        frame = window.requestAnimationFrame(animar)
      } else {
        frame = null
      }
    }

    const observador = new IntersectionObserver((entradas) => {
      if (iniciado || !entradas.some((entrada) => entrada.isIntersecting)) return
      iniciado = true
      observador.disconnect()
      frame = window.requestAnimationFrame(animar)
    }, { threshold: 0.25 })

    observador.observe(alvo)

    return () => {
      observador.disconnect()
      if (frame !== null) window.cancelAnimationFrame(frame)
    }
  }, [numeroFinal])

  return <span ref={alvoRef} aria-hidden="true">{mostrado}</span>
}

export default SiteMotion
