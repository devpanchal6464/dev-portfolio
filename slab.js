// Slide pose rendering uses the same continuous painted-cel engine as walking.
window.SlabMotion={draw(ctx,pose){return window.PaintedCels.slideDraw(ctx,pose);}};
