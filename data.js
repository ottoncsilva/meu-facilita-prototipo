/* Meu Facilita: dados do protótipo.
   Fonte: Planejamento Estratégico de 03/12/2026.
   Preços marcados como "exemplo" ainda não foram aprovados pelo Tulio. */
window.MF_DATA = (function () {
  'use strict';

  var etapas = {
    E1: {
      id: 'E1', nome: 'Triagem e orientação',
      resumo: 'Entender o caminho certo e o que separar.',
      desc: 'A gente entende o que você precisa, mostra o caminho certo no serviço público e diz quais documentos separar.',
      inclui: ['Conversa para entender sua necessidade', 'Qual é o caminho certo: app, site ou órgão', 'Lista dos documentos que você vai precisar', 'Quanto custa cada próximo passo, se quiser continuar'],
      naoInclui: ['Fazer o pedido por você', 'Garantir que o pedido será aprovado'],
      entrega: 'Orientação por escrito no app', prazo: 'Até 1 dia útil',
      preco: 19.90, tipoPreco: 'referencia', modalidades: ['remoto', 'central']
    },
    E2: {
      id: 'E2', nome: 'Organizar documentos',
      resumo: 'Conferir, organizar e deixar tudo pronto para enviar.',
      desc: 'Você manda fotos dos documentos, a gente confere, organiza e transforma em arquivos prontos para enviar. Se precisar, prepara o texto do requerimento para você revisar.',
      inclui: ['Conferir se os documentos estão legíveis e completos', 'Avisar o que está faltando', 'Transformar as fotos em PDF no formato aceito', 'Preparar o texto do requerimento, quando precisar'],
      naoInclui: ['Enviar ou protocolar no seu lugar', 'Petição ou processo na Justiça', 'Assinar por você'],
      entrega: 'Arquivos em PDF e orientação para o envio', prazo: 'Até 2 dias úteis depois de receber os documentos',
      preco: 49.90, tipoPreco: 'exemplo', modalidades: ['remoto', 'central']
    },
    E3: {
      id: 'E3', nome: 'Fazer junto com você',
      resumo: 'A gente acompanha você fazendo, no seu celular.',
      desc: 'A gente faz o procedimento junto com você, no seu próprio celular. Você vê cada passo, digita suas senhas e confirma. A gente só orienta.',
      inclui: ['Acompanhar você passo a passo no app ou site', 'Ajudar a preencher os campos e anexar documentos', 'Explicar cada tela antes de você confirmar'],
      naoInclui: ['Ver, pedir ou guardar senhas e códigos', 'Mexer no seu celular à distância', 'Confirmar ou enviar no seu lugar'],
      entrega: 'Procedimento feito por você, com resumo do que foi feito', prazo: 'No dia combinado',
      preco: 79.90, tipoPreco: 'exemplo', modalidades: ['remoto', 'central', 'casa']
    },
    E4: {
      id: 'E4', nome: 'Exigências e correções',
      resumo: 'Responder o que o órgão pediu ou corrigir dados.',
      desc: 'Chegou uma exigência ou precisa corrigir alguma informação? A gente ajuda a entender o que pediram e a organizar a resposta.',
      inclui: ['Explicar o que o órgão está pedindo', 'Organizar documentos e informações da resposta', 'Orientar você a enviar a resposta'],
      naoInclui: ['Acompanhar o processo todo dia', 'Avisar sobre prazos e datas', 'Garantir que a resposta será aceita'],
      entrega: 'Resposta organizada e orientação para o envio', prazo: 'Até 2 dias úteis',
      preco: 49.90, tipoPreco: 'exemplo', modalidades: ['remoto', 'central']
    }
  };

  var modalidades = {
    remoto: { nome: 'Pelo WhatsApp', desc: 'Você fica em casa. Quando precisar, compartilha a tela do celular na chamada.', custo: 'Sem custo extra', icon: 'chat' },
    central: { nome: 'Na central, em Uberaba', desc: 'Você vem até a gente com seu celular, com hora marcada.', custo: 'Sem custo extra', icon: 'building' },
    casa: { nome: 'Na sua casa', desc: 'Um atendente vai até você, na região de Uberaba.', custo: 'Tem custo de deslocamento', icon: 'pin' }
  };

  /* Distância rodoviária APROXIMADA de Uberaba (só ida, km). Só para o protótipo:
     no app de verdade a rota é calculada pelo CEP. */
  var cidades = [
    ['Uberaba (MG)', 10], ['Água Comprida (MG)', 55], ['Aramina (SP)', 50], ['Araguari (MG)', 140],
    ['Barretos (SP)', 175], ['Buritizal (SP)', 85], ['Campo Florido (MG)', 80], ['Colômbia (SP)', 150],
    ['Conceição das Alagoas (MG)', 70], ['Conquista (MG)', 60], ['Delta (MG)', 30], ['Franca (SP)', 145],
    ['Frutal (MG)', 125], ['Guaíra (SP)', 135], ['Guará (SP)', 95], ['Igarapava (SP)', 45],
    ['Indianópolis (MG)', 130], ['Ipuã (SP)', 105], ['Ituverava (SP)', 80], ['Jeriquara (SP)', 110],
    ['Miguelópolis (SP)', 100], ['Nova Ponte (MG)', 100], ['Pedregulho (SP)', 105], ['Pedrinópolis (MG)', 110],
    ['Perdizes (MG)', 120], ['Pirajuba (MG)', 95], ['Planura (MG)', 115], ['Rifaina (SP)', 110],
    ['Sacramento (MG)', 75], ['Santa Juliana (MG)', 90], ['Uberlândia (MG)', 105], ['Veríssimo (MG)', 50]
  ];

  var produtos = [
    {
      id: 'inss', nome: 'Meu INSS', icon: 'inss',
      resumo: 'Aposentadoria, auxílios, BPC, revisão e recurso no INSS.',
      tags: 'aposentadoria beneficio bpc loas auxilio pensao 135 extrato',
      exemplos: ['Pedir aposentadoria ou outro benefício', 'Ver extrato, carta de concessão e pagamentos', 'Responder uma exigência do INSS', 'Pedir revisão ou recorrer de um pedido negado'],
      etapas: ['E1', 'E2', 'E3', 'E4'],
      canal: 'Aplicativo ou site Meu INSS, entrando com a conta gov.br. Também dá para ligar no 135.',
      documentos: ['Documento com foto e CPF', 'Carteira de trabalho e carnês, se tiver', 'Comprovante de endereço', 'Laudos e exames, se for benefício por doença'],
      naoFaz: ['Não entramos na Justiça nem fazemos processo', 'Não garantimos que o benefício será aprovado'],
      triagem: { pergunta: 'O que você precisa no INSS?', opcoes: ['Pedir um benefício pela primeira vez', 'Pedir revisão de um benefício', 'Recorrer de um pedido negado', 'Responder uma exigência', 'Ainda não sei'] }
    },
    {
      id: 'sus', nome: 'Meu SUS Digital', icon: 'sus',
      resumo: 'Cartão do SUS, vacinas, exames e receitas no celular.',
      tags: 'vacina exame saude cartao receita conecte',
      exemplos: ['Instalar e entrar no app', 'Ver a carteira de vacinação', 'Encontrar exames e receitas', 'Mostrar o cartão do SUS'],
      etapas: ['E1', 'E3'],
      canal: 'Aplicativo Meu SUS Digital, entrando com a conta gov.br.',
      documentos: ['CPF ou número do Cartão do SUS', 'Conta gov.br'],
      naoFaz: ['Não marcamos consultas nem exames', 'Não damos orientação médica'],
      triagem: { pergunta: 'O que você quer fazer no Meu SUS Digital?', opcoes: ['Instalar e entrar no app', 'Ver vacinas', 'Ver exames ou receitas', 'Outra coisa'] }
    },
    {
      id: 'govbr', nome: 'Gov.br', icon: 'govbr',
      resumo: 'Criar, recuperar e subir o nível da conta (prata ou ouro).',
      tags: 'senha conta login prata ouro acesso recuperar',
      exemplos: ['Criar a conta gov.br', 'Recuperar o acesso', 'Subir para o nível prata ou ouro', 'Ativar a verificação em duas etapas'],
      etapas: ['E1', 'E3'],
      precos: { E1: 9.90 },
      canal: 'Aplicativo gov.br ou site gov.br.',
      documentos: ['CPF', 'Celular com câmera, para validar o rosto', 'E-mail ou número de celular que você usa'],
      naoFaz: ['Não criamos a senha por você', 'Não guardamos senhas nem códigos'],
      triagem: { pergunta: 'Como está sua conta gov.br?', opcoes: ['Ainda não tenho conta', 'Tenho, mas não consigo entrar', 'Preciso subir o nível (prata ou ouro)', 'Não sei'] }
    },
    {
      id: 'cadunico', nome: 'Cadastro Único', icon: 'cadunico',
      resumo: 'Saber o que levar ao CRAS e organizar os documentos da família.',
      tags: 'bolsa familia cras cadastro cadunico nis',
      exemplos: ['Saber se precisa atualizar o cadastro', 'Separar os documentos de todos da casa', 'Consultar o cadastro no app'],
      etapas: ['E1', 'E2'],
      canal: 'O cadastro e a atualização são feitos no CRAS da sua cidade, de graça. O app Cadastro Único serve para consultar.',
      documentos: ['CPF ou título de eleitor do responsável', 'Documentos de todas as pessoas da casa', 'Comprovante de endereço'],
      naoFaz: ['Não fazemos o cadastro: ele é feito no CRAS', 'Não garantimos benefícios'],
      nota: 'A entrevista do Cadastro Único é feita no CRAS e é gratuita. A gente te ajuda a chegar lá com tudo certo.',
      triagem: { pergunta: 'Qual é sua situação no Cadastro Único?', opcoes: ['Fazer o cadastro pela primeira vez', 'Atualizar o cadastro', 'Consultar como está', 'Não sei'] }
    },
    {
      id: 'receita', nome: 'Receita Federal', icon: 'receita',
      resumo: 'Imposto de Renda, CPF, e-CAC e Meu Imposto de Renda.',
      tags: 'imposto de renda irpf cpf restituicao ecac declaracao leao',
      exemplos: ['Entender se precisa declarar o Imposto de Renda', 'Consultar a restituição', 'Regularizar o CPF', 'Acessar o e-CAC'],
      etapas: ['E1', 'E2', 'E3', 'E4'],
      canal: 'Site e-CAC, Meu Imposto de Renda (app ou site) e Portal de Serviços da Receita, com a conta gov.br.',
      documentos: ['CPF', 'Informes de rendimentos do ano', 'Recibos de despesas médicas e escola', 'Declaração do ano anterior, se tiver'],
      naoFaz: ['Não fazemos serviço de contador', 'Não respondemos pelas informações declaradas'],
      triagem: { pergunta: 'O que você precisa na Receita?', opcoes: ['Imposto de Renda', 'CPF com problema', 'Restituição', 'Outra coisa'] }
    },
    {
      id: 'mei', nome: 'MEI', icon: 'mei',
      resumo: 'Abrir, pagar o DAS, declaração anual e nota fiscal.',
      tags: 'das nota fiscal cnpj empresa microempreendedor',
      exemplos: ['Abrir o MEI', 'Emitir a guia DAS do mês', 'Fazer a declaração anual', 'Emitir nota fiscal'],
      etapas: ['E1', 'E2', 'E3', 'E4'],
      canal: 'Portal do Empreendedor e app MEI, com a conta gov.br.',
      documentos: ['CPF', 'Conta gov.br nível prata ou ouro', 'Endereço do negócio'],
      naoFaz: ['Não fazemos contabilidade', 'Não escolhemos a atividade por você'],
      triagem: { pergunta: 'O que você precisa no MEI?', opcoes: ['Abrir o MEI', 'Pagar o DAS', 'Declaração anual', 'Nota fiscal', 'Outra coisa'] }
    },
    {
      id: 'ctps', nome: 'Carteira de Trabalho Digital', icon: 'ctps',
      resumo: 'Ver empregos, contratos e salários no celular.',
      tags: 'emprego trabalho salario ctps carteira',
      exemplos: ['Instalar e entrar no app', 'Ver empregos e salários registrados', 'Conferir os dados de um contrato'],
      etapas: ['E1', 'E3'],
      canal: 'Aplicativo Carteira de Trabalho Digital, com a conta gov.br.',
      documentos: ['CPF', 'Conta gov.br'],
      naoFaz: ['Não resolvemos questões com o empregador', 'Não damos orientação trabalhista'],
      triagem: { pergunta: 'O que você quer fazer?', opcoes: ['Instalar e entrar no app', 'Ver meus empregos', 'Conferir um contrato', 'Outra coisa'] }
    },
    {
      id: 'cdt', nome: 'Carteira Digital de Trânsito', icon: 'cdt',
      resumo: 'CNH digital, documento do veículo e multas no celular.',
      tags: 'cnh carteira motorista detran multa carro veiculo transito',
      exemplos: ['Ter a CNH no celular', 'Ver o documento do veículo', 'Consultar multas e pontos'],
      etapas: ['E1', 'E3'],
      canal: 'Aplicativo Carteira Digital de Trânsito (CDT), com a conta gov.br.',
      documentos: ['CNH', 'CPF', 'Conta gov.br'],
      naoFaz: ['Não fazemos recurso de multa'],
      triagem: { pergunta: 'O que você quer fazer?', opcoes: ['Colocar a CNH no celular', 'Ver o documento do veículo', 'Consultar multas', 'Outra coisa'] }
    },
    {
      id: 'etitulo', nome: 'e-Título', icon: 'etitulo',
      resumo: 'Título de eleitor no celular, local de votação e justificativa.',
      tags: 'eleitor voto titulo justificar eleicao',
      exemplos: ['Ter o título no celular', 'Ver onde você vota', 'Justificar a ausência na eleição'],
      etapas: ['E1', 'E3'],
      canal: 'Aplicativo e-Título.',
      documentos: ['Título de eleitor ou CPF', 'Nome da mãe e data de nascimento'],
      naoFaz: ['Não resolvemos pendências na Justiça Eleitoral'],
      triagem: { pergunta: 'O que você quer fazer?', opcoes: ['Ter o título no celular', 'Saber onde voto', 'Justificar ausência', 'Outra coisa'] }
    },
    {
      id: 'rural', nome: 'Meu Imóvel Rural', icon: 'rural',
      resumo: 'Organizar dados e documentos de cadastros do imóvel rural.',
      tags: 'car ccir itr fazenda sitio terra rural cib incra',
      exemplos: ['Entender quais cadastros o imóvel precisa', 'Organizar os documentos do imóvel', 'Consultar o CAR'],
      etapas: ['E1', 'E2', 'E3', 'E4'],
      canal: 'Sistemas oficiais do CAR e da Receita/Incra, conforme o cadastro.',
      documentos: ['Matrícula ou escritura do imóvel', 'Recibo do CAR e CCIR, se tiver', 'CPF do proprietário'],
      naoFaz: ['Não fazemos georreferenciamento nem serviço de engenheiro', 'Não fazemos serviço de cartório'],
      triagem: { pergunta: 'O que você precisa para o imóvel?', opcoes: ['Fazer ou atualizar um cadastro', 'Consultar um cadastro', 'Organizar documentos', 'Não sei'] }
    }
  ];

  var limites = [
    'Não entramos na Justiça e não representamos você em órgãos públicos.',
    'Não fazemos serviço de advogado, contador ou outro profissional habilitado.',
    'Não prometemos aprovação, prazo ou resultado: quem decide é o órgão público.',
    'Não pedimos, vemos ou guardamos senhas e códigos.',
    'Não acompanhamos processos nem mandamos lembretes de prazo.',
    'Não existe pacote obrigatório: cada etapa é contratada separada.'
  ];

  var checklists = {
    E1: ['Receber a descrição da necessidade', 'Identificar o serviço e o órgão responsável', 'Identificar a natureza: pedido inicial, revisão ou recurso', 'Conferir se está dentro do nosso escopo', 'Listar os documentos que o cliente tem e os que faltam', 'Explicar o que a etapa inclui e o que não inclui', 'Registrar a orientação por escrito', 'Mostrar os próximos passos possíveis, sem obrigar'],
    E2: ['Informar os documentos necessários', 'Receber os documentos', 'Conferir se estão legíveis', 'Apontar o que falta ou não bate', 'Separar e nomear os arquivos', 'Converter para o formato aceito', 'Preparar requerimento de apoio, se couber', 'Cliente revisou e aprovou', 'Entregar arquivos e orientação de envio'],
    E3: ['Consentimento de compartilhar a tela registrado', 'Lembrar o cliente da Regra Zero Senha', 'Cliente com o celular na mão o tempo todo', 'Acompanhar o preenchimento passo a passo', 'Cliente confirmou e enviou pessoalmente', 'Registrar o resumo do que foi feito'],
    E4: ['Entender a exigência recebida', 'Listar o que precisa corrigir ou completar', 'Organizar os documentos da resposta', 'Orientar o envio pelo cliente', 'Registrar o que foi feito']
  };

  /* Pessoas e números fictícios. */
  var seed = {
    clientes: [
      { id: 'c1', nome: 'Maria Aparecida Souza', celular: '(34) 90000-0087', mf: 'MF-000087' },
      { id: 'c2', nome: 'José Carlos Pereira', celular: '(34) 90000-0102', mf: 'MF-000102' },
      { id: 'c3', nome: 'Antônia Ferreira', celular: '(16) 90000-0110', mf: 'MF-000110' },
      { id: 'c4', nome: 'Sebastião Lima', celular: '(34) 90000-0113', mf: 'MF-000113' },
      { id: 'c5', nome: 'Lúcia Helena Martins', celular: '(34) 90000-0118', mf: 'MF-000118' },
      { id: 'c6', nome: 'Paulo Roberto Alves', celular: '(34) 90000-0121', mf: 'MF-000121' }
    ],
    ordens: [
      { id: 'OA-1031', clienteId: 'c6', produto: 'mei', etapa: 'E2', modalidade: 'remoto', status: 'encerrada', minAtras: 8640, triagem: { resposta: 'Declaração anual', texto: '' } },
      { id: 'OA-1033', clienteId: 'c1', produto: 'govbr', etapa: 'E3', modalidade: 'central', status: 'encerrada', minAtras: 17280, triagem: { resposta: 'Preciso subir o nível (prata ou ouro)', texto: '' } },
      { id: 'OA-1034', clienteId: 'c1', produto: 'inss', etapa: 'E1', modalidade: 'remoto', status: 'entregue', minAtras: 4320, triagem: { resposta: 'Pedir um benefício pela primeira vez', texto: 'Quero saber se já posso me aposentar por idade.' } },
      { id: 'OA-1036', clienteId: 'c5', produto: 'receita', etapa: 'E1', modalidade: 'remoto', status: 'entregue', minAtras: 1560, triagem: { resposta: 'Imposto de Renda', texto: 'Recebo aposentadoria e aluguel. Preciso declarar?' } },
      { id: 'OA-1037', clienteId: 'c1', produto: 'inss', etapa: 'E2', modalidade: 'remoto', status: 'pausada', pendencia: 'Foto do RG (frente e verso) e comprovante de endereço', minAtras: 1800, triagem: { resposta: 'Pedir um benefício pela primeira vez', texto: '' } },
      { id: 'OA-1038', clienteId: 'c3', produto: 'cadunico', etapa: 'E2', modalidade: 'remoto', status: 'pausada', pendencia: 'Comprovante de endereço', minAtras: 300, triagem: { resposta: 'Atualizar o cadastro', texto: '' } },
      { id: 'OA-1039', clienteId: 'c4', produto: 'inss', etapa: 'E3', modalidade: 'casa', cidade: 'Sacramento (MG)', status: 'agendada', agendaDias: 2, periodo: 'Manhã', minAtras: 1200, triagem: { resposta: 'Pedir um benefício pela primeira vez', texto: 'Moro na zona rural e não sei mexer no celular.' } },
      { id: 'OA-1040', clienteId: 'c2', produto: 'govbr', etapa: 'E3', modalidade: 'remoto', status: 'atendimento', minAtras: 45, triagem: { resposta: 'Tenho, mas não consigo entrar', texto: '' } },
      { id: 'OA-1041', clienteId: 'c2', produto: 'inss', etapa: 'E1', modalidade: 'remoto', status: 'fila', minAtras: 20, triagem: { resposta: 'Recorrer de um pedido negado', texto: 'Meu auxílio foi negado mês passado.' } }
    ]
  };

  return {
    etapas: etapas, modalidades: modalidades, cidades: cidades, produtos: produtos,
    limites: limites, checklists: checklists, seed: seed,
    desloc: { fixo: 100, porKm: 5.5 }, jurosMes: 0.03, maxParcelas: 6,
    codigoTeste: '123456'
  };
})();
