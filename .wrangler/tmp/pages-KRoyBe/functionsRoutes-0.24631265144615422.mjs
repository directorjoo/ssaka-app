import { onRequestPost as __api_reel_script_js_onRequestPost } from "/home/claude/ssaka-app/functions/api/reel/script.js"
import { onRequestGet as __api_reel_tts_js_onRequestGet } from "/home/claude/ssaka-app/functions/api/reel/tts.js"
import { onRequestPost as __api_reel_tts_js_onRequestPost } from "/home/claude/ssaka-app/functions/api/reel/tts.js"
import { onRequest as __api_reel_kling_js_onRequest } from "/home/claude/ssaka-app/functions/api/reel/kling.js"
import { onRequest as __api_album___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/album/[[id]].js"
import { onRequest as __api_auth___path___js_onRequest } from "/home/claude/ssaka-app/functions/api/auth/[[path]].js"
import { onRequest as __api_blogimg___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/blogimg/[[id]].js"
import { onRequest as __api_bview___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/bview/[[id]].js"
import { onRequest as __api_card___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/card/[[id]].js"
import { onRequest as __api_hp___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/hp/[[id]].js"
import { onRequest as __api_hpx___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/hpx/[[id]].js"
import { onRequest as __api_pool___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/pool/[[id]].js"
import { onRequest as __api_room___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/room/[[id]].js"
import { onRequest as __api_roster___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/roster/[[id]].js"
import { onRequest as __api_site___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/site/[[id]].js"
import { onRequest as __api_star___path___js_onRequest } from "/home/claude/ssaka-app/functions/api/star/[[path]].js"
import { onRequest as __api_stats___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/stats/[[id]].js"
import { onRequest as __api_survey___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/survey/[[id]].js"
import { onRequest as __api_video___id___js_onRequest } from "/home/claude/ssaka-app/functions/api/video/[[id]].js"
import { onRequestPost as __api_insure_js_onRequestPost } from "/home/claude/ssaka-app/functions/api/insure.js"
import { onRequestGet as __api_letter_js_onRequestGet } from "/home/claude/ssaka-app/functions/api/letter.js"
import { onRequestGet as __api_live_js_onRequestGet } from "/home/claude/ssaka-app/functions/api/live.js"
import { onRequestPost as __api_menuread_js_onRequestPost } from "/home/claude/ssaka-app/functions/api/menuread.js"
import { onRequestGet as __api_pic_js_onRequestGet } from "/home/claude/ssaka-app/functions/api/pic.js"
import { onRequestGet as __api_place_js_onRequestGet } from "/home/claude/ssaka-app/functions/api/place.js"
import { onRequestGet as __api_public_js_onRequestGet } from "/home/claude/ssaka-app/functions/api/public.js"
import { onRequestGet as __api_radio_js_onRequestGet } from "/home/claude/ssaka-app/functions/api/radio.js"
import { onRequestPost as __api_report_js_onRequestPost } from "/home/claude/ssaka-app/functions/api/report.js"
import { onRequestGet as __api_shopinfo_js_onRequestGet } from "/home/claude/ssaka-app/functions/api/shopinfo.js"
import { onRequestGet as __api_today_js_onRequestGet } from "/home/claude/ssaka-app/functions/api/today.js"
import { onRequestPost as __api_today_js_onRequestPost } from "/home/claude/ssaka-app/functions/api/today.js"
import { onRequestPost as __api_voice_js_onRequestPost } from "/home/claude/ssaka-app/functions/api/voice.js"
import { onRequest as __api_admin_js_onRequest } from "/home/claude/ssaka-app/functions/api/admin.js"
import { onRequest as __api_ai_studio_js_onRequest } from "/home/claude/ssaka-app/functions/api/ai-studio.js"
import { onRequest as __api_blog_js_onRequest } from "/home/claude/ssaka-app/functions/api/blog.js"
import { onRequest as __api_blog_patterns_js_onRequest } from "/home/claude/ssaka-app/functions/api/blog-patterns.js"
import { onRequest as __api_idea_js_onRequest } from "/home/claude/ssaka-app/functions/api/idea.js"
import { onRequest as __api_kimchi_orders_js_onRequest } from "/home/claude/ssaka-app/functions/api/kimchi-orders.js"
import { onRequest as __api_ledger_js_onRequest } from "/home/claude/ssaka-app/functions/api/ledger.js"
import { onRequest as __api_manage_js_onRequest } from "/home/claude/ssaka-app/functions/api/manage.js"
import { onRequest as __api_posts_js_onRequest } from "/home/claude/ssaka-app/functions/api/posts.js"
import { onRequest as __api_promo_js_onRequest } from "/home/claude/ssaka-app/functions/api/promo.js"
import { onRequest as __api_story_js_onRequest } from "/home/claude/ssaka-app/functions/api/story.js"
import { onRequest as __c_index_js_onRequest } from "/home/claude/ssaka-app/functions/c/index.js"
import { onRequest as __eodiya_index_js_onRequest } from "/home/claude/ssaka-app/functions/eodiya/index.js"
import { onRequest as __ottae_index_js_onRequest } from "/home/claude/ssaka-app/functions/ottae/index.js"
import { onRequest as __today_index_js_onRequest } from "/home/claude/ssaka-app/functions/today/index.js"
import { onRequest as ___slug__js_onRequest } from "/home/claude/ssaka-app/functions/[slug].js"
import { onRequest as ___middleware_js_onRequest } from "/home/claude/ssaka-app/functions/_middleware.js"

export const routes = [
    {
      routePath: "/api/reel/script",
      mountPath: "/api/reel",
      method: "POST",
      middlewares: [],
      modules: [__api_reel_script_js_onRequestPost],
    },
  {
      routePath: "/api/reel/tts",
      mountPath: "/api/reel",
      method: "GET",
      middlewares: [],
      modules: [__api_reel_tts_js_onRequestGet],
    },
  {
      routePath: "/api/reel/tts",
      mountPath: "/api/reel",
      method: "POST",
      middlewares: [],
      modules: [__api_reel_tts_js_onRequestPost],
    },
  {
      routePath: "/api/reel/kling",
      mountPath: "/api/reel",
      method: "",
      middlewares: [],
      modules: [__api_reel_kling_js_onRequest],
    },
  {
      routePath: "/api/album/:id*",
      mountPath: "/api/album",
      method: "",
      middlewares: [],
      modules: [__api_album___id___js_onRequest],
    },
  {
      routePath: "/api/auth/:path*",
      mountPath: "/api/auth",
      method: "",
      middlewares: [],
      modules: [__api_auth___path___js_onRequest],
    },
  {
      routePath: "/api/blogimg/:id*",
      mountPath: "/api/blogimg",
      method: "",
      middlewares: [],
      modules: [__api_blogimg___id___js_onRequest],
    },
  {
      routePath: "/api/bview/:id*",
      mountPath: "/api/bview",
      method: "",
      middlewares: [],
      modules: [__api_bview___id___js_onRequest],
    },
  {
      routePath: "/api/card/:id*",
      mountPath: "/api/card",
      method: "",
      middlewares: [],
      modules: [__api_card___id___js_onRequest],
    },
  {
      routePath: "/api/hp/:id*",
      mountPath: "/api/hp",
      method: "",
      middlewares: [],
      modules: [__api_hp___id___js_onRequest],
    },
  {
      routePath: "/api/hpx/:id*",
      mountPath: "/api/hpx",
      method: "",
      middlewares: [],
      modules: [__api_hpx___id___js_onRequest],
    },
  {
      routePath: "/api/pool/:id*",
      mountPath: "/api/pool",
      method: "",
      middlewares: [],
      modules: [__api_pool___id___js_onRequest],
    },
  {
      routePath: "/api/room/:id*",
      mountPath: "/api/room",
      method: "",
      middlewares: [],
      modules: [__api_room___id___js_onRequest],
    },
  {
      routePath: "/api/roster/:id*",
      mountPath: "/api/roster",
      method: "",
      middlewares: [],
      modules: [__api_roster___id___js_onRequest],
    },
  {
      routePath: "/api/site/:id*",
      mountPath: "/api/site",
      method: "",
      middlewares: [],
      modules: [__api_site___id___js_onRequest],
    },
  {
      routePath: "/api/star/:path*",
      mountPath: "/api/star",
      method: "",
      middlewares: [],
      modules: [__api_star___path___js_onRequest],
    },
  {
      routePath: "/api/stats/:id*",
      mountPath: "/api/stats",
      method: "",
      middlewares: [],
      modules: [__api_stats___id___js_onRequest],
    },
  {
      routePath: "/api/survey/:id*",
      mountPath: "/api/survey",
      method: "",
      middlewares: [],
      modules: [__api_survey___id___js_onRequest],
    },
  {
      routePath: "/api/video/:id*",
      mountPath: "/api/video",
      method: "",
      middlewares: [],
      modules: [__api_video___id___js_onRequest],
    },
  {
      routePath: "/api/insure",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_insure_js_onRequestPost],
    },
  {
      routePath: "/api/letter",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_letter_js_onRequestGet],
    },
  {
      routePath: "/api/live",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_live_js_onRequestGet],
    },
  {
      routePath: "/api/menuread",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_menuread_js_onRequestPost],
    },
  {
      routePath: "/api/pic",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_pic_js_onRequestGet],
    },
  {
      routePath: "/api/place",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_place_js_onRequestGet],
    },
  {
      routePath: "/api/public",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_public_js_onRequestGet],
    },
  {
      routePath: "/api/radio",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_radio_js_onRequestGet],
    },
  {
      routePath: "/api/report",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_report_js_onRequestPost],
    },
  {
      routePath: "/api/shopinfo",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_shopinfo_js_onRequestGet],
    },
  {
      routePath: "/api/today",
      mountPath: "/api",
      method: "GET",
      middlewares: [],
      modules: [__api_today_js_onRequestGet],
    },
  {
      routePath: "/api/today",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_today_js_onRequestPost],
    },
  {
      routePath: "/api/voice",
      mountPath: "/api",
      method: "POST",
      middlewares: [],
      modules: [__api_voice_js_onRequestPost],
    },
  {
      routePath: "/api/admin",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_admin_js_onRequest],
    },
  {
      routePath: "/api/ai-studio",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_ai_studio_js_onRequest],
    },
  {
      routePath: "/api/blog",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_blog_js_onRequest],
    },
  {
      routePath: "/api/blog-patterns",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_blog_patterns_js_onRequest],
    },
  {
      routePath: "/api/idea",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_idea_js_onRequest],
    },
  {
      routePath: "/api/kimchi-orders",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_kimchi_orders_js_onRequest],
    },
  {
      routePath: "/api/ledger",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_ledger_js_onRequest],
    },
  {
      routePath: "/api/manage",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_manage_js_onRequest],
    },
  {
      routePath: "/api/posts",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_posts_js_onRequest],
    },
  {
      routePath: "/api/promo",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_promo_js_onRequest],
    },
  {
      routePath: "/api/story",
      mountPath: "/api",
      method: "",
      middlewares: [],
      modules: [__api_story_js_onRequest],
    },
  {
      routePath: "/c",
      mountPath: "/c",
      method: "",
      middlewares: [],
      modules: [__c_index_js_onRequest],
    },
  {
      routePath: "/eodiya",
      mountPath: "/eodiya",
      method: "",
      middlewares: [],
      modules: [__eodiya_index_js_onRequest],
    },
  {
      routePath: "/ottae",
      mountPath: "/ottae",
      method: "",
      middlewares: [],
      modules: [__ottae_index_js_onRequest],
    },
  {
      routePath: "/today",
      mountPath: "/today",
      method: "",
      middlewares: [],
      modules: [__today_index_js_onRequest],
    },
  {
      routePath: "/:slug",
      mountPath: "/",
      method: "",
      middlewares: [],
      modules: [___slug__js_onRequest],
    },
  {
      routePath: "/",
      mountPath: "/",
      method: "",
      middlewares: [___middleware_js_onRequest],
      modules: [],
    },
  ]