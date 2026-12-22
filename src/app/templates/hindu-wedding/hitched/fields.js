import { SlNote, SlCalender } from "react-icons/sl";
import {
  FaRegEnvelopeOpen,
  FaRegCommentDots,
  FaStopwatch,
} from "react-icons/fa";
import { GiLoveSong } from "react-icons/gi";
import { AiOutlineShareAlt } from "react-icons/ai";
import { LuEye } from "react-icons/lu";

export const hitchedEditorFields = {
  tabs: [
    {
      id: "details", 
      label: "Details",
      icon: SlNote,
    },
    {
      id: "events",
      label: "Events",
      icon: SlCalender,
    },
    {
      id: "coupleMessage",
      label: "Couple",
      icon: FaRegCommentDots,
    },
    {
      id: "rsvp",
      label: "RSVP",
      icon: FaRegEnvelopeOpen,
    },
    {
      id: "countdown",
      label: "Countdown",
      icon: FaStopwatch,
    },
    {
      id: "music",
      label: "Music",
      icon: GiLoveSong,
    },
    {
      id: "publish",
      label: "Publish",
      icon: AiOutlineShareAlt,
    },
    {
      id: "visibility",
      label: "Visibility",
      icon: LuEye,
    },
  ],
  visibilitySections: [
    {
      key: "showCoupleMessageSection",
      title: "Couple Message",
      description: "Show or hide the couple message section.",
    },
    {
      key: "showInvitationMonogram",
      title: "Invitation Monogram",
      description: "Show or hide the invitation monogram.",
    },
    {
      key: "showCountdownRsvpSection",
      title: "Countdown/RSVP",
      description: "Show or hide the countdown and RSVP section.",
    },
    {
      key: "showMusic",
      title: "Music",
      description: "Show or hide the music player.",
    },
  ],
  countdownDateShowHideToggle: true,
  rsvpButtonShowHideToggle: true,
  detailFields: [
    { name: "groomName", label: "Groom name", type: "text" },
    { name: "brideName", label: "Bride name", type: "text" },
    { name: "religiousMantra", label: "Religious Mantra", type: "text" },
    { name: "religiousSign", label: "Religious Sign", type: "religiousSign" },

    { name: "blessingMessage", label: "Blessing message", type: "text" },
    { name: "grandParentName", label: "Grand Parent Name", type: "text" },
    { name: "familyName", label: "Family name", type: "text" },
    { name: "headline", label: "Headline", type: "text" },
    { name: "inviteLine", label: "Invitation line", type: "text" },

    { name: "groomDetails", label: "Groom details", type: "textarea" },
    { name: "brideDetails", label: "Bride details", type: "textarea" },
    {
      name: "brideGrandParentsName",
      label: "Bride GrandParents Name",
      type: "textarea",
    },
    { name: "eventIntro", label: "Event intro", type: "text" },
    {
  name: "Logo",
  label: "Wedding Logo",
  type: "logo",
},
    // { name: "noteText", label: "Note text", type: "textarea" },
  ],
  eventFields: [
    { name: "title_ceremony", label: "Title", type: "text" },
    { name: "date", label: "Date", type: "text" },
    { name: "time", label: "Time", type: "text" },
    { name: "venue", label: "Venue", type: "text" },
    { name: "venue_address", label: "Address", type: "textarea" },
    { name: "theme", label: "Theme", type: "textarea" },
    { name: "link", label: "Route link", type: "text" },
  ],

  coupleMessageFields: [
     { name: "thankyoutitle", label: "Thank you title", type: "text" },
    { name: "thankyoumessage", label: "Thank you Message", type: "textarea" },
    { name: "coupleMessageTitle", label: "Couple message title", type: "text" },
    {
      name: "coupleMessageDescription",
      label: "Couple message description",
      type: "textarea",
    },
    {
      name: "coupleMessageCarouselImages",
      label: "Upload Couple Images",
      showHideToggle: true,
    },
    {
      name: "coupleMessageThingsToKnowTitle",
      label: "Guide title",
      type: "text",
    },
    {
      name: "coupleMessageThingsToKnowDescription",
      label: "Guide description",
      type: "textarea",
    },

     
    {
      name: "coupleMessageWeatherImage",
      label: "Weather Image",
      type: "image",
    },
    { name: "coupleMessageWeatherTitle", label: "Weather title", type: "text" },
    {
      name: "coupleMessageWeatherDetails",
      label: "Weather details",
      type: "textarea",
    },


 {
      name: "coupleMessageLocationImage",
      label: "Location Image",
      type: "image",
    },
    {
      name: "coupleMessageLocationTitle",
      label: "Location title",
      type: "text",
    },
    {
      name: "coupleMessageLocationDetails",
      label: "Location details",
      type: "textarea",
    },



    {
      name: "coupleMessageParkingImage",
      label: "Parking Image",
      type: "image",
    },
    { name: "coupleMessageParkingTitle", label: "Parking title", type: "text" },
    {
      name: "coupleMessageParkingDetails",
      label: "Parking details",
      type: "textarea",
    },
  ],

  rsvpFields: [
    // { name: "rsvpSectionHeading", label: "RSVP Section Heading", type: "text" },
    // { name: "rsvpMode", label: "RSVP Mode (handled in editor)", type: "text" },
    // { name: "whatsappNumber", label: "WhatsApp Number", type: "text" },
    // {
    //   name: "rsvpWhatsappButtonText",
    //   label: "WhatsApp Button Text",
    //   type: "text",
    // },
    // { name: "rsvpFormButtonText", label: "Form Button Text", type: "text" },
    // { name: "rsvpGoogleFormLink", label: "Google Form Link", type: "text" },
  ],

  publishFields: [
    {
      name: "sharePreviewImage",
      label: "Preview Image",
      type: "image",
    },
    {
      name: "sharePreviewTitle",
      label: "Preview Title",
      type: "text",
    },
    {
      name: "sharePreviewDescription",
      label: "Preview Description",
      type: "textarea",
    },
  ],
};
