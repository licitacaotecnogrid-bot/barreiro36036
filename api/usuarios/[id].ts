import { VercelRequest, VercelResponse } from '@vercel/node';
import { usuarioQueries } from '../../server/database';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    res.status(400).json({ error: 'ID is required' });
    return;
  }

  if (req.method === 'PUT') {
    return handleUpdateUsuario(req, res, id);
  } else if (req.method === 'DELETE') {
    return handleDeleteUsuario(req, res, id);
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleUpdateUsuario(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const { nome, senha, cargo } = req.body;

    const usuario = usuarioQueries.getById.get(parseInt(id)) as any;
    if (!usuario) {
      res.status(404).json({ error: 'Usuário não encontrado' });
      return;
    }

    usuarioQueries.update.run(nome, senha, cargo, parseInt(id));

    const updated = usuarioQueries.getById.get(parseInt(id)) as any;

    res.json({
      id: updated.id,
      nome: updated.nome,
      email: updated.email,
      cargo: updated.cargo,
    });
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    res.status(500).json({ error: 'Erro ao atualizar usuário' });
  }
}

async function handleDeleteUsuario(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const usuario = usuarioQueries.getById.get(parseInt(id)) as any;
    if (!usuario) {
      res.status(404).json({ error: 'Usuário não encontrado' });
      return;
    }

    usuarioQueries.delete.run(parseInt(id));

    res.json({ message: 'Usuário deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar usuário:', error);
    res.status(500).json({ error: 'Erro ao deletar usuário' });
  }
}
