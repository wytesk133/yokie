import "@solidjs/web";

declare module "@solidjs/web" {
  interface RequestEventLocals {
    db?: D1Database;
  }
}
