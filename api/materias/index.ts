import { VercelRequest, VercelResponse } from '@vercel/node';
import { materiaQueries } from '../../server/database';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    return handleGetMaterias(req, res);
  } else if (req.method === 'POST') {
    return handleCreateMateria(req, res);
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleGetMaterias(req: VercelRequest, res: VercelResponse) {
  try {
    const materias = materiaQueries.getAll.all() as any[];
    res.json(materias);
  } catch (error) {
    console.error('Erro ao buscar matérias:', error);
    res.status(500).json({ error: 'Failed to fetch subjects' });
  }
}

async function handleCreateMateria(req: VercelRequest, res: VercelResponse) {
  try {
    const { nome, descricao } = req.body;

    const existing = materiaQueries.getByNome.get(nome);
    if (existing) {
      return res.status(400).json({ error: 'Matéria já existe' });
    }

    const result = materiaQueries.create.run(nome, descricao) as any;
    const materia = materiaQueries.getById.get(result.lastInsertRowid) as any;

    res.status(201).json(materia);
  } catch (error) {
    console.error('Erro ao criar matéria:', error);
    res.status(500).json({ error: 'Failed to create subject' });
  }
}
