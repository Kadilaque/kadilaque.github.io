// O "código" que o editor digita pra montar cada parte do site.
// É de mentirinha (parece React), mas cada linha corresponde ao que aparece na tela.

export const ARQUIVOS = [
  {
    id: 'topo', arquivo: 'topo.jsx',
    codigo: `// oi! role a página (ou aperte qualquer tecla) pra programar o site
<Topo>
  <Aviso>procurando minha primeira vaga em TI</Aviso>
  <Titulo>Gosto de resolver problemas com código.</Titulo>
  <Resumo>Ciência da Computação · sistemas, automações e jogos</Resumo>
  <Botoes projetos curriculo />
  <Esfera material="vidro" cores="roxo azul rosa" />
</Topo>`,
  },
  {
    id: 'cisne', arquivo: 'cisne.jsx',
    codigo: `<Projeto nome="Cisne Branco" status="em uso todo dia">
  <Descricao>o sistema de encomendas da portaria</Descricao>
  <Numeros encomendas={55919} outubro={10033} abre="<1s" />
  <Terminal comando="cisne bipar" />
  <Prints arquivos="painel.png modos.png" />
  <Historia />  // clique em "ler a história"
</Projeto>`,
  },
  {
    id: 'primeiro-cliente', arquivo: 'consultorio.jsx',
    codigo: `<Projeto nome="Consultório médico" status="no ar">
  <Descricao>meu primeiro cliente, por indicação</Descricao>
  <Telas computador="site.jpg" celular="celular.jpg" />
  <Link href="dramarcelinanogueira.com" />
</Projeto>`,
  },
  {
    id: 'sobre', arquivo: 'sobre.jsx',
    codigo: `<Sobre titulo="Sonhador em tempo integral.">
  <Texto>Ciência da Computação na Veiga de Almeida</Texto>
  <Gosto>sistemas, automações e jogos</Gosto>
  <JaFiz>portaria, cliente, Godot, RPG, Electron</JaFiz>
</Sobre>`,
  },
  {
    id: 'ferramentas', arquivo: 'ferramentas.jsx',
    codigo: `<Ferramentas>
  {["JavaScript", "React", "Node", "Vite", "Firebase",
    "Supabase", "Python", "Godot", "Electron", "Git"]}
</Ferramentas>`,
  },
  {
    id: 'experiencia', arquivo: 'experiencia.jsx',
    codigo: `<Experiencia>
  <Item onde="Cisne Branco" quando="2026" />
  <Item onde="Consultório médico" quando="2026" />
  <Item onde="Veiga de Almeida" quando="em curso" />
</Experiencia>`,
  },
  {
    id: 'contato', arquivo: 'contato.jsx',
    codigo: `<Contato titulo="Bora conversar.">
  <Email />  <Linkedin />  <Github />
</Contato>
// ✓ site compilado. obrigado por programar comigo!`,
  },
]
