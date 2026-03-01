import React from "react";
import {
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Mail,
  MapPin,
  Phone,
  Send,
  Users,
  Shield,
  Truck,
} from "lucide-react";
import Link from "next/link";
import { useQuery } from "@apollo/client";
import { GET_CATEGORIES } from "@/app/gql/Product";

const FooterLogo = () => (
  <svg viewBox="0 0 120 40" className="h-10">
    <text
      x="0"
      y="28"
      fontFamily="Arial"
      fontSize="24"
      fontWeight="bold"
      fill="currentColor"
    >
      Lilybloom
    </text>
  </svg>
);

const Footer = () => {
  const currentYear = new Date().getFullYear();

  // Fetch real categories data
  const { data: categoriesData } = useQuery(GET_CATEGORIES);
  const categories = categoriesData?.categories || [];

  // Get top 6 categories for footer
  const footerCategories = categories.slice(0, 6);

  return (
    <footer className="bg-gradient-to-br from-[#4a6b4e] to-[#2d3d2f] text-white pt-16 pb-8 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[var(--color-primary)] via-[var(--color-secondary)] to-[var(--color-accent)]"></div>
      <div className="absolute -top-32 -right-32 w-64 h-64 rounded-full bg-[var(--color-primary)]/20 blur-3xl"></div>
      <div className="absolute -bottom-48 -left-48 w-96 h-96 rounded-full bg-[var(--color-secondary)]/10 blur-3xl"></div>

      <div className="max-w-8xl mx-auto px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-6 gap-12 mb-16 pb-16 border-b border-gray-800/80">
          {/* Logo and description */}
          <div className="col-span-1 lg:col-span-2">
            <div className="flex items-center">
              <div className="text-white mr-4">
                <FooterLogo />
              </div>
              <div className="h-6 w-1 rounded-full bg-gradient-to-b from-[var(--color-secondary)] to-[var(--color-accent)]"></div>
              <span className="ml-2 text-sm font-medium tracking-wider text-gray-400 uppercase">
                Handmade Flower Bookey
              </span>
            </div>

            <p className="text-gray-400 mt-6 text-sm leading-relaxed">
              Lilybloom — handmade flower Bookey. Every item is handcrafted.
              Bouquets and arrangements for every occasion. Free delivery on
              orders above Rs. 500. Secure payments and easy returns.
            </p>

            <div className="mt-8 flex flex-col space-y-4">
              <div className="flex items-start">
                <MapPin
                  size={18}
                  className="text-[var(--color-secondary)] mr-3 mt-0.5 flex-shrink-0"
                />
                <p className="text-sm text-gray-400">
                  123 Commerce Street, Shopping District, 10001
                </p>
              </div>
              <div className="flex items-center">
                <Phone
                  size={18}
                  className="text-[var(--color-secondary)] mr-3 flex-shrink-0"
                />
                <p className="text-sm text-gray-400">+1 (555) 123-4567</p>
              </div>
              <div className="flex items-center">
                <Mail
                  size={18}
                  className="text-[var(--color-secondary)] mr-3 flex-shrink-0"
                />
                <p className="text-sm text-gray-400">support@ss-commerce.com</p>
              </div>
            </div>

            {/* Trust indicators */}
            <div className="mt-8 grid grid-cols-3 gap-4">
              <div className="text-center">
                <Truck className="h-6 w-6 text-[var(--color-secondary)] mx-auto mb-2" />
                <p className="text-xs text-gray-400">Fast Shipping</p>
              </div>
              <div className="text-center">
                <Shield className="h-6 w-6 text-[var(--color-secondary)] mx-auto mb-2" />
                <p className="text-xs text-gray-400">Secure Payment</p>
              </div>
              <div className="text-center">
                <Users className="h-6 w-6 text-[var(--color-secondary)] mx-auto mb-2" />
                <p className="text-xs text-gray-400">24/7 Support</p>
              </div>
            </div>
          </div>

          {/* Quick links */}
          <div className="col-span-1 lg:col-span-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
              {/* Categories */}
              <div>
                <h3 className="font-semibold text-lg text-white mb-6 relative inline-block">
                  Categories
                  <span className="absolute -bottom-2 left-0 h-0.5 w-8 bg-[var(--color-primary)]"></span>
                </h3>
                <ul className="space-y-3">
                  {footerCategories.map((category) => (
                    <li key={category.id}>
                      <Link
                        href={`/shop?categoryId=${category.id}`}
                        className="text-gray-400 hover:text-white text-sm flex items-center group transition-all duration-200"
                      >
                        <span className="h-1 w-0 bg-[var(--color-primary)] rounded-full mr-0 group-hover:w-2 group-hover:mr-2 transition-all duration-200"></span>
                        {category.name}
                      </Link>
                    </li>
                  ))}
                  {categories.length > 6 && (
                    <li>
                      <Link
                        href="/shop"
                        className="text-[var(--color-secondary)] hover:text-[var(--color-secondary)] text-sm flex items-center group transition-all duration-200"
                      >
                        <span className="h-1 w-0 bg-[var(--color-primary)] rounded-full mr-0 group-hover:w-2 group-hover:mr-2 transition-all duration-200"></span>
                        View All Categories
                      </Link>
                    </li>
                  )}
                </ul>
              </div>

              {/* Company */}
              <div>
                <h3 className="font-semibold text-lg text-white mb-6 relative inline-block">
                  Company
                  <span className="absolute -bottom-2 left-0 h-0.5 w-8 bg-[var(--color-primary)]"></span>
                </h3>
                <ul className="space-y-3">
                  <li>
                    <Link
                      href="/about"
                      className="text-gray-400 hover:text-white text-sm flex items-center group transition-all duration-200"
                    >
                      <span className="h-1 w-0 bg-[var(--color-primary)] rounded-full mr-0 group-hover:w-2 group-hover:mr-2 transition-all duration-200"></span>
                      About Us
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/contact"
                      className="text-gray-400 hover:text-white text-sm flex items-center group transition-all duration-200"
                    >
                      <span className="h-1 w-0 bg-[var(--color-primary)] rounded-full mr-0 group-hover:w-2 group-hover:mr-2 transition-all duration-200"></span>
                      Contact Us
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/careers"
                      className="text-gray-400 hover:text-white text-sm flex items-center group transition-all duration-200"
                    >
                      <span className="h-1 w-0 bg-[var(--color-primary)] rounded-full mr-0 group-hover:w-2 group-hover:mr-2 transition-all duration-200"></span>
                      Careers
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog"
                      className="text-gray-400 hover:text-white text-sm flex items-center group transition-all duration-200"
                    >
                      <span className="h-1 w-0 bg-[var(--color-primary)] rounded-full mr-0 group-hover:w-2 group-hover:mr-2 transition-all duration-200"></span>
                      Blog
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/press"
                      className="text-gray-400 hover:text-white text-sm flex items-center group transition-all duration-200"
                    >
                      <span className="h-1 w-0 bg-[var(--color-primary)] rounded-full mr-0 group-hover:w-2 group-hover:mr-2 transition-all duration-200"></span>
                      Press
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Customer Service */}
              <div>
                <h3 className="font-semibold text-lg text-white mb-6 relative inline-block">
                  Support
                  <span className="absolute -bottom-2 left-0 h-0.5 w-8 bg-[var(--color-primary)]"></span>
                </h3>
                <ul className="space-y-3">
                  <li>
                    <Link
                      href="/help"
                      className="text-gray-400 hover:text-white text-sm flex items-center group transition-all duration-200"
                    >
                      <span className="h-1 w-0 bg-[var(--color-primary)] rounded-full mr-0 group-hover:w-2 group-hover:mr-2 transition-all duration-200"></span>
                      Help Center
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/shipping"
                      className="text-gray-400 hover:text-white text-sm flex items-center group transition-all duration-200"
                    >
                      <span className="h-1 w-0 bg-[var(--color-primary)] rounded-full mr-0 group-hover:w-2 group-hover:mr-2 transition-all duration-200"></span>
                      Shipping Info
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/returns"
                      className="text-gray-400 hover:text-white text-sm flex items-center group transition-all duration-200"
                    >
                      <span className="h-1 w-0 bg-[var(--color-primary)] rounded-full mr-0 group-hover:w-2 group-hover:mr-2 transition-all duration-200"></span>
                      Returns & Exchanges
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/track-order"
                      className="text-gray-400 hover:text-white text-sm flex items-center group transition-all duration-200"
                    >
                      <span className="h-1 w-0 bg-[var(--color-primary)] rounded-full mr-0 group-hover:w-2 group-hover:mr-2 transition-all duration-200"></span>
                      Track Order
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/size-guide"
                      className="text-gray-400 hover:text-white text-sm flex items-center group transition-all duration-200"
                    >
                      <span className="h-1 w-0 bg-[var(--color-primary)] rounded-full mr-0 group-hover:w-2 group-hover:mr-2 transition-all duration-200"></span>
                      Size Guide
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Newsletter */}
          <div className="col-span-1 lg:col-span-1">
            <h3 className="font-semibold text-lg text-white mb-6 relative inline-block">
              Stay Updated
              <span className="absolute -bottom-2 left-0 h-0.5 w-8 bg-[var(--color-primary)]"></span>
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-6">
              Subscribe to get exclusive offers, new product updates, and
              special discounts.
            </p>
            <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
              <div className="relative">
                <input
                  type="email"
                  placeholder="Your email address"
                  className="w-full bg-gray-800/50 border border-gray-700 rounded-lg p-3 pl-4 pr-12 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 bg-[var(--color-primary)] hover:opacity-90 text-white p-1.5 rounded-md transition-colors"
                >
                  <Send size={16} />
                </button>
              </div>
              <p className="text-gray-500 text-xs">
                By subscribing, you agree to our Privacy Policy.
              </p>
            </form>

            <div className="mt-8">
              <h4 className="text-sm font-medium text-gray-300 mb-4">
                Follow Us
              </h4>
              <div className="flex space-x-3">
                {[
                  {
                    icon: <Facebook size={18} />,
                    name: "Facebook",
                    bg: "bg-blue-600",
                    href: "https://www.facebook.com/profile.php?id=61576005552603",
                  },
                  {
                    icon: <Instagram size={18} />,
                    name: "Instagram",
                    bg: "bg-pink-600",
                    href: "https://www.instagram.com/lilybloom0517/?hl=en",
                  },
                  {
                    icon: <Youtube size={18} />,
                    name: "YouTube",
                    bg: "bg-red-600",
                    href: "https://www.youtube.com/@lilybloom-p3j",
                  },
                  {
                    icon: (
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        className="w-[18px] h-[18px]"
                        aria-hidden
                      >
                        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.77 0V9.4a6.84 6.84 0 0 0 5.77 6.53v3.41a8.16 8.16 0 0 1-8.16-8.16V9.4h3.45v4.36a4.67 4.67 0 0 0 4.67 4.67 4.67 4.67 0 0 0 4.68-4.67V2h3.45a4.83 4.83 0 0 0 3.77 4.69v4.36a4.83 4.83 0 0 0 3.77-4.25V2h3.45v13.67a8.16 8.16 0 0 1-8.16 8.16v-3.41a6.84 6.84 0 0 0 5.77-6.53V2h-3.45v.44a4.83 4.83 0 0 1-3.77 4.25v4.36z" />
                      </svg>
                    ),
                    name: "TikTok",
                    bg: "bg-gray-900",
                    href: "https://www.tiktok.com/@lilybloom560",
                  },
                ].map((social, idx) => (
                  <a
                    key={idx}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className={`${social.bg} p-2.5 rounded-full text-white hover:opacity-90 hover:scale-110 transition-all duration-200`}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Payment methods and copyright */}
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-6 mb-6 md:mb-0">
            {[
              "Visa",
              "Mastercard",
              "PayPal",
              "Apple Pay",
              "Google Pay",
              "Stripe",
            ].map((method, idx) => (
              <div key={idx} className="text-xs text-gray-500 font-medium">
                {method}
              </div>
            ))}
          </div>

          <div className="flex flex-col md:flex-row text-center md:text-left items-center space-y-2 md:space-y-0 md:space-x-8 text-sm">
            <p className="text-gray-400">
              © {currentYear} Lilybloom. All rights reserved.
            </p>
            <div className="flex space-x-4 text-gray-500">
              {[
                { name: "Terms", href: "/terms" },
                { name: "Privacy", href: "/privacy" },
                { name: "Cookies", href: "/cookies" },
                { name: "Sitemap", href: "/sitemap" },
              ].map((item, idx) => (
                <Link
                  key={idx}
                  href={item.href}
                  className="hover:text-white transition-colors"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
