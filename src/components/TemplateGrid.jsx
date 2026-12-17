"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import PurchaseOptionsModal from "./PurchaseOptionsModal";
import config from "../config/config";

const previewImages = {
  wedding: "assets/preview-images/hitched.png",
  birthday: "/templates/birthday-preview.jpg",
  corporate: "/templates/corporate-preview.jpg",
  invitation: "/templates/invitation-preview.jpg",
};

const popularTemplateOrder = [
  "faith",
  "ivory",
  "bliss",
  "celeste",
  "lovelle",
  "jodi",
  "hitched",
  "sohala",
  "saanjh",
  "mayra",
  "starlight",
];

export default function TemplateGrid() {
  const router = useRouter();
  const { user, token, openAuthModal } = useContext(AuthContext);
  const [apiTemplates, setApiTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [country, setCountry] = useState("IN");
  const [countryLoaded, setCountryLoaded] = useState(false);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [purchaseOptionsOpen, setPurchaseOptionsOpen] = useState(false);
  const [visibleTemplateCount, setVisibleTemplateCount] = useState(8);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;

    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await axios.get(
          `${config.api.baseUrl}${config.api.endpoints.templates.all}`,
        );
        const data = res.data?.data;
        setApiTemplates(Array.isArray(data) ? data : data ? [data] : []);
      } catch (error) {
        console.error("Template fetch failed:", error);
        setApiTemplates([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, []);

  useEffect(() => {
    const fetchCountry = async () => {
      try {
        const res = await fetch("/api/country");
        const data = await res.json();

        setCountry(data.country || "IN");
      } catch (error) {
        setCountry("IN");
      } finally {
        setCountryLoaded(true);
      }
    };

    fetchCountry();
  }, []);

  const handlePayment = useCallback(
    async (template, serviceType = "self-edit") => {
      if (!user) {
        setSelectedPurchase(template);
        openAuthModal("login");
        return;
      }

      try {
        const response = await axios.post(
          `${config.api.baseUrl}/api/client-templates/create-order`,
          {
            templateId: template._id,
            country,
            serviceType,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true,
          },
        );

        const orderData = response.data?.data;

        if (!orderData) {
          alert("Order creation failed");
          return;
        }

        const options = {
          key: orderData.key,
          amount: orderData.amount,
          currency: orderData.currency,
          order_id: orderData.orderId,

          name: "InviteArc",
          description: `${template.title} Template`,

          image: template.previewImage,

          handler: async function (paymentResponse) {
            try {
              const verifyResponse = await axios.post(
                `${config.api.baseUrl}/api/client-templates/verify-payment`,
                {
                  razorpayOrderId: paymentResponse.razorpay_order_id,
                  razorpayPaymentId: paymentResponse.razorpay_payment_id,
                  razorpaySignature: paymentResponse.razorpay_signature,
                  templateId: template._id,
                },
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                  withCredentials: true,
                },
              );

              if (verifyResponse.data.success) {
                alert("Payment Successful");
                const clientTemplate = verifyResponse.data.data;
                if (clientTemplate?._id) {
                  router.push(`/dashboard/edit/${clientTemplate._id}`);
                } else {
                  router.push("/dashboard");
                }
              }
            } catch (error) {
              console.error(error);

              alert("Payment verification failed");
            }
          },

          theme: {
            color: "#0f172a",
          },
        };

        const razorpay = new window.Razorpay(options);

        razorpay.open();
      } catch (error) {
        console.error(error);

        alert(error.response?.data?.message || "Unable to initiate payment");
      }
    },
    [country, openAuthModal, router, token, user],
  );

  useEffect(() => {
    if (countryLoaded && user && selectedPurchase) {
      if (country === "IN") {
        // Continue the selected purchase after authentication completes.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        handlePayment(selectedPurchase, "self-edit");
      } else {
        setPurchaseOptionsOpen(true);
      }
    }
  }, [country, countryLoaded, handlePayment, user, selectedPurchase]);

  const descriptionText = (template) => {
    return template.description;
  };

  const priceText = (template) => {
    if (country === "IN") {
      return `₹ ${template.indprice}`;
    }

    return `$ ${template.usaprice}`;
  };

  // const templates = [...apiTemplates];
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  const filteredTemplates =
    selectedCategory === "All"
      ? apiTemplates
      : apiTemplates.filter(
          (template) =>
            template.category?.toLowerCase() === selectedCategory.toLowerCase(),
        );
  const isIndia = country === "IN";
  const primaryWeddingCategory = isIndia
    ? "Hindu Weddings"
    : "Christian Weddings";
  const desktopCategories = isIndia
    ? [
        "All",
        "Christian Weddings",
        "Hindu Weddings",
        "Sikh Weddings",
        "Muslim Weddings",
        "South-Indian Weddings",
        "For him/her",
      ]
    : [
        "All",
        "Christian Weddings",
        "Sikh Weddings",
        "Muslim Weddings",
        "South-Indian Weddings",
        "For him/her",
      ];
  const mobileMoreCategories = isIndia
    ? [
        "Christian Weddings",
        "Muslim Weddings",
        "South-Indian Weddings",
        "For him/her",
      ]
    : [
        "Muslim Weddings",
        "South-Indian Weddings",
        "For him/her",
      ];
  const templates = [...filteredTemplates].sort(
    (firstTemplate, secondTemplate) => {
      const firstIndex = popularTemplateOrder.indexOf(firstTemplate.slug);
      const secondIndex = popularTemplateOrder.indexOf(secondTemplate.slug);
      const firstPriority =
        firstIndex === -1 ? popularTemplateOrder.length : firstIndex;
      const secondPriority =
        secondIndex === -1 ? popularTemplateOrder.length : secondIndex;

      return firstPriority - secondPriority;
    },
  );
  return (
    <>
      <PurchaseOptionsModal
        open={purchaseOptionsOpen}
        template={selectedPurchase}
        country={country}
        onClose={() => {
          setPurchaseOptionsOpen(false);
          setSelectedPurchase(null);
        }}
        onPay={(serviceType) => {
          setPurchaseOptionsOpen(false);
          handlePayment(selectedPurchase, serviceType);
        }}
      />
      <div className="mt-12 mb-8">
        <div className="hidden md:flex flex-wrap gap-5 justify-center">
          {desktopCategories.map((category) => (
            <button
              key={category}
              onClick={() => {
                setSelectedCategory(category);
                setVisibleTemplateCount(8);
              }}
              className={`px-5 py-2 rounded-full border transition cursor-pointer ${
                selectedCategory === category
                  ? "bg-[#861E1D] text-white border-[#861E1D]"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 md:hidden">
          {["All", primaryWeddingCategory, "Sikh Weddings"].map((category) => (
            <button
              key={category}
              onClick={() => {
                setSelectedCategory(category);
                setMoreFiltersOpen(false);
                setVisibleTemplateCount(8);
              }}
              className={`min-h-10 px-3 py-2 rounded-full border-1 font-georgia text-base leading-tight transition cursor-pointer ${
                selectedCategory === category
                  ? "bg-[#861E1D] text-white border-[#861E1D]"
                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
              }`}
            >
              {category}
            </button>
          ))}

          <div className="relative">
            <button
              type="button"
              onClick={() => setMoreFiltersOpen((open) => !open)}
              className={`w-full min-h-6 px-5 py-2 rounded-full border-1 font-georgia text-base transition cursor-pointer flex items-center justify-center gap-3 ${
                moreFiltersOpen ||
                mobileMoreCategories.includes(selectedCategory)
                  ? "bg-[#861E1D] text-white border-[#861E1D]"
                  : "bg-white text-[#861E1D] border-[#861E1D] hover:bg-[#861E1D]/5"
              }`}
              aria-expanded={moreFiltersOpen}
            >
              More
              <svg
                viewBox="0 0 20 20"
                fill="none"
                className={`h-5 w-5 transition-transform ${moreFiltersOpen ? "rotate-180" : ""}`}
                aria-hidden="true"
              >
                <path
                  d="M4 7.5L10 13.5L16 7.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {moreFiltersOpen && (
              <div className="absolute z-20 left-0 right-0 mt-2 rounded-2xl border border-[#861E1D]/20 bg-white p-2 shadow-xl">
                {mobileMoreCategories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(category);
                      setMoreFiltersOpen(false);
                      setVisibleTemplateCount(8);
                    }}
                    className={`w-full rounded-full px-3 py-3 text-left text-sm  transition cursor-pointer ${
                      selectedCategory === category
                        ? "bg-[#861E1D] text-white"
                        : "text-slate-700 hover:bg-[#861E1D]/5"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-4 md:grid-cols-2">
        {loading && apiTemplates.length === 0 ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-3xl border border-slate-200 bg-white p-6"
            >
              <div className="h-48 w-full rounded-3xl bg-slate-200" />
              <div className="mt-6 h-6 w-3/4 rounded bg-slate-200" />
              <div className="mt-3 h-4 w-5/6 rounded bg-slate-200" />
              <div className="mt-8 flex items-center justify-between">
                <div className="h-5 w-24 rounded bg-slate-200" />
                <div className="h-10 w-24 rounded-full bg-slate-200" />
              </div>
            </div>
          ))
        ) : templates.length > 0 ? (
          templates.slice(0, visibleTemplateCount).map((template) => {
            return (
              <article
                key={template.slug || template._id}
                className="rounded-4xl border border-slate-200 bg-white p-6 shadow-[0_20px_80px_-40px_rgba(15,23,42,0.16)] transition hover:-translate-y-1 hover:shadow-[0_25px_90px_-45px_rgba(15,23,42,0.18)]"
              >
                <div className="overflow-hidden border-2 border-black rounded-4xl">
                  <Link
                    href={
                      template.isBuiltIn
                        ? `/templates/${template.slug}`
                        : `/demo/${template.slug}`
                    }
                    prefetch={false}
                    className="block overflow-hidden border-2 border-black rounded-4xl"
                  >
                    {template.isBuiltIn ? (
                      <div className="h-48 w-full flex items-center justify-center bg-linear-to-br from-purple-200 via-pink-200 to-blue-200">
                     
                        <img
                          src={
                            template.previewImage ||
                            template.defaultData?.sharePreviewImage ||
                            previewImages[template.slug]
                          }
                          alt={template.title}
                          loading={
                            templates.indexOf(template) < 2 ? "eager" : "lazy"
                          }
                          decoding="async"
                          fetchPriority={
                            templates.indexOf(template) < 2 ? "high" : "low"
                          }
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
              
                      <img
                        src={
                          template.previewImage ||
                          template.defaultData?.sharePreviewImage ||
                          "/placeholder-template.webp"
                        }
                        alt={template.title || "Template preview"}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </Link>
                </div>
                <div className="mt-6 space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-xl font-semibold text-slate-900 font-georgia">
                        {template.title || "Untitled Template"}
                      </h3>
                      <span className="inline-flex rounded-full bg-[#861E1D]/5 px-3 py-1.5 text-[13px] font-semibold tracking-[0.06em] text-slate-700 whitespace-nowrap font-poppins">
                        {template.category || "Template"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-slate-600 font-poppins">
                      {descriptionText(template)}
                    </p>
                  </div>
                </div>
                <div className="mt-8 flex flex-wrap items-center justify-between md:gap-0 gap-3">
                  <div className="flex flex-col">
                    {country === "IN" && (
                      <span className="text-[16px] font-semibold text-slate-500 line-through">
                        ₹4,999
                      </span>
                    )}

                      {country !== "IN" && (
                        <span className="text-[16px] font-semibold text-slate-500 line-through">
                          $87.99
                        </span>
                      )}
                    <span className="text-[16px] font-semibold text-slate-900">
                      {priceText(template)}
                       {country === "IN" && (
                      <span className="text-[11px] font-semibold">+GST</span>      )}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {template.isBuiltIn ? (
                      <>
                        <Link
                          href={`/templates/${template.slug}`}
                          prefetch={false}
                          className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                        >
                          Preview
                        </Link>
                        <Link
                          href={`/template?category=${template.category}`}
                          className="inline-flex items-center justify-center rounded-full bg-[#861E1D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
                        >
                          View
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link
                          href={`/demo/${template.slug}`}
                          prefetch={false}
                          className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                        >
                          Demo
                        </Link>
                        <button
                          onClick={() => {
                            setSelectedPurchase(template);
                            if (!user) {
                              openAuthModal("login");
                            }
                          }}
                          className="inline-flex items-center justify-center rounded-full bg-[#861E1D] px-5 py-3 cursor-pointer text-sm font-semibold text-white transition hover:bg-slate-700"
                        >
                          Buy now
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })
        ) : (
          <div className="flex justify-center md:col-span-4 col-span-3 items-center">
            <div className="rounded-3xl border border-slate-200 bg-white md:py-30 lg:py-45 py-15 lg:px-30 md:px-20 px-6 text-center text-slate-600 shadow-sm bg-[url('/assets/other.webp')] bg-cover bg-no-repeat">
              <p className="font-georgia md:text-5xl text-2xl font-normal text-[#861E1D]">
                Your Invitation Journey Begins Soon
              </p>
              <p className="md:mt-6 mt-2">
                We are preparing something beautiful for your special moments.
              </p>
            </div>
          </div>
        )}
      </div>
      {templates.length > visibleTemplateCount && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleTemplateCount((count) => count + 8)}
            className="rounded-full border-2 border-[#861E1D] cursor-pointer bg-white px-7 py-3 text-sm font-semibold text-[#861E1D] transition hover:bg-[#861E1D] hover:text-white"
          >
            Load More Templates
          </button>
        </div>
      )}
    </>
  );
}
