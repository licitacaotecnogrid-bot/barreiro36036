import { VercelRequest, VercelResponse } from '@vercel/node';
import { eventoQueries, odsEventoQueries, anexoEventoQueries } from '../../server/database';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    return handleGetEventos(req, res);
  } else if (req.method === 'POST') {
    return handleCreateEvento(req, res);
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}

async function handleGetEventos(req: VercelRequest, res: VercelResponse) {
  try {
    const eventos = eventoQueries.getAll.all() as any[];

    const eventosComDetalhes = eventos.map((evento) => {
      const ods = odsEventoQueries.getByEvento.all(evento.id) as any[];
      const anexos = anexoEventoQueries.getByEvento.all(evento.id) as any[];

      return {
        ...evento,
        odsAssociadas: ods,
        anexos: anexos,
      };
    });

    res.json(eventosComDetalhes);
  } catch (error) {
    console.error('Erro ao buscar eventos:', error);
    res.status(500).json({ error: 'Erro ao buscar eventos' });
  }
}

async function handleCreateEvento(req: VercelRequest, res: VercelResponse) {
  try {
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

    if (!titulo || !data || !responsavel || !tipoEvento || !modalidade) {
      res.status(400).json({
        error: 'Campos obrigatórios faltando: título, data, responsável, tipo de evento, modalidade',
      });
      return;
    }

    const result = eventoQueries.create.run(
      titulo,
      new Date(data).toISOString(),
      responsavel,
      status || 'Pendente',
      local || null,
      curso || 'Análise e Desenvolvimento de Sistemas',
      tipoEvento,
      modalidade,
      descricao || null,
      imagem || null,
      documento || null,
      link || null
    ) as any;

    const eventoId = result.lastInsertRowid;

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

    const evento = eventoQueries.getById.get(eventoId) as any;
    const odsData = odsEventoQueries.getByEvento.all(eventoId) as any[];
    const anexosData = anexoEventoQueries.getByEvento.all(eventoId) as any[];

    res.status(201).json({
      ...evento,
      odsAssociadas: odsData,
      anexos: anexosData,
    });
  } catch (error) {
    console.error('Error creating evento:', error);
    res.status(500).json({ error: 'Erro ao criar evento: ' + String(error) });
  }
}
