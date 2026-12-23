import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/**
 * Refreshes sign-in cookies when customer accounts are enabled. Runs only on the few
 * personal pages (see `matcher`): everything else is served straight from the CDN.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!sbUrl || !sbKey) return response;
  const supabase = createServerClient(sbUrl, sbKey, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ["/account/:path*", "/login", "/admin/:path*", "/q/:path*", "/r/:path*", "/d/:path*"],
};
