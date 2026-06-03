/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HistoricoProcesso, ProcessoCalculado, DashboardMetricsType } from '../types';

// Utility to merge Tailwind classes cleanly (without full clsx + tailwind-merge, or with a simple modern alternative)
export function cn(...inputs: Array<string | undefined | null | boolean>) {
  return inputs.filter(Boolean).join(' ');
}

/**
 * Parses and processes raw Supabase records to add calculated fields:
 * - dias_entre_documentos
 * - dias_acumulados
 * - status_inferido
 *
 * It sorts records by `processo` and `data_hora` asc first, to guarantee calculations are correct.
 */
export function processarRegistros(registros: HistoricoProcesso[]): ProcessoCalculado[] {
  if (!registros || registros.length === 0) return [];

  // Sort them copies to ensure stable computations
  const ordenados = [...registros].sort((a, b) => {
    // Sort primarily by process number, then by chronological order of date_time
    const procComp = a.processo.localeCompare(b.processo);
    if (procComp !== 0) return procComp;
    return new Date(a.data_hora).getTime() - new Date(b.data_hora).getTime();
  });

  const calculados: ProcessoCalculado[] = [];
  
  // Trackers per process
  const primeiroDocumentoPorProcesso: Record<string, string> = {};
  const ultimoDocumentoPorProcesso: Record<string, string> = {};
  const statusPorProcesso: Record<string, 'Homologado' | 'Em andamento'> = {};

  // First pass: detect if a process gets 'Homologado' at any point in its history
  ordenados.forEach(reg => {
    const descLower = (reg.descricao || '').toLowerCase();
    const docLower = (reg.documento || '').toLowerCase();
    
    const isHomologadoWord = 
      descLower.includes('homologado') || 
      descLower.includes('homologação') || 
      descLower.includes('homologacao') ||
      descLower.includes('homologa') ||
      docLower.includes('homologado') || 
      docLower.includes('homologação') ||
      docLower.includes('homologacao') ||
      docLower.includes('homologa') ||
      descLower.includes('adjudicou') ||
      descLower.includes('adjudicado') ||
      docLower.includes('adjudicação') ||
      docLower.includes('adjudicacao');

    if (isHomologadoWord) {
      statusPorProcesso[reg.processo] = 'Homologado';
    }
  });

  // Second pass: compute days
  ordenados.forEach((reg) => {
    const proc = reg.processo;
    const dataAtualMs = new Date(reg.data_hora).getTime();

    let diasEntreDocumentos = 0;
    let diasAcumulados = 0;

    if (!primeiroDocumentoPorProcesso[proc]) {
      // First document for this process
      primeiroDocumentoPorProcesso[proc] = reg.data_hora;
      ultimoDocumentoPorProcesso[proc] = reg.data_hora;
    } else {
      // We have previous documents
      const dataPrimeiroMs = new Date(primeiroDocumentoPorProcesso[proc]).getTime();
      const dataUltimoMs = new Date(ultimoDocumentoPorProcesso[proc]).getTime();

      // Calculate diffs in days (using fractional days or rounded math - let's round to nearest decimal or integer for display)
      const diffEntreMs = Math.max(0, dataAtualMs - dataUltimoMs);
      diasEntreDocumentos = Number((diffEntreMs / (1000 * 60 * 60 * 24)).toFixed(1));

      const diffAcumuladoMs = Math.max(0, dataAtualMs - dataPrimeiroMs);
      diasAcumulados = Number((diffAcumuladoMs / (1000 * 60 * 60 * 24)).toFixed(1));

      // Update last document tracker to current
      ultimoDocumentoPorProcesso[proc] = reg.data_hora;
    }

    // A record inherits the global state of the process, or we can flag it individually.
    // The requirement is: "O status 'Homologado' deve ser inferido por palavras-chave na descrição/documento... Se não houver indício, marcar como 'Em andamento'".
    // It's clean to show the process's overall state, or the state AT THAT point. Let's make the status reflect the overall process state, or if preferred, the status at that document.
    // Let's use the overall status of the process so far (or overall status) to keep things intuitive and consistent with dashboard counts.
    const status_inferido = statusPorProcesso[proc] || 'Em andamento';

    calculados.push({
      ...reg,
      dias_entre_documentos: diasEntreDocumentos,
      dias_acumulados: diasAcumulados,
      status_inferido,
    });
  });

  return calculados;
}

