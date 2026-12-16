"use client";
import axios from "axios";
import config from "../../../../config/config";
import MarriageCountdown from "./components/MarriageCountdown";
import CoupleMessage from "./components/CoupleMessage";
// import DisableInspect from "./components/DisableInspect";
import { useEffect, useState, useRef, useMemo } from "react";
import "./hitched-globals.css";
import { assets } from "./assets";

const FloatingLamp = ({ className, style, reverse = false }: { className: string; style?: React.CSSProperties; reverse?: boolean }) => {
  // Memoize random values to prevent recalculation on re-renders
  const lampValues = useMemo(() => {
    const duration = 60 + Math.random() * 10;
    const delay = Math.random() * 15;

    const scale = Math.random() < 0.5
      ? 0.3 + Math.random() * 0.4
      : 1.2 + Math.random() * 0.8;

    const blur = scale < 0.7 ? "blur(1.5px)" : "blur(0px)";

    return { duration, delay, scale, blur };
  }, []); // Empty dependency array means these values are calculated only once

  return (
    <img
      src={assets.lamp}
      alt="Lamp"
      className={`floating-lamp ${className}`}
      style={{
        animationName: reverse ? 'lampFlowReverse' : 'lampFlow',
        animationDuration: `${lampValues.duration}s`,
        animationDelay: `${lampValues.delay}s`,
        transform: `scale(${lampValues.scale})`,
        filter: `drop-shadow(0 0 18px rgba(255,180,90,0.9)) ${lampValues.blur}`,
        '--scale': lampValues.scale,
        ...style,
      } as React.CSSProperties}
    />
  );
};

const initialData = {
  familyName: "The Kapoor Family",
  headline: "INVITES",
  inviteLine: "you to join us in the wedding celebrations of",
  groomName: "Dhiraj",
  groomDetails: "(Grandson of Mrs. Kanta & Mr. Kamal Bhawnani)\n(Son of Mrs. Kanchan & Mr. Sanjay Bhawnani)",
  brideName: "Ritika",
  religiousMantra: "|| श्री गणेशाय नमः ||",
  grandParentName: "Late Smt. Kamla Kapoor",
  brideDetails: "(Daughter of Mrs. Sarita & Mr. Pradeep Jain)",
  brideGrandParentsName: "(Granddaughter of Shri J.S. Kapoor)",
  blessingMessage: "With the heavenly blessings of",

  eventIntro: "On the following events",
  thankyoutitle: "With Love From Us",
  thankyoumessage:
    "Thank you for being part our journey. Your presence makes this celebration truly meaningful, and we look forward to sharing these cherished moments with you.",
  coupleMessageTitle: "Introducing",
  coupleMessageDescription: "The Couple",
  coupleMessageThingsToKnowTitle: "A Guide for Guests",
  coupleMessageThingsToKnowDescription: "To help you feel at ease and enjoy every moment of the celebrations, we’ve gathered a few thoughtful details we’d love for you to know before the big day.",
  coupleMessageClosingTitle: "Awaiting the Pleasure of Your Company",
  coupleMessageRsvpText: "Click the link to RSVP",
  coupleMessageLocationTitle: "Location",
  coupleMessageLocationDetails: "The Central Park Hotel\nBund Garden Road,\nAgarkar Nagar, Pune,\nMaharashtra, 411001",
  coupleMessageWeatherTitle: "Weather",
  coupleMessageWeatherDetails: "Clouds may drop by uninvited, but so will great vibes and better dance moves. A little rain never stopped a good celebration anyway.",
  coupleMessageParkingTitle: "Parking",
  coupleMessageParkingDetails: "Valet parking for all our guests will be available at the venue.",
  coupleMessageRouteLink: "https://maps.app.goo.gl/fKxi3eDGsTSd5Aaz6?g_st=ic",
  rsvpMode: "whatsapp",
  whatsappNumber: "919910130963",
  rsvpFields: [],
  noteText: "Note: Themes optional, vibes unmatched",
  events: [
    {
      title_ceremony: "Mehandi",
      image: assets.mehandi,
      date: "Saturday, 20th June 2026",
      venue: "THE ASHOK HOTEL",
      venue_address: "Bund Garden Road, Agarkar Nagar\nPune, Maharashtra, 411001",
      time: "4pm Onwards",
      theme: "The Pink Edit",
      link: "https://maps.app.goo.gl/TVyrP9mLFCpr4VXA9",
    },

    {
      title_ceremony: "Cocktail",
      image: assets.cocktail,
      date: "Saturday, 20th June 2026",
      venue: "The Central Park Hotel",
      venue_address: "Bund Garden Road, Agarkar Nagar\nPune, Maharashtra, 411001",
      time: "8pm Onwards",
      theme: "The Pink Edit",
      link: "https://maps.app.goo.gl/fKxi3eDGsTSd5Aaz6?g_st=ic",
    },

    {
      title_ceremony: "Shaadi",
      image: assets.engagement,
      date: "Sunday, 21st June 2026",
      venue: "The Central Park Hotel",
      venue_address: "Bund Garden Road, Agarkar Nagar\nPune, Maharashtra, 411001",
      time: "5pm Onwards",
      theme: "The Pink Edit",
      link: "https://maps.app.goo.gl/fKxi3eDGsTSd5Aaz6?g_st=ic",
    },


  ],

  religiousSign: "",
};

