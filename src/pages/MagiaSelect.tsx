import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Baby, ArrowLeft } from "lucide-react";

interface Child {
  id: string;
  display_name: string;
  age: number | null;
  interests?: string | null;
}

function hashNameToIndex(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return Math.abs(h) % 4; // 0..3
}

function avatarForName(name: string): string {
  const idx = hashNameToIndex(name.trim().toLowerCase());
  const files = ["/child1.jfif", "/child2.jfif", "/child3.jfif", "/child4.jfif"];
  return files[idx];
}

function inferGenderFromName(name: string): "boy" | "girl" {
  const n = name.trim().toLowerCase();
  if (!n) return "boy";
  // Simple heuristic common in ES/IT/PT: names ending with 'a' -> girl
  return n.endsWith("a") ? "girl" : "boy";
}

const MagiaSelect = () => {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    (async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          const stored = localStorage.getItem("guest_children");
          const guestChildren: Child[] = stored ? JSON.parse(stored) : [];
          setChildren(guestChildren);
          setLoading(false);
          return;
        }
        const { data: family } = await supabase
          .from("families")
          .select("id")
          .eq("email", user.email)
          .single();
        if (!family) {
          setChildren([]);
          setLoading(false);
          return;
        }
        const { data: kids, error } = await supabase
          .from("children")
          .select("id, display_name, age, interests")
          .eq("family_id", family.id);
        if (error) throw error;
        setChildren(kids || []);
      } catch (error: any) {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  // Seed demo children for testing if none exist
  useEffect(() => {
    if (!loading && children.length === 0) {
      const now = Date.now();
      const demo: Child[] = [
        { id: `guest-${now}-a`, display_name: "Sofía", age: 6, interests: "los cuentos" },
        { id: `guest-${now}-b`, display_name: "Mateo", age: 8, interests: "los coches" },
        { id: `guest-${now}-c`, display_name: "Emma", age: 4, interests: "dibujar" },
        { id: `guest-${now}-d`, display_name: "Luca", age: 7, interests: "el fútbol" },
      ];
      setChildren(demo);
      localStorage.setItem("guest_children", JSON.stringify(demo));
    }
  }, [loading, children.length]);

  const handlePick = (childId: string) => {
    navigate(`/magia/choose?child=${childId}`);
  };

  return (
    <div className="min-h-screen md:h-screen force-cursor-auto bg-gradient-to-b from-red-50 via-white to-red-50 cursor-auto">
      <div className="container mx-auto p-4 py-6 md:py-4 h-full">
        <div className="flex items-center justify-between mb-4 md:mb-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" onClick={() => navigate("/panel")}>
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <h1 className="text-xl md:text-2xl font-bold">¿Quién se une al Chat Mágico?</h1>
          </div>
          {!loading && (
            <div className="text-sm text-muted-foreground">
              {children.length} niño{children.length === 1 ? "" : "s"}
            </div>
          )}
        </div>

        {loading ? (
          <p>Cargando...</p>
        ) : children.length === 0 ? (
          <Card className="p-6 text-center">
            <p className="text-muted-foreground">No hay niños. Añade uno en el panel de onboarding.</p>
            <Button className="mt-4" onClick={() => navigate("/onboarding")}>Ir a Onboarding</Button>
          </Card>
        ) : (
          <div
            className="grid gap-3 md:gap-4 h-[70vh] md:h-[calc(100vh-112px)]"
            style={{ gridTemplateColumns: `repeat(${Math.min(children.length, 4)}, minmax(0, 1fr))` }}
          >
            {children.slice(0, 4).map((c, idx) => {
              const files = ["/child1.jfif", "/child2.jfif", "/child3.jfif", "/child4.jfif"]; 
              const avatar = files[idx % files.length];
              const agePart = c.age ? `tengo ${c.age} años` : "";
              const favPart = c.interests && c.interests.trim()
                ? `y me encanta ${c.interests}`
                : "y todavía estoy descubriendo mis favoritos";
              const intro = `Hola, soy ${c.display_name}${agePart ? `, ${agePart}` : ""} ${favPart}.`;
              const gender = inferGenderFromName(c.display_name);
              return (
                <div
                  key={c.id}
                  role="button"
                  aria-label={`Seleccionar a ${c.display_name}`}
                  className="relative group rounded-xl overflow-hidden border md:border-0 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-transform duration-300 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:ring-1 hover:ring-white/30"
                  onClick={() => handlePick(c.id)}
                >
                  <div
                    className="absolute inset-0 bg-cover bg-center transform transition-transform duration-300 ease-out group-hover:scale-105"
                    style={{ backgroundImage: `url('${avatar}')` }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent transition-colors duration-300 group-hover:from-black/60" />
                  <div className="absolute top-3 left-3">
                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${gender === "girl" ? "bg-pink-500/80" : "bg-blue-500/80"} text-white`}>
                      {gender === "girl" ? "Niña" : "Niño"}
                    </span>
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-4 md:p-6 text-white transition-transform duration-300 ease-out group-hover:translate-y-[-2px]">
                    <div className="flex items-center gap-2 text-lg md:text-xl font-semibold drop-shadow">
                      <Baby className="w-5 h-5" /> {c.display_name}
                    </div>
                    <p className="mt-1 text-xs md:text-sm text-white/90 leading-relaxed">
                      {intro}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default MagiaSelect;


