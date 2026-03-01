"use client";

import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Play,
  ShoppingBag,
  Flower2,
} from "lucide-react";
import Link from "next/link";

import SliderImg1 from "@/app/assets/images/slider1.jpg";
import SliderImg2 from "@/app/assets/images/slider2.jpg";
import SliderImg3 from "@/app/assets/images/slider3.jpg";

interface HeroSectionProps {
  isPreview?: boolean;
}

const heroSlides = [
  {
    image: SliderImg1,
    title: "Handmade Flower Bookey",
    subtitle: "Every item on Lilybloom is handmade flower Bookey — bouquets and arrangements crafted for every occasion. Free delivery on orders above Rs. 500.",
    ctaText: "Shop Bookey",
    ctaLink: "/shop",
    badge: "Lilybloom",
  },
  {
    image: SliderImg2,
    title: "Same-Day Delivery",
    subtitle: "Handmade flower Bookey delivered to your door. Say it with flowers.",
    ctaText: "Explore",
    ctaLink: "/shop",
    badge: "New Arrivals",
  },
  {
    image: SliderImg3,
    title: "Lilybloom Handmade Bookey",
    subtitle: "All our items are handmade flower Bookey — from bouquets to seasonal arrangements.",
    ctaText: "Browse Bouquets",
    ctaLink: "/shop",
    badge: "Featured",
  },
];

const HeroSection = ({ isPreview = false }: HeroSectionProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (!isPreview) {
      const interval = setInterval(() => {
        setCurrentImageIndex((prev) =>
          prev === heroSlides.length - 1 ? 0 : prev + 1
        );
      }, 6000);
      return () => clearInterval(interval);
    }
  }, [isPreview]);

  const nextSlide = () => {
    setCurrentImageIndex((prev) =>
      prev === heroSlides.length - 1 ? 0 : prev + 1
    );
  };

  const prevSlide = () => {
    setCurrentImageIndex((prev) =>
      prev === 0 ? heroSlides.length - 1 : prev - 1
    );
  };

  const goToSlide = (index: number) => setCurrentImageIndex(index);

  const currentSlide = heroSlides[currentImageIndex];

  return (
    <section
      className={`relative w-full ${
        isPreview ? "scale-90 my-2" : "my-1 sm:my-4 lg:my-6"
      }`}
    >
      <div className="relative w-full overflow-hidden rounded-xl sm:rounded-2xl shadow-xl sm:shadow-2xl">
        <div className="relative w-full">
          <div className="aspect-[4/3] sm:aspect-[16/7] lg:aspect-[16/6] min-h-[280px] sm:min-h-0 w-full relative">
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={currentImageIndex}
                initial={{ opacity: 0, scale: 1.1, x: 100, y: 100, rotate: 10 }}
                animate={{ opacity: 1, scale: 1, x: 0, y: 0, rotate: 0 }}
                exit={{
                  opacity: 0,
                  scale: 0.95,
                  x: -100,
                  y: -100,
                  rotate: -10,
                }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
                className="absolute inset-0 w-full h-full"
              >
                <Image
                  src={currentSlide.image}
                  alt={currentSlide.title}
                  fill
                  priority
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 1200px"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent sm:from-black/60 sm:via-black/30" />

                <div className="absolute inset-0 flex items-center">
                  <div className="container mx-auto px-3 sm:px-6 lg:px-8 w-full">
                    <div className="max-w-2xl w-full">
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center gap-1 sm:gap-2 bg-white/20 backdrop-blur-sm text-white px-2.5 py-1 sm:px-4 sm:py-2 rounded-full mb-2 sm:mb-6 border border-white/30"
                      >
                        <Flower2 size={14} className="sm:w-4 sm:h-4 text-[var(--color-secondary)] flex-shrink-0" />
                        <span className="text-[10px] sm:text-sm font-medium leading-tight">
                          {currentSlide.badge}
                        </span>
                      </motion.div>

                      <motion.h1
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="text-xl sm:text-3xl lg:text-4xl xl:text-6xl font-bold text-white mb-2 sm:mb-4 leading-tight"
                      >
                        {currentSlide.title}
                      </motion.h1>

                      <motion.p
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="text-sm sm:text-lg lg:text-xl text-white/90 mb-4 sm:mb-8 max-w-lg line-clamp-3 sm:line-clamp-none"
                      >
                        {currentSlide.subtitle}
                      </motion.p>

                      <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                      >
                        <Link
                          href={currentSlide.ctaLink}
                          className="inline-flex items-center gap-1.5 sm:gap-3 bg-[var(--color-surface)] text-[var(--color-text)] px-4 py-2.5 sm:px-8 sm:py-4 rounded-full font-semibold hover:bg-[var(--color-primary)] hover:text-white transition-all duration-300 transform hover:scale-105 active:scale-100 shadow-lg hover:shadow-xl text-xs sm:text-base touch-manipulation"
                        >
                          <ShoppingBag size={14} className="sm:w-5 sm:h-5 flex-shrink-0" />
                          {currentSlide.ctaText}
                        </Link>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <button
          onClick={prevSlide}
          className="absolute left-1 sm:left-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm hover:bg-white/30 active:bg-white/40 text-white p-2 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:p-3 rounded-full transition-all duration-300 hover:scale-110 flex items-center justify-center touch-manipulation"
          aria-label="Previous slide"
        >
          <ChevronLeft size={22} className="sm:w-6 sm:h-6" />
        </button>

        <button
          onClick={nextSlide}
          className="absolute right-1 sm:right-4 top-1/2 -translate-y-1/2 bg-white/20 backdrop-blur-sm hover:bg-white/30 active:bg-white/40 text-white p-2 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:p-3 rounded-full transition-all duration-300 hover:scale-110 flex items-center justify-center touch-manipulation"
          aria-label="Next slide"
        >
          <ChevronRight size={22} className="sm:w-6 sm:h-6" />
        </button>

        <div className="absolute bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 flex gap-2 sm:gap-2">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`min-w-[12px] min-h-[12px] w-3 h-3 sm:w-3 sm:h-3 rounded-full transition-all duration-300 touch-manipulation ${
                index === currentImageIndex
                  ? "bg-white scale-125"
                  : "bg-white/50 hover:bg-white/75 active:bg-white/90"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        <button
          className="absolute top-2 sm:top-4 right-2 sm:right-4 bg-white/20 backdrop-blur-sm hover:bg-white/30 active:bg-white/40 text-white p-2 min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:p-2 rounded-full transition-all duration-300 hover:scale-110 flex items-center justify-center touch-manipulation"
          aria-label="Play/Pause slideshow"
        >
          <Play size={18} className="sm:w-5 sm:h-5" />
        </button>
      </div>
    </section>
  );
};

export default HeroSection;
