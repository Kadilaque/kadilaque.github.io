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
      'Um dos problemas que tive, por mais besta que pareça, foi algo prazeroso de resolver. Conforme o número de encomendas e de registros de chegada foi subindo, o site passou a demorar uns 25 segundos pra abrir, e algumas vezes nem abria. Isso atrapalhava o trabalho de quem estava na portaria.',
      'Fui atrás em vez de sair chutando. Percebi que, antes de liberar a tela pra cadastrar e dar baixa, o app baixava tudo. Isso já explicava a demora: mais de 34 mil encomendas eram baixadas toda vez que o site abria, com a assinatura de cada morador dentro do registro. Eram mais de 200 MB por login, e o plano do Firebase libera só 50 mil leituras por dia. Um único acesso gastava quase o limite inteiro, por isso às vezes o app nem abria.',
      'Então fui atrás de uma solução que não gerasse mais gasto pro condomínio. Assim que você entra, o site tem três áreas: o Scanner, que registra a chegada das encomendas; o Cadastro, que cadastra o que chegou; e a Bancada, que atende os moradores e entrega as encomendas. Primeiro, fiz o app parar de baixar o que a tela não usava: metade do banco eram leituras do Scanner que o Cadastro nem via, mas baixava. Depois, coloquei as assinaturas num lugar separado, que só carrega quando alguém abre os detalhes de uma encomenda retirada.',
      'Mesmo assim, a portaria não sentiu diferença. Fiquei quebrando um pouco a cabeça até perceber que o app pedia as encomendas pendentes e o histórico ao mesmo tempo e, pra piorar, as antigas chegavam antes das pendentes, que eram bem menos. Então fiz as pendentes aparecerem primeiro e o histórico vir aos poucos.',
    ],
    desfechoForte: 'De 25 segundos pra menos de um.',
    desfecho: 'Graças ao bom Deus deu certo, e melhor que resolver um problema é ajudar quem estava sofrendo com ele.',
    aprendi: 'Aprendi que diminuir o tamanho não resolve se a ordem do carregamento estiver errada. E outra: sem perceber, gastei o limite do dia fazendo manutenção durante o expediente. Por sorte já estava no fim, senão a portaria ficaria umas 3 horas sem conseguir dar baixa. Hoje só faço a parte pesada de madrugada. Fica a dica.',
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
