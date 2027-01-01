<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# apps/web

Next.js 16 with `cacheComponents: true`. Read `packages/ui/AGENTS.md` before styling: design tokens and class name rules.

## Structure

- Layers: `app/` (routes), `widgets/` (composed UI such as the header), `features/<name>/` (`api`, `components`, `hooks`, `types.ts`), `shared/`.
- Import boundaries are lint errors (`eslint.config.js`): a feature imports only itself and `features/user`; `shared/` imports nothing from `features`, `widgets` or `app`. Compose features in `app/` or `widgets/`. Use `@/` instead of `../`.
- No database access. Data comes from the API through `apiRequest` in `shared/api/request.ts`, which throws `ApiError`. Server-side calls pass the `cookie` option.
- `proxy.ts` sets the CSP (add new external origins there), redirects signed-out users from protected routes, and forwards the client IP on `/auth/` paths for rate limiting. Protected routes are an explicit list of exact patterns, so pages nested under them check the session themselves.
- `/@userName` is rewritten to `/user/[userName]` in `next.config.ts`.
- Route handlers under `app/api/` cover only Vercel Blob uploads and cache revalidation.
- One React component per file, next to its caller. A skeleton that only represents that component may stay in the same file; `QuestionCardSkeleton` is its own module.

## Rendering and state

- Cookie, `getSession()`, and non-static `params` reads sit in `<Suspense>` or `loading.tsx`.
- Hidden pages keep state. Reset it in the navigation handler before `router.push` / `replace`, or in a `useLayoutEffect` cleanup (ref-gated when only some exits should reset). See `features/question/components/questionForm.tsx`.
- The Tiptap editor (`shared/components/editor/editor.tsx`) syncs when `content` changes after mount; keep that effect.
- `[slug]/loading.tsx` also covers nested routes such as edit; nested segments need their own `loading.tsx`.
- `"use client"` only when the file uses state, effects, handlers, browser APIs, or client-only React APIs and hooks such as `createContext`.

## Where things live

- Session: `getSession()` in `features/auth/api/session.ts`. `widgets/header/profileWrapper.tsx` hydrates `useProfile()` (`enabled = false`).
- React Query: `features/*/api`. `useUpdateQuestionCache()` patches the list, detail and edit caches.
- Vote slot: `questionCardFooter.tsx` takes `renderVote`. Home passes `questionVoteButton.tsx`, detail passes `hydratedQuestionVote.tsx`.
- Cards: `homeQuestionCard.tsx` (clamped) and `questionDetailCard.tsx` (full) both use `questionCardHeader.tsx`.
- Forms: `FormInput` / `FormPassword` in `@workspace/ui/components/formFields`, `FormEditor` in `shared/components/formEditor.tsx`. Add and edit question share `questionForm.tsx`.
- Dates: `shared/lib/date.ts`.
