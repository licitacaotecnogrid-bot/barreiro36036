import { VercelRequest, VercelResponse } from '@vercel/node';
import { materiaQueries } from '../../server/database';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    res.status(400).json({ error: 'ID is required' });
    return;
  }

  if (req.method === 'GET') {
    return handleGetMateria(req, res, id);
  } else if (req.method === 'PUT') {
    return handleUpdateMateria(req, res, id);
  } else if (req.method === 'DELETE') {
    return handleDeleteMateria(req, res, id);
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleGetMateria(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const materia = materiaQueries.getById.get(parseInt(id)) as any;
    if (!materia) {
      return res.status(404).json({ error: 'Materia not found' });
    }
    res.json(materia);
  } catch (error) {
    console.error('Erro ao buscar matéria:', error);
    res.status(500).json({ error: 'Failed to fetch subject' });
  }
}

async function handleUpdateMateria(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const { nome, descricao } = req.body;
    const materia = materiaQueries.getById.get(parseInt(id)) as any;

    if (!materia) {
      return res.status(404).json({ error: 'Materia not found' });
    }

    materiaQueries.update.run(nome || materia.nome, descricao || materia.descricao, parseInt(id));

    const updated = materiaQueries.getById.get(parseInt(id)) as any;
    res.json(updated);
  } catch (error) {
    console.error('Erro ao atualizar matéria:', error);
    res.status(500).json({ error: 'Failed to update subject' });
  }
}

async function handleDeleteMateria(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const materia = materiaQueries.getById.get(parseInt(id)) as any;
    if (!materia) {
      return res.status(404).json({ error: 'Materia not found' });
    }
    materiaQueries.delete.run(parseInt(id));
    res.json(materia);
  } catch (error) {
    console.error('Erro ao deletar matéria:', error);
    res.status(500).json({ error: 'Failed to delete subject' });
  }
}
