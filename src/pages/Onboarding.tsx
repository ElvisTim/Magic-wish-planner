import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles, Plus, Trash2, User, Baby, Heart } from "lucide-react";
import AnimatedCursor from "@/components/AnimatedCursor";

interface Child {
  display_name: string;
  age: number | "";
  interests: string;
  santa_icon?: string;
}

const Onboarding = () => {
  const [isAdult, setIsAdult] = useState(false);
  const [children, setChildren] = useState<Child[]>([]);
  const [draftChild, setDraftChild] = useState<Child>({ display_name: "", age: "", interests: "" });
  const [santas, setSantas] = useState<{ id: number; src: string; fading?: boolean }[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    // Testing phase: allow reaching onboarding without redirecting for verification
    (async () => {
      await supabase.auth.getUser();
    })();
  }, []);

  const addChild = () => {
    if (!draftChild.display_name.trim()) {
      toast({
        title: "Falta el nombre",
        description: "Por favor, escribe el nombre del niño/a antes de añadir.",
        variant: "destructive",
      });
      return;
    }
    // Choose one santa icon to associate with the added row
    const santaImages = ["/santa1.jfif", "/santa2.jfif", "/santa3.jfif"];
    const santaSrc = santaImages[Math.floor(Math.random() * santaImages.length)];
    setChildren([...children, { ...draftChild, santa_icon: santaSrc }]);
    setDraftChild({ display_name: "", age: "", interests: "" });
    toast({ title: "Añadido", description: "Se ha añadido el niño/a a la lista." });
    // Show a small santa icon bottom-right with a door-like entrance (same as row icon)
    const src = santaSrc;
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setSantas((prev) => [...prev, { id, src }]);
    // Natural lifecycle: appear, then fade and disappear after ~5s
    setTimeout(() => {
      setSantas((prev) => prev.map((s) => (s.id === id ? { ...s, fading: true } : s)));
    }, 2600);
    setTimeout(() => {
      setSantas((prev) => prev.filter((s) => s.id !== id));
    }, 3000);
  };

  const removeChild = (index: number) => {
    setChildren(children.filter((_, i) => i !== index));
  };

  const updateDraftChild = (field: keyof Child, value: string | number) => {
    setDraftChild((prev) => ({ ...prev, [field]: value } as Child));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        // In guest mode, allow proceeding even if adult checkbox is not ticked
        if (!isAdult) {
          toast({ title: "Modo invitado", description: "Continuando sin verificación de adulto" });
        }
        // Guest mode: persist locally and continue
        const guestChildren = children
          .filter((child) => child.display_name.trim())
          .map((child, idx) => ({
            id: `guest-${Date.now()}-${idx}`,
            display_name: child.display_name,
            age: child.age || null,
            interests: child.interests || null,
          }));
        localStorage.setItem("guest_children", JSON.stringify(guestChildren));
        toast({ title: "Modo invitado", description: "Datos guardados localmente" });
        if (guestChildren.length === 1) {
          navigate(`/magia?child=${guestChildren[0].id}`);
        } else if (guestChildren.length > 1) {
          navigate("/magia/select");
        } else {
          navigate("/panel");
        }
        return;
      }
      // For authenticated users, require adult confirmation
      if (!isAdult) {
        toast({
          title: "Confirmación requerida",
          description: "Debes confirmar que eres adulto/tutor",
          variant: "destructive",
        });
        return;
      }

      // Create family entry
      const { data: family, error: familyError } = await supabase
        .from("families")
        .insert({ email: user.email, plan_active: true })
        .select()
        .single();

      if (familyError) throw familyError;

      // Add children
      const childrenData = children
        .filter((child) => child.display_name.trim())
        .map((child) => ({
          family_id: family.id,
          display_name: child.display_name,
          age: child.age || null,
          interests: child.interests,
        }));

      const { error: childrenError } = await supabase
        .from("children")
        .insert(childrenData);

      if (childrenError) throw childrenError;

      toast({ title: "¡Familia configurada!" });
      // For authenticated users, decide based on local children added during onboarding
      if (children.length === 1) {
        // We don't have the DB child UUID here; proceed to selection which can be auto-resolved later
        navigate("/magia/select");
      } else if (children.length > 1) {
        navigate("/magia/select");
      } else {
        navigate("/panel");
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Diagonal image pane - desktop */}
      <div className="pointer-events-none absolute inset-0 z-0 hidden md:block">
        <div
          className="absolute right-0 top-0 h-full w-[80%] bg-no-repeat bg-cover bg-[position:45%_center]"
          style={{
            backgroundImage: "url('/onbording.png')",
            clipPath: "polygon(20% 0, 100% 0, 100% 100%, 4% 100%)",
          }}
        />
        {/* Soften seam with subtle gradient */}
        <div className="absolute right-[80%] top-0 h-full w-12 bg-gradient-to-l from-white/0 to-white/40" />
      </div>
      {/* Banner image - mobile */}
      <div
        className="md:hidden h-56 w-full bg-no-repeat bg-cover bg-[position:35%_center]"
        style={{ backgroundImage: "url('/onbording.png')" }}
      />
      <AnimatedCursor />
      {/* Form content on the right side */}
      <div className="relative z-10 pt-14 pb-8 px-4 md:px-8 flex md:justify-start">
        <div className="relative w-full md:max-w-sm xl:max-w-[440px]">
          <Card className="border border-white/40 shadow-none bg-white/85 backdrop-blur-sm overflow-hidden">
          <CardHeader className="text-center">
            <Sparkles className="w-12 h-12 text-primary mx-auto mb-4" />
            <CardTitle className="text-3xl">Configuración Familiar</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Adult Confirmation */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="adult"
                  checked={isAdult}
                  onCheckedChange={(checked) => setIsAdult(checked as boolean)}
                />
                <Label htmlFor="adult" className="cursor-pointer">
                  Confirmo que soy adulto/tutor
                </Label>
              </div>

              {/* Children Section (single reusable input) */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-lg">Mis Hijos</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addChild}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Añadir Hijo
                  </Button>
                </div>

                <Card className="p-2 border border-white/30 bg-white/70 backdrop-blur-sm shadow-none">
                  <div className="grid gap-3">
                    <div>
                      <Label>Nombre</Label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-3 flex items-center text-muted-foreground" aria-hidden>
                          <User className="w-5 h-5" />
                        </span>
                        <Input
                          className="pl-10"
                          value={draftChild.display_name}
                          onChange={(e) => updateDraftChild("display_name", e.target.value)}
                          required
                          placeholder="Nombre del niño/a"
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Edad</Label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-3 flex items-center text-muted-foreground" aria-hidden>
                          <Baby className="w-5 h-5" />
                        </span>
                        <Input
                          className="pl-10"
                          type="number"
                          value={draftChild.age}
                          onChange={(e) => updateDraftChild("age", parseInt(e.target.value) || "")}
                          placeholder="Edad"
                          min={1}
                          max={18}
                        />
                      </div>
                    </div>
                    <div>
                      <Label>Intereses</Label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-3 flex items-center text-muted-foreground" aria-hidden>
                          <Heart className="w-5 h-5" />
                        </span>
                        <Input
                          className="pl-10"
                          value={draftChild.interests}
                          onChange={(e) => updateDraftChild("interests", e.target.value)}
                          placeholder="Juguetes, deportes, etc."
                        />
                      </div>
                    </div>
                  </div>
                </Card>

                {/* Added children summary list */}
                {children.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="font-medium">Añadidos</h4>
                    <div className="grid gap-2 max-h-56 overflow-auto pr-1">
                      {children.map((child, index) => (
                        <div key={index} className="flex items-center justify-between rounded-md bg-white/70 backdrop-blur-sm px-3 py-2 shadow">
                          <div className="flex items-center gap-2 text-sm">
                            {child.santa_icon && (
                              <img src={child.santa_icon} alt="Santa" className="w-6 h-6 rounded-full row-santa-enter" />
                            )}
                            <span className="font-semibold">{child.display_name}</span>
                            {child.age ? <span className="text-muted-foreground"> · {child.age} años</span> : null}
                            {child.interests ? <span className="text-muted-foreground"> · {child.interests}</span> : null}
                          </div>
                          <Button variant="ghost" size="sm" onClick={() => removeChild(index)}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full h-12 text-base shadow-lg" disabled={loading}>
                {loading ? "Guardando..." : "Continuar al Panel"}
              </Button>
            </form>
          </CardContent>
          </Card>
        </div>
      </div>
      {/* Bottom-right santa pop-ins */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex flex-col items-end gap-5">
        {santas.map((s, idx) => (
          <img
            key={s.id}
            src={s.src}
            alt="Santa"
            className={`w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-full shadow-2xl santa-door ${s.fading ? 'santa-fade-out' : ''}`}
            style={{ animationDelay: `${idx * 0.05}s` }}
          />)
        )}
      </div>
    </div>
  );
};

export default Onboarding;