/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  getSupabaseClient, 
  checkSupabaseConfigured, 
  TABELA_HISTORICO_PROCESSOS 
} from './lib/supabase';
import { 
  processarRegistros, 
  calcularMetricasGlobais 
} from './lib/utils';
import { HistoricoProcesso, ProcessoCalculado, FilterState } from './types';
import { DEMO_DATA_HISTORICO } from './data/demo_data';

// Component imports
import ThemeToggle from './components/ThemeToggle';
import DashboardMetrics from './components/DashboardMetrics';
import Filters from './components/Filters';
import TimelineTable from './components/TimelineTable';

// Icon imports
import { 
  Building2, 
  Database, 
  DatabaseBackup, 
  CheckCircle, 
  AlertTriangle, 
  HelpCircle,
  ExternalLink,
  ChevronRight,
  Sparkles
} from 'lucide-react';

const INITIAL_FILTERS: FilterState = {
  periodoInicio: '',
  periodoFim: '',
  processo: 'Todos',
  modalidade: 'Todos',
  status: 'Todos',
  objeto: 'Todos',
  busca: '',
  tipoHomologacao: 'todos'
};

export default function App() {
  const [useDemoData, setUseDemoData] = useState<boolean>(!checkSupabaseConfigured());
  const [rawDados, setRawDados] = useState<HistoricoProcesso[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [filters, setFilters] = useState<FilterState>(INITIAL_FILTERS);

  // Initialize and load data from Supabase or Fallback to Demo Data
  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      setErrorMessage(null);

      const supabase = getSupabaseClient();
      const configured = checkSupabaseConfigured();

      if (useDemoData || !supabase || !configured) {
        // Load demo data
        setRawDados(DEMO_DATA_HISTORICO);
        setIsLoading(false);
        return;
      }

      try {
        // Query historians sorted chronologically per requirements
        const { data, error } = await supabase
          .from(TABELA_HISTORICO_PROCESSOS)
          .select('*')
          .order('processo', { ascending: true })
          .order('data_hora', { ascending: true });

        if (error) {
          throw new Error(error.message);
        }

        if (data && data.length > 0) {
          setRawDados(data);
        } else {
          // If connection works but table is empty, notify but offer demo data
          setRawDados([]);
          setErrorMessage(`A tabela '${TABELA_HISTORICO_PROCESSOS}' está acessível, mas retornou zero registros.`);
        }
      } catch (err: any) {
        console.error('Erro de conexão Supabase:', err);
        setErrorMessage(err.message || 'Erro de rede desconhecido ao ler dados do Supabase.');
        
        // Auto-fallback so workspace previews are never entirely blank or broken
        setUseDemoData(true);
        setRawDados(DEMO_DATA_HISTORICO);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, [useDemoData]);

  // Compute metrics and process times
  const processedDados = useMemo(() => {
    return processarRegistros(rawDados);
  }, [rawDados]);

  // Apply frontend filters
  const filteredDados = useMemo(() => {
    return processedDados.filter((item) => {
      // Date range filter
      if (filters.periodoInicio) {
        const itemTime = new Date(item.data_hora).getTime();
        const startTime = new Date(filters.periodoInicio).getTime();
        if (itemTime < startTime) return false;
      }
      if (filters.periodoFim) {
        const itemTime = new Date(item.data_hora).getTime();
        const endTime = new Date(filters.periodoFim + 'T23:59:59Z').getTime(); // align end-of-day
        if (itemTime > endTime) return false;
      }

      // Process filter
      if (filters.processo !== 'Todos' && item.processo !== filters.processo) {
        return false;
      }

      // Modality filter
      if (filters.modalidade !== 'Todos' && item.modalidade !== filters.modalidade) {
        return false;
      }

      // Status filter
      if (filters.status !== 'Todos' && item.status_inferido !== filters.status) {
        return false;
      }

      // Object filter
      if (filters.objeto !== 'Todos' && item.objeto !== filters.objeto) {
        return false;
      }

      // Text search query filter (documento, descricao, protocolo)
      if (filters.busca.trim()) {
        const searchVal = filters.busca.toLowerCase();
        const matchesDoc = (item.documento || '').toLowerCase().includes(searchVal);
        const matchesDesc = (item.descricao || '').toLowerCase().includes(searchVal);
        const matchesProt = (item.protocolo || '').toLowerCase().includes(searchVal);
        if (!matchesDoc && !matchesDesc && !matchesProt) {
          return false;
        }
      }

      // Quick filter tabs (todos | homologados | nao_homologados)
      if (filters.tipoHomologacao === 'homologados' && item.status_inferido !== 'Homologado') {
        return false;
      }
      if (filters.tipoHomologacao === 'nao_homologados' && item.status_inferido === 'Homologado') {
        return false;
      }

      return true;
    });
  }, [processedDados, filters]);

  // Calculate global metrics based on current filtered/processed files
  const activeMetrics = useMemo(() => {
    return calcularMetricasGlobais(filteredDados);
  }, [filteredDados]);

  // Clear handler
  const handleClearFilters = () => {
    setFilters(INITIAL_FILTERS);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* Informative Database Sync Banner */}
      <div className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200/60 dark:border-slate-800/60 px-4 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2.5 font-semibold text-slate-600 dark:text-slate-300">
            {useDemoData ? (
              <>
                <DatabaseBackup className="h-[14px] w-[14px] text-amber-500 animate-pulse" />
                <span>
                  Modo Demonstrativo: exibindo dados simulados. Insira suas credenciais Supabase para ler seu banco.
                </span>
              </>
            ) : (
              <>
                <Database className="h-[14px] w-[14px] text-emerald-500" />
                <span className="text-emerald-600 dark:text-emerald-400">
                  Banco Supabase Conectado com Sucesso! Sincronizando tabela: <code className="font-mono bg-emerald-50 dark:bg-emerald-950/40 px-1 py-0.5 rounded text-[11px] font-bold">{TABELA_HISTORICO_PROCESSOS}</code>.
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3">
            {checkSupabaseConfigured() ? (
              <button
                onClick={() => setUseDemoData(p => !p)}
                className="px-2.5 py-1 text-[11px] font-bold rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-650 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-750 transition-all cursor-pointer"
              >
                {useDemoData ? 'Ativar Conexão Real' : 'Forçar Dados Mock'}
              </button>
            ) : (
              <span className="text-slate-400 dark:text-slate-500 text-[11px]">
                Preencha <code className="font-mono bg-slate-200 dark:bg-slate-800 px-1 rounded">VITE_SUPABASE_URL</code> no seu segredo.
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Top Header */}
      <header className="bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-850 px-6 py-5 shadow-2xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-teal-500 to-blue-600 flex items-center justify-center text-white font-black text-lg shadow-sm shadow-teal-500/10">
              M
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black tracking-tight text-slate-850 dark:text-slate-100 uppercase">
                  Monitor de Licitações
                </h1>
                <span className="text-[10px] bg-teal-50 dark:bg-teal-950 text-teal-700 dark:text-teal-400 font-extrabold px-1.5 py-0.5 rounded-md border border-teal-200/50">
                  v1.2
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Acompanhamento e estatísticas de trâmite de editais e processos públicos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs font-semibold text-slate-400 font-mono">
              {new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Content Body Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        
        {/* Error Notification Alert */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <h4 className="font-bold text-amber-800 dark:text-amber-400">Aviso do Supabase</h4>
              <p className="text-amber-600 dark:text-amber-500 leading-relaxed">
                {errorMessage}
              </p>
              <p className="text-slate-500 dark:text-slate-400 text-[11px] pt-1 leading-relaxed">
                Revertendo para renderizar estatísticas simuladas localmente para não interromper a navegação no painel. Verifique as credenciais do Supabase.
              </p>
            </div>
          </div>
        )}

        {/* Global Key Metrics Panels Row */}
        <section aria-label="Métricas Globais do Painel">
          <DashboardMetrics metrics={activeMetrics} isLoading={isLoading} />
        </section>

        {/* Advanced Filters Block */}
        <section aria-label="Filtros do Painel">
          <Filters 
            filters={filters} 
            setFilters={setFilters} 
            dadosOriginais={processedDados} 
            onClear={handleClearFilters} 
          />
        </section>

        {/* Selected Filter Indicators */}
        {(filters.busca || filters.processo !== 'Todos' || filters.modalidade !== 'Todos' || filters.status !== 'Todos' || filters.objeto !== 'Todos' || filters.periodoInicio || filters.periodoFim) && (
          <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-slate-100/60 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/40 text-xs">
            <span className="font-bold text-slate-500 dark:text-slate-400">Filtros ativos:</span>
            {filters.busca && (
              <span className="px-2 py-0.5 bg-white dark:bg-slate-850 rounded border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350">
                Busca: <strong>{filters.busca}</strong>
              </span>
            )}
            {filters.processo !== 'Todos' && (
              <span className="px-2 py-0.5 bg-white dark:bg-slate-850 rounded border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350">
                Processo: <strong>{filters.processo}</strong>
              </span>
            )}
            {filters.modalidade !== 'Todos' && (
              <span className="px-2 py-0.5 bg-white dark:bg-slate-850 rounded border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350">
                Modalidade: <strong>{filters.modalidade}</strong>
              </span>
            )}
            {filters.status !== 'Todos' && (
              <span className="px-2 py-0.5 bg-white dark:bg-slate-850 rounded border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350">
                Status: <strong>{filters.status}</strong>
              </span>
            )}
            {filters.objeto !== 'Todos' && (
              <span className="px-2 py-0.5 bg-white dark:bg-slate-850 rounded border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350">
                Objeto: <strong>{filters.objeto}</strong>
              </span>
            )}
            {(filters.periodoInicio || filters.periodoFim) && (
              <span className="px-2 py-0.5 bg-white dark:bg-slate-850 rounded border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-350">
                Período: <strong>{filters.periodoInicio || 'início'}</strong> até <strong>{filters.periodoFim || 'hoje'}</strong>
              </span>
            )}
            <button 
              onClick={handleClearFilters}
              className="text-teal-600 dark:text-teal-400 hover:underline font-bold ml-1.5 cursor-pointer"
            >
              Excluir todos
            </button>

            <span className="ml-auto font-semibold text-slate-500">
              Contagem filtrada: <strong>{filteredDados.length}</strong> de {processedDados.length}
            </span>
          </div>
        )}

        {/* Detailed Timeline Table view container */}
        <section aria-label="Visualização de Dados e Linhas do Tempo">
          <TimelineTable dados={filteredDados} isLoading={isLoading} />
        </section>

        {/* Setup and Deploy Tips Block */}
        <section className="bg-gradient-to-r from-teal-500/10 to-blue-500/10 border border-teal-500/20 dark:border-teal-400/20 rounded-2xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-teal-600 dark:text-teal-400 animate-pulse" />
              Como Conectar ao Seu Próprio Banco Supabase?
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              O aplicativo foi projetado para ler diretamente da tabela <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-[11px] font-bold text-slate-700 dark:text-slate-300">historico_processos</code>. Basta inserir as chaves públicas nos segredos da aplicação:
            </p>
            <ul className="text-xs text-slate-500 dark:text-slate-400 list-disc list-inside space-y-1">
              <li>Configurar <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">VITE_NEXT_PUBLIC_SUPABASE_URL</code></li>
              <li>Configurar <code className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded">VITE_NEXT_PUBLIC_SUPABASE_ANON_KEY</code></li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Sugestão de Schema SQL para Supabase:
            </h3>
            <pre className="font-mono p-3 bg-slate-900 text-slate-300 rounded-xl text-[10px] overflow-x-auto border border-slate-800 leading-relaxed max-h-36">
{`CREATE TABLE historico_processos (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  processo TEXT NOT NULL,
  data_hora TIMESTAMPTZ NOT NULL,
  documento TEXT NOT NULL,
  descricao TEXT,
  objeto TEXT,
  modalidade TEXT,
  protocolo TEXT
);`}
            </pre>
          </div>
        </section>
      </main>

      {/* Page Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-850 bg-white dark:bg-slate-900 py-8 px-6 mt-16">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-teal-600 dark:text-teal-500" />
            <span>© 2026 Monitor de Licitações. Pronto para deploy na Vercel ou Netlify.</span>
          </div>

          <div className="flex items-center gap-4">
            <a 
              href="https://supabase.com" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="hover:text-slate-600 dark:hover:text-slate-200 transition-colors flex items-center gap-1 font-semibold"
            >
              Supabase Docs <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
