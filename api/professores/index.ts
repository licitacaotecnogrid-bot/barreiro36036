import { VercelRequest, VercelResponse } from '@vercel/node';
import { usuarioQueries, professorQueries } from '../../server/database';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    return handleGetProfessores(req, res);
  } else if (req.method === 'POST') {
    return handleCreateProfessor(req, res);
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleGetProfessores(req: VercelRequest, res: VercelResponse) {
  try {
    const coordenadores = usuarioQueries.getAll.all() as any[];
    const filtered = coordenadores.filter((u) => u.cargo === 'Coordenador');
    res.json(filtered);
  } catch (error) {
    console.error('Erro ao buscar coordenadores:', error);
    res.status(500).json({ error: 'Failed to fetch coordinators' });
  }
}

async function handleCreateProfessor(req: VercelRequest, res: VercelResponse) {
  try {
    const { nome, email, senha, curso } = req.body;
    if (!nome || !email || !senha || !curso) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const existing = professorQueries.getByEmail.get(email);
    if (existing) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    const result = professorQueries.create.run(nome, email, senha, curso) as any;
    const professor = professorQueries.getById.get(result.lastInsertRowid) as any;

    res.status(201).json(professor);
  } catch (error) {
    console.error('Erro ao criar professor:', error);
    res.status(500).json({ error: 'Failed to create professor' });
  }
}
