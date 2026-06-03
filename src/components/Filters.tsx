/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from 'react';
import { Search, RotateCcw, Calendar, Check, SlidersHorizontal, EyeOff, Eye } from 'lucide-react';
import { FilterState, ProcessoCalculado } from '../types';

interface FiltersProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  dadosOriginais: ProcessoCalculado[];
  onClear: () => void;
}

export default function Filters({ filters, setFilters, dadosOriginais, onClear }: FiltersProps) {
  // Extract unique fields from data for dropdown selectors
  const uniqueProcessos = useMemo(() => {
    const list = dadosOriginais.map(d => d.processo);
    return Array.from(new Set(list)).sort();
  }, [dadosOriginais]);

  const uniqueModalidades = useMemo(() => {
    const list = dadosOriginais.map(d => d.modalidade).filter(Boolean);
    return Array.from(new Set(list)).sort();
  }, [dadosOriginais]);

  const uniqueObjetos = useMemo(() => {
    const list = dadosOriginais.map(d => d.objeto).filter(Boolean);
    // Keep them short or split nicely
    return Array.from(new Set(list)).sort();
  }, [dadosOriginais]);

  // Update specific fields on change
  const handleChange = (field: keyof FilterState, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div id="filters-container" className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/85 rounded-2xl p-5 shadow-sm space-y-5 transition-all duration-300">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4.5 w-4.5 text-teal-650 dark:text-teal-400" />
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
            Filtros de Pesquisa e Navegação
          </h3>
        </div>
        <button
          onClick={onClear}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors duration-200 cursor-pointer border border-slate-200/40 dark:border-slate-800/20"
        >
          <RotateCcw className="h-3 w-3" />
          Limpar Filtros
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Busca Textual */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
            Busca textual (Documento, Descrição ou Protocolo)
          </label>
          <div className="relative">
            <input
              type="text"
              value={filters.busca}
              onChange={(e) => handleChange('busca', e.target.value)}
              placeholder="Digite termos para buscar..."
              className="w-full pl-9 pr-4 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-850 focus:border-teal-500 focus:ring-2 focus:ring-teal-550/15 focus:outline-hidden transition-all placeholder-slate-400"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 block" />
          </div>
        </div>

        {/* Processo Selector */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
            Número do Processo
          </label>
          <select
            value={filters.processo}
            onChange={(e) => handleChange('processo', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-850 focus:border-teal-500 focus:outline-hidden transition-all"
          >
            <option value="Todos">Todos os processos ({uniqueProcessos.length})</option>
            {uniqueProcessos.map((proc, index) => (
              <option key={index} value={proc}>{proc}</option>
            ))}
          </select>
        </div>

        {/* Modalidade */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
            Modalidade
          </label>
          <select
            value={filters.modalidade}
            onChange={(e) => handleChange('modalidade', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-850 focus:border-teal-500 focus:outline-hidden transition-all"
          >
            <option value="Todos">Todas as modalidades ({uniqueModalidades.length})</option>
            {uniqueModalidades.map((mod, index) => (
              <option key={index} value={mod}>{mod}</option>
            ))}
          </select>
        </div>

        {/* Objeto */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
            Objeto principal
          </label>
          <select
            value={filters.objeto}
            onChange={(e) => handleChange('objeto', e.target.value)}
            className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-850 focus:border-teal-500 focus:outline-hidden transition-all"
          >
            <option value="Todos">Todos os objetos ({uniqueObjetos.length})</option>
            {uniqueObjetos.map((obj, index) => (
              <option key={index} value={obj}>
                {obj.length > 50 ? `${obj.substring(0, 47)}...` : obj}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-1.5">
        {/* Data Início */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
            Período Inicial (Data)
          </label>
          <div className="relative">
            <input
              type="date"
              value={filters.periodoInicio}
              onChange={(e) => handleChange('periodoInicio', e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-850 focus:outline-hidden focus:border-teal-500 focus:ring-0 transition-all"
            />
            <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 block" />
          </div>
        </div>

        {/* Data Fim */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
            Período Final (Data)
          </label>
          <div className="relative">
            <input
              type="date"
              value={filters.periodoFim}
              onChange={(e) => handleChange('periodoFim', e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 rounded-xl border border-slate-200 dark:border-slate-850 focus:outline-hidden focus:border-teal-500 focus:ring-0 transition-all"
            />
            <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400 block" />
          </div>
        </div>

        {/* Status Inferido */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
            Status Inferido
          </label>
          <div className="flex gap-1 bg-slate-50 dark:bg-slate-955 p-1 rounded-xl border border-slate-200 dark:border-slate-850">
            {['Todos', 'Homologado', 'Em andamento'].map((st) => (
              <button
                key={st}
                onClick={() => handleChange('status', st)}
                className={`flex-1 text-center py-1 px-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
                  filters.status === st
                    ? 'bg-white dark:bg-slate-900 text-teal-650 dark:text-teal-400 shadow-2xs border border-slate-100 dark:border-slate-800'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-250'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Filtro Rápido */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 block">
            Filtro Rápido (Exibição de Processos)
          </label>
          <div className="flex gap-1 bg-slate-50 dark:bg-slate-955 p-1 rounded-xl border border-slate-200 dark:border-slate-850">
            <button
              onClick={() => handleChange('tipoHomologacao', 'todos')}
              className={`flex-1 text-center py-1 px-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all duration-200 ${
                filters.tipoHomologacao === 'todos'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-2xs border border-slate-100 dark:border-slate-800'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => handleChange('tipoHomologacao', 'homologados')}
              className={`flex-1 text-center py-1 px-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all duration-200 ${
                filters.tipoHomologacao === 'homologados'
                  ? 'bg-white dark:bg-slate-900 text-emerald-600 dark:text-emerald-400 shadow-2xs border border-slate-100 dark:border-slate-800'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-250'
              }`}
              title="Apenas processos que possuem a homologação concluída"
            >
              Concluídos
            </button>
            <button
              onClick={() => handleChange('tipoHomologacao', 'nao_homologados')}
              className={`flex-1 text-center py-1 px-1.5 rounded-lg text-xs font-medium cursor-pointer transition-all duration-200 ${
                filters.tipoHomologacao === 'nao_homologados'
                  ? 'bg-white dark:bg-slate-900 text-amber-600 dark:text-amber-500 shadow-2xs border border-slate-100 dark:border-slate-800'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-250'
              }`}
              title="Processos ainda em andamento de instrução"
            >
              Em aberto
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
