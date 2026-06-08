import { supabase } from '../db/supabase';
import { LevelInfo, LevelDetail, RecordSubmit, RankItem } from '../types';

export class DataService {
  static async fetchLevels(): Promise<LevelInfo[]> {
    const { data, error } = await supabase
      .from('levels')
      .select('level_id, level_name')
      .order('level_id', { ascending: true });
    
    if (error) {
      console.error('fetchLevels error:', error);
      return [];
    }
    return data as LevelInfo[];
  }

  static async fetchLevelDetail(id: number): Promise<LevelDetail | null> {
    const { data, error } = await supabase
      .from('levels')
      .select('*')
      .eq('level_id', id)
      .maybeSingle();
      
    if (error || !data) {
      console.error('fetchLevelDetail error:', error);
      return null;
    }
    return data as LevelDetail;
  }

  static async submitRecord(record: RecordSubmit): Promise<{ isNewRecord: boolean }> {
    // Check if record exists
    const { data: existingRecord } = await supabase
      .from('records')
      .select('record_id, min_steps')
      .eq('user_id', record.userId)
      .eq('level_id', record.levelId)
      .maybeSingle();

    if (existingRecord) {
      if (record.steps < existingRecord.min_steps) {
        // Update record
        const { error } = await supabase
          .from('records')
          .update({ min_steps: record.steps, finish_time: new Date().toISOString() })
          .eq('record_id', existingRecord.record_id);
        if (error) console.error('update record error:', error);
        return { isNewRecord: true };
      }
      return { isNewRecord: false };
    } else {
      // Insert new record
      const { error } = await supabase
        .from('records')
        .insert({
          user_id: record.userId,
          level_id: record.levelId,
          min_steps: record.steps
        });
      if (error) console.error('insert record error:', error);
      return { isNewRecord: true };
    }
  }

  static async fetchRank(levelId: number): Promise<RankItem[]> {
    const { data, error } = await supabase
      .from('records')
      .select('min_steps, finish_time, profiles!inner(username)')
      .eq('level_id', levelId)
      .order('min_steps', { ascending: true })
      .order('finish_time', { ascending: true })
      .limit(10);
      
    if (error) {
      console.error('fetchRank error:', error);
      return [];
    }
    
    return data.map((item: any) => ({
      username: item.profiles.username,
      min_steps: item.min_steps,
      finish_time: item.finish_time
    }));
  }

  static async fetchPersonalBest(userId: string, levelId: number): Promise<number | null> {
    const { data, error } = await supabase
      .from('records')
      .select('min_steps')
      .eq('user_id', userId)
      .eq('level_id', levelId)
      .maybeSingle();
      
    if (error || !data) return null;
    return data.min_steps;
  }
}
