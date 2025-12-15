import { VercelRequest, VercelResponse } from '@vercel/node';
import { comentarioQueries } from '../../../../server/database';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    res.status(400).json({ error: 'Event ID is required' });
    return;
  }

  if (req.method === 'GET') {
    return handleGetComentarios(req, res, id);
  } else if (req.method === 'POST') {
    return handleCreateComentario(req, res, id);
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleGetComentarios(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const comentarios = comentarioQueries.getByEvento.all(parseInt(id)) as any[];

    const comentariosFormatados = comentarios.map((c) => ({
      id: c.id,
      eventoId: c.eventoId,
      usuarioId: c.usuarioId,
      autor: c.autor,
      conteudo: c.conteudo,
      criadoEm: c.criadoEm,
      atualizadoEm: c.atualizadoEm,
      usuario: c.usuarioId
        ? {
            id: c.usuarioId,
            nome: c.usuarioNome,
            email: c.usuarioEmail,
          }
        : null,
    }));

    res.json(comentariosFormatados);
  } catch (error) {
    console.error('Erro ao buscar comentários:', error);
    res.status(500).json({ error: 'Erro ao buscar comentários' });
  }
}

async function handleCreateComentario(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const { usuarioId, autor, conteudo } = req.body;

    if (!autor || !conteudo) {
      res.status(400).json({ error: 'Autor e conteúdo são obrigatórios' });
      return;
    }

    const result = comentarioQueries.create.run(
      parseInt(id),
      usuarioId ? parseInt(usuarioId) : null,
      autor,
      conteudo
    ) as any;

    const comentarioId = result.lastInsertRowid;
    const comentario = comentarioQueries.getById.get(comentarioId) as any;

    res.status(201).json(comentario);
  } catch (error) {
    console.error('Erro ao criar comentário:', error);
    res.status(500).json({ error: 'Erro ao criar comentário' });
  }
}
