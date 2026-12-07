// TODOS os textos do site ficam aqui. Pra mudar uma frase, é só editar este arquivo.

export const pessoa = {
  nome: 'Márcio Gabriel Xavier Vieira',
  curto: 'Márcio Gabriel',
  aviso: 'Procurando minha primeira vaga em TI',
  frase: 'Gosto de resolver problemas com código.',
  resumo: 'Estudo Ciência da Computação na Universidade Veiga de Almeida e faço sistemas, automações e jogos. Já tenho um sistema meu rodando todo dia numa portaria.',
  email: 'angel.marciogabriel2304@gmail.com',
  github: 'https://github.com/Kadilaque',
  githubUsuario: 'Kadilaque',
  linkedin: 'https://www.linkedin.com/in/m%C3%A1rcio-gabriel-xavier-vieira-2462922b0',
  linkedinUsuario: 'márcio-gabriel-xavier-vieira',
  curriculo: '/assets/curriculo-marcio-gabriel-xavier-vieira.pdf',
}

export const sobre = {
  titulo: 'Sonhador em tempo integral.',
  paragrafos: [
    'Olá, me chamo Márcio Gabriel e esse é meu portfólio. Sou sonhador em tempo integral e desejo uma vaga na área de TI, para poder me aprimorar como profissional e botar em prática tantas coisas que tenho em mente.',
    'Faço Ciência da Computação na Universidade Veiga de Almeida, e já venho desenvolvendo e estudando a área desde um pouco antes de entrar na faculdade. Com uma parte da minha família muito ligada à tecnologia, esse era o meu destino.',
    'Comecei a programar de tanto observar meu irmão e meu tio. Eu admirava aquelas famosas letrinhas coloridas na tela e ficava impressionado de ver aquilo virar tanta coisa diferente.',
  ],
  cartoes: [
    {
      titulo: 'O que eu gosto de programar',
      texto: 'Sistemas que resolvem problemas de verdade, automações e jogos. Gosto da parte de solução de problemas e, claro, de ver as pessoas satisfeitas com o meu trabalho. Não tem nada que consiga descrever isso.',
    },
    {
      titulo: 'O que eu já programei',
      texto: 'O sistema de encomendas que a portaria de um condomínio usa todo dia, o site do meu primeiro cliente, jogos em Godot, criadores de fichas de RPG e apps de computador com Electron.',
    },
  ],
}

export const cisne = {
  id: 'cisne',
  titulo: 'Cisne Branco',
  linha: 'O sistema de encomendas da portaria de um condomínio. Registra a chegada, cadastra e entrega cada encomenda ao morador, com assinatura na tela.',
  status: 'em uso todo dia · desde jun 2026',
  encomendas: 55919,
  numeros: [
    { valor: '55.919', texto: 'encomendas registradas' },
    { valor: '10.033', texto: 'só em outubro' },
    { valor: '<1 s', texto: 'pra abrir. Antes eram 25' },
  ],
  prints: [
    { src: '/assets/projetos/cisne-painel.png', alt: 'Painel do Cisne Branco com 55.919 encomendas no total e 921 aguardando retirada. Nomes dos moradores ocultados.', legenda: 'painel.html' },
    { src: '/assets/projetos/cisne-modos.png', alt: 'Tela inicial do Cisne Branco com os três modos: Encomendas, Baixa e Scanner.', legenda: 'modos.html' },
  ],
  tecnologias: ['JavaScript', 'Firebase Firestore', 'Firebase Hosting', 'Firebase Authentication'],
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
  titulo: 'Consultório médico',
  linha: 'Meu primeiro cliente, que chegou por indicação. Fiz tudo, da conversa inicial até a publicação no domínio dela.',
  status: 'no ar · jan 2026',
  link: { href: 'https://dramarcelinanogueira.com', texto: 'dramarcelinanogueira.com' },
  print: { src: '/assets/projetos/medica-abordagem.jpg', alt: 'Seção "Abordagem Ortomolecular" do site do consultório.' },
  celular: { src: '/assets/projetos/medica-celular.jpg', alt: 'O site do consultório aberto num celular.' },
  tecnologias: ['HTML', 'CSS', 'JavaScript'],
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

// logos das ferramentas (cores originais, servidas pelo Simple Icons)
export const ferramentas = [
  ['javascript', 'JavaScript'], ['react', 'React'], ['nodedotjs', 'Node.js'], ['vite', 'Vite'],
  ['firebase', 'Firebase'], ['supabase', 'Supabase'], ['python', 'Python'], ['godotengine', 'Godot'],
  ['electron', 'Electron'], ['git', 'Git'],
]

export const experiencia = [
  { onde: 'Cisne Branco', oque: 'Desenvolvedor', quando: '2026 – hoje' },
  { onde: 'Consultório médico', oque: 'Landing page', quando: '2026' },
  { onde: 'Universidade Veiga de Almeida', oque: 'Ciência da Computação', quando: 'em curso' },
]
