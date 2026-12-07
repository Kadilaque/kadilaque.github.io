import { useEffect, useRef, useState } from 'react'
import { ARQUIVOS } from '../codigo.js'
import { aoCompilar } from '../motor.js'
import { cortarCodigo, colorir } from '../compila.js'

// Editor de código que se digita sozinho conforme a pessoa rola a página.
export default function Editor({ compilarTudo, aberto, setAberto }) {
  const [vista, setVista] = useState({ atual: 0, chars: 0, prontos: 0 })
  const corpo = useRef(null)

  useEffect(() => aoCompilar((e) => {
    const a = ARQUIVOS[e.atual]
    const chars = cortarCodigo(a.codigo, e.progresso[e.atual]).length
    const prontos = e.progresso.filter((p) => p >= 1).length
    setVista((v) => (v.atual === e.atual && v.chars === chars && v.prontos === prontos ? v : { atual: e.atual, chars, prontos }))
  }), [])

  useEffect(() => { const el = corpo.current; if (el) el.scrollTop = el.scrollHeight }, [vista])

  const arq = ARQUIVOS[vista.atual]
  const texto = arq.codigo.slice(0, vista.chars)
  const linhas = texto.split('\n')
  const completo = vista.chars >= arq.codigo.length
  const tudo = vista.prontos === ARQUIVOS.length

  return (
    <aside className={`editor${aberto ? '' : ' editor-fechado'}`} aria-label="Código do site sendo programado">
      <div className="editor-abas" role="tablist">
        {ARQUIVOS.map((a, i) => (
          <span key={a.id} className={`aba${i === vista.atual ? ' aba-ativa' : ''}${i < vista.prontos || (i <= vista.atual && i !== vista.atual) ? ' aba-pronta' : ''}`}>{a.arquivo}</span>
        ))}
      </div>
      <div className="editor-corpo" ref={corpo} aria-hidden="true">
        {linhas.map((l, i) => (
          <div className="ln" key={i}>
            <span className="ln-n">{i + 1}</span>
            <span className="ln-c" dangerouslySetInnerHTML={{ __html: colorir(l) + (i === linhas.length - 1 ? '<span class="cursor"></span>' : '') }} />
          </div>
        ))}
      </div>
      <div className="editor-status">
        <span className={`dot ${tudo ? 'dot-verde' : completo ? 'dot-azul' : 'dot-rosa'}`} />
        <span className="status-txt">
          {tudo ? 'site compilado' : completo ? `✓ ${arq.arquivo} compilado` : `compilando ${arq.arquivo}…`}
        </span>
        <span className="status-cont">{vista.prontos}/{ARQUIVOS.length}</span>
        {!tudo && <button type="button" onClick={compilarTudo}>compilar tudo</button>}
        <button type="button" onClick={() => setAberto(!aberto)} aria-label={aberto ? 'Esconder o editor' : 'Mostrar o editor'}>{aberto ? '‹' : '›'}</button>
      </div>
    </aside>
  )
}
