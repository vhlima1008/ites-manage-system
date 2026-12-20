// Load a complete PostgreSQL snapshot into a separate, read-only projection for consumers.
const fs = require('node:fs');
const source = process.env.ITES_SNAPSHOT_FILE;
if (!source) throw new Error('Defina ITES_SNAPSHOT_FILE com o caminho do snapshot.');

const snapshot = JSON.parse(fs.readFileSync(source, 'utf8'));
const generatedAt = new Date(snapshot.gerado_em);
if (Number.isNaN(generatedAt.getTime()) || !Array.isArray(snapshot.demandas)) {
  throw new Error('Snapshot operacional inválido.');
}

const projection = db.getSiblingDB('ites_projecao');
const stagingName = 'demandas_carga';
const current = projection.demandas.findOne({}, { projetado_em: 1 });
if (current && current.projetado_em > generatedAt) throw new Error('Snapshot anterior à projeção atual.');

projection.createCollection(stagingName);
const staging = projection.getCollection(stagingName);
try {
  staging.createIndex({ codigo: 1 }, { unique: true });
  staging.createIndex({ situacao: 1, criado_em: -1 });
  staging.createIndex({ 'solicitante.usuario_id': 1, criado_em: -1 });
  staging.createIndex({ 'organizacao.organizacao_id': 1, situacao: 1 });
  staging.createIndex({ servico: 'text', descricao: 'text' }, { default_language: 'portuguese' });
  for (let offset = 0; offset < snapshot.demandas.length; offset += 500) {
    const batch = snapshot.demandas.slice(offset, offset + 500).map(demand => ({
      ...demand,
      criado_em: new Date(demand.criado_em),
      atualizado_em: new Date(demand.atualizado_em),
      projetado_em: generatedAt,
      historico: demand.historico.map(event => ({ ...event, ocorrido_em: new Date(event.ocorrido_em) })),
    }));
    staging.insertMany(batch);
  }
  staging.renameCollection('demandas', true);
} catch (error) {
  staging.drop();
  throw error;
}
print(`Projeção atualizada: ${snapshot.demandas.length} demandas.`);
