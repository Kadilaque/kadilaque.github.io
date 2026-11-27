// TODOS os textos do site ficam aqui. Pra mudar uma frase, é só editar este arquivo.

export const pessoa = {
  nome: 'Márcio Gabriel Xavier Vieira',
  curto: 'Márcio Gabriel',
  rotulo: 'Ciência da Computação · Universidade Veiga de Almeida',
  frase: 'Faço sistemas que gente de verdade usa todo dia.',
  status: 'Procurando minha primeira vaga em TI',
  email: 'angel.marciogabriel2304@gmail.com',
  github: 'https://github.com/Kadilaque',
  linkedin: 'https://www.linkedin.com/in/m%C3%A1rcio-gabriel-xavier-vieira-2462922b0',
  curriculo: '/assets/curriculo-marcio-gabriel-xavier-vieira.pdf',
}

// cards de número do topo
export const destaques = [
  { rotulo: 'Cisne Branco', valor: '55.919', texto: 'encomendas registradas no sistema que eu fiz' },
  { rotulo: 'Tempo pra abrir', valor: '<1 s', texto: 'Antes eram 25 segundos.' },
]

export const cisne = {
  id: 'cisne',
  rotulo: '01 · Em uso todo dia · desde junho de 2026',
  titulo: 'Cisne Branco',
  linha: 'O sistema de encomendas da portaria de um condomínio.',
  imagem: '/assets/projetos/cisne-painel.png',
  imagemAlt: 'Painel do Cisne Branco: 55.919 encomendas no total, 921 aguardando retirada e 8.760 recebidas em novembro. Nomes dos moradores ocultados.',
  numeros: [
    { valor: '55.919', texto: 'encomendas registradas' },
    { valor: '10.033', texto: 'só em outubro' },
    { valor: '3', texto: 'modos: Scanner, Cadastro e Baixa' },
  ],
  chamada: '25 segundos pra abrir. Às vezes, nem abria.',
  paragrafos: [
    'Conforme as encomendas foram se acumulando, o sistema do Cisne começou a demorar uns 25 segundos pra abrir, e isso atrapalhava o trabalho de quem estava na portaria.',
    'Fui atrás em vez de sair chutando. Antes de liberar a tela, o app baixava tudo: mais de 34 mil encomendas, com a assinatura de cada morador dentro do registro. Eram mais de 200 MB por login, e o plano grátis do Firebase libera 50 mil leituras por dia. Um acesso gastava quase o limite inteiro.',
    'Queria resolver sem gerar gasto pro condomínio. Primeiro, cada tela parou de baixar o que não usava: metade do banco eram leituras do Scanner que o Cadastro nem via. Depois, as assinaturas foram pra um lugar separado.',
    'Mesmo assim, a portaria não sentiu diferença. Depois de quebrar um pouco a cabeça, entendi: o app pedia as encomendas pendentes e o histórico ao mesmo tempo, e as poucas pendentes ficavam presas atrás das milhares de antigas. Fiz as pendentes chegarem primeiro e o histórico vir aos poucos.',
  ],
  desfechoForte: 'De 25 segundos pra menos de um.',
  desfecho: 'E melhor que resolver um problema é ajudar quem estava sofrendo com ele.',
  tecnologias: ['JavaScript', 'Firebase Firestore', 'Firebase Hosting', 'Firebase Authentication'],
  demo: {
    src: '/cisne-demo/index.html',
    endereco: 'demo · cisne branco',
    aviso: 'Dados inventados. Nada aqui encosta no sistema de verdade.',
    botao: 'Testar a demo',
    acesso: ['visitante', 'demo'],
  },
}

export const landing = {
  id: 'primeiro-cliente',
  rotulo: '02 · Primeiro cliente · janeiro de 2026',
  titulo: 'Consultório médico',
  linha: 'Site de um consultório de medicina ortomolecular, do zero até o domínio próprio.',
  imagem: '/assets/projetos/medica.jpg',
  imagemAlt: 'Página inicial do site da Dra. Marcelina Nogueira, com o título "Equilíbrio do Organismo para uma Vida Plena".',
  chamada: 'Meu primeiro cliente veio por indicação.',
  paragrafos: [
    'A mãe de um amigo me apresentou a uma médica que precisava de um site pro consultório. Fiz tudo, da conversa inicial até a publicação no domínio dela: identidade visual própria, as seções de serviços e de abordagem, o vídeo de apresentação e o botão de agendamento direto pelo WhatsApp.',
  ],
  tecnologias: ['HTML', 'CSS', 'JavaScript'],
  demo: {
    src: 'https://dramarcelinanogueira.com',
    endereco: 'dramarcelinanogueira.com',
    aviso: 'O site publicado, ao vivo.',
    botao: 'Ver o site ao vivo',
  },
}

export const ateAqui = {
  rotulo: '03 · Até aqui',
  sobre: [
    'Comecei a programar de tanto observar meu irmão e meu tio. Eu admirava aquelas famosas letrinhas coloridas na tela e ficava impressionado de ver aquilo virar tanta coisa diferente.',
    'O que eu mais tenho gostado no desenvolvimento é resolver problemas e pendências. É prazeroso ver as coisas funcionando como devem e as pessoas satisfeitas.',
  ],
  marcos: [
    { quando: 'jan 2026', titulo: 'Primeiro cliente', texto: 'Landing page de um consultório médico, por indicação.' },
    { quando: 'jun 2026', titulo: 'Cisne Branco no ar', texto: 'Meu primeiro sistema usado de verdade, todo dia, por uma portaria.' },
    { quando: 'nov 2026', titulo: 'Salineira', texto: 'Auxiliar de despachante. Fora do TI por enquanto.' },
    { quando: 'agora', titulo: 'Próximo passo', texto: 'Procurando minha primeira vaga em TI.' },
  ],
}

export const contato = {
  rotulo: '04 · Contato',
  titulo: 'Bora conversar',
  texto: 'Estou procurando minha primeira vaga em TI. Se você tem uma vaga, um projeto ou uma pergunta sobre o que fiz aqui, me chama.',
}

export const rodape = 'Márcio Gabriel Xavier Vieira · 2026'
