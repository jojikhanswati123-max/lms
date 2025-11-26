import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface SetupRequest {
  adminKey?: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const body: SetupRequest = await req.json();
    const adminKey = body.adminKey || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!adminKey) {
      return new Response(
        JSON.stringify({ error: "Service role key not provided" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    if (!supabaseUrl) {
      return new Response(
        JSON.stringify({ error: "Supabase URL not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const demoUsers = [
      {
        email: "admin@gmail.com",
        password: "123123",
        role: "admin",
        full_name: "Admin User",
      },
      {
        email: "teacher@gmail.com",
        password: "123123",
        role: "teacher",
        full_name: "Teacher User",
      },
      {
        email: "student@gmail.com",
        password: "123123",
        role: "student",
        full_name: "Student User",
      },
    ];

    const results = [];

    for (const user of demoUsers) {
      try {
        // Create auth user
        const signupRes = await fetch(`${supabaseUrl}/auth/v1/signup`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: adminKey,
          },
          body: JSON.stringify({
            email: user.email,
            password: user.password,
          }),
        });

        const signupData = await signupRes.json();

        if (signupRes.ok && signupData.user) {
          const userId = signupData.user.id;

          // Insert profile
          const profileRes = await fetch(
            `${supabaseUrl}/rest/v1/profiles`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                apikey: adminKey,
                Authorization: `Bearer ${adminKey}`,
              },
              body: JSON.stringify({
                id: userId,
                email: user.email,
                full_name: user.full_name,
                role: user.role,
              }),
            }
          );

          if (profileRes.ok) {
            results.push({
              email: user.email,
              role: user.role,
              status: "created",
            });
          } else {
            const profileError = await profileRes.json();
            results.push({
              email: user.email,
              role: user.role,
              status: "error",
              error: profileError.message,
            });
          }
        } else if (signupData.user) {
          results.push({
            email: user.email,
            role: user.role,
            status: "already_exists",
          });
        } else {
          results.push({
            email: user.email,
            role: user.role,
            status: "error",
            error: signupData.error_description || "Unknown error",
          });
        }
      } catch (error) {
        results.push({
          email: user.email,
          role: user.role,
          status: "error",
          error: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }

    return new Response(JSON.stringify({ results }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
