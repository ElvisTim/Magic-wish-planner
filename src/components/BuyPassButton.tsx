import { useState } from "react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const BuyPassButton = () => {
  const [loading, setLoading] = useState(false);

  const handleBuy = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", { method: "POST" });
      if (error) throw error;
      const url = (data as any)?.url;
      if (!url) throw new Error("No checkout URL returned");
      window.location.href = url;
    } catch (e: any) {
      console.error(e);
      alert(e.message || "Error al iniciar el pago");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button size="lg" onClick={handleBuy} disabled={loading} className="text-lg px-8 py-6 bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all backdrop-blur-sm bg-opacity-90">
      {loading ? "Redirigiendo…" : "Comprar Pase Navidad 2025"}
    </Button>
  );
};

export default BuyPassButton;



