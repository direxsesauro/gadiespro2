/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface HistoricoProcesso {
  id?: string | number;
  processo: string; // Número do processo
  data_hora: string; // Data e Hora do documento / movimentação
  documento: string; // Nome ou tipo do documento / movimentação
  descricao: string; // Descrição detalhada
  objeto: string; // Objeto de licitação ou contrato
  modalidade: string; // Modalidade de licitação / processo
  protocolo: string; // Protocolo oficial
}

export interface ProcessoCalculado extends HistoricoProcesso {
  dias_entre_documentos: number;
  dias_acumulados: number;
  status_inferido: 'Homologado' | 'Em andamento';
}

export interface DashboardMetricsType {
  totalProcessos: number;
  totalMovimentacoes: number;
  totalHomologados: number;
  totalEmAndamento: number;
  tempoMedioProcesso: number; // dias de duração média do início ao fim
  tempoMedioDocumento: number; // média de dias entre documentos
  processosMaisLentos: Array<{ processo: string; dias: number }>;
  processosMaisRapidos: Array<{ processo: string; dias: number }>;
}

export interface FilterState {
  periodoInicio: string;
  periodoFim: string;
  processo: string;
  modalidade: string;
  status: string; // 'Todos' | 'Homologado' | 'Em andamento'
  objeto: string;
  busca: string;
  tipoHomologacao: 'todos' | 'homologados' | 'nao_homologados'; // filtro rápido
}