/**
 * Calculates global metrics based on calculated records
 */
export function calcularMetricasGlobais(processos: ProcessoCalculado[]): DashboardMetricsType {
  const metricas: DashboardMetricsType = {
    totalProcessos: 0,
    totalMovimentacoes: processos.length,
    totalHomologados: 0,
    totalEmAndamento: 0,
    tempoMedioProcesso: 0,
    tempoMedioDocumento: 0,
    processosMaisLentos: [],
    processosMaisRapidos: [],
  };

  if (processos.length === 0) return metricas;

  // Group by process to analyze durations
  const temposPorProcesso: Record<string, { inicio: number; fim: number; count: number; homologado: boolean }> = {};

  processos.forEach(p => {
    const pTime = new Date(p.data_hora).getTime();
    if (!temposPorProcesso[p.processo]) {
      temposPorProcesso[p.processo] = {
        inicio: pTime,
        fim: pTime,
        count: 1,
        homologado: p.status_inferido === 'Homologado',
      };
    } else {
      const current = temposPorProcesso[p.processo];
      current.inicio = Math.min(current.inicio, pTime);
      current.fim = Math.max(current.fim, pTime);
      current.count += 1;
      if (p.status_inferido === 'Homologado') {
        current.homologado = true;
      }
    }
  });

  const processosUnicos = Object.keys(temposPorProcesso);
  metricas.totalProcessos = processosUnicos.length;

  let somaDuracaoTotalProcessos = 0;
  let totalProcessosComDuracao = 0;
  const listagemDuracoes: Array<{ processo: string; dias: number }> = [];

  processosUnicos.forEach(proc => {
    const data = temposPorProcesso[proc];
    
    if (data.homologado) {
      metricas.totalHomologados += 1;
    } else {
      metricas.totalEmAndamento += 1;
    }

    const duracaoMs = data.fim - data.inicio;
    const duracaoDias = Number((duracaoMs / (1000 * 60 * 60 * 24)).toFixed(1));
    listagemDuracoes.push({ processo: proc, dias: duracaoDias });
    
    if (data.count > 1) {
      somaDuracaoTotalProcessos += duracaoDias;
      totalProcessosComDuracao += 1;
    }
  });

  // Avg duration is calculated on processes with sequential documents, or all processes. Let's base it on processes with > 1 documents or all processes.
  metricas.tempoMedioProcesso = totalProcessosComDuracao > 0
    ? Number((somaDuracaoTotalProcessos / totalProcessosComDuracao).toFixed(1))
    : 0;

  // Average time between documents (excludes the first document per process since first document has 0 days gap)
  let somaDiasEntreDocumentos = 0;
  let documentosComIntervalo = 0;

  processos.forEach(p => {
    if (p.dias_entre_documentos > 0) {
      somaDiasEntreDocumentos += p.dias_entre_documentos;
      documentosComIntervalo += 1;
    }
  });

  metricas.tempoMedioDocumento = documentosComIntervalo > 0
    ? Number((somaDiasEntreDocumentos / documentosComIntervalo).toFixed(1))
    : 0;

  // Sorting for fastest / slowest processes
  const ordenadosPorTempo = [...listagemDuracoes].sort((a, b) => b.dias - a.dias);
  
  metricas.processosMaisLentos = ordenadosPorTempo.slice(0, 3);
  metricas.processosMaisRapidos = [...listagemDuracoes]
    .filter(p => p.dias > 0) // only processes that actually spent time are meaningful for "fastest" tracking, or if all are 0 we fallback
    .sort((a, b) => a.dias - b.dias)
    .slice(0, 3);

  if (metricas.processosMaisRapidos.length === 0) {
    metricas.processosMaisRapidos = ordenadosPorTempo.slice(-3).reverse();
  }

  return metricas;
}

/**
 * Format datetime for humans
 */
export function formatarDataHora(dataString: string): string {
  try {
    const date = new Date(dataString);
    if (isNaN(date.getTime())) return dataString;
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return dataString;
  }
}
