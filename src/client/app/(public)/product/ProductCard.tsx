"use client";
import React, { useEffect } from "react";
import { Eye } from "lucide-react";
import { Product } from "@/app/types/productTypes";
import Image from "next/image";
import Link from "next/link";
import Rating from "@/app/components/feedback/Rating";
import useTrackInteraction from "@/app/hooks/miscellaneous/useTrackInteraction";
import { useRouter } from "next/navigation";
import { generateProductPlaceholder } from "@/app/utils/placeholderImage";

interface ProductCardProps {
  product: Product;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { trackInteraction } = useTrackInteraction();
  const router = useRouter();

  useEffect(() => {
    trackInteraction(product.id, "view");
  }, [product.id, trackInteraction]);

  const handleClick = () => {
    trackInteraction(product.id, "click");
    router.push(`/product/${product.slug}`);
  };

  // Compute lowest price among in-stock variants
  const inStockVariants = product.variants.filter(
    (variant) => variant.stock > 0
  );
  const lowestPrice =
    inStockVariants.length > 0
      ? Math.min(...inStockVariants.map((variant) => variant.price))
      : 0;

  return (
    <div
      className="group bg-[var(--color-surface)] rounded-xl border border-[var(--color-border)] overflow-hidden
       relative h-full flex flex-col shadow-sm hover:shadow-lg hover:border-[var(--color-primary)]/30 transition-all duration-300 cursor-pointer"
      onClick={handleClick}
    >
      {/* Image Container — consistent aspect ratio for list view */}
      <div className="relative w-full aspect-square min-h-[200px] sm:min-h-[220px] bg-[var(--color-background)] flex items-center justify-center overflow-hidden rounded-t-xl">
        <Link href={`/product/${product.slug}`} className="block relative w-full h-full">
          <Image
            src={
              product.variants[0]?.images[0] ||
              generateProductPlaceholder(product.name)
            }
            alt={product.name}
            fill
            className="object-contain object-center p-4"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1536px) 33vw, 25vw"
            onError={(e) => {
              e.currentTarget.src = generateProductPlaceholder(product.name);
            }}
          />
        </Link>

        {/* Product Flags */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.isNew && (
            <span className="bg-[var(--color-primary)] text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
              NEW
            </span>
          )}
          {product.isFeatured && (
            <span className="bg-[var(--color-accent)] text-white text-xs font-bold px-2 py-0.5 rounded-full shadow-sm">
              FEATURED
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="absolute top-2 right-2 flex space-x-1 z-10">
          <Link href={`/product/${product.slug}`}>
            <div
              className="bg-[var(--color-surface)]/95 backdrop-blur-sm rounded-full p-1.5 shadow-sm border border-[var(--color-border)] hover:border-[var(--color-primary)] transition-colors"
              aria-label="View product details"
            >
              <Eye size={14} className="text-[var(--color-text)]" />
            </div>
          </Link>
        </div>

        {/* Stock Status */}
        {inStockVariants.length === 0 && (
          <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
            <span className="bg-red-500 text-white px-2 py-0.5 rounded-full text-xs font-medium">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="p-3 sm:p-4 lg:p-5 flex flex-col flex-grow">
        <Link href={`/product/${product.slug}`} className="block flex-grow">
          <h3 className="font-semibold text-[var(--color-text)] text-xs sm:text-sm lg:text-base mb-2 line-clamp-2 leading-tight group-hover:text-[var(--color-primary)] transition-colors">
            {product.name}
          </h3>

          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="flex items-center space-x-2">
              {inStockVariants.length > 0 ? (
                <span className="text-[var(--color-primary)] font-bold text-sm sm:text-lg lg:text-xl">
                  ${lowestPrice.toFixed(2)}
                </span>
              ) : (
                <span className="text-[var(--color-muted)] font-medium text-sm sm:text-lg lg:text-xl">
                  Out of stock
                </span>
              )}
            </div>
            <div className="flex items-center">
              <Rating rating={product.averageRating} />
              {product.reviewCount > 0 && (
                <span className="text-[var(--color-muted)] text-xs lg:text-sm ml-1">
                  ({product.reviewCount})
                </span>
              )}
            </div>
          </div>

          {/* Category */}
          {product.category && (
            <div className="text-xs lg:text-sm text-[var(--color-muted)] mb-2">
              {product.category.name}
            </div>
          )}
        </Link>

        {/* Quick Actions */}
        <div className="mt-auto pt-2 sm:pt-3 border-t border-[var(--color-border)]">
          <button
            className="w-full bg-[var(--color-primary)] hover:opacity-90 text-white py-2 sm:py-2.5 lg:py-3 rounded-lg font-medium text-xs sm:text-sm transition-all duration-200"
            onClick={(e) => {
              e.stopPropagation();
              handleClick();
            }}
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
