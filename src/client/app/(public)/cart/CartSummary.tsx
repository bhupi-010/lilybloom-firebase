"use client";
import { useInitiateCheckoutMutation } from "@/app/store/apis/CheckoutApi";
import { useGetMeQuery } from "@/app/store/apis/UserApi";
import React, { useMemo, useState } from "react";
import useToast from "@/app/hooks/ui/useToast";
import { motion } from "framer-motion";
import Link from "next/link";
import { useAuth } from "@/app/hooks/useAuth";

interface CartSummaryProps {
  subtotal: number;
  shippingRate?: number;
  currency?: string;
  totalItems: number;
  cartId: string;
}

const CartSummary: React.FC<CartSummaryProps> = ({
  subtotal,
  shippingRate = 0.01,
  currency = "$",
  totalItems,
}) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [paymentMethod, setPaymentMethod] = useState<"esewa" | "khalti">("esewa");

  const [initiateCheckout, { isLoading }] = useInitiateCheckoutMutation();
  
  // Only fetch user data when authenticated
  const { data: userData } = useGetMeQuery(undefined, { 
    skip: !isAuthenticated 
  });

  const shippingFee = useMemo(
    () => subtotal * shippingRate,
    [subtotal, shippingRate]
  );
  const total = useMemo(() => subtotal + shippingFee, [subtotal, shippingFee]);

  const handleInitiateCheckout = async () => {
    try {
      // Prepare customer info for Khalti
      const customerInfo = userData ? {
        name: userData.name || "Guest User",
        email: userData.email || "guest@example.com",
        phone: userData.phone || "9800000000"
      } : undefined;

      console.log("DEBUG: Initiating checkout with:", { method: paymentMethod, customerInfo });

      const res = await initiateCheckout({ 
        method: paymentMethod,
        customerInfo 
      }).unwrap();
      
      const { gateway, url, params } = res.data;

      if (gateway === "khalti") {
        window.location.href = url;
      } else if (gateway === "esewa") {
        // eSewa requires a POST form submission
        const form = document.createElement("form");
        form.setAttribute("method", "POST");
        form.setAttribute("action", url);

        for (const key in params) {
          const hiddenField = document.createElement("input");
          hiddenField.setAttribute("type", "hidden");
          hiddenField.setAttribute("name", key);
          hiddenField.setAttribute("value", params[key]);
          form.appendChild(hiddenField);
        }

        document.body.appendChild(form);
        form.submit();
      }
    } catch (error: any) {
      console.error("DEBUG: Checkout failed:", error);
      showToast(error?.data?.message || "Failed to initiate checkout", "error");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-lg p-6 sm:p-8 border border-gray-200"
    >
      <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4">
        Order Summary
      </h2>

      <div className="space-y-3 text-sm">
        <div className="flex justify-between text-gray-700">
          <span>Total Items</span>
          <span>{totalItems}</span>
        </div>
        <div className="flex justify-between text-gray-700">
          <span>Subtotal</span>
          <span className="font-medium text-gray-800">
            {currency}
            {subtotal.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between text-gray-700">
          <span>Shipping ({(shippingRate * 100).toFixed(0)}%)</span>
          <span className="font-medium text-gray-800">
            {currency}
            {shippingFee.toFixed(2)}
          </span>
        </div>
        <div className="flex justify-between pt-3 border-t border-gray-200">
          <span className="font-semibold text-gray-800">Total</span>
          <span className="font-semibold text-gray-800">
            {currency}
            {total.toFixed(2)}
          </span>
        </div>
      </div>

      {isAuthenticated && (
        <div className="mt-6 space-y-3">
          <p className="text-sm font-semibold text-gray-700">Select payment method:</p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setPaymentMethod("esewa")}
              className={`py-2 px-4 rounded-lg border-2 transition-all ${
                paymentMethod === "esewa"
                  ? "border-green-600 bg-green-50 text-green-700"
                  : "border-gray-200 text-gray-600 hover:border-green-200"
              }`}
            >
              eSewa
            </button>
            <button
              onClick={() => setPaymentMethod("khalti")}
              className={`py-2 px-4 rounded-lg border-2 transition-all ${
                paymentMethod === "khalti"
                  ? "border-purple-600 bg-purple-50 text-purple-700"
                  : "border-gray-200 text-gray-600 hover:border-purple-200"
              }`}
            >
              Khalti
            </button>
          </div>
        </div>
      )}

      {isAuthenticated ? (
        <button
          disabled={isLoading || totalItems === 0}
          onClick={handleInitiateCheckout}
          className={`mt-6 w-full py-2.5 rounded-md font-medium text-sm transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed ${
            paymentMethod === "esewa"
              ? "bg-green-600 hover:bg-green-700 text-white"
              : "bg-purple-600 hover:bg-purple-700 text-white"
          }`}
        >
          {isLoading ? "Processing..." : `Pay with ${paymentMethod === "esewa" ? "eSewa" : "Khalti"}`}
        </button>
      ) : (
        <Link
          href="/sign-in"
          className="mt-6 w-full inline-block text-center bg-gray-300 text-gray-800 py-2.5 rounded-md font-medium text-sm hover:bg-gray-400 transition-colors"
        >
          Sign in to Checkout
        </Link>
      )}
    </motion.div>
  );
};

export default CartSummary;
