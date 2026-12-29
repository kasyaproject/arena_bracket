import { supabase } from '@/lib/supabase'
import type { Game, ScoreFormat } from '@/types'

interface GameRow {
  id: string
  name: string
  category: string
  default_score_format: ScoreFormat
  icon_url?: string | null
}

function mapGameRow(row: GameRow): Game {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    defaultScoreFormat: row.default_score_format,
    iconUrl: row.icon_url ?? null,
  }
}

export async function fetchGames(): Promise<Game[]> {
  const { data, error } = await supabase
    .from('games')
    .select('*')
    .order('category', { ascending: true })
    .order('name', { ascending: true })

  if (error) throw error
  return (data as GameRow[]).map(mapGameRow)
}

export interface CreateGameInput {
  name: string
  category: string
  defaultScoreFormat: ScoreFormat
  createdBy: string
}

export async function createGame(input: CreateGameInput): Promise<Game> {
  const { data, error } = await supabase
    .from('games')
    .insert({
      name: input.name.trim(),
      category: input.category,
      default_score_format: input.defaultScoreFormat,
      created_by: input.createdBy,
    })
    .select('id, name, category, default_score_format')
    .single()

  if (error) throw error
  return mapGameRow(data as GameRow)
}
