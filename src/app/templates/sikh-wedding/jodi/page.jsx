"use client";
import Image from "next/image";
import axios from "axios";
import config from "../../../../config/config";
import { useEffect, useState, useRef, useMemo } from "react";
import RoseHeroTemp from "./components/RoseHeroTemp";
import CoupleMessage from "./components/CoupleMessage";
import MarriageCountdown from "./components/MarriageCountdown";
import "./jodi-globals.css";
import { assets } from "./assets";

const initialData = {
  groomName: "Harpreet",
  brideName: "Ritika",
  blessingMessage: "With the heavenly blessings of",
  brideGrandParentsName: "Sdn. Gurmeet Kapoor and Sd. Maninder Singh",
  familyName: "The Kapoor Family",
  headline: "INVITES",
  religiousMantra: "ਪ੍ਰੀਤ ਸਹਿਤ ਆਪ ਸਭਦਾ ਜੀ ਆਇਆਂ ਨੂੰ...",
  inviteLine: "you to join us in the wedding celebrations of",
  groomDetails: "(Son of Dharmender Singh and Jaya Kaur)",
  brideDetails: "(Daughter of Manak Kapoor and Rani Kapoor)",
  eventIntro: "On the following events",
  thankyoutitle: "With Love From Us",
  thankyoumessage:
    "Thank you for being part our journey. Your presence makes this celebration truly meaningful, and we look forward to sharing these cherished moments with you.",
  coupleMessageTitle: "Introducing",
  coupleMessageDescription: "The Couple",
  coupleMessageThingsToKnowTitle: "A Guide for Guests",
  coupleMessageWeatherTitle: "Weather",
  coupleMessageWeatherDetails:
    "Clouds may drop by uninvited, but so will great vibes and better dance moves. A little rain never stopped a good celebration anyway.",
  coupleMessageStaffTitle: "Staff",
  coupleMessageStaffDetails:
    "The Central Park Hotel\nBund Garden Road,\nAgarkar Nagar, Pune,\nMaharashtra, 411001",
  coupleMessageParkingTitle: "Parking",
  coupleMessageParkingDetails:
    "Valet parking for all our guests will be available at the venue.",
  coupleMessageThingsToKnowDescription:
    "Your presence means the world to us. To make your experience effortless and enjoyable, we've gathered a few useful details below.",
  coupleMessageClosingTitle: "Awaiting the Pleasure of Your Company",
  coupleMessageRsvpText: "Click the link to RSVP",
  rsvpMode: "whatsapp",
  rsvpWhatsappButtonText: "Click the link to RSVP",
  rsvpFormButtonText: "Fill RSVP Form",
  whatsappNumber: "919910130963",
  Logo: "",

  events: [
    {
      title_ceremony: "Mehendi",
      image: assets.Mehendi,
      date: "Saturday, 20th June 2026",
      venue: "THE ASHOK HOTEL",
      venue_address:
        "Bund Garden Road, Agarkar Nagar\nPune, Maharashtra, 411001",
      time: "4pm Onwards",
      theme: "Pretty in Pink: Florals, Pastels & Pink Hues",
      link: "https://maps.app.goo.gl/TVyrP9mLFCpr4VXA9",
    },
    {
      title_ceremony: "Anand Karaj",
      image: assets.Anand_Karaj,
      date: "Saturday, 20th June 2026",
      venue: "The Central Park Hotel",
      venue_address:
        "Bund Garden Road, Agarkar Nagar\nPune, Maharashtra, 411001",
      time: "8pm Onwards",
      theme: "Glitz & Glam: Shimmer, sequins & Statement Fits",
      link: "https://maps.app.goo.gl/fKxi3eDGsTSd5Aaz6?g_st=ic",
    },
    {
      title_ceremony: "Reception",
      image: assets.Reception,
      date: "Sunday, 21st June 2026",
      venue: "The Central Park Hotel",
      venue_address:
        "Bund Garden Road, Agarkar Nagar\nPune, Maharashtra, 411001",
      time: "5pm Onwards",
      theme: "Timeless Royalty: Elegant Ethnic & Royal Silhouettes",
      link: "https://maps.app.goo.gl/fKxi3eDGsTSd5Aaz6?g_st=ic",
    },
  ],

  religiousSign: assets.vachan,
};

