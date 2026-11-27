// TODOS os textos do site ficam aqui. Pra mudar uma frase, é só editar este arquivo.

export const pessoa = {
  nome: 'Márcio Gabriel Xavier Vieira',
  assinatura: 'márcio',
  frase: 'Programando entre um despacho e outro.',
  email: 'angel.marciogabriel2304@gmail.com',
  github: 'https://github.com/Kadilaque',
  linkedin: 'https://www.linkedin.com/in/m%C3%A1rcio-gabriel-xavier-vieira-2462922b0',
  curriculo: '/assets/curriculo-marcio-gabriel-xavier-vieira.pdf',
}

export const cisne = {
  id: 'cisne',
  menu: 'Cisne Branco',
  icone: '/cisne-demo/cisne.jpg',
  titulo: 'Cisne Branco',
  linha: 'O sistema de encomendas da portaria de um condomínio.',
  meta: ['Desenvolvedor', 'desde jun 2026', 'em uso todo dia'],
  encomendas: 55919,
  cards: [
    { tipo: 'imagem', selo: 'Em uso', src: '/assets/projetos/cisne-painel.png', alt: 'Painel do Cisne Branco com 55.919 encomendas no total e 921 aguardando retirada. Nomes dos moradores ocultados.', legenda: 'Painel da portaria' },
    { tipo: 'bipar', selo: 'Experimente' },
    { tipo: 'numero', selo: 'História', grande: '25 s → <1 s', texto: 'O sistema chegou a levar 25 segundos pra abrir. Hoje abre em menos de um.', legenda: 'Como eu resolvi' },
    { tipo: 'imagem', selo: 'Print', src: '/assets/projetos/cisne-modos.png', alt: 'Tela inicial do Cisne Branco com os três modos: Encomendas, Baixa e Scanner.', legenda: 'Três modos: Scanner, Cadastro e Baixa' },
    { tipo: 'demo', selo: 'Demo', texto: 'Uma cópia com dados inventados, pra você mexer à vontade.', legenda: 'Testar a demo' },
  ],
  historia: {
    rotulo: 'Cisne Branco · desde junho de 2026',
    chamada: '25 segundos pra abrir. Às vezes, nem abria.',
    paragrafos: [
      'Conforme as encomendas foram se acumulando, o sistema do Cisne começou a demorar uns 25 segundos pra abrir, e isso atrapalhava o trabalho de quem estava na portaria.',
      'Fui atrás em vez de sair chutando. Antes de liberar a tela, o app baixava tudo: mais de 34 mil encomendas, com a assinatura de cada morador dentro do registro. Eram mais de 200 MB por login, e o plano grátis do Firebase libera 50 mil leituras por dia. Um acesso gastava quase o limite inteiro.',
      'Queria resolver sem gerar gasto pro condomínio. Primeiro, cada tela parou de baixar o que não usava: metade do banco eram leituras do Scanner que o Cadastro nem via. Depois, as assinaturas foram pra um lugar separado.',
      'Mesmo assim, a portaria não sentiu diferença. Depois de quebrar um pouco a cabeça, entendi: o app pedia as encomendas pendentes e o histórico ao mesmo tempo, e as poucas pendentes ficavam presas atrás das milhares de antigas. Fiz as pendentes chegarem primeiro e o histórico vir aos poucos.',
    ],
    desfechoForte: 'De 25 segundos pra menos de um.',
    desfecho: 'E melhor que resolver um problema é ajudar quem estava sofrendo com ele.',
    numeros: [
      { valor: '55.919', texto: 'encomendas registradas' },
      { valor: '10.033', texto: 'só em outubro' },
      { valor: '3', texto: 'modos: Scanner, Cadastro e Baixa' },
    ],
    tecnologias: ['JavaScript', 'Firebase Firestore', 'Firebase Hosting', 'Firebase Authentication'],
    demo: {
      src: '/cisne-demo/index.html',
      endereco: 'demo · cisne branco',
      aviso: 'Dados inventados. Nada aqui encosta no sistema de verdade.',
      botao: 'Abrir a demo',
      acesso: ['visitante', 'demo'],
      sandbox: 'allow-scripts allow-same-origin allow-forms allow-popups allow-modals',
    },
  },
}

export const landing = {
  id: 'primeiro-cliente',
  menu: 'Primeiro cliente',
  letra: 'M',
  titulo: 'Consultório médico',
  linha: 'Meu primeiro cliente, que chegou por indicação.',
  meta: ['Landing page', 'jan 2026'],
  link: { href: 'https://dramarcelinanogueira.com', texto: 'dramarcelinanogueira.com' },
  cards: [
    { tipo: 'imagem', selo: 'No ar', src: '/assets/projetos/medica.jpg', alt: 'Página inicial do site da Dra. Marcelina Nogueira.', legenda: 'Página inicial' },
    { tipo: 'imagem', selo: 'Print', src: '/assets/projetos/medica-abordagem.jpg', alt: 'Seção "Abordagem Ortomolecular" do site.', legenda: 'Seção de abordagem' },
    { tipo: 'celular', selo: 'Celular', src: '/assets/projetos/medica-celular.jpg', alt: 'O site aberto num celular.', legenda: 'No celular' },
    { tipo: 'demo', selo: 'Ao vivo', texto: 'O site publicado, direto aqui dentro.', legenda: 'Ver ao vivo' },
  ],
  historia: {
    rotulo: 'Primeiro cliente · janeiro de 2026',
    chamada: 'Meu primeiro cliente veio por indicação.',
    paragrafos: [
      'A mãe de um amigo me apresentou a uma médica que precisava de um site pro consultório. Fiz tudo, da conversa inicial até a publicação no domínio dela: identidade visual própria, as seções de serviços e de abordagem, o vídeo de apresentação e o botão de agendamento direto pelo WhatsApp.',
    ],
    tecnologias: ['HTML', 'CSS', 'JavaScript'],
    demo: {
      src: 'https://dramarcelinanogueira.com',
      endereco: 'dramarcelinanogueira.com',
      aviso: 'O site publicado, ao vivo.',
      botao: 'Carregar o site',
      sandbox: 'allow-scripts allow-same-origin allow-popups',
    },
  },
}

export const sobre = {
  experiencia: [
    { onde: 'Salineira', oque: 'Auxiliar de despachante', quando: '2026 – hoje' },
    { onde: 'Cisne Branco', oque: 'Desenvolvedor', quando: '2026 – hoje' },
    { onde: 'Consultório médico', oque: 'Landing page', quando: '2026' },
    { onde: 'Universidade Veiga de Almeida', oque: 'Ciência da Computação', quando: 'em curso' },
  ],
  comecei: [
    'Comecei a programar de tanto observar meu irmão e meu tio. Eu admirava aquelas famosas letrinhas coloridas na tela e ficava impressionado de ver aquilo virar tanta coisa diferente.',
    'O que eu mais tenho gostado no desenvolvimento é resolver problemas e pendências. É prazeroso ver as coisas funcionando como devem e as pessoas satisfeitas.',
  ],
}
