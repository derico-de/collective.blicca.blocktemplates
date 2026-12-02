// React Aria's modal reads CSS.escape, which jsdom lacks; browsers have it.
globalThis.CSS ??= { escape: (value: string) => value.replace(/["\\]/g, '\\$&') } as typeof CSS;
