import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Gift, Heart, Bell, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50 via-white to-red-50">
      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="inline-block mb-4 animate-bounce">
          <Sparkles className="w-16 h-16 text-primary" />
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-primary mb-6">
          Tu asistente navideño inteligente 🎄
        </h1>
        <p className="text-xl md:text-2xl text-foreground/80 mb-8 max-w-3xl mx-auto">
          Papá Noel y los Reyes Magos hablan con tus peques, guardan su carta automáticamente y tú ves la lista real, sin caos.
        </p>
        <Button 
          size="lg" 
          onClick={() => navigate("/auth")}
          className="text-lg px-8 py-6 bg-primary hover:bg-primary/90 shadow-lg hover:shadow-xl transition-all"
        >
          Comprar Pase Navidad 2025
        </Button>
      </section>

      {/* Benefits Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="border-2 hover:border-primary transition-colors">
            <CardContent className="pt-6">
              <Gift className="w-12 h-12 text-primary mb-4 mx-auto" />
              <h3 className="text-xl font-bold mb-3 text-center">Magia Real</h3>
              <p className="text-center text-muted-foreground">
                Los peques viven la magia con Papá Noel y los Reyes Magos
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-secondary transition-colors">
            <CardContent className="pt-6">
              <Heart className="w-12 h-12 text-secondary mb-4 mx-auto" />
              <h3 className="text-xl font-bold mb-3 text-center">Control Total</h3>
              <p className="text-center text-muted-foreground">
                Tú controlas la lista: evitas duplicados y discusiones
              </p>
            </CardContent>
          </Card>

          <Card className="border-2 hover:border-primary transition-colors">
            <CardContent className="pt-6">
              <Bell className="w-12 h-12 text-primary mb-4 mx-auto" />
              <h3 className="text-xl font-bold mb-3 text-center">Alertas Inteligentes</h3>
              <p className="text-center text-muted-foreground">
                Pronto: alertas de precios y riesgo de agotarse
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Trust Section */}
      <section className="bg-card py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl font-bold mb-4">Confianza y Seguridad</h2>
            <p className="text-muted-foreground">
              Cuenta gestionada por adulto. Sin datos personales del menor. Tus datos no se comparten.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="text-3xl font-bold text-center mb-8">Preguntas Frecuentes</h2>
        <div className="max-w-2xl mx-auto">
          <Accordion type="single" collapsible>
            <AccordionItem value="item-1">
              <AccordionTrigger>¿Qué incluye el pase?</AccordionTrigger>
              <AccordionContent>
                Acceso hasta el 6 de enero a chat mágico, lista de deseos y panel familiar.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2">
              <AccordionTrigger>¿Puedo añadir más de un hijo?</AccordionTrigger>
              <AccordionContent>
                Sí, puedes añadir tantos hijos como necesites en tu cuenta familiar.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3">
              <AccordionTrigger>¿El niño ve precios?</AccordionTrigger>
              <AccordionContent>
                No, sólo magia. Los precios los verás en tu panel (en próximas versiones).
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-primary-foreground py-8">
        <div className="container mx-auto px-4 text-center">
          <h3 className="text-2xl font-bold mb-2">ReagNoel y CartaMagos</h3>
          <p className="text-sm opacity-90">Magia para tus peques. Ahorro y orden para ti.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;