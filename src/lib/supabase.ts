/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Fallback checking to prevent startup crash if keys are not set up yet
const metaEnv = (import.meta as any).env || {};
const supabaseUrl = metaEnv.VITE_NEXT_PUBLIC_SUPABASE_URL || metaEnv.VITE_SUPABASE_URL || '';
const supabaseAnonKey = metaEnv.VITE_NEXT_PUBLIC_SUPABASE_ANON_KEY || metaEnv.VITE_SUPABASE_ANON_KEY || '';

let supabaseClientInstance: SupabaseClient | null = null;
let isConfigured = false;

// Check if credentials are valid-looking
if (supabaseUrl && supabaseUrl !== 'MY_SUPABASE_URL' && supabaseAnonKey && supabaseAnonKey !== 'MY_SUPABASE_ANON_KEY') {
  try {
    supabaseClientInstance = createClient(supabaseUrl, supabaseAnonKey);
    isConfigured = true;
  } catch (error) {
    console.error('Falha ao inicializar o cliente do Supabase:', error);
  }
}

export function getSupabaseClient(): SupabaseClient | null {
  return supabaseClientInstance;
}

export function checkSupabaseConfigured(): boolean {
  return isConfigured;
}

// Table name config that can be easily customized in one place as requested
export const TABELA_HISTORICO_PROCESSOS = 'historico_processos';
