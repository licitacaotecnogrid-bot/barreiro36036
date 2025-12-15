import { VercelRequest, VercelResponse } from '@vercel/node';
import { projetoExtensaoQueries } from '../../server/database';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    return handleGetProjetoExtensao(req, res);
  } else if (req.method === 'POST') {
    return handleCreateProjetoExtensao(req, res);
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleGetProjetoExtensao(req: VercelRequest, res: VercelResponse) {
  try {
    const projetos = projetoExtensaoQueries.getAll.all() as any[];
    res.json(projetos);
  } catch (error) {
    console.error('Erro ao buscar projetos de extensão:', error);
    res.status(500).json({ error: 'Failed to fetch extension projects' });
  }
}

async function handleCreateProjetoExtensao(req: VercelRequest, res: VercelResponse) {
  try {
    const {
      titulo,
      areaTematica,
      descricao,
      momentoOcorre,
      tipoPessoasProcuram,
      comunidadeEnvolvida,
      imagem,
      professorCoordenadorId,
    } = req.body;

    const result = projetoExtensaoQueries.create.run(
      titulo,
      areaTematica,
      descricao,
      new Date(momentoOcorre).toISOString(),
      tipoPessoasProcuram,
      comunidadeEnvolvida,
      imagem || null,
      professorCoordenadorId
    ) as any;

    const projeto = projetoExtensaoQueries.getById.get(result.lastInsertRowid) as any;
    res.status(201).json(projeto);
  } catch (error) {
    console.error('Error creating extension project:', error);
    res.status(500).json({ error: 'Failed to create extension project' });
  }
}
