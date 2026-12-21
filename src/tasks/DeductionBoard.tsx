import { useEffect, useRef, useState } from 'react';
import type Phaser from 'phaser';
import type { Option } from '../game/types';
import { L, isRtl } from '../i18n';

type Link = [string, string];
const key = (l: Link) => [...l].sort().join('|');

interface BoardProps {
  nodes: Option[];
  links: Link[];
  onChange: (links: Link[]) => void;
  locked?: boolean;
  /** Link keys to draw green (solved). */
  good?: boolean;
}

/**
 * Phaser-powered evidence board: drag cards around, tap one card then another to pin a string between them.
 * Tapping two already-linked cards removes the string.
 */
export function DeductionBoard({ nodes, links, onChange, locked, good }: BoardProps) {
  const host = useRef<HTMLDivElement>(null);
  const linksRef = useRef(links);
  linksRef.current = links;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const lockedRef = useRef(locked);
  lockedRef.current = locked;
  const goodRef = useRef(good);
  goodRef.current = good;
  const [selected, setSelected] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let game: Phaser.Game | null = null;
    let cancelled = false;
    import('phaser').then((mod) => {
      if (cancelled || !host.current) return;
      const P = mod.default;
      const parent = host.current;
      // Normalised positions laid out on a ring (or two columns on narrow screens).
      const pos = new Map<string, { x: number; y: number }>();
      const narrow = parent.clientWidth < 560;
      nodes.forEach((n, i) => {
        if (narrow) {
          const perCol = Math.ceil(nodes.length / 2);
          const col = Math.floor(i / perCol);
          const row = i % perCol;
          pos.set(n.id, { x: col === 0 ? 0.27 : 0.73, y: (row + 0.6) / (perCol + 0.2) });
        } else {
          const a = (i / nodes.length) * Math.PI * 2 - Math.PI / 2;
          pos.set(n.id, { x: 0.5 + Math.cos(a) * 0.36, y: 0.5 + Math.sin(a) * 0.36 });
        }
      });

      class BoardScene extends P.Scene {
        cards = new Map<string, Phaser.GameObjects.Container>();
        strings!: Phaser.GameObjects.Graphics;
        cork!: Phaser.GameObjects.Graphics;
        sel: string | null = null;
        dragMoved = 0;
        constructor() {
          super('board');
        }
        cardSize() {
          const { width } = this.scale.gameSize;
          return { w: Math.min(190, Math.max(130, width * (narrow ? 0.42 : 0.2))), h: 64 };
        }
        create() {
          const g = this.add.graphics();
          this.cork = g;
          this.drawCork(g);
          this.scale.on('resize', () => {
            g.clear();
            this.drawCork(g);
            this.layout();
          });
          this.strings = this.add.graphics();
          for (const n of nodes) this.makeCard(n);
          this.layout();
          this.input.on('dragstart', () => (this.dragMoved = 0));
          this.input.on('drag', (_p: Phaser.Input.Pointer, obj: Phaser.GameObjects.Container, x: number, y: number) => {
            if (lockedRef.current) return;
            this.dragMoved += Math.abs(obj.x - x) + Math.abs(obj.y - y);
            const { width, height } = this.scale.gameSize;
            const { w, h } = this.cardSize();
            obj.x = P.Math.Clamp(x, w / 2, width - w / 2);
            obj.y = P.Math.Clamp(y, h / 2, height - h / 2);
            pos.set(obj.name, { x: obj.x / width, y: obj.y / height });
          });
          setReady(true);
        }
        drawCork(g: Phaser.GameObjects.Graphics) {
          const { width, height } = this.scale.gameSize;
          g.fillStyle(0x0a1526, 1).fillRect(0, 0, width, height);
          g.lineStyle(1, 0x2ad4ff, 0.06);
          for (let x = 0; x < width; x += 32) g.lineBetween(x, 0, x, height);
          for (let y = 0; y < height; y += 32) g.lineBetween(0, y, width, y);
        }
        makeCard(n: Option) {
          const c = this.add.container(0, 0).setName(n.id);
          const bg = this.add.graphics().setName('bg');
          const label = this.add
            .text(0, 4, n.label, { fontFamily: 'system-ui, sans-serif', fontSize: '14px', color: '#e6eef8', align: 'center', rtl: isRtl(), wordWrap: { width: 160 } })
            .setOrigin(0.5)
            .setName('label');
          const pin = this.add.circle(0, -30, 6, 0xff5c6c).setStrokeStyle(2, 0xffffff);
          c.add([bg, label, pin]);
          c.setSize(170, 64);
          c.setInteractive({ useHandCursor: true, draggable: true });
          c.on('pointerup', () => {
            if (this.dragMoved > 8) return;
            this.tap(n.id);
          });
          this.cards.set(n.id, c);
        }
        paintCard(id: string) {
          const c = this.cards.get(id)!;
          const { w, h } = this.cardSize();
          c.setSize(w, h);
          const bg = c.getByName('bg') as Phaser.GameObjects.Graphics;
          const label = c.getByName('label') as Phaser.GameObjects.Text;
          label.setWordWrapWidth(w - 18);
          const isSel = this.sel === id;
          const linked = linksRef.current.some((l) => l.includes(id));
          bg.clear();
          bg.fillStyle(isSel ? 0x123b55 : 0x16263f, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 10);
          bg.lineStyle(isSel ? 3 : 2, isSel ? 0x2ad4ff : linked ? (goodRef.current ? 0x34d399 : 0xff5c6c) : 0x2a4669, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
          (c.list[2] as Phaser.GameObjects.Arc).setPosition(0, -h / 2 + 2);
        }
        layout() {
          const { width, height } = this.scale.gameSize;
          const { w, h } = this.cardSize();
          for (const [id, c] of this.cards) {
            const p = pos.get(id)!;
            c.setPosition(P.Math.Clamp(p.x * width, w / 2, width - w / 2), P.Math.Clamp(p.y * height, h / 2, height - h / 2));
            this.paintCard(id);
          }
        }
        tap(id: string) {
          if (lockedRef.current) return;
          if (!this.sel) {
            this.sel = id;
            setSelected(id);
          } else if (this.sel === id) {
            this.sel = null;
            setSelected(null);
          } else {
            const l: Link = [this.sel, id];
            const k = key(l);
            const cur = linksRef.current;
            const next = cur.some((x) => key(x) === k) ? cur.filter((x) => key(x) !== k) : [...cur, l];
            onChangeRef.current(next);
            this.sel = null;
            setSelected(null);
          }
          for (const cid of this.cards.keys()) this.paintCard(cid);
        }
        update() {
          const s = this.strings;
          s.clear();
          const color = goodRef.current ? 0x34d399 : 0xff5c6c;
          for (const [a, b] of linksRef.current) {
            const ca = this.cards.get(a);
            const cb = this.cards.get(b);
            if (!ca || !cb) continue;
            const { h } = this.cardSize();
            s.lineStyle(3, color, 0.9);
            const ax = ca.x;
            const ay = ca.y - h / 2 + 2;
            const bx = cb.x;
            const by = cb.y - h / 2 + 2;
            // Slight sag, like a real string.
            const curve = new P.Curves.QuadraticBezier(new P.Math.Vector2(ax, ay), new P.Math.Vector2((ax + bx) / 2, (ay + by) / 2 + 24), new P.Math.Vector2(bx, by));
            curve.draw(s, 24);
          }
          for (const id of this.cards.keys()) this.paintCard(id);
          // Keep strings under cards.
          this.children.sendToBack(s);
          this.children.sendToBack(this.cork);
        }
      }

      game = new P.Game({
        type: P.CANVAS,
        parent,
        backgroundColor: '#0a1526',
        scale: { mode: P.Scale.RESIZE, width: parent.clientWidth, height: parent.clientHeight },
        scene: BoardScene,
        banner: false,
        audio: { noAudio: true },
        input: { touch: { capture: true } },
      });
    });
    return () => {
      cancelled = true;
      game?.destroy(true);
    };
    // Nodes are static per task.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nodes]);

  const name = (id: string) => nodes.find((n) => n.id === id)?.label ?? id;

  return (
    <div>
      <div className="board" ref={host} role="application" aria-label={L("לוח ההיסק. הקישו על כרטיס ואז על כרטיס אחר כדי לחבר ביניהם.", "Deduction board. Tap a card, then another card to connect them.")}>
        {!ready && <div className="muted" style={{ padding: 16 }}>{L('טוען את הלוח…', 'Loading board…')}</div>}
      </div>
      <div className="small muted" style={{ marginTop: 8 }} aria-live="polite">
        {locked
          ? L('הלוח נעול.', 'Board locked.')
          : selected
            ? L(`נבחר "${name(selected)}". הקישו על כרטיס אחר כדי לחבר אליו (או הקישו עליו שוב כדי לבטל).`, `Selected “${name(selected)}”. Tap another card to connect it (or tap it again to cancel).`)
            : L('הקישו על כרטיס ואז על כרטיס אחר כדי למתוח ביניהם חוט. גררו כרטיסים כדי לסדר אותם מחדש.', 'Tap a card, then tap another card to pin a string between them. Drag cards to rearrange.')}
      </div>
    </div>
  );
}
