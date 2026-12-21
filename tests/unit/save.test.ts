import { describe, expect, it } from 'vitest';
import { freshSave, loadSave, migrate, writeSave, clearSave, SAVE_KEY, SAVE_VERSION } from '../../src/storage/save';

class MemStorage {
  m = new Map<string, string>();
  getItem(k: string) {
    return this.m.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.m.set(k, v);
  }
  removeItem(k: string) {
    this.m.delete(k);
  }
}

describe('save storage', () => {
  it('round-trips a save', () => {
    const st = new MemStorage() as unknown as Storage;
    const s = freshSave();
    s.player = { name: 'Ada', createdAt: 1 };
    s.settings.music = true;
    s.results['tokyo-photo'] = { scenarioId: 'tokyo-photo', bestScore: 500 } as never;
    expect(writeSave(s, st)).toBe(true);
    const back = loadSave(st);
    expect(back.player?.name).toBe('Ada');
    expect(back.settings.music).toBe(true);
    expect(back.results['tokyo-photo'].bestScore).toBe(500);
  });
  it('migrates partial and corrupt data safely', () => {
    const st = new MemStorage() as unknown as Storage;
    st.setItem(SAVE_KEY, '{not json');
    expect(loadSave(st).player).toBeNull();
    const m = migrate({ player: { name: 'Old', createdAt: 0 }, settings: { sound: false } });
    expect(m.version).toBe(SAVE_VERSION);
    expect(m.settings.sound).toBe(false);
    expect(m.settings.sfx).toBe(true);
    expect(m.stats.hintsUsed).toBe(0);
  });
  it('clears the save', () => {
    const st = new MemStorage() as unknown as Storage;
    writeSave(freshSave(), st);
    clearSave(st);
    expect(st.getItem(SAVE_KEY)).toBeNull();
  });
});
