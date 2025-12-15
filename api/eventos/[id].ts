import { VercelRequest, VercelResponse } from '@vercel/node';
import { eventoQueries, odsEventoQueries, anexoEventoQueries } from '../../server/database';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    res.status(400).json({ error: 'ID is required' });
    return;
  }

  if (req.method === 'GET') {
    return handleGetEventoById(req, res, id);
  } else if (req.method === 'PUT') {
    return handleUpdateEvento(req, res, id);
  } else if (req.method === 'DELETE') {
    return handleDeleteEvento(req, res, id);
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleGetEventoById(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const evento = eventoQueries.getById.get(parseInt(id)) as any;

    if (!evento) {
      res.status(404).json({ error: 'Evento não encontrado' });
      return;
    }

    const ods = odsEventoQueries.getByEvento.all(evento.id) as any[];
    const anexos = anexoEventoQueries.getByEvento.all(evento.id) as any[];

    res.json({
      ...evento,
      odsAssociadas: ods,
      anexos: anexos,
    });
  } catch (error) {
    console.error('Erro ao buscar evento:', error);
    res.status(500).json({ error: 'Erro ao buscar evento' });
  }
}

async function handleUpdateEvento(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const eventoId = parseInt(id);
    const {
      titulo,
      data,
      responsavel,
      status,
      local,
      curso,
      tipoEvento,
      modalidade,
      descricao,
      imagem,
      documento,
      link,
      odsAssociadas,
      anexos,
    } = req.body;

    const evento = eventoQueries.getById.get(eventoId) as any;

    if (!evento) {
      res.status(404).json({ error: 'Evento não encontrado' });
      return;
    }

    odsEventoQueries.deleteByEvento.run(eventoId);
    anexoEventoQueries.deleteByEvento.run(eventoId);

    eventoQueries.update.run(
      titulo || evento.titulo,
      data ? new Date(data).toISOString() : evento.data,
      responsavel || evento.responsavel,
      status !== undefined ? status : evento.status,
      local !== undefined ? local : evento.local,
      curso || evento.curso,
      tipoEvento || evento.tipoEvento,
      modalidade || evento.modalidade,
      descricao !== undefined ? descricao : evento.descricao,
      imagem || evento.imagem,
      documento || evento.documento,
      link !== undefined ? link : evento.link,
      eventoId
    );

    if (odsAssociadas && Array.isArray(odsAssociadas)) {
      odsAssociadas.forEach((ods: number) => {
        odsEventoQueries.create.run(eventoId, ods);
      });
    }

    if (anexos && Array.isArray(anexos)) {
      anexos.forEach((nome: string) => {
        anexoEventoQueries.create.run(eventoId, nome);
      });
    }

    const updated = eventoQueries.getById.get(eventoId) as any;
    const odsData = odsEventoQueries.getByEvento.all(eventoId) as any[];
    const anexosData = anexoEventoQueries.getByEvento.all(eventoId) as any[];

    res.json({
      ...updated,
      odsAssociadas: odsData,
      anexos: anexosData,
    });
  } catch (error) {
    console.error('Erro ao atualizar evento:', error);
    res.status(500).json({ error: 'Erro ao atualizar evento' });
  }
}

async function handleDeleteEvento(req: VercelRequest, res: VercelResponse, id: string) {
  try {
    const eventoId = parseInt(id);

    const evento = eventoQueries.getById.get(eventoId) as any;
    if (!evento) {
      res.status(404).json({ error: 'Evento não encontrado' });
      return;
    }

    eventoQueries.delete.run(eventoId);

    res.json({ message: 'Evento deletado com sucesso' });
  } catch (error) {
    console.error('Erro ao deletar evento:', error);
    res.status(500).json({ error: 'Erro ao deletar evento' });
  }
}