export default function Home({
  data: initialTemplateData,
  token,
  templateId,
  isOwner = false,
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [data, setData] = useState({
    ...initialData,
    ...(initialTemplateData || {}),
    events:
      initialTemplateData?.events ||
      initialData.events,
  });

  useEffect(() => {
    setData((prev) => ({
      ...prev,
      ...initialTemplateData,
      events: initialTemplateData?.events || prev.events || initialData.events,
    }));
  }, [initialTemplateData]);
  const [editMode, setEditMode] = useState(false);
  const [bgImage, setBgImage] = useState(assets.Rohit_mobilebgn);


  // const updateField = (field: string, value: string) => {
  //   setData((prev) => ({
  //     ...prev,
  //     [field]: value,
  //   }));
  // };

  // const updateEvent = (index: number, field: string, value: string) => {
  //   setData((prev) => {
  //     const events = [...(prev?.events || [])];
  //     events[index] = {
  //       ...events[index],
  //       [field]: value,
  //     };
  //     return {
  //       ...prev,
  //       events,
  //     };
  //   });
  // };

  // const saveEdits = async () => {
  //   try {
  //     const response = await axios.put(
  //       `${config.api.baseUrl}/api/client-templates/${templateId}`,
  //       {
  //         customData: data,
  //       },
  //       {
  //         headers: {
  //           Authorization: `Bearer ${token}`,
  //         },
  //         withCredentials: true,
  //       }
  //     );

  //     setData(response.data.data.customData);
  //     setEditMode(false);
  //     alert("Template saved successfully");
  //   } catch (error) {
  //     console.error(error);
  //     alert("Failed to save template");
  //   }
  // };




  // const resetEdits = () => {
  //   setData(initialTemplateData || initialData);
  //   setEditMode(false);
  // };

  const backgroundMusicUrl = data?.backgroundMusicUrl || assets.background_song;

  const startMusic = async () => {
    const audio = audioRef.current;
    if (!audio || started) return;

    try {
      audio.volume = 0.3;
      await audio.play();
      setStarted(true);
      setPlaying(true);
    } catch { }
  };

  const toggleMusic = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      try {
        await audio.play();
        setPlaying(true);
      } catch { }
    }
  };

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
        setBgImage(assets.Rohit_desktop);
      } else if (window.innerWidth >= 768) {
        // Tablet/Desktop
        setBgImage(assets.Rohit_bdmd);
      } else {
        // Mobile
        setBgImage(assets.Rohit_mobilebgn);
      }
    };

    updateBg();
    window.addEventListener("resize", updateBg);

    return () => window.removeEventListener("resize", updateBg);
  }, []);
  return (

    <div>

      <button
        onClick={() => {
          started ? toggleMusic() : startMusic();
        }}
        className="fixed bottom-4 right-4 z-50 bg-[#FF35A1] text-white p-3 rounded-xl text-xl cursor-pointer"
      >
        {playing ? "⏸" : "▶"}
      </button>

      <audio key={backgroundMusicUrl} ref={audioRef} src={backgroundMusicUrl} loop preload="auto" playsInline />
      <div
        className="bg-cover bg-top bg-no-repeat min-h-screen w-full relative overflow-hidden"
        style={{
          backgroundImage: `url(${bgImage})`,
        }}
      >

        {editMode && (
          <div className="fixed inset-0 z-50 overflow-auto bg-black/40 p-4">
            <div className="mx-auto w-full max-w-4xl rounded-3xl bg-white p-6 shadow-2xl">

            </div>
          </div>
        )}

        <FloatingLamp className="hidden lg:block absolute top-10 left-8 w-18 h-18 transform rotate-12 opacity-90" />
        <FloatingLamp className="hidden lg:block absolute top-30 left-20 w-16 h-16 transform rotate-45 opacity-80" />
        <FloatingLamp className="hidden lg:block absolute top-50 left-40 w-20 h-20 transform rotate-30 opacity-85" />
        <FloatingLamp className="hidden lg:block absolute top-70 left-60 w-14 h-14 transform rotate-15 opacity-80" />
        <FloatingLamp className="hidden lg:block absolute top-90 left-80 w-20 h-20 transform rotate-25 opacity-75" />
        <FloatingLamp className="hidden lg:block absolute top-110 left-100 w-18 h-18 transform rotate-10 opacity-85" />
        <FloatingLamp className="hidden lg:block absolute top-130 left-120 w-20 h-20 transform rotate-35 opacity-75" />
        <FloatingLamp className="hidden lg:block absolute top-150 left-140 w-16 h-16 transform rotate-22 opacity-85" />
        <FloatingLamp className="hidden lg:block absolute top-170 left-160 w-20 h-20 transform rotate-18 opacity-80" />
        <FloatingLamp className="hidden lg:block absolute top-190 left-180 w-18 h-18 transform rotate-28 opacity-85" />

        <FloatingLamp className="lg:hidden absolute top-10 left-8 w-12 h-12 transform rotate-12 opacity-90" />
        <FloatingLamp className="lg:hidden absolute top-30 left-20 w-12 h-12 transform rotate-45 opacity-80" />
        <FloatingLamp className="lg:hidden absolute top-50 left-40 w-10 h-10 transform rotate-30 opacity-85" />
        <FloatingLamp className="lg:hidden absolute top-70 left-60 w-10 h-10 transform rotate-15 opacity-80" />
        <FloatingLamp className="lg:hidden absolute top-90 left-80 w-12 h-12 transform rotate-25 opacity-75" />
        <FloatingLamp className="lg:hidden absolute top-110 left-100 w-12 h-12 transform rotate-10 opacity-85" />
        <FloatingLamp className="lg:hidden absolute top-130 left-120 w-12 h-12 transform rotate-35 opacity-75" />
        <FloatingLamp className="lg:hidden absolute top-150 left-140 w-12 h-12 transform rotate-22 opacity-85" />
        <FloatingLamp className="lg:hidden absolute top-170 left-160 w-12 h-12 transform rotate-18 opacity-80" />
        <FloatingLamp className="lg:hidden absolute top-190 left-180 w-12 h-12 transform rotate-28 opacity-85" />

        <FloatingLamp className="hidden lg:block absolute top-50 left-40 w-20 h-20 transform rotate-30 opacity-85" />
        <FloatingLamp className="hidden lg:block absolute top-60 left-40 w-20 h-20 transform rotate-15 opacity-80" />
        <FloatingLamp className="hidden lg:block absolute top-80 left-80 w-20 h-20 transform rotate-25 opacity-75" />
        <FloatingLamp className="hidden lg:block absolute top-100 left-100 w-20 h-20 transform rotate-10 opacity-85" />
        <FloatingLamp className="hidden lg:block absolute top-120 left-120 w-28 h-28 transform rotate-35 opacity-75" />
        <FloatingLamp className="hidden lg:block absolute top-140 left-140 w-20 h-20 transform rotate-22 opacity-85" />
        <FloatingLamp className="hidden lg:block absolute top-160 left-160 w-28 h-28 transform rotate-18 opacity-80" />
        <FloatingLamp className="hidden lg:block absolute top-180 left-180 w-20 h-20 transform rotate-28 opacity-85" />

        <FloatingLamp className="hidden lg:block absolute top-50 left-40 w-20 h-20 transform rotate-30 opacity-85" />
        <FloatingLamp className="hidden lg:block absolute top-60 left-40 w-20 h-20 transform rotate-15 opacity-80" />
        <FloatingLamp className="hidden lg:block absolute top-80 left-80 w-20 h-20 transform rotate-25 opacity-75" />


        {/* Right-to-Left Lamps - Less crowded */}
        <FloatingLamp className="hidden lg:block absolute top-20 right-12 w-18 h-19 transform -rotate-6 opacity-85" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-40 right-32 w-20 h-20 transform -rotate-12 opacity-75" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-60 right-52 w-18 h-18 transform -rotate-20 opacity-90" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-80 right-72 w-16 h-16 transform -rotate-8 opacity-85" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-100 right-92 w-18 h-18 transform -rotate-15 opacity-80" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-120 right-112 w-18 h-18 transform -rotate-25 opacity-90" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-140 right-132 w-16 h-16 transform -rotate-18 opacity-80" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-160 right-152 w-18 h-18 transform -rotate-30 opacity-75" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-180 right-172 w-16 h-16 transform -rotate-22 opacity-85" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-200 right-192 w-18 h-18 transform -rotate-35 opacity-85" reverse={true} />


        <FloatingLamp className="hidden lg:block absolute top-30 right-12 w-20 h-20 transform -rotate-6 opacity-85" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-50 right-32 w-20 h-20 transform -rotate-12 opacity-75" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-70 right-52 w-20 h-20 transform -rotate-20 opacity-90" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-90 right-72 w-20 h-20 transform -rotate-8 opacity-85" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-110 right-92 w-18 h-18 transform -rotate-15 opacity-80" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-130 right-112 w-20 h-20 transform -rotate-25 opacity-90" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-150 right-132 w-20 h-20 transform -rotate-18 opacity-80" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-170 right-152 w-18 h-18 transform -rotate-30 opacity-75" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-190 right-172 w-20 h-20 transform -rotate-22 opacity-85" reverse={true} />


        <FloatingLamp className="hidden lg:block absolute top-150 right-132 w-20 h-20 transform -rotate-18 opacity-80" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-170 right-152 w-20 h-20 transform -rotate-30 opacity-75" reverse={true} />
        <FloatingLamp className="hidden lg:block absolute top-190 right-172 w-20 h-20 transform -rotate-22 opacity-85" reverse={true} />

        <FloatingLamp className="lg:hidden absolute top-20 right-12 w-12 h-12 transform -rotate-6 opacity-85" reverse={true} />
        <FloatingLamp className="lg:hidden absolute top-40 right-32 w-12 h-12 transform -rotate-12 opacity-75" reverse={true} />
        <FloatingLamp className="lg:hidden absolute top-60 right-52 w-12 h-14 transform -rotate-20 opacity-90" reverse={true} />
        <FloatingLamp className="lg:hidden absolute top-80 right-72 w-10 h-10 transform -rotate-8 opacity-85" reverse={true} />
        <FloatingLamp className="lg:hidden absolute top-100 right-92 w-12 h-12 transform -rotate-15 opacity-80" reverse={true} />
        <FloatingLamp className="lg:hidden absolute top-120 right-112 w-10 h-10 transform -rotate-25 opacity-90" reverse={true} />
        <FloatingLamp className="lg:hidden absolute top-140 right-132 w-12 h-12 transform -rotate-18 opacity-80" reverse={true} />
        <FloatingLamp className="lg:hidden absolute top-160 right-152 w-12 h-12 transform -rotate-30 opacity-75" reverse={true} />
        <FloatingLamp className="lg:hidden absolute top-180 right-172 w-12 h-12 transform -rotate-22 opacity-85" reverse={true} />
        <FloatingLamp className="lg:hidden absolute top-200 right-192 w-10 h-10 transform -rotate-35 opacity-85" reverse={true} />


        {/* <FallingLamps /> */}


        <div className=" md:pt-24 pt-4 relative z-10 ">
          <h2 className="text-[#15528A]  text-center leading-tight text-[32px] sm:text-5xl lg:text-[100px] lg:pb-300 3xl:pb-370 md:pb-470 pb-0 flex flex-col items-center gap-y-2" id="details-section">
            <span className="font-parisienne [text-shadow:2px_2px_4px_rgba(0,0,0,0.4)] font-extrabold" data-preview-field="groomName">
              {data.groomName}
            </span>
            <span className="text-[12px] sm:text-3xl tracking-[10px] font-cormorant [text-shadow:2px_2px_4px_rgba(0,0,0,0.4)]">WEDS</span>
            <span className="font-parisienne [text-shadow:2px_2px_4px_rgba(0,0,0,0.4)]" data-preview-field="brideName">{data.brideName}</span>
          </h2>

          <div className="flex flex-col items-center text-center gap-6 mt-0  lg:pt-250 pt-150 md:pt-0">
            <h2 className="text-white md:text-2xl text-[17px] text-center" data-preview-field="religiousMantra">
              {data.religiousMantra}
            </h2>

            <img
              src={data?.religiousSign || assets.ganesh}
              alt="idol" width={100} height={100}
              className="md:w-40 w-28 h-auto" />

            <h2 className="text-white lg:text-[30px] md:text-2xl text-[20px] font-Cormorant-upright" data-preview-field="blessingMessage">
              {data.blessingMessage}
              <br /><p data-preview-field="grandParentName"> {data.grandParentName}</p>
            </h2>
            <h2 className="text-white font-Cormorant-upright lg:text-[34px] md:text-2xl text-[26px]" data-preview-field="familyName">
              {data.familyName}
            </h2>
          </div>

          <div className="mt-8 text-center">
            <h2 className="text-white font-cormorant 
            text-3xl sm:text-5xl lg:text-[60px] leading-tight lg:tracking-wide tracking-wider" data-preview-field="headline">
              {data.headline}
            </h2>

            <p className="text-white font-Cormorant-upright lg:text-[30px] md:text-2xl text-[19px] mt-6" data-preview-field="inviteLine">
              {data.inviteLine}
            </p>

            <h2 className="text-white font-Cormorant-upright text-center mt-14
            md:text-5xl text-[64px] lg:text-[100px] leading-tight font-bold" data-preview-field="groomName">
              {data.groomName}
            </h2>

            <p className="text-white font-Cormorant-upright lg:text-[30px] md:text-2xl mt-2 text-[16px] whitespace-pre-line" data-preview-field="groomDetails">
              {data.groomDetails}
            </p>

            <h2 className="text-white font-Cormorant-upright text-center mt-4
            text-[64px] sm:text-7xl lg:text-[100px] leading-tight font-bold">
              <span className="text-white font-Cormorant-upright text-center lg:mt-10 mt-4 
            md:text-5xl text-[82px] lg:text-[150px] leading-tight" data-preview-field="brideName">&</span>   <br />
              {data.brideName}
            </h2>

            <p className="text-white font-Cormorant-upright lg:text-[30px] md:text-2xl text-[16px] mt-2 whitespace-pre-line" data-preview-field="brideDetails">
              {data.brideDetails}
            </p>
            <p className="text-white font-Cormorant-upright lg:text-[30px] md:text-2xl text-[16px] mt-2 whitespace-pre-line" data-preview-field="brideGrandParentsName">
              {data.brideGrandParentsName}
            </p>

            <p className="text-white font-Cormorant-upright lg:text-3xl md:text-2xl text-[24px] mt-8" data-preview-field="eventIntro">
              {data.eventIntro}
            </p>

          </div>

          <div className="flex justify-center mt-20 flex-wrap lg:px-0 md:px-10 px-12" id="events-section" >

            {/* <div
              className={`grid gap-16 lg:gap-26 lg:px-18 3xl:px-0 ${data?.events?.length === 1
                ? "grid-cols-1 justify-items-center"
                : data?.events?.length === 2
                  ? "grid-cols-2 justify-items-center"
                  : "grid-cols-1 sm:grid-cols-3" 
                }`}
            >
              {(data?.events || []).map((event, i) => (
                <div key={i} className="flex flex-col items-center text-center">
                  {event.image && (
                    <div className="mb-4 w-full rounded-3xl ">
                      <img
                        src={event.image}
                        alt={event.title_ceremony ? `${event.title_ceremony} image` : `Event ${i + 1} image`}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <h2 className="text-white font-Cormorant-upright lg:text-[45px] md:text-2xl text-[37px] mt-4 font-bold">
                    {event.title_ceremony}
                  </h2>


                  <p className="text-white font-Cormorant-upright text-[14px] sm:text-base mt-2">
                    <span className="text-[22px]">{event.date}</span>  <br />
                    <span className="text-[22px]">{event.time}</span>
                  </p>
                  <p className="text-white font-Cormorant-upright text-[14px] sm:text-base mt-2">
                    <span className="text-[20px]">{event.theme}</span>
                  </p>

                  <p className="text-white font-Cormorant-upright text-[14px] sm:text-base">
                    <span className="text-[18px]">{event.venue}</span> <br />
                   {(event.venue_address || "").split("\n").map((line, li) => (
                      <span key={li}>
                        {line}
                        <br />
                      </span>
                    ))}
                  </p>

                  <a
                    href={event.link}
                    className="text-white underline md:text-sm md:text-[16px] text-[14px] mt-2 font-cormorant"
                    target="_blank"
                  >
                    View Directions
                  </a>
                </div>
              ))}

            </div> */}



            <div className="flex justify-center mt-20 flex-wrap lg:px-0 md:px-10 px-12" id="events-section">
              <div
                className={`grid gap-16 lg:gap-26 lg:px-18 3xl:px-0 ${data?.events?.length === 1
                  ? "grid-cols-1 justify-items-center"
                  : data?.events?.length === 2
                    ? "grid-cols-2 justify-items-center"
                    : "grid-cols-1 sm:grid-cols-3"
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
                    <div key={i} className="flex flex-col items-center text-center">

                      {event.image && (
                        <div className="mb-4 w-full rounded-3xl">
                          <img
                            src={event.image}
                            alt={event.title_ceremony || `Event ${i + 1}`}
                            className="h-full w-full object-cover" data-preview-field="image"
                          />
                        </div>
                      )}

                      {event.title_ceremony && (
                        <h2 className="text-white font-Cormorant-upright lg:text-[45px] md:text-2xl text-[37px] mt-4 font-bold" data-preview-field="title_ceremony">
                          {event.title_ceremony}
                        </h2>
                      )}

                      {(event.date || event.time) && (
                        <p className="text-white font-Cormorant-upright text-[14px] sm:text-base mt-2" data-preview-field="date">
                          {event.date && (
                            <span className="text-[22px] block">{event.date}</span>
                          )}
                          {event.time && (
                            <span className="text-[22px] block">{event.time}</span>
                          )}
                        </p>
                      )}

                      {event.theme && (
                        <p className="text-white font-Cormorant-upright text-[14px] sm:text-base mt-2" data-preview-field="theme">
                          <span className="text-[20px]">{event.theme}</span>
                        </p>
                      )}

                      {(event.venue || event.venue_address) && (
                        <p className="text-white font-Cormorant-upright text-[14px] sm:text-base" data-preview-field="venue">
                          {event.venue && (
                            <span className="text-[18px] block">{event.venue}</span>
                          )}

                          {event.venue_address &&
                            event.venue_address.split("\n").filter(Boolean).map((line, li) => (
                              <span key={li} className="block">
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
                          className="text-white underline md:text-[16px] text-[14px] mt-2 font-cormorant"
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

          {/* <div className="flex justify-center md:mt-20 mt-10"><p className="text-white font-Cormorant-upright text-[14px] sm:text-base mt-2">
            <span className="text-[22px] md:text-[24px]" >Note: Themes optional, vibes unmatched</span></p>
          </div> */}

          <div className="relative w-full mt-30 ">
            <img
              src={assets.back_bottom}
              alt="ganesh"
              className="w-full"
            />


            <div className="absolute inset-0 flex items-center text-left lg:ml-0 3xl:ml-50 ml-4" id="couple-section">
              <div className="lg:pl-24 md:pl-14 pl-0">
                <h1 className="lg:text-7xl md:text-5xl text-[26px] text-[#E1EF1E] font-parisienne lg:pb-10 md:pb-8 pb-4 3xl:pl-8" data-preview-field="thankyoutitle">
                  {data.thankyoutitle}
                </h1>

                <h2 className="3xl:text-[38px] lg:text-[34px] md:text-2xl text-[14px] text-[#ADACD7] font-garamond lg:leading-12 md:leading-10 leading-5 
                md:pr-90 pr-40 3xl:pr-220 lg:pr-150 text-center mb-20" data-preview-field="thankyoumessage">
                  {data.thankyoumessage}
                </h2>
              </div>
            </div>
          </div>
        </div>
      </div>

      <CoupleMessage data={data} />

      {/* <div 
        className="hidden md:block w-screen min-w-full max-w-none bg-[length:100%_100%] bg-no-repeat bg-top"
        style={{ backgroundImage: `url(${assets.moon})` }}
      >
        <div className="flex justify-center md:h-195 lg:h-237.5 xl:h-272 2xl:h-325 3xl:h-[1600px] md:pt-48 lg:pt-72 3xl:pt-96">

          <img
            src={data?.Logo || assets.couple_logo}
            alt="logo"
            width={250}
            height={300}
            className=" w-34 h-30 top-40 md:w-34 md:h-30 md:top-42 lg:w-50 lg:h-44 lg:top-86"
          />
        </div>
      </div>

      <div className="md:hidden relative flex items-start justify-center">

        <img
          src={assets.moon_mobile2}
          alt="background"
          className="w-full h-full object-contain"
        />
        <div className="absolute top-[25svh] left-0 right-0 flex justify-center">
          <img src={data?.Logo || assets.couple_logo} alt="logo" width={250} height={300} className=" w-32 h-26 top-4" />
        </div>
      </div> */}



      <div className="w-full relative">
        <picture className="block w-full">
          <source
            media="(min-width: 768px)"
            srcSet={assets.moon}
          />

          <img
            src={assets.moon_mobile2}
            alt=""
            className="block w-full h-auto"
          />
        </picture>
        <div className="absolute top-[25svh] md:top-[19svh] lg:top-[45svh] left-0 right-0 flex justify-center">
          <img src={data?.Logo || assets.couple_logo} alt="logo" width={250} height={300} className="w-32 h-26 lg:w-40 lg:h-30" />
        </div>

      </div>




      <MarriageCountdown data={data} />

    </div>
  );
}
