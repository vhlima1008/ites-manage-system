// =====================================================================
// APD4 - Agregações equivalentes às consultas B1-B3 e C1-C3 da APD1 (sem JOIN).
// Requer MongoDB 5.0+ ($setWindowFields).
// Executar:  mongosh "<uri>" --file database/nosql/04_consultas.js
// =====================================================================
const bd = db.getSiblingDB('ites_nosql');
function secao(t) { print('\n=== ' + t + ' ==='); }
function mostrar(c) { const l = c.toArray(); l.forEach((d) => print('  ' + JSON.stringify(d))); print('  (' + l.length + ' linha(s))'); }

secao('Indicador: demandas por situação');
mostrar(bd.demandas.aggregate([
  { $group: { _id: '$situacao', total: { $sum: 1 } } }, { $sort: { total: -1, _id: 1 } },
  { $project: { _id: 0, situacao: '$_id', total: 1 } }]));

secao('B1 - Em atendimento por organização e situação');
mostrar(bd.demandas.aggregate([
  { $match: { organizacao: { $ne: null }, situacao: 'Em atendimento' } },
  { $group: { _id: { id: '$organizacao.organizacao_id', organizacao: '$organizacao.nome', situacao: '$situacao' }, total: { $sum: 1 } } },
  { $sort: { '_id.organizacao': 1, '_id.situacao': 1 } },
  { $project: { _id: 0, organizacao: '$_id.organizacao', situacao: '$_id.situacao', total: 1 } }]));

secao('B2 - Decisões (aceites e recusas) por responsável, a partir do histórico');
mostrar(bd.demandas.aggregate([
  { $unwind: '$historico' },
  { $match: { 'historico.situacao_nova': { $in: ['Aceita para atendimento', 'Recusada'] } } },
  { $group: { _id: '$historico.responsavel.nome', decisoes: { $sum: 1 },
      recusas: { $sum: { $cond: [{ $eq: ['$historico.situacao_nova', 'Recusada'] }, 1, 0] } } } },
  { $sort: { decisoes: -1 } }, { $project: { _id: 0, responsavel: '$_id', decisoes: 1, recusas: 1 } }]));

secao('B3 - Serviços por setor econômico (combinações com mais de uma demanda)');
mostrar(bd.demandas.aggregate([
  { $match: { organizacao: { $ne: null } } },
  { $group: { _id: { setor: '$organizacao.setor_economico', servico: '$servico' }, total: { $sum: 1 } } },
  { $match: { total: { $gt: 1 } } }, { $sort: { total: -1, '_id.setor': 1, '_id.servico': 1 } },
  { $project: { _id: 0, setor: '$_id.setor', servico: '$_id.servico', total: 1 } }]));

secao('C1 - Organizações com ao menos uma demanda aceita (EXISTS)');
mostrar(bd.demandas.aggregate([
  { $match: { situacao: 'Aceita para atendimento', organizacao: { $ne: null } } },
  { $group: { _id: '$organizacao.organizacao_id', organizacao: { $first: '$organizacao.nome' } } },
  { $sort: { organizacao: 1 } }, { $project: { _id: 0, organizacao: 1 } }]));

secao('C2 - Solicitantes com mais demandas do que a média');
mostrar(bd.demandas.aggregate([
  { $group: { _id: { id: '$solicitante.usuario_id', nome: '$solicitante.nome' }, demandas: { $sum: 1 } } },
  { $setWindowFields: { output: { media: { $avg: '$demandas', window: { documents: ['unbounded', 'unbounded'] } } } } },
  { $match: { $expr: { $gt: ['$demandas', '$media'] } } }, { $sort: { demandas: -1, '_id.nome': 1 } },
  { $project: { _id: 0, nome: '$_id.nome', demandas: 1, media: { $round: ['$media', 2] } } }]));

secao('C3 - Urgência alta em organizações de artesanato (IN)');
mostrar(bd.demandas.aggregate([
  { $match: { urgencia: 'HIGH', 'organizacao.setor_economico': 'artesanato' } },
  { $sort: { codigo: 1 } },
  { $project: { _id: 0, codigo: 1, servico: 1, situacao: 1, solicitante: '$solicitante.nome' } }]));

secao('Plano de execução: fila por situação usa o índice?');
const plano = bd.demandas.find({ situacao: 'Pendente' }).sort({ criado_em: -1 }).explain('queryPlanner');
print('  estágios: ' + (JSON.stringify(plano.queryPlanner.winningPlan).match(/"stage":"[A-Z_]+"/g) || []).join(' > '));
