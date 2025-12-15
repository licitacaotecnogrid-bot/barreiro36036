import { VercelRequest, VercelResponse } from '@vercel/node';
import { comentarioQueries } from '../../../../server/database';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { id, comentarioId } = req.query;

  if (!id || typeof id !== 'string' || !comentarioId || typeof comentarioId !== 'string') {
    res.status(400).json({ error: 'Event ID and Comment ID are required' });
    return;
  }

  if (req.method === 'PUT') {
    return handleUpdateComentario(req, res, id, comentarioId);
  } else if (req.method === 'DELETE') {
    return handleDeleteComentario(req, res, id, comentarioId);
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleUpdateComentario(
  req: VercelRequest,
  res: VercelResponse,
  id: string,
  comentarioId: string
) {
  try {
    const { conteudo } = req.body;

    if (!conteudo) {
      res.status(400).json({ error: 'Conteúdo é obrigatório' });
      return;
    }

    const comentario = comentarioQueries.getById.get(parseInt(comentarioId)) as any;

    if (!comentario) {
      res.status(404).json({ error: 'Comentário não encontrado' });
      return;
    }

    if (comentario.eventoId !== parseInt(id)) {
      res.status(400).json({ error: 'Comentário não pertence a este evento' });
      return;
    }

    comentarioQueries.update.run(conteudo, parseInt(comentarioId));

    const updated = comentarioQueries.getById.get(parseInt(comentarioId)) as any;

    res.json(updated);
  } catch (error) {
    console.error('Erro ao atualizar comentário:', error);
    res.status(500).json({ error: 'Erro ao atualizar comentário' });
  }
}

async function handleDeleteComentario(
  req: VercelRequest,
  res: VercelResponse,
  id: string,
  comentarioId: string
) {
  try {
    const comentario = comentarioQueries.getById.get(parseInt(comentarioId)) as any;

    if (!comentario) {
      res.status(404).json({ error: 'Comentário não encontrado' });
      return;
    }

    if (comentario.eventoId !== parseInt(id)) {
      res.status(400).json({ error: 'Comentário não pertence a este evento' });
      return;
    }

    comentarioQueries.delete.run(parseInt(comentarioId));

    res.json({ message: 'Comentário deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar comentário:', error);
    res.status(500).json({ error: 'Erro ao deletar comentário' });
  }
}
