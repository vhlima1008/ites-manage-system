// =====================================================================
// APD4 - Modelagem da base NoSQL (MongoDB, orientado a documentos)
// Abordagem 1 (mapeamento): demands + users (solicitante) + organizations +
// demand_events da APD1 -> UM documento por demanda, com subdocumentos
// (solicitante, organizacao) e lista aninhada (historico).
// Executar:  mongosh "<uri>" --file database/nosql/01_modelagem.js
// =====================================================================
const bd = db.getSiblingDB('ites_nosql');
const SITUACOES = ['Pendente', 'Aceita para atendimento', 'Em atendimento', 'Concluída', 'Recusada', 'Cancelada'];
const NUM = ['int', 'long', 'double'];

bd.demandas.drop();
bd.createCollection('demandas', {
  validationLevel: 'strict',
  validationAction: 'error',
  validator: { $and: [{ $jsonSchema: {
    bsonType: 'object',
    required: ['codigo', 'solicitante', 'condicao', 'servico', 'descricao', 'urgencia', 'situacao', 'historico', 'criado_em', 'atualizado_em'],
    properties: {
      codigo: { bsonType: 'string', pattern: '^ITES-[0-9]{8}$' },
      demanda_id_relacional: { bsonType: NUM },
      solicitante: { bsonType: 'object', required: ['usuario_id', 'nome', 'email'], properties: {
        usuario_id: { bsonType: NUM }, nome: { bsonType: 'string', minLength: 1 },
        email: { bsonType: 'string', pattern: '^[^@\\s]+@[^@\\s]+$' }, whatsapp: { bsonType: ['string', 'null'] } } },
      organizacao: { bsonType: ['object', 'null'], required: ['organizacao_id', 'nome', 'setor_economico'], properties: {
        organizacao_id: { bsonType: NUM }, nome: { bsonType: 'string', minLength: 1 },
        setor_economico: { bsonType: 'string', minLength: 1 }, email_contato: { bsonType: ['string', 'null'] } } },
      condicao: { enum: ['GROUP', 'FORUM', 'PARTNER', 'OTHER'] },
      condicao_outra: { bsonType: ['string', 'null'] },
      servico: { bsonType: 'string', minLength: 1 },
      descricao: { bsonType: 'string', minLength: 10 },
      urgencia: { enum: ['LOW', 'MEDIUM', 'HIGH'] },
      situacao: { enum: SITUACOES },
      nota_conclusao: { bsonType: ['string', 'null'] },
      notas_revisao: { bsonType: ['string', 'null'] },
      historico: { bsonType: 'array', items: { bsonType: 'object',
        required: ['responsavel', 'situacao_anterior', 'situacao_nova', 'justificativa', 'ocorrido_em'], properties: {
          responsavel: { bsonType: 'object', required: ['usuario_id', 'nome'],
            properties: { usuario_id: { bsonType: NUM }, nome: { bsonType: 'string' } } },
          situacao_anterior: { enum: ['Pendente', 'Aceita para atendimento', 'Em atendimento'] },
          situacao_nova: { enum: ['Aceita para atendimento', 'Em atendimento', 'Concluída', 'Recusada', 'Cancelada'] },
          justificativa: { bsonType: 'string', minLength: 1 },
          ocorrido_em: { bsonType: 'date' } } } },
      criado_em: { bsonType: 'date' },
      atualizado_em: { bsonType: 'date' },
    } } }, {
    $expr: {
      $gte: [
        { $strLenCP: { $trim: { input: {
          $cond: [{ $eq: [{ $type: '$descricao' }, 'string'] }, '$descricao', ''],
        } } } },
        10,
      ],
    },
  }] },
});

bd.demandas.createIndex({ codigo: 1 }, { unique: true, name: 'ux_demandas_codigo' });
bd.demandas.createIndex({ situacao: 1, criado_em: -1 }, { name: 'ix_demandas_situacao_data' });
bd.demandas.createIndex({ 'solicitante.usuario_id': 1, criado_em: -1 }, { name: 'ix_demandas_solicitante_data' });
bd.demandas.createIndex({ 'organizacao.organizacao_id': 1, situacao: 1 }, { name: 'ix_demandas_organizacao_situacao' });
bd.demandas.createIndex({ servico: 'text', descricao: 'text' }, { name: 'tx_demandas_busca', default_language: 'portuguese' });
print('Coleção "demandas" criada com validador e índices:');
bd.demandas.getIndexes().forEach((i) => print('  - ' + i.name));
