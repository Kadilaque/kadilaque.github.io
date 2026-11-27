import { useRef, useState } from 'react'

// Janela de navegador com um site dentro. O iframe só carrega quando a pessoa pede.
export default function JanelaDemo({ src, endereco, aviso, botao, acesso, sandbox, ligadaDeInicio = false }) {
  const [ligada, setLigada] = useState(ligadaDeInicio)
  const caixa = useRef(null)

  const telaCheia = () => {
    if (!ligada) setLigada(true)
    if (document.fullscreenElement) document.exitFullscreen()
    else caixa.current?.requestFullscreen?.()
  }

  return (
    <figure className="janela" ref={caixa}>
      <div className="janela-barra">
        <span className="janela-pontos" aria-hidden="true"><i /><i /><i /></span>
        <span className="janela-endereco">{endereco}</span>
        <button type="button" className="janela-botao janela-cheia" onClick={telaCheia}>tela cheia</button>
        <a className="janela-botao" href={src} target="_blank" rel="noopener">nova aba ↗</a>
      </div>
      {acesso && (
        <div className="janela-acesso">
          <span>login de teste</span><code>{acesso[0]}</code><code>{acesso[1]}</code>
        </div>
      )}
      <div className="janela-palco">
        {ligada ? (
          <iframe src={src} title={endereco} sandbox={sandbox} referrerPolicy="no-referrer" />
        ) : (
          <div className="janela-capa">
            <p>{aviso}</p>
            <button type="button" className="botao" onClick={() => setLigada(true)}>{botao}</button>
          </div>
        )}
      </div>
    </figure>
  )
}
