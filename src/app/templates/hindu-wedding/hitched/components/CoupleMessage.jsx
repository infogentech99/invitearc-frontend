"use client";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectCoverflow, Pagination, Autoplay } from "swiper/modules";
import { useState, useEffect } from "react";
import "swiper/css";
import "swiper/css/effect-coverflow";
import "swiper/css/pagination";
import { assets } from "../assets";
export default function CoupleMessage({ data }) {
  const [coupleBg, setCoupleBg] = useState(assets.couple_bg);
  const extractImageSrc = (image) => {
    if (!image) return "";
    if (typeof image === "string") return image;
    return image?.image || image?.src || image?.url || "";
  };
  const carouselImages =
    Array.isArray(data?.coupleMessageCarouselImages) &&
    data.coupleMessageCarouselImages.length > 0
      ? data.coupleMessageCarouselImages
      : [
          assets.image1,
          assets.image2,
          assets.image3,
          assets.image4,
          assets.image5,
          // assets.image6,
        ];

  const coupleTitle = data?.coupleMessageTitle || "Introducing";
  const coupleDescription = data?.coupleMessageDescription || "The Couple";
  const thingsToKnowTitle =
    data?.coupleMessageThingsToKnowTitle || "A Guide for Guests";
  const thingsToKnowDescription =
    data?.coupleMessageThingsToKnowDescription ||
    "To help you feel at ease and enjoy every moment of the celebrations, we’ve gathered a few thoughtful details we’d love for you to know before the big day.";
  const weatherImage = data?.coupleMessageWeatherImage || assets.weather;
  const locationTitle = data?.coupleMessageLocationTitle || "Location";
  const locationDetails =
    data?.coupleMessageLocationDetails ||
    "The Central Park Hotel\nBund Garden Road,\nAgarkar Nagar, Pune,\nMaharashtra, 411001";
  const locationImage = data?.coupleMessageLocationImage || assets.location;
  const weatherTitle = data?.coupleMessageWeatherTitle || "Weather";
  const weatherDetails =
    data?.coupleMessageWeatherDetails ||
    "Clouds may drop by uninvited, but so will great vibes and better dance moves. A little rain never stopped a good celebration anyway.";
  const parkingImage = data?.coupleMessageParkingImage || assets.car;
  const parkingTitle = data?.coupleMessageParkingTitle || "Parking";
  const parkingDetails =
    data?.coupleMessageParkingDetails ||
    "Valet parking for all our guests will be available at the venue.";
  const routeLink =
    data?.coupleMessageRouteLink ||
    "https://maps.app.goo.gl/fKxi3eDGsTSd5Aaz6?g_st=ic";

  useEffect(() => {
    const updateBg = () => {
      if (window.innerWidth >= 1536) {
        // Desktop Large
        setCoupleBg(assets.couple_bg);
      } else if (window.innerWidth >= 768) {
        // Tablet/Desktop
        setCoupleBg(assets.couple_bg);
      } else {
        // Mobile
        setCoupleBg(assets.couple_bg);
      }
    };

    updateBg();
    window.addEventListener("resize", updateBg);

    return () => window.removeEventListener("resize", updateBg);
  }, []);

  return (
    <>
      <div
        className="bg-cover bg-no-repeat"
        style={{
          backgroundImage: `url(${assets.couple_bg})`,
        }}
      > 
      
        <div className="min-h-screen h-auto pt-2 pb-12 flex flex-col items-center">
          <h1
            className="lg:text-[60px] md:text-3xl text-[32px] text-center text-[#FFF5B9] lg:pt-36 pt-12 font-garamond px-6 leading-12"
            data-preview-field="coupleMessageTitle"
          >
            {coupleTitle}
          </h1>
          <h2
            className="lg:text-[100px] text-[60px]  text-center text-[#FFF5B9] lg:px-60 font-parisienne px-6 lg:mt-28 mt-12 font-Cormorant-upright lg:leading-8 md:leading-8 leading-6"
            data-preview-field="coupleMessageDescription"
          >
            {coupleDescription}
          </h2>
          {data?.showCoupleMessageCarouselImages !== false && (
            <div
              className="w-full lg:w-3/4 md:mt-32 mt-12"
              data-preview-field="coupleMessageCarouselImages"
            >
              <Swiper
                effect={"coverflow"}
                centeredSlides={true}
                // slidesPerView={5}
                breakpoints={{
                  0: {
                    slidesPerView: 1.5,
                  },
                  640: {
                    slidesPerView: 2,
                  },
                  1024: {
                    slidesPerView: 3,
                  },
                }}
                spaceBetween={-60}
                loop={true}
                autoplay={{
                  delay: 2000,
                  disableOnInteraction: false,
                  pauseOnMouseEnter: false,
                }}
                speed={1200}
                coverflowEffect={{
                  rotate: 0,
                  stretch: 0,
                  depth: 300,
                  modifier: 2,
                  slideShadows: false,
                }}
                pagination={{ clickable: true }}
                modules={[EffectCoverflow, Pagination, Autoplay]}
                className="mySwiper"
              >
                {carouselImages.map((image, index) => {
                  const src = extractImageSrc(image);
                  if (!src) return null;

                  return (
                    <SwiperSlide key={`${src}-${index}`}>
                      <img src={src} alt={`Couple ${index + 1}`} />
                    </SwiperSlide>
                  );
                })}
              </Swiper>
            </div>
          )}

          <h1
            className=" lg:text-[100px] text-[60px] md:text-7xl text-center text-[#FFF5B9] lg:pt-32 pt-12 font-parisienne "
            data-preview-field="coupleMessageThingsToKnowTitle"
          >
            {thingsToKnowTitle}
          </h1>

          <div className="flex justify-center mt-10 md:pb-12 pb-16 lg:px-50 px-5">
            <div
              className="
    flex flex-col md:flex-row
    justify-center items-center
    gap-10 md:gap-10 lg:gap-16
    w-full mx-auto
  "
            >
              <div
                className="flex flex-col items-center justify-center text-center w-full md:w-auto md:max-w-[300px]"
                data-preview-field="coupleMessageWeatherImage"
              >
                {data?.coupleMessageWeatherImage !== "" && (
                  <img
                    src={weatherImage}
                    alt="weather"
                    className="lg:h-20 lg:w-24 h-26 w-32 "
                  />
                )}
                <h2
                  className="lg:text-[32px] text-[32px] text-[#FFF5B9] mt-2 font-garamond"
                  data-preview-field="coupleMessageWeatherTitle"
                >
                  {weatherTitle}
                </h2>
                <p
                  className="md:text-[18px] text-[16px] text-[#FFF5B9] mt-1 font-cormorant md:leading-5"
                  data-preview-field="coupleMessageWeatherDetails"
                >
                  {weatherDetails}
                </p>
              </div>

              <div
                className="flex flex-col items-center justify-center text-center w-full md:w-auto md:max-w-[300px]"
                data-preview-field="coupleMessageLocationImage"
              >
                {data?.coupleMessageLocationImage !== "" && (
                  <img
                    src={locationImage}
                    alt="car"
                    className="lg:h-20 lg:w-24 h-26 w-32 "
                  />
                )}
                <h2
                  className="lg:text-[32px] text-[40px] text-[#FFF5B9] mt-2 font-garamond"
                  data-preview-field="coupleMessageLocationTitle"
                >
                  {locationTitle}
                </h2>
                <span className="md:text-[20px] text-[16px] md:leading-5 text-[#FFF5B9] mt-1 font-cormorant">
                  {locationDetails}
                </span>
              </div>

              <div
                className="flex flex-col items-center justify-center text-center w-full md:w-auto md:max-w-[300px]"
                data-preview-field="coupleMessageParkingImage"
              >
                {data?.coupleMessageParkingImage !== "" && (
                  <img
                    src={parkingImage}
                    alt="car"
                    className="lg:h-20 lg:w-24 h-26 w-32 "
                  />
                )}
                <h2
                  className="lg:text-[32px] text-[50px] text-[#FFF5B9] mt-2 font-garamond"
                  data-preview-field="coupleMessageParkingTitle"
                >
                  {parkingTitle}
                </h2>
                <p
                  className="md:text-[18px] text-[16px] md:leading-5 text-[#FFF5B9] mt-1 font-cormorant"
                  data-preview-field="coupleMessageParkingDetails"
                >
                  {parkingDetails}
                </p>
              </div>
            </div>
          </div>
          <h2
            className="lg:text-[30px] text-[18px] text-center text-[#FFF5B9] lg:px-60 px-6  mb-12 font-cormorant"
            data-preview-field="coupleMessageThingsToKnowDescription"
          >
            {thingsToKnowDescription}
          </h2>
        </div>
      </div>
    </>
  );
}
