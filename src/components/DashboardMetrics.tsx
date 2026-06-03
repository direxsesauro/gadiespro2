/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { 
  FolderOpen, 
  Layers, 
  CheckCircle, 
  AlertCircle, 
  Hourglass, 
  CalendarRange, 
  TrendingUp, 
  TrendingDown,
  Info 
} from 'lucide-react';
import { DashboardMetricsType } from '../types';

interface DashboardMetricsProps {
  metrics: DashboardMetricsType;
  isLoading: boolean;
}

export default function DashboardMetrics({ metrics, isLoading }: DashboardMetricsProps) {
  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.4, ease: 'easeOut' }
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <div 
            key={i} 
            className="h-32 rounded-2xl bg-slate-100 dark:bg-slate-800/50 animate-pulse border border-slate-200/50 dark:border-slate-800/50"
          />
        ))}
        <div className="h-44 md:col-span-2 rounded-2xl bg-slate-100 dark:bg-slate-800/50 animate-pulse border border-slate-200/50 dark:border-slate-800/50 col-span-1 lg:col-span-4" />
      </div>
    );
  }

  return (
    <motion.div 
      className="space-y-6 mb-8"
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      {/* Primeiras métricas numéricas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Processos */}
        <motion.div 
          id="metric-total-processos"
          variants={cardVariants}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-blue-500/30 dark:hover:border-blue-500/30 transition-all duration-300 shadow-sm flex items-center gap-4 group hover:shadow-md"
        >
          <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 group-hover:scale-105 transition-transform duration-200">
            <FolderOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Total de Processos
            </p>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">
              {metrics.totalProcessos}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Cadastrados no sistema</p>
          </div>
        </motion.div>

        {/* Total Documentos */}
        <motion.div 
          id="metric-total-docs"
          variants={cardVariants}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-teal-500/30 dark:hover:border-teal-500/30 transition-all duration-300 shadow-sm flex items-center gap-4 group hover:shadow-md"
        >
          <div className="p-3.5 rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-600 dark:text-teal-400 group-hover:scale-105 transition-transform duration-200">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Movimentações
            </p>
            <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mt-1">
              {metrics.totalMovimentacoes}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Documentos na timeline</p>
          </div>
        </motion.div>

        {/* Processos Homologados */}
        <motion.div 
          id="metric-total-homologados"
          variants={cardVariants}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-emerald-500/30 dark:hover:border-emerald-500/30 transition-all duration-300 shadow-sm flex items-center gap-4 group hover:shadow-md"
        >
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 group-hover:scale-105 transition-transform duration-200">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Homologados
            </p>
            <h3 className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              {metrics.totalHomologados}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {metrics.totalProcessos > 0 
                ? `${Math.round((metrics.totalHomologados / metrics.totalProcessos) * 100)}% de conclusão`
                : 'Sem processos'}
            </p>
          </div>
        </motion.div>

        {/* Em Andamento */}
        <motion.div 
          id="metric-total-em-andamento"
          variants={cardVariants}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-amber-500/30 dark:hover:border-amber-500/30 transition-all duration-300 shadow-sm flex items-center gap-4 group hover:shadow-md"
        >
          <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-500 group-hover:scale-105 transition-transform duration-200">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Em Andamento
            </p>
            <h3 className="text-2xl font-bold text-amber-600 dark:text-amber-500 mt-1">
              {metrics.totalEmAndamento}
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">Sem indício de homologação</p>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Médias de Tempos */}
        <motion.div 
          id="metric-time-averages"
          variants={cardVariants}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between"
        >
          <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2 mb-4">
            <Hourglass className="h-4.5 w-4.5 text-teal-600 dark:text-teal-400" />
            Métricas de Tempo Médio
          </h4>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-850">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs text-slate-400 dark:text-slate-500 block">Tempo Médio do Processo</span>
                  <span className="text-lg font-bold text-slate-700 dark:text-slate-200">
                    {metrics.tempoMedioProcesso} {metrics.tempoMedioProcesso === 1 ? 'dia' : 'dias'}
                  </span>
                </div>
                <Info className="h-4 w-4 text-slate-300 dark:text-slate-600" title="Tempo total do início ao último documento, ponderado por processo." />
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1 rounded-full mt-3 overflow-hidden">
                <div 
                  className="bg-teal-500 h-full rounded-full transition-all duration-1000" 
                  style={{ width: `${Math.min(100, Math.max(10, metrics.tempoMedioProcesso * 2))}%` }} 
                />
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-850">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs text-slate-400 dark:text-slate-500 block">Gargalo Médio por Doc.</span>
                  <span className="text-lg font-bold text-slate-700 dark:text-slate-200">
                    {metrics.tempoMedioDocumento} {metrics.tempoMedioDocumento === 1 ? 'dia' : 'dias'}
                  </span>
                </div>
                <CalendarRange className="h-4 w-4 text-slate-300 dark:text-slate-600" title="Intervalo médio de dias decorridos entre cada envio ou portaria de documento." />
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1 rounded-full mt-3 overflow-hidden">
                <div 
                  className="bg-blue-500 h-full rounded-full transition-all duration-1000" 
                  style={{ width: `${Math.min(100, Math.max(10, metrics.tempoMedioDocumento * 5))}%` }} 
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Processos Mais Lentos */}
        <motion.div 
          id="metric-slowest"
          variants={cardVariants}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between"
        >
          <div>
            <h4 className="text-sm font-bold text-rose-600 dark:text-rose-450 flex items-center gap-2 mb-3">
              <TrendingUp className="h-4.5 w-4.5" />
              Processos com Maior Tramitação (Gargalo)
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">
              Identificador dos processos mais lentos em dias decorridos.
            </p>
          </div>

          <div className="space-y-2.5">
            {metrics.processosMaisLentos.length === 0 ? (
              <p className="text-xs text-slate-400">Nenhum registro para exibir.</p>
            ) : (
              metrics.processosMaisLentos.map((item, index) => (
                <div 
                  key={index} 
                  className="flex items-center justify-between p-2.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/10 border border-rose-100/50 dark:border-rose-900/20"
                >
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-350 bg-white dark:bg-slate-850 px-2 py-1 rounded-md border border-slate-100 dark:border-slate-800 shadow-2xs">
                    {item.processo}
                  </span>
                  <span className="text-xs font-bold text-rose-700 dark:text-rose-450">
                    {item.dias} dias
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>

        {/* Processos Mais Rápidos */}
        <motion.div 
          id="metric-fastest"
          variants={cardVariants}
          className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-sm flex flex-col justify-between"
        >
          <div>
            <h4 className="text-sm font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-2 mb-3">
              <TrendingDown className="h-4.5 w-4.5" />
              Processos com Tramitação Ágil
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-4">
              Processos que performaram de início ao fim em menor tempo.
            </p>
          </div>

          <div className="space-y-2.5">
            {metrics.processosMaisRapidos.length === 0 ? (
              <p className="text-xs text-slate-400">Nenhum registro para exibir.</p>
            ) : (
              metrics.processosMaisRapidos.map((item, index) => (
                <div 
                  key={index} 
                  className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-900/20"
                >
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-350 bg-white dark:bg-slate-850 px-2 py-1 rounded-md border border-slate-100 dark:border-slate-800 shadow-2xs">
                    {item.processo}
                  </span>
                  <span className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                    {item.dias} {item.dias === 1 ? 'dia' : 'dias'}
                  </span>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
