import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const MagiaChoose = () => {
  const [searchParams] = useSearchParams();
  const childId = searchParams.get("child");
  const navigate = useNavigate();

  useEffect(() => {
    if (!childId) {
      navigate("/magia/select", { replace: true });
      return;
    }
    (async () => { await supabase.auth.getUser(); })();
  }, [childId, navigate]);

  const go = (character: "santa" | "reyes") => {
    if (!childId) return;
    navigate(`/magia?child=${childId}&character=${character}`);
  };

  return (
    <div className="min-h-screen force-cursor-auto bg-gradient-to-b from-red-50 via-white to-red-50">
      <div className="container mx-auto max-w-5xl p-4 md:p-5">
        <h1 className="text-center text-base md:text-lg font-semibold mb-3">Elige con quién quieres hablar</h1>
        <div className="grid grid-rows-2 md:grid-rows-1 md:grid-cols-2 gap-3 md:gap-4 h-[58vh] md:h-[64vh]">
          {/* Santa left */}
          <div
            role="button"
            aria-label="Hablar con Papá Noel"
            className="relative rounded-lg overflow-hidden group focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-md"
            onClick={() => go("santa")}
          >
            <div
              className="absolute inset-0 bg-cover bg-center transform transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              style={{ backgroundImage: "url('/santa1.jfif')" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5 text-white">
              <h2 className="text-lg md:text-2xl font-extrabold drop-shadow">🎅 Papá Noel</h2>
              <p className="text-xs text-white/90 mb-2">Charla mágica con Papá Noel</p>
              <Button size="sm" variant="secondary" className="text-black bg-white" onClick={() => go("santa")}>Hablar</Button>
            </div>
          </div>

          {/* Magi right */}
          <div
            role="button"
            aria-label="Hablar con los Reyes Magos"
            className="relative rounded-lg overflow-hidden group focus:outline-none focus:ring-2 focus:ring-primary/40 shadow-md"
            onClick={() => go("reyes")}
          >
            <div
              className="absolute inset-0 bg-cover bg-center transform transition-transform duration-300 ease-out group-hover:scale-[1.03]"
              style={{ backgroundImage: "url('/magi.jpg')" }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4 md:p-5 text-white text-right md:text-left">
              <h2 className="text-lg md:text-2xl font-extrabold drop-shadow">👑 Reyes Magos</h2>
              <p className="text-xs text-white/90 mb-2">Charla mágica con los Reyes</p>
              <Button size="sm" variant="secondary" className="text-black bg-white" onClick={() => go("reyes")}>Hablar</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MagiaChoose;


