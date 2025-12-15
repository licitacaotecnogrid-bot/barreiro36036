import { VercelRequest, VercelResponse } from '@vercel/node';
import { projetoPesquisaQueries } from '../../server/database';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    return handleGetProjetoPesquisa(req, res);
  } else if (req.method === 'POST') {
    return handleCreateProjetoPesquisa(req, res);
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleGetProjetoPesquisa(req: VercelRequest, res: VercelResponse) {
  try {
    const projetos = projetoPesquisaQueries.getAll.all() as any[];
    res.json(projetos);
  } catch (error) {
    console.error('Erro ao buscar projetos de pesquisa:', error);
    res.status(500).json({ error: 'Failed to fetch research projects' });
  }
}

async function handleCreateProjetoPesquisa(req: VercelRequest, res: VercelResponse) {
  try {
    const {
      titulo,
      areaTematica,
      descricao,
      momentoOcorre,
      problemaPesquisa,
      metodologia,
      resultadosEsperados,
      imagem,
      professorCoordenadorId,
    } = req.body;

    const result = projetoPesquisaQueries.create.run(
      titulo,
      areaTematica,
      descricao,
      new Date(momentoOcorre).toISOString(),
      problemaPesquisa,
      metodologia,
      resultadosEsperados,
      imagem || null,
      professorCoordenadorId
    ) as any;

    const projeto = projetoPesquisaQueries.getById.get(result.lastInsertRowid) as any;
    res.status(201).json(projeto);
  } catch (error) {
    console.error('Error creating research project:', error);
    res.status(500).json({ error: 'Failed to create research project' });
  }
}
