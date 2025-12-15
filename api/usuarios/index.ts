import { VercelRequest, VercelResponse } from '@vercel/node';
import { usuarioQueries, professorQueries } from '../../server/database';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    return handleGetUsuarios(req, res);
  } else if (req.method === 'POST') {
    return handleCreateUsuario(req, res);
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleGetUsuarios(req: VercelRequest, res: VercelResponse) {
  try {
    const usuarios = usuarioQueries.getAll.all() as any[];
    res.json(usuarios);
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    res.status(500).json({ error: 'Erro ao buscar usuários' });
  }
}

async function handleCreateUsuario(req: VercelRequest, res: VercelResponse) {
  try {
    const { nome, email, senha, cargo, curso } = req.body;

    if (!nome || !email || !senha || !cargo) {
      res.status(400).json({ error: 'Todos os campos são obrigatórios' });
      return;
    }

    const existing = usuarioQueries.getByEmail.get(email);
    if (existing) {
      res.status(400).json({ error: 'Email já cadastrado' });
      return;
    }

    const result = usuarioQueries.create.run(nome, email, senha, cargo) as any;
    const usuarioId = result.lastInsertRowid;

    if (cargo === 'Professor') {
      professorQueries.create.run(
        nome,
        email,
        senha,
        curso || 'Análise e Desenvolvimento de Sistemas'
      );
    }

    const usuario = usuarioQueries.getById.get(usuarioId) as any;

    res.status(201).json({
      id: usuario.id,
      nome: usuario.nome,
      email: usuario.email,
      cargo: usuario.cargo,
    });
  } catch (error: any) {
    console.error('Erro ao criar usuário:', error);
    res.status(500).json({ error: 'Erro ao criar usuário' });
  }
}
