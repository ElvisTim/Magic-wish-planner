import { useState, useEffect, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, Sparkles, Gift, Crown } from "lucide-react";

const ChristmasStories = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentStory, setCurrentStory] = useState(0);
  const storiesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (storiesRef.current) {
      observer.observe(storiesRef.current);
    }

    return () => observer.disconnect();
  }, []);

  const stories = [
    {
      id: 1,
      title: "Santa Claus y la Magia de la Navidad",
      image: "/santa-claus.jpg",
      content: `En el Polo Norte, muy lejos de aquí, vive Santa Claus en su casa mágica. Cada año, cuando llega la Navidad, Santa Claus prepara su trineo mágico tirado por renos voladores. 

La noche del 24 de diciembre, Santa Claus visita cada casa del mundo, dejando regalos especiales para todos los niños buenos. Su risa alegre y su "¡Ho, ho, ho!" se escucha por todo el mundo.

Los niños dejan sus cartas de deseos y galletas para Santa, y él siempre encuentra tiempo para leer cada carta y disfrutar de las galletas antes de continuar su viaje mágico.`,
      icon: <Gift className="w-8 h-8 text-red-500" />,
      reverse: false
    },
    {
      id: 2,
      title: "Los Tres Reyes Magos y la Estrella de Belén",
      image: "/three-wise-men.jpg",
      content: `Hace muchos años, tres sabios reyes siguieron una estrella brillante que los guió hasta Belén. Melchor, Gaspar y Baltasar viajaron desde tierras lejanas llevando regalos especiales: oro, incienso y mirra.

La estrella de Belén brillaba más que todas las demás estrellas del cielo, iluminando el camino hacia el niño Jesús. Los tres reyes siguieron esta estrella durante días y noches, cruzando desiertos y montañas.

Cuando finalmente llegaron, se arrodillaron ante el niño y le ofrecieron sus regalos con gran respeto y amor. Desde entonces, cada 6 de enero, los Reyes Magos visitan a los niños buenos, dejando regalos y dulces en sus zapatos.`,
      icon: <Crown className="w-8 h-8 text-yellow-500" />,
      reverse: true
    }
  ];

  return (
    <div ref={storiesRef} className="py-16 bg-gradient-to-b from-blue-50 via-sky-50 to-blue-100">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className={`text-center mb-16 transition-all duration-1000 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}>
          <div className="inline-flex items-center gap-2 mb-4">
            <Star className="w-6 h-6 text-yellow-500 animate-pulse" />
            <Sparkles className="w-6 h-6 text-red-500 animate-bounce" />
            <Star className="w-6 h-6 text-yellow-500 animate-pulse" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-primary mb-4">
            Cuentos Mágicos de Navidad
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Descubre las historias más hermosas que han inspirado la magia navideña durante generaciones
          </p>
        </div>

        {/* Stories */}
        <div className="space-y-20">
          {stories.map((story, index) => (
            <div
              key={story.id}
              className={`transition-all duration-1000 delay-${index * 200} ${
                isVisible 
                  ? 'opacity-100 translate-y-0' 
                  : 'opacity-0 translate-y-20'
              }`}
            >
              <Card className={`overflow-hidden border-0 shadow-xl ${
                story.reverse ? 'bg-gradient-to-r from-blue-100 to-sky-50' : 'bg-gradient-to-r from-sky-100 to-white'
              }`}>
                <CardContent className="p-0">
                  <div className={`flex flex-col ${
                    story.reverse ? 'lg:flex-row-reverse' : 'lg:flex-row'
                  } items-center min-h-[500px]`}>
                    
                    {/* Image Section */}
                    <div className={`w-full lg:w-1/2 h-[400px] lg:h-[500px] relative overflow-hidden ${
                      story.reverse ? 'story-fade-in-right' : 'story-fade-in-left'
                    }`}>
                      <img
                        src={story.image}
                        alt={story.title}
                        className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                        loading="lazy"
                      />
                      {/* Image overlay with magical effect */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                      <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg">
                        {story.icon}
                      </div>
                    </div>

                    {/* Content Section */}
                    <div className={`w-full lg:w-1/2 p-8 lg:p-12 ${
                      story.reverse ? 'story-fade-in-left' : 'story-fade-in-right'
                    }`}>
                      <div className="max-w-lg mx-auto">
                        <h3 className="text-3xl md:text-4xl font-bold text-primary mb-6 leading-tight">
                          {story.title}
                        </h3>
                        <div className="space-y-4 text-muted-foreground leading-relaxed">
                          {story.content.split('\n\n').map((paragraph, pIndex) => (
                            <p key={pIndex} className="text-lg">
                              {paragraph}
                            </p>
                          ))}
                        </div>
                        
                        {/* Magical decoration */}
                        <div className="flex justify-center mt-8">
                          <div className="flex space-x-2">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className="w-4 h-4 text-yellow-400 animate-pulse"
                                style={{ animationDelay: `${i * 0.2}s` }}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ))}
        </div>

        {/* Call to Action */}
        <div className={`mt-16 transition-all duration-1000 delay-1000 ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}>
          <Card className="max-w-4xl mx-auto border-0 shadow-2xl overflow-hidden group">
            <CardContent className="p-0">
              <div className="flex flex-col md:flex-row items-center">
                {/* Image Section */}
                <div className="w-full md:w-2/5 h-64 md:h-80 relative overflow-hidden">
                  <img 
                    src="/begain.png" 
                    alt="Comenzar la Aventura Mágica" 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/20 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="w-16 h-16 text-white animate-spin drop-shadow-lg" />
                  </div>
                </div>
                
                {/* Content Section */}
                <div className="w-full md:w-3/5 p-8 md:p-12 bg-gradient-to-r from-sky-100 to-blue-100 text-center">
                  <h3 className="text-3xl md:text-4xl font-bold text-primary mb-4">
                    ¿Listo para vivir la magia?
                  </h3>
                  <p className="text-muted-foreground mb-6 text-lg">
                    Únete a nuestra comunidad mágica y haz que esta Navidad sea la más especial para tus pequeños
                  </p>
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-lg px-8 py-4 shadow-lg hover:shadow-xl transition-all">
                    <Gift className="w-5 h-5 mr-2" />
                    Comenzar la Aventura Mágica
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ChristmasStories;
