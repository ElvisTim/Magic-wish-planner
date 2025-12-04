import { Button } from "@/components/ui/button";
import BuyPassButton from "@/components/BuyPassButton";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Gift, Heart, Bell, Sparkles, Star, Mail, Phone, MessageCircle, MapPin, Clock } from "lucide-react";
import { useNavigate } from "react-router-dom";
import VideoBackground from "@/components/VideoBackground";
import MultiVideoBackground from "@/components/MultiVideoBackground";
import AnimatedCursor from "@/components/AnimatedCursor";
import ChristmasStories from "@/components/ChristmasStories";
import SnowEffect from "@/components/SnowEffect";

const Landing = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative">
      <AnimatedCursor />
      <SnowEffect />
      
      {/* Video Background Section */}
      <section className="relative h-screen">
        <MultiVideoBackground 
          className="h-full" 
          videos={["/video.mp4", "/video1.mp4"]}
          autoSwitch={true}
          switchInterval={8000}
        />
        
        {/* Hero Content Overlay */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center px-4 z-10">
            <div className="inline-block mb-4 animate-bounce">
              <Sparkles className="w-16 h-16 text-white drop-shadow-lg" />
            </div>
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 drop-shadow-lg">
              Tu asistente navideño inteligente 
            </h1>
            <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto drop-shadow-md">
              Papá Noel y los Reyes Magos hablan con tus peques, guardan su carta automáticamente y tú ves la lista real, sin caos.
            </p>
            <BuyPassButton />
          </div>
        </div>
      </section>

      {/* Rest of the content with gradient background */}
      <div className="bg-gradient-to-b from-blue-50 via-sky-50 to-blue-100">

      {/* Magical Christmas Stories */}
      <ChristmasStories />

      {/* Benefits Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="border-2 border-gray-200 hover:shadow-xl transition-all duration-300 overflow-hidden group">
            <CardContent className="p-0">
              {/* Image Section */}
              <div className="relative h-48 overflow-hidden">
                <img 
                  src="/Magia.jpg" 
                  alt="Magia Real - Navidad" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg">
                  <Gift className="w-6 h-6 text-primary" />
                </div>
              </div>
              
              {/* Content Section */}
              <div className="p-6">
                <h3 className="text-xl font-bold mb-3 text-center">Magia Real</h3>
                <p className="text-center text-muted-foreground">
                  Los peques viven la magia con Papá Noel y los Reyes Magos
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-gray-200 hover:shadow-xl transition-all duration-300 overflow-hidden group">
            <CardContent className="p-0">
              {/* Image Section */}
              <div className="relative h-48 overflow-hidden">
                <img 
                  src="/control.jpg" 
                  alt="Control Total - Gestión de Regalos" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg">
                  <Heart className="w-6 h-6 text-secondary" />
                </div>
              </div>
              
              {/* Content Section */}
              <div className="p-6">
                <h3 className="text-xl font-bold mb-3 text-center">Control Total</h3>
                <p className="text-center text-muted-foreground">
                  Tú controlas la lista: evitas duplicados y discusiones
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-2 border-gray-200 hover:shadow-xl transition-all duration-300 overflow-hidden group">
            <CardContent className="p-0">
              {/* Image Section */}
              <div className="relative h-48 overflow-hidden">
                <img 
                  src="/Alert.jpg" 
                  alt="Alertas Inteligentes - Notificaciones" 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg">
                  <Bell className="w-6 h-6 text-primary" />
                </div>
              </div>
              
              {/* Content Section */}
              <div className="p-6">
                <h3 className="text-xl font-bold mb-3 text-center">Alertas Inteligentes</h3>
                <p className="text-center text-muted-foreground">
                  Pronto: alertas de precios y riesgo de agotarse
                </p>
              </div>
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
      <footer className="relative bg-gradient-to-br from-red-900 via-red-800 to-red-900 text-white overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-yellow-200 rounded-full blur-3xl"></div>
        </div>
        
        <div className="relative container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 items-center">
            
            {/* Brand Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-8 h-8 text-yellow-300 animate-pulse" />
                <h3 className="text-3xl font-bold">ReagNoel</h3>
              </div>
              <p className="text-white/90 leading-relaxed">
                Magia para tus peques. Ahorro y orden para ti.
              </p>
              <div className="flex gap-3 mt-4">
                <a href="#" aria-label="Email" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all cursor-pointer hover:scale-110 ring-1 ring-white/20 hover:ring-white/40">
                  <Mail className="w-5 h-5 text-white" />
                </a>
                <a href="#" aria-label="Phone" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all cursor-pointer hover:scale-110 ring-1 ring-white/20 hover:ring-white/40">
                  <Phone className="w-5 h-5 text-white" />
                </a>
                <a href="#" aria-label="Chat" className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-all cursor-pointer hover:scale-110 ring-1 ring-white/20 hover:ring-white/40">
                  <MessageCircle className="w-5 h-5 text-white" />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="space-y-4">
              <h4 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Gift className="w-5 h-5" />
                Enlaces Rápidos
              </h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-white/80 hover:text-white transition-colors hover:translate-x-1 inline-block">
                    → Comenzar
                  </a>
                </li>
                <li>
                  <a href="#" className="text-white/80 hover:text-white transition-colors hover:translate-x-1 inline-block">
                    → Precios
                  </a>
                </li>
                <li>
                  <a href="#" className="text-white/80 hover:text-white transition-colors hover:translate-x-1 inline-block">
                    → Cómo Funciona
                  </a>
                </li>
                <li>
                  <a href="#" className="text-white/80 hover:text-white transition-colors hover:translate-x-1 inline-block">
                    → Preguntas Frecuentes
                  </a>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="space-y-4">
              <h4 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Bell className="w-5 h-5" />
                Contacto
              </h4>
              <ul className="space-y-3 text-white/90">
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-yellow-300" />
                  <span>info@reagnoel.com</span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-yellow-300" />
                  <span>Polo Norte Digital</span>
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-yellow-300" />
                  <span>24/7 Magia Navideña</span>
                </li>
              </ul>
            </div>

            {/* Happy Children Image */}
            <div className="relative group">
              <div className="relative overflow-hidden rounded-2xl shadow-2xl">
                <img 
                  src="/child.jpg" 
                  alt="Niños Felices con Regalos" 
                  className="w-full h-64 object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-red-900/60 to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-white font-semibold text-lg drop-shadow-lg">
                    ¡Momentos mágicos para recordar! 🎁
                  </p>
                </div>
              </div>
              <div className="absolute -top-2 -right-2 bg-yellow-400 text-red-900 rounded-full p-2 animate-bounce">
                <Star className="w-6 h-6 fill-current" />
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-12 pt-8 border-t border-white/20">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-white/70 text-sm">
              <p>© 2025 ReagNoel y CartaMagos. Todos los derechos reservados.</p>
              <div className="flex gap-6">
                <a href="#" className="hover:text-white transition-colors">Privacidad</a>
                <a href="#" className="hover:text-white transition-colors">Términos</a>
                <a href="#" className="hover:text-white transition-colors">Cookies</a>
              </div>
            </div>
          </div>
        </div>
      </footer>
      </div>
    </div>
  );
};

export default Landing;