/**
 * 옛 주소(love-8r5.pages.dev) 로 들어온 요청을 새 주소(a.nolcool.com) 로 301 보낸다.
 *
 * 왜 _redirects 가 아니라 Function 인가
 *   두 주소는 같은 Cloudflare Pages 프로젝트다. _redirects 는 **경로만** 보고
 *   호스트를 구분하지 못하므로, 거기에 규칙을 넣으면 a.nolcool.com 도 자기 자신으로
 *   끝없이 되돌게 된다. 호스트를 보고 판단하려면 Function 이어야 한다.
 *
 * 규칙
 *   · 호스트가 *.pages.dev 일 때만 옮긴다. a.nolcool.com 은 그대로 통과시킨다.
 *   · 경로·쿼리는 그대로 유지한다 (/night/x?a=1 → https://a.nolcool.com/night/x?a=1)
 *   · 301(영구 이동) — 네이버·구글에 "주소가 완전히 바뀌었다"고 알린다.
 */
const NEW_HOST = 'a.nolcool.com';

/* [폐기 404 — 시작] state/indexnow-removed.json 에서 도구가 채움. 손으로 고치지 않음 */
const REMOVED_PATHS = new Set(["/access-11","/access-12","/access-13","/area/daejeon-night-8","/area/eunpyeong-night-10","/area/eunpyeong-night-8","/area/eunpyeong-night-9","/area/ilsan-night-10","/area/ilsan-night-8","/area/ilsan-night-9","/area/jejudo-night-10","/area/jejudo-night-11","/area/jejudo-night-9","/area/paju-yadang-skydome-night-11","/area/paju-yadang-skydome-night-12","/area/paju-yadang-skydome-night-13","/area/sangbong-night-10","/area/sangbong-night-8","/area/sangbong-night-9","/area/suwon-nightclub-10","/area/suwon-nightclub-8","/area/suwon-nightclub-9","/area/suyu-night-8","/atmosphere-1","/atmosphere-10","/atmosphere-11","/bulgwang-1","/club/bupyeong-kiss-night-1","/club/bupyeong-kiss-night-4","/club/bupyeong-kiss-night-5","/club/bupyeong-kiss-night-6","/club/cheonan-korea-night-10","/club/cheonan-korea-night-9","/club/cheonan-stardome-night-11","/club/cheonan-stardome-night-9","/club/cheongju-hobak-night-9","/club/daejeon-one-night-10","/club/daejeon-one-night-12","/club/gangseo-hobak-night-10","/club/gildong-chance-night-10","/club/gildong-chance-night-11","/club/guri-hobak-night-9","/club/gwangju-cheomdan-night-9","/club/gwangju-sangmu-night-9","/club/ilsan-shampoo-night-10","/club/incheon-arabian-night-9","/club/nowon-hobak-night-10","/club/osan-hobak-night-9","/club/pyeongtaek-hobak-night-9","/club/sangbong-hangukgwan-night-10","/club/sangbong-hangukgwan-night-11","/club/sangbong-hangukgwan-night-12","/club/seosan-hobak-night-10","/club/seosan-hobak-night-11","/club/seosan-hobak-night-9","/club/suwon-korea-night-10","/club/suwon-korea-night-11","/club/suwon-korea-night-9","/club/suyu-shampoo-night-10","/club/suyu-shampoo-night-11","/club/suyu-shampoo-night-12","/club/yeongdeungpo-terminal-night-10","/club/yeongdeungpo-terminal-night-11","/club/yeongdeungpo-terminal-night-12","/contact-11","/contact-12","/faq-11","/faq-12","/first-11","/first-12","/night-11","/night-12","/policy-1","/review-11","/review-12","/story-11","/story-12"]);
/* [폐기 404 — 끝] */

/* NW-HIDE-INTERNAL-v1 — 집안 문서는 밖으로 내보내지 않는다(2026-09-07).
   저장소 뿌리가 곧 배포 뿌리라 /CLAUDE.md · /README.md · /GEMINI.md · /package.json · /skills-lock.json ·
   /src/….template 이 그대로 200 으로 나가고 있었다. 파일은 그대로 두고 응답만 404 로 막는다.
   NW-HIDE-INTERNAL-v2(2026-10-25): /scripts/·/tools/·/docs/·/skills/·/.claude/ 같은 집안 폴더와 점으로 시작하는 주소도 200 으로 나가고 있었다 — 같이 404(/.well-known/ 은 그대로) · 지운 파일도 404. */
const 집안이름 = ['/claude.md', '/gemini.md', '/agents.md', '/readme.md', '/package.json', '/package-lock.json', '/skills-lock.json'];
const 집안폴더 = ["src", "scripts", "tools", "docs", "skills", "functions"];
const 지운파일 = ["/engage.js"];
function 집안인가(p) { const q = String(p).toLowerCase(); const 첫 = q.split('/')[1] || ''; if (집안이름.includes(q) || 지운파일.includes(q)) return true; if (q.length > 첫.length + 1 && 집안폴더.includes(첫)) return true; return 첫.length > 1 && 첫.startsWith('.') && 첫 !== '.well-known'; }
export async function onRequest(context) {
  if (집안인가(new URL(context.request.url).pathname)) return new Response("Not Found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" } });

  const url = new URL(context.request.url);
  if (REMOVED_PATHS.has(url.pathname.replace(/\/+$/, '') || '/')) { const nf = await context.env.ASSETS.fetch(new URL('/404.html', url.origin)); return new Response(nf.ok ? nf.body : 'Not Found', { status: 404, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } }); } // 폐기 쪽 404(엣지 잔상 차단)

  if (url.hostname.endsWith('.pages.dev')) {
    url.protocol = 'https:';
    url.hostname = NEW_HOST;
    url.port = '';
    return Response.redirect(url.toString(), 301);
  }

  // 새 주소로 들어온 요청은 평소대로 파일을 내보낸다.
  return context.next();
}
