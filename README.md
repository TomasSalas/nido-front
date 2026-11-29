# Nido — Frontend

Aplicación web para gestionar gastos compartidos en pareja mes a mes (CLP), con seguimiento de cuotas (`3/48 → 4/48`) y copiado inteligente desde el mes anterior.

## Stack
- React 19 + TypeScript + Vite
- Tailwind CSS v4 (sistema visual *Bosque & Papel Piedra* en [`DESIGN.md`](./DESIGN.md))
- Zustand + React Router DOM v7 + React Hook Form + Zod
- OpenSpec en [`openspec/`](./openspec/)

## Inicio rápido
```bash
pnpm install
pnpm dev
```

Abre `http://localhost:5173` (el proxy de Vite redirige `/api` al backend en `http://localhost:3001`).