export default function Home({
  data: initialTemplateData,
  token,
  templateId,
  isOwner = false,
}) {
  const [bgImage, setBgImage] = useState(assets.desktop_bg);

  const [data, setData] = useState({
    ...initialData,
    ...(initialTemplateData || {}),
    events: (Array.isArray(initialTemplateData?.events)
      ? initialTemplateData.events
      : initialData.events
    ).map((event, index) => ({
      ...initialData.events?.[index],
      ...event,
    })),
  });

  useEffect(() => {
    setData((prev) => ({
      ...prev,
      ...initialTemplateData,
      events: Array.isArray(initialTemplateData?.events)
        ? initialTemplateData.events.map((event, index) => ({
            ...initialData.events?.[index],
            ...event,
          }))
        : prev.events,
    }));
  }, [initialTemplateData]);

  const [editMode, setEditMode] = useState(false);
  const updateField = (field, value) => {
    setData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const backgroundMusicUrl = data?.backgroundMusicUrl || assets.background_song;

  const audioRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);

  const startMusic = async () => {
    const audio = audioRef.current;
    if (!audio || started || data?.showMusic === false) return;

    try {
      audio.volume = 0.3;
      await audio.play();
      setStarted(true);
      setPlaying(true);
    } catch {}
  };

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio || data?.showMusic === false) return;

    if (!audio.paused) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
        setPlaying(true);
      } catch {}
    }
  };

  useEffect(() => {
    if (data?.showMusic === false) {
      audioRef.current?.pause();
      setStarted(false);
      setPlaying(false);
    }
  }, [data?.showMusic]);

  // First user interaction (mobile + desktop)
  useEffect(() => {
    const handler = () => startMusic();

    window.addEventListener("click", handler);
    window.addEventListener("touchstart", handler);

    return () => {
      window.removeEventListener("click", handler);
      window.removeEventListener("touchstart", handler);
    };
  }, [started]);

  useEffect(() => {
    const updateBg = () => {
      if (window.innerWidth >= 1536) {
        // Desktop Large
        setBgImage(assets.desktop_bg);
      } else if (window.innerWidth >= 768) {
        // Tablet/Desktop
        setBgImage(assets.small_laavan);
      } else {
        // Mobile
        setBgImage(assets.laavan_mobile);
      }
    };

    updateBg();
    window.addEventListener("resize", updateBg);

    return () => window.removeEventListener("resize", updateBg);
  }, []);

  return (
    <>
      {data?.showMusic !== false && (
        <button
          onClick={() => {
            started ? toggleMusic() : startMusic();
          }}
          className="fixed bottom-4 right-4 z-50 bg-[#FF35A1] text-white p-3 rounded-xl text-xl cursor-pointer"
        >
          {playing ? "⏸" : "▶"}
        </button>
      )}

      <audio
        key={backgroundMusicUrl}
        ref={audioRef}
        src={backgroundMusicUrl}
        loop
        preload="auto"
        playsInline
      />

      <div
        className="bg-cover bg-top bg-no-repeat min-h-screen w-full relative overflow-hidden"
        style={{
          backgroundImage: `url(${bgImage})`,
        }}
      >
        <RoseHeroTemp />

        <div className="pt-36 md:pt-100 lg:pt-135 3xl:pt-200 relative z-10">
          <h2
            className="text-[#AE633A] text-center leading-tight text-2xl md:text-5xl lg:text-[80px] pb-120
                          md:pb-350 lg:pb-470 3xl:pb-550 flex flex-col items-center gap-y-0 lg:gap-y-5"
            id="details-section"
          >
            <span className="parisienne-regular" data-preview-field="groomName">
              {data.groomName}
            </span>

            <span className="jacques-francois text-base md:text-2xl lg:text-[38px] tracking-widest">
              WEDS
            </span>

            <span className="parisienne-regular" data-preview-field="brideName">
              {data.brideName}
            </span>
          </h2>

          <div className="flex flex-col items-center text-center gap-6 mt-0 lg:pt-50 pt-0">
            <p
              className="text-[#15528A] eb-garamond font-medium text-sm md:text-xl lg:text-2xl mt-6 md:w-50 w-30"
              data-preview-field="religiousMantra"
            >
              {data.religiousMantra}
            </p>

            {data?.religiousSign !== null && (
              <img
                src={data?.religiousSign || assets.vachan}
                alt="idol"
                width={100}
                height={100}
                className="w-20 h-15 md:w-40 md:h-30 lg:w-59 lg:h-45 object-contain"
              />
            )}

            <p
              className="text-[#15528A] text-sm md:text-xl lg:text-3xl md:pt-8 eb-garamond font-medium"
              data-preview-field="blessingMessage"
            >
              {data.blessingMessage}
              <br />
              <p data-preview-field="brideGrandParentsName">
                {data.brideGrandParentsName}
              </p>
            </p>

            <hr className="w-16 lg:w-24 border-[#15528A] my-2 md:my-4" />
            <h2
              className="text-[#15528A] text-xs md:text-lg lg:text-[26px] eb-garamond font-medium"
              data-preview-field="familyName"
            >
              {data.familyName}
            </h2>
          </div>

          <div className="mt-8 text-center">
            <h2
              className="text-[#15528A] eb-garamond font-medium text-3xl md:text-5xl lg:text-6xl leading-tight lg:tracking-wide tracking-wider"
              data-preview-field="headline"
            >
              {data.headline}
            </h2>

            <p
              className="text-[#15528A] eb-garamond font-medium text-sm md:text-xl lg:text-3xl mt-6"
              data-preview-field="inviteLine"
            >
              {data.inviteLine}
            </p>

            <h2
              className="text-[#15528A] eb-garamond font-medium text-center mt-6 md:mt-14 text-4xl md:text-6xl lg:text-[100px] leading-tight"
              data-preview-field="groomName"
            >
              {data.groomName}
            </h2>

            <p
              className="text-[#15528A] eb-garamond font-medium text-sm md:text-xl lg:text-3xl mt-4"
              data-preview-field="groomDetails"
            >
              {data.groomDetails}
            </p>

            <h2 className="text-[#15528A] eb-garamond font-medium text-center mt-4 text-4xl md:text-6xl lg:text-[100px] leading-tight">
              <span
                className="text-[#15528A] eb-garamond font-medium text-center lg:mt-10 mt-0 text-4xl md:text-6xl lg:text-[100px] leading-tight"
                data-preview-field="brideName"
              >
                &{" "}
              </span>{" "}
              <br /> {data.brideName}
            </h2>

            <p
              className="text-[#15528A] eb-garamond font-medium text-sm md:text-xl lg:text-3xl mt-4"
              data-preview-field="brideDetails"
            >
              {data.brideDetails}
            </p>

            <p
              className="text-[#15528A] eb-garamond font-medium text-sm md:text-xl lg:text-3xl mt-8"
              data-preview-field="eventIntro"
            >
              {data.eventIntro}
            </p>
          </div>

          <div
            className="flex justify-center mt-20 lg:mt-40 "
            id="events-section"
          >
            {/* <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-16 lg:gap-32 3xl:gap-50 px-15">
              {(data.events || []).map((event, i) => (
                <div key={i} className="flex flex-col items-center text-center">
                  {event.image && (
                    <img
                      src={event.image}
                      alt={
                        event.title_ceremony
                          ? `${event.title_ceremony} image`
                          : `Event ${i + 1} image`
                      }
                      className="w-75 md:w-76 lg:w-80 3xl:w-100 h-auto"
                    />
                  )}

                  <h2 className="text-[#15528A] eb-garamond font-medium text-3xl md:text-2xl lg:text-[42px] mt-4">
                    {event.title_ceremony}
                  </h2>

                  <h2 className="text-[#15528A] eb-garamond font-medium text-sm md:text-base mt-2">
                    <p className="text-sm md:text-base lg:text-xl">
                      {event.date}
                    </p>
                    <p className="text-sm md:text-base lg:text-xl">
                      {event.time}
                    </p>
                  </h2>

                  <h2 className="text-[#15528A] eb-garamond font-medium text-sm md:text-base">
                    <p className="text-sm md:text-base lg:text-xl">
                      {event.venue}
                    </p>
                    <p className="text-sm md:text-base lg:text-xl">
                      {event.venue_address}
                    </p>
                    <br />
                  </h2>

                  <a
                    href={event.link}
                    className="text-[#15528A] underline md:text-sm text-lg mt-2 eb-garamond font-medium"
                    target="_blank"
                  >
                    View Directions
                  </a>
                </div>
              ))}
            </div> */}

            <div
              className="flex justify-center flex-wrap lg:px-0 md:px-10 px-0 "
              id="events-section"
            >
              <div
                className={`grid gap-16 lg:gap-26 lg:px-18 3xl:px-0 pb-30 lg:pb-80 3xl:pb-90  ${
                  data?.events?.length === 1
                    ? "grid-cols-1 justify-items-center"
                    : data?.events?.length === 2
                      ? "grid-cols-2 justify-items-center"
                      : "grid-cols-1 sm:grid-cols-3 "
                }`}
              >
                {(data?.events || []).map((event, i) => {
                  // Hide completely empty events
                  const hasContent =
                    event.image ||
                    event.title_ceremony ||
                    event.date ||
                    event.time ||
                    event.theme ||
                    event.venue ||
                    event.venue_address ||
                    event.link;

                  if (!hasContent) return null;

                  return (
                    <div
                      key={i}
                      className="flex flex-col items-center text-center "
                    >
                      {event.image && (
                        <div className="mb-4 w-full rounded-3xl">
                          <img
                            src={event.image}
                            alt={event.title_ceremony || `Event ${i + 1}`}
                            className="h-full w-full object-cover"
                            data-preview-field="image"
                          />
                        </div>
                      )}

                      {event.title_ceremony && (
                        <h2
                          className="text-[#15528A] eb-garamond font-medium text-3xl md:text-2xl lg:text-[42px] mt-4"
                          data-preview-field="title_ceremony"
                        >
                          {event.title_ceremony}
                        </h2>
                      )}

                      {(event.date || event.time) && (
                        <p
                          className="text-[#15528A] eb-garamond text-[14px] sm:text-base mt-2"
                          data-preview-field="date"
                        >
                          {event.date && (
                            <span className="text-[20px] md:text-[20px] block">
                              {event.date}
                            </span>
                          )}
                          {event.time && (
                            <span className="text-[20px] md:text-[20px] block">
                              {event.time}
                            </span>
                          )}
                        </p>
                      )}

                      {event.theme && (
                        <p
                          className="text-[#15528A] eb-garamond text-[14px] sm:text-base"
                          data-preview-field="theme"
                        >
                          <span className="text-[20px]">{event.theme}</span>
                        </p>
                      )}

                      {(event.venue || event.venue_address) && (
                        <p
                          className="text-[#15528A] eb-garamond text-[14px] sm:text-base"
                          data-preview-field="venue"
                        >
                          {event.venue && (
                            <span className="text-[18px] block">
                              {event.venue}
                            </span>
                          )}

                          {event.venue_address &&
                            event.venue_address
                              .split("\n")
                              .filter(Boolean)
                              .map((line, li) => (
                                <span key={li} className="block text-[18px]">
                                  {line}
                                </span>
                              ))}
                        </p>
                      )}

                      {event.link && (
                        <a
                          href={event.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#15528A] underline md:text-[16px] text-[14px] eb-garamond"
                        >
                          View Directions
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="relative flex flex-col items-center  3xl:gap-60">
            {/* Center Text */}
            <div
              className="absolute flex flex-col justify-center items-center text-center md:mb-0 "
              id="couple-section"
            >
              <p
                className="parisienne-regular text-3xl md:text-5xl lg:text-7xl lg:leading-22 text-[#0064BF] px-20 md:px-0"
                data-preview-field="thankyoutitle"
              >
                {data.thankyoutitle}
              </p>

              <h2 className="eb-garamond font-normal text-xs md:text-xl lg:text-3xl text-center text-[#6CB9FF] pt-2 md:pt-6 lg:leading-10 md:leading-7 leading-4 lg:w-155 md:w-100 w-45">
                <span
                  className="eb-garamond font-normal text-[#15528A]"
                  data-preview-field="thankyoumessage"
                >
                  {data.thankyoumessage}
                </span>
              </h2>
            </div>
            <Image
              src={assets.couple}
              alt="couple"
              width={900}
              height={1200}
              // className="w-108 h-104 md:w-245 md:h-198 lg:w-393 lg:h-374 3xl:w-480 3xl:h-463 object-cover"
              className=" w-screen min-w-full max-w-none bg-[length:100%_100%]"
            />
          </div>
        </div>
      </div>

      {data?.showCoupleMessageSection !== false && (
        <CoupleMessage
          data={data}
          isOwner={isOwner}
          updateField={updateField}
        />
      )}

      {/* <div
        // className="hidden md:block bg-cover bg-center bg-no-repeat"
        className="hidden md:block w-screen min-w-full max-w-none bg-[length:100%_100%] bg-no-repeat bg-top"
        style={{ backgroundImage: `url(${coupleImage})` }}
      >
        <div className="flex justify-center md:h-195 lg:h-237.5 xl:h-272 2xl:h-325 3xl:h-[1600px] md:pt-48 lg:pt-72 3xl:pt-96">
          <img
            src={data?.Logo || assets.logo}
            alt="logo"
            width={250}
            height={300}
            className=" top-50 w-20 h-24 md:top-41 md:w-31 md:h-35 lg:top-84 lg:w-46 lg:h-52 3xl:top-118"
          />
        </div>
      </div>

      <div className="md:hidden relative flex items-start justify-center">
        <img
          src={coupleImage}
          alt="background"
          className="w-full h-full object-contain"
        />
        <div className="absolute top-[25svh] left-0 right-0 flex justify-center">
          <img
            src={data?.Logo || assets.logo}
            alt="logo"
            width={250}
            height={300}
            className=" top-50 w-20 h-24 md:top-41 md:w-31 md:h-35 lg:top-84 lg:w-46 lg:h-52 3xl:top-118"
          />
        </div>
      </div> */}

      {data?.showInvitationMonogram !== false && (
        <div className="w-full relative">
          <picture className="block w-full">
            <source media="(min-width: 768px)" srcSet={assets.bg_three} />

            <img
              src={assets.respo_three}
              alt=""
              className="block w-full h-auto"
            />
          </picture>
          <div className="absolute top-[25svh] md:top-1/4 lg:top-[40svh]  left-0 right-0 flex justify-center">
            {data?.Logo !== null && (
              <img
                src={data?.Logo || assets.logo}
                alt="logo"
                width={250}
                height={300}
                className="w-32 h-26 lg:w-40 lg:h-35"
              />
            )}
          </div>
        </div>
      )}

      {data?.showCountdownRsvpSection !== false && (
        <MarriageCountdown
          data={data}
          isOwner={isOwner}
          updateField={updateField}
        />
      )}
    </>
  );
}
