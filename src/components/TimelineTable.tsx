/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Calendar, 
  Tag, 
  Hash, 
  Clock, 
  ArrowRight, 
  TrendingUp, 
  CalendarDays,
  FileCheck2,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  ListOrdered,
  HelpCircle,
  FileSpreadsheet
} from 'lucide-react';
import { ProcessoCalculado } from '../types';
import { formatarDataHora } from '../lib/utils';

interface TimelineTableProps {
  dados: ProcessoCalculado[];
  isLoading: boolean;
}

type ViewMode = 'tabela' | 'timeline';

export default function TimelineTable({ dados, isLoading }: TimelineTableProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('timeline');
  const [sortField, setSortField] = useState<keyof ProcessoCalculado>('data_hora');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Sorting logic for table view
  const sortedDados = useMemo(() => {
    return [...dados].sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (aVal === undefined) return 1;
      if (bVal === undefined) return -1;

      // Type checks
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        if (sortField === 'data_hora') {
          return sortDirection === 'asc' 
            ? new Date(aVal).getTime() - new Date(bVal).getTime()
            : new Date(bVal).getTime() - new Date(aVal).getTime();
        }
        return sortDirection === 'asc' 
          ? aVal.localeCompare(bVal) 
          : bVal.localeCompare(aVal);
      }

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }

      return 0;
    });
  }, [dados, sortField, sortDirection]);

  // Paginated table data
  const paginatedTableRows = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return sortedDados.slice(startIndex, startIndex + itemsPerPage);
  }, [sortedDados, currentPage]);

  const totalPages = Math.ceil(sortedDados.length / itemsPerPage);

  // Grouped data for Timeline view (grouped by process, sorted chronologically inside each group)
  const groupedProcessos = useMemo(() => {
    const groups: Record<string, ProcessoCalculado[]> = {};
    dados.forEach(item => {
      if (!groups[item.processo]) {
        groups[item.processo] = [];
      }
      groups[item.processo].push(item);
    });

    // Sort documents inside each group chronologically asc
    Object.keys(groups).forEach(key => {
      groups[key].sort((a, b) => new Date(a.data_hora).getTime() - new Date(b.data_hora).getTime());
    });

    return groups;
  }, [dados]);

  // Handle table header click for sort toggle
  const handleSort = (field: keyof ProcessoCalculado) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const statusBadge = (status: 'Homologado' | 'Em andamento') => {
    if (status === 'Homologado') {
      return (
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-900/30">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Homologado
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-500 border border-amber-200/50 dark:border-amber-900/30">
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse" />
        Em andamento
      </span>
    );
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm">
        <div className="h-8 w-44 bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse mb-6" />
        <div className="space-y-4">
          <div className="h-11 w-full bg-slate-100 dark:bg-slate-800 rounded-lg animate-pulse" />
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 w-full bg-slate-50 dark:bg-slate-850 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-xs overflow-hidden">
      {/* Header com Navegação e Layout Toggle */}
      <div className="p-5 border-b border-slate-150 dark:border-slate-850 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-850 dark:text-slate-100 flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-teal-600 dark:text-teal-400" />
            Movimentações e Linhas do Tempo
          </h2>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            Visualização completa das publicações de processos licitatórios cadastrados.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl self-start sm:self-auto border border-slate-200/40 dark:border-slate-850/60 shadow-2xs">
          <button
            onClick={() => setViewMode('timeline')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
              viewMode === 'timeline'
                ? 'bg-white dark:bg-slate-900 text-teal-650 dark:text-teal-400 shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            Linha do Tempo
          </button>
          <button
            onClick={() => {
              setViewMode('tabela');
              setCurrentPage(1);
            }}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer ${
              viewMode === 'tabela'
                ? 'bg-white dark:bg-slate-900 text-teal-650 dark:text-teal-400 shadow-2xs'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <ListOrdered className="h-3.5 w-3.5" />
            Tabela Detalhada
          </button>
        </div>
      </div>

      {/* Empty State */}
      {dados.length === 0 && (
        <div className="p-16 text-center">
          <div className="inline-flex p-4 rounded-full bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500 mb-4 border border-slate-100 dark:border-slate-800">
            <HelpCircle className="h-8 w-8" />
          </div>
          <h3 className="text-sm font-bold text-slate-750 dark:text-slate-350">
            Nenhum resultado encontrado
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
            Experimente limpar filtros ou conferir a conexão técnica do banco Supabase para receber dados válidos.
          </p>
        </div>
      )}

      {/* Condicional de Views */}
      {dados.length > 0 && viewMode === 'tabela' && (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-950/50 border-b border-slate-150 dark:border-slate-850 text-xs font-semibold text-slate-500 dark:text-slate-400 select-none">
                <th className="p-4 cursor-pointer hover:text-slate-800 dark:hover:text-slate-200" onClick={() => handleSort('processo')}>
                  <div className="flex items-center gap-1.5">
                    Processo
                    {sortField === 'processo' ? (sortDirection === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />) : null}
                  </div>
                </th>
                <th className="p-4 cursor-pointer hover:text-slate-800 dark:hover:text-slate-200" onClick={() => handleSort('data_hora')}>
                  <div className="flex items-center gap-1.5">
                    Data/Hora
                    {sortField === 'data_hora' ? (sortDirection === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />) : null}
                  </div>
                </th>
                <th className="p-4 cursor-pointer hover:text-slate-800 dark:hover:text-slate-200" onClick={() => handleSort('documento')}>
                  <div className="flex items-center gap-1.5">
                    Documento
                    {sortField === 'documento' ? (sortDirection === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />) : null}
                  </div>
                </th>
                <th className="p-4">Descrição</th>
                <th className="p-4 cursor-pointer hover:text-slate-800 dark:hover:text-slate-200" onClick={() => handleSort('modalidade')}>
                  <div className="flex items-center gap-1.5">
                    Modalidade
                    {sortField === 'modalidade' ? (sortDirection === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />) : null}
                  </div>
                </th>
                <th className="p-4">Objeto e Protocolo</th>
                <th className="p-4 text-center cursor-pointer hover:text-slate-800 dark:hover:text-slate-200 text-teal-650 dark:text-teal-400" onClick={() => handleSort('dias_entre_documentos')}>
                  <div className="flex items-center justify-center gap-1.5">
                    Gap (Dias)
                    {sortField === 'dias_entre_documentos' ? (sortDirection === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />) : null}
                  </div>
                </th>
                <th className="p-4 text-center cursor-pointer hover:text-slate-800 dark:hover:text-slate-200 text-blue-650 dark:text-blue-400" onClick={() => handleSort('dias_acumulados')}>
                  <div className="flex items-center justify-center gap-1.5">
                    Acumulado (Dias)
                    {sortField === 'dias_acumulados' ? (sortDirection === 'asc' ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />) : null}
                  </div>
                </th>
                <th className="p-4">Status Inferido</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-850 text-sm text-slate-700 dark:text-slate-300">
              <AnimatePresence mode="popLayout">
                {paginatedTableRows.map((item, idx) => (
                  <motion.tr 
                    key={item.id || `${item.processo}-${item.data_hora}-${idx}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.15 }}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-850/40 transition-colors"
                  >
                    <td className="p-4 font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {item.processo}
                    </td>
                    <td className="p-4 text-xs font-semibold whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {formatarDataHora(item.data_hora)}
                    </td>
                    <td className="p-4 font-semibold text-slate-750 dark:text-slate-250 whitespace-nowrap">
                      {item.documento}
                    </td>
                    <td className="p-4 text-xs max-w-xs truncate" title={item.descricao}>
                      {item.descricao}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs rounded-md bg-slate-100 dark:bg-slate-800 font-semibold text-slate-600 dark:text-slate-400">
                        {item.modalidade || 'N/D'}
                      </span>
                    </td>
                    <td className="p-4 text-xs max-w-2xs whitespace-normal">
                      <div className="truncate font-semibold text-slate-500" title={item.objeto}>{item.objeto}</div>
                      <div className="font-mono text-[10px] text-slate-400 mt-0.5">{item.protocolo}</div>
                    </td>
                    <td className="p-4 text-center font-bold text-slate-850 dark:text-slate-200 whitespace-nowrap">
                      {item.dias_entre_documentos > 0 ? (
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-teal-50 dark:bg-teal-950/30 text-teal-700 dark:text-teal-400 font-mono text-xs">
                          {item.dias_entre_documentos}
                        </div>
                      ) : (
                        <span className="text-slate-350 dark:text-slate-700 text-xs">-</span>
                      )}
                    </td>
                    <td className="p-4 text-center font-bold text-slate-850 dark:text-slate-200 whitespace-nowrap">
                      {item.dias_acumulados > 0 ? (
                        <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 font-mono text-xs">
                          {item.dias_acumulados} d
                        </div>
                      ) : (
                        <span className="text-slate-350 dark:text-slate-700 text-xs">Comício</span>
                      )}
                    </td>
                    <td className="p-4 whitespace-nowrap">
                      {statusBadge(item.status_inferido)}
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="p-4 bg-slate-50 dark:bg-slate-950/50 border-t border-slate-150 dark:border-slate-850 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Mostrando {Math.min(sortedDados.length, (currentPage - 1) * itemsPerPage + 1)} - {Math.min(sortedDados.length, currentPage * itemsPerPage)} de {sortedDados.length} movimentações
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 disabled:opacity-40 transition-colors duration-150 cursor-pointer"
                >
                  Anterior
                </button>
                <div className="flex items-center gap-1 text-xs text-slate-500 font-semibold px-2">
                  <span>Pág.</span>
                  <span className="font-bold text-slate-800 dark:text-slate-200">{currentPage}</span>
                  <span>de</span>
                  <span>{totalPages}</span>
                </div>
                <button
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 disabled:opacity-40 transition-colors duration-150 cursor-pointer"
                >
                  Próxima
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TIMELINE POR PROCESSO GRUPADO */}
      {dados.length > 0 && viewMode === 'timeline' && (
        <div className="p-6 space-y-10">
          {Object.keys(groupedProcessos).map((processoKey) => {
            const listDocs = groupedProcessos[processoKey];
            const firstDoc = listDocs[0];
            const lastDoc = listDocs[listDocs.length - 1];
            
            // Calculate total time
            const totalProcessDuration = lastDoc.dias_acumulados;
            const statusGeral = lastDoc.status_inferido;

            return (
              <motion.div 
                key={processoKey}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-5 border border-slate-150 dark:border-slate-800 rounded-2xl bg-slate-50/50 dark:bg-slate-950/20 shadow-2xs space-y-4"
              >
                {/* Meta de Cabeçalho do Processo */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200/60 dark:border-slate-800 pb-3 gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-black text-slate-800 dark:text-slate-100 bg-teal-100/60 text-teal-800 dark:bg-teal-950/60 dark:text-teal-400 px-3 py-1.5 rounded-xl border border-teal-200/40 dark:border-teal-900/40 whitespace-nowrap">
                        {processoKey}
                      </span>
                      {statusBadge(statusGeral)}
                    </div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mt-1">
                      <Tag className="h-3.5 w-3.5 text-slate-450" />
                      <span>Modalidade: {firstDoc.modalidade || 'N/D'}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="flex items-center gap-1 px-3 py-1.5 text-xs font-bold rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 border border-blue-150/45">
                      <Clock className="h-3.5 w-3.5" />
                      Duração Total: {totalProcessDuration} dias
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      {listDocs.length} {listDocs.length === 1 ? 'movimento' : 'movimentações'}
                    </span>
                  </div>
                </div>

                {/* Descrição do Objeto */}
                <div className="p-3 bg-white dark:bg-slate-900 border border-slate-150 dark:border-slate-850 rounded-xl">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Objeto do Certame</div>
                  <div className="text-xs font-bold text-slate-700 dark:text-slate-300 mt-1">{firstDoc.objeto}</div>
                </div>

                {/* Timeline Tree */}
                <div className="relative pl-6 lg:pl-10 space-y-6 pt-2">
                  {/* Vertical bar */}
                  <div className="absolute left-2.5 top-0 bottom-6 w-0.5 bg-slate-200 dark:bg-slate-800/80" />

                  {listDocs.map((item, index) => {
                    const isFirst = index === 0;
                    const isLast = index === listDocs.length - 1;
                    const isHomologadoKeyword = 
                      (item.documento || '').toLowerCase().includes('homologado') || 
                      (item.documento || '').toLowerCase().includes('homologação') ||
                      (item.descricao || '').toLowerCase().includes('homologado');

                    return (
                      <div key={index} className="relative group">
                        {/* Bullet points indicators */}
                        <div 
                          className={`absolute -left-6 lg:-left-10 mt-1.5 h-5 w-5 rounded-full border-4 bg-white dark:bg-slate-900 flex items-center justify-center transition-all duration-350 ${
                            isHomologadoKeyword 
                              ? 'border-emerald-500 group-hover:scale-125 select-none text-emerald-500'
                              : isFirst 
                                ? 'border-blue-500' 
                                : 'border-slate-350 dark:border-slate-750'
                          }`}
                        >
                          {isHomologadoKeyword && <FileCheck2 className="h-3.5 w-3.5" />}
                        </div>

                        {/* Document panel details */}
                        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-850 rounded-xl p-4 shadow-3xs hover:shadow-xs hover:border-slate-300 dark:hover:border-slate-750 transition-all duration-200 grid grid-cols-1 md:grid-cols-12 gap-3">
                          <div className="md:col-span-8 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-extrabold text-slate-800 dark:text-slate-200">
                                {item.documento}
                              </span>
                              <div className="inline-flex items-center gap-1 text-[10px] font-mono font-semibold text-slate-400 bg-slate-50 dark:bg-slate-950 px-2 py-0.5 rounded border border-slate-100 dark:border-slate-850">
                                <Hash className="h-3 w-3" />
                                {item.protocolo}
                              </div>
                            </div>
                            <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed font-medium">
                              {item.descricao}
                            </p>
                            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 pt-1">
                              <Calendar className="h-3.5 w-3.5 text-slate-400" />
                              <span>Publicado em: {formatarDataHora(item.data_hora)}</span>
                            </div>
                          </div>

                          {/* Computed calculations metrics on the card */}
                          <div className="md:col-span-4 flex md:flex-col justify-end md:justify-center items-end border-t md:border-t-0 md:border-l border-slate-100 dark:border-slate-850 pt-2 md:pt-0 md:pl-4 gap-3 md:gap-2 text-right">
                            {/* Days delay since previous document */}
                            {!isFirst && (
                              <div className="space-y-0.5">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Gap desde Anterior</span>
                                <span className="text-xs font-extrabold text-teal-650 dark:text-teal-400 font-mono bg-teal-50 dark:bg-teal-950/20 px-2 py-1 rounded-md border border-teal-100/50 dark:border-teal-900/20 inline-block">
                                  +{item.dias_entre_documentos} {item.dias_entre_documentos === 1 ? 'dia' : 'dias'}
                                </span>
                              </div>
                            )}

                            {/* Acumulated days */}
                            <div className="space-y-0.5">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Duração Acumulada</span>
                              <span className="text-xs font-extrabold text-blue-650 dark:text-blue-400 font-mono bg-blue-50 dark:bg-blue-950/20 px-2 py-1 rounded-md border border-blue-100/50 dark:border-blue-900/20 inline-block">
                                {item.dias_acumulados === 0 ? 'Marco inicial' : `${item.dias_acumulados} dias`}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
