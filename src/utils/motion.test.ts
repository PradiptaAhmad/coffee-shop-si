import { describe, expect, it } from 'vitest';
import {
  EASE_EDITORIAL,
  SPRING_OVERLAY,
  SPRING_PILL,
  VIEWPORT_ONCE,
  drawerPanelVariants,
  fadeUpItem,
  modalBackdropVariants,
  modalPanelVariants,
  pageTransitionVariants,
  staggerContainer,
} from './motion';

describe('motion presets', () => {
  it('defines editorial easing and viewport defaults', () => {
    expect(EASE_EDITORIAL).toEqual([0.22, 1, 0.36, 1]);
    expect(VIEWPORT_ONCE).toEqual({ once: true, amount: 0.2 });
    expect(SPRING_OVERLAY).toMatchObject({ type: 'spring' });
    expect(SPRING_PILL).toMatchObject({ type: 'spring' });
  });

  it('builds staggered container variants with custom delay', () => {
    const container = staggerContainer(0.09);
    expect(container.visible).toMatchObject({
      transition: { staggerChildren: 0.09 },
    });
    expect(fadeUpItem.hidden).toEqual({ opacity: 0, y: 14 });
    expect(fadeUpItem.visible).toMatchObject({ opacity: 1, y: 0 });
  });

  it('defines route, modal, and drawer variants', () => {
    expect(pageTransitionVariants.initial).toEqual({ opacity: 0, y: 10 });
    expect(pageTransitionVariants.exit).toMatchObject({ opacity: 0, y: -6 });
    expect(modalBackdropVariants.visible).toMatchObject({ opacity: 1 });
    expect(modalPanelVariants.hidden).toMatchObject({ opacity: 0, scale: 0.97 });
    expect(drawerPanelVariants.hidden).toEqual({ x: '100%' });
    expect(drawerPanelVariants.visible).toMatchObject({ x: 0 });
  });
});
