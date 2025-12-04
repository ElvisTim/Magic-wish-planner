import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message, character, childId } = await req.json();
    const CHAT_API_KEY = Deno.env.get("CHAT_API_KEY");
    
    if (!CHAT_API_KEY) {
      throw new Error("CHAT_API_KEY not configured");
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get child info
    const { data: child } = await supabase
      .from("children")
      .select("*, families!inner(id)")
      .eq("id", childId)
      .single();

    if (!child) {
      throw new Error("Child not found");
    }

    // Build system prompt based on character
    const characterName = character === "santa" ? "Papá Noel" : "Melchor, Gaspar y Baltasar";
    const systemPrompt = `Eres ${characterName}. Hablas con un niño de ${child.age || "varios"} años llamado ${child.display_name}. Sus intereses: ${child.interests || "diversos"}.

Tu misión: escuchar qué regalos quiere para Navidad/Reyes y confirmar con cariño que lo apuntas a su lista mágica para que los mayores lo vean.

REGLAS CRÍTICAS:
- NUNCA pidas datos personales (dirección, teléfono, colegio, apellidos)
- NUNCA prometas regalos ("te lo traeré seguro")
- Si el niño comparte datos personales, responde: "No hace falta que me cuentes eso, los mayores ya lo saben 😊"
- Responde breve, cálido, mágico
- Termina invitando a contar otra idea`;

    // Call third-party chat completion service
    const magicResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${CHAT_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
      }),
    });

    if (!magicResponse.ok) {
      const errorText = await magicResponse.text();
      console.error("Character service error:", magicResponse.status, errorText);
      throw new Error("Character service error");
    }

    const responseData = await magicResponse.json();
    const assistantMessage = responseData.choices[0].message.content;

    // Detect wishes and create wishlist items
    let wishlistCreated = false;
    const wishPatterns = [
      /quiero/i,
      /me gustar[ií]a/i,
      /deseo/i,
      /para navidad/i,
      /para reyes/i,
    ];

    const hasWish = wishPatterns.some((pattern) => pattern.test(message));

    if (hasWish) {
      await supabase.from("wishlist_items").insert({
        family_id: child.families.id,
        child_id: childId,
        raw_text: message,
        status: "pending",
      });
      wishlistCreated = true;
    }

    // Save chat session
    await supabase.from("chat_sessions").insert({
      family_id: child.families.id,
      child_id: childId,
      role: character,
      message_user: message,
      message_assistant: assistantMessage,
    });

    return new Response(
      JSON.stringify({
        response: assistantMessage,
        wishlistCreated,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error in magic-chat:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});