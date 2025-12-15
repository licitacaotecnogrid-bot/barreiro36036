import { VercelRequest, VercelResponse } from '@vercel/node';
import { professorQueries } from '../../server/database';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    res.status(400).json({ error: 'ID is required' });
    return;
  }

  if (req.method === 'GET') {
    return handleGetProfessor(req, res, id);
  } else if (req.method === 'PUT') {
    return handleUpdateProfessor(req, res, id);
  } else if (req.method === 'DELETE') {
    return handleDeleteProfessor(req, res, id);
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleGetProfessor(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const professor = professorQueries.getById.get(parseInt(id)) as any;
    if (!professor) {
      return res.status(404).json({ error: 'Professor not found' });
    }
    res.json(professor);
  } catch (error) {
    console.error('Erro ao buscar professor:', error);
    res.status(500).json({ error: 'Failed to fetch professor' });
  }
}

async function handleUpdateProfessor(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const { nome, email, senha, curso } = req.body;
    const professor = professorQueries.getById.get(parseInt(id)) as any;

    if (!professor) {
      return res.status(404).json({ error: 'Professor not found' });
    }

    professorQueries.update.run(
      nome || professor.nome,
      email || professor.email,
      senha || professor.senha,
      curso || professor.curso,
      parseInt(id)
    );

    const updated = professorQueries.getById.get(parseInt(id)) as any;
    res.json(updated);
  } catch (error) {
    console.error('Erro ao atualizar professor:', error);
    res.status(500).json({ error: 'Failed to update professor' });
  }
}

async function handleDeleteProfessor(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const professor = professorQueries.getById.get(parseInt(id)) as any;
    if (!professor) {
      return res.status(404).json({ error: 'Professor not found' });
    }
    professorQueries.delete.run(parseInt(id));
    res.json(professor);
  } catch (error) {
    console.error('Erro ao deletar professor:', error);
    res.status(500).json({ error: 'Failed to delete professor' });
  }
}
