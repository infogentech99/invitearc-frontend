"use client";
import { useContext, useEffect, useMemo, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import toast from "react-hot-toast";
import config from "../../../../config/config";
import { AuthContext } from "../../../../context/AuthContext";
import { LuUsers, LuUserRound } from "react-icons/lu";
import { PiPencilSimpleLineDuotone } from "react-icons/pi";
import { TfiEmail } from "react-icons/tfi";
import { HiDevicePhoneMobile } from "react-icons/hi2";
import { MdTabletMac } from "react-icons/md";
import { BsCalendar2Event } from "react-icons/bs";
import { IoDesktopOutline } from "react-icons/io5";
import { uploadImage } from "../../../utils/uploadImage";
import { uploadFile } from "../../../utils/uploadFile";
import { IoMdArrowRoundBack } from "react-icons/io";
import { X } from "lucide-react";

import {
  getTemplateFieldConfig,
  templateComponents,
  templateImageDefaults,
  templateAssets,
} from "../../../templates/templateLoader";
import { assets as starlightAssets } from "../../../templates/sikh-wedding/starlight/assets";
import Sidebar from "../../../../components/editor/Sidebar";
import DetailsEditor from "../../../../components/editor/DetailsEditor";
import EventsEditor from "../../../../components/editor/EventsEditor";
import CoupleMessageEditor from "../../../../components/editor/CoupleMessageEditor";
import RsvpEditor from "../../../../components/editor/RsvpEditor";
import CountdownEditor from "../../../../components/editor/CountdownEditor";
import MusicEditor from "../../../../components/editor/MusicEditor";
import PublishShareEditor from "../../../../components/editor/PublishShareEditor";
import VisibilityEditor from "../../../../components/editor/VisibilityEditor";
export default function EditTemplatePage() {
  const { user, token, loading } = useContext(AuthContext);
  const params = useParams();
  const router = useRouter();
  const iframeRef = useRef(null);
  const scrollToDetails = () => {
    iframeRef.current?.contentWindow?.postMessage(
      {
        type: "SCROLL_TO_DETAILS",
      },
      window.location.origin,
    );
  };
  const scrollToPreviewField = (fieldName) => {
    document.getElementById("preview-mode")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    const message =
      typeof fieldName === "number" ||
      (typeof fieldName === "string" && fieldName.startsWith("events."))
        ? { type: "SCROLL_TO_EVENTS" }
        : { type: "SCROLL_TO_PREVIEW_FIELD", fieldName };

    iframeRef.current?.contentWindow?.postMessage(
      message,
      window.location.origin,
    );
  };
  const scrollToEvents = () => {
    iframeRef.current?.contentWindow?.postMessage(
      {
        type: "SCROLL_TO_EVENTS",
      },
      window.location.origin,
    );
  };

  const scrollToCouple = () => {
    iframeRef.current?.contentWindow?.postMessage(
      {
        type: "SCROLL_TO_COUPLE",
      },
      window.location.origin,
    );
  };

  const scrollToRsvp = () => {
    iframeRef.current?.contentWindow?.postMessage(
      {
        type: "SCROLL_TO_RSVP",
      },
      window.location.origin,
    );
  };

  const scrollToCountdown = () => {
    iframeRef.current?.contentWindow?.postMessage(
      {
        type: "SCROLL_TO_COUNTDOWN",
      },
      window.location.origin,
    );
  };

  const templateId = params.id;
  const [clientTemplate, setClientTemplate] = useState(null);
  const [editorData, setEditorData] = useState({});
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [country, setCountry] = useState("IN");
  const [countryLoaded, setCountryLoaded] = useState(false);
  const [shareSaving, setShareSaving] = useState(false);
  const [previewUploading, setPreviewUploading] = useState(false);
  const [isMusicUploading, setIsMusicUploading] = useState(false);
  const [sharePrefix, setSharePrefix] = useState("");
  const [baseUrl, setBaseUrl] = useState("");

  useEffect(() => {
    const fetchCountry = async () => {
      try {
        const response = await fetch("/api/country");
        const data = await response.json();
        setCountry(data.country || "IN");
      } catch (error) {
        console.error("Unable to detect visitor country:", error);
        setCountry("IN");
      } finally {
        setCountryLoaded(true);
      }
    };

    fetchCountry();
  }, []);

  const [view, setView] = useState(() => {
    if (typeof window === "undefined") return "mobile";
    if (window.innerWidth < 768) return "mobile";
    if (window.innerWidth < 1024) return "tablet";
    return "desktop";
  });

  const deviceConfig = {
    mobile: {
      width: 390,
      scale: 1,
    },
    tablet: {
      width: 768,
      scale: 0.78,
    },
    desktop: {
      width: 1440,
      scale:
        typeof window !== "undefined" && window.innerWidth >= 1600
          ? 0.78
          : 0.62,
    },
  };

  useEffect(() => {
    if (!loading && !user) {
      router.push(`/login?redirect=/dashboard/edit/${templateId}`);
    }
  }, [loading, user, router, templateId]);

  useEffect(() => {
    if (!iframeRef.current) return;

    iframeRef.current.contentWindow?.postMessage(
      {
        type: "EDITOR_UPDATE",
        data: editorData,
      },
      window.location.origin,
    );
  }, [editorData]);

  useEffect(() => {
    if (loading) return;
    if (!user || !token || !templateId) return;

    const fetchClientTemplate = async () => {
      try {
        const response = await axios.get(
          `${config.api.baseUrl}/api/client-templates/${templateId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true,
          },
        );

        setClientTemplate(response.data.data);
        setSharePrefix(response.data.data?.shareSlug?.split("-")?.[0] || "");

        const defaultData = response.data.data?.templateId?.defaultData || {};
        const customData = response.data.data?.customData || {};

        const slug = response.data.data?.templateId?.slug;
        const assets = templateAssets?.[slug];

        const defaultCarousel = (assets?.carouselImages || []).map((img) => ({
          image: img,
        }));

        // setEditorData({
        //   ...defaultData,
        //   ...customData,
        // });
        setEditorData({
          ...defaultData,
          ...customData,
          events:
            Array.isArray(customData.events)
              ? customData.events
              : defaultData.events?.length > 0
                ? defaultData.events
                : getTemplateFieldConfig(slug)?.defaultEvents || [],
          coupleMessageCarouselImages: customData?.coupleMessageCarouselImages
            ?.length
            ? customData.coupleMessageCarouselImages
            : defaultCarousel,
        });
      } catch (error) {
        console.log("Status:", error.response?.status);
        console.log("Data:", error.response?.data);
        console.log("Token:", token);

        toast.error("Unable to load template details.");
      }
    };

    fetchClientTemplate();
  }, [loading, user, token, templateId]);
  const templateSlug = clientTemplate?.templateId?.slug;
  const TemplateComponent = templateSlug
    ? templateComponents[templateSlug]
    : null;
  const defaultLogo =
    templateAssets?.[templateSlug]?.logo ||
    (templateSlug === "hitched"
      ? templateAssets?.hitched?.couple_logo
      : undefined);
  const fieldConfig = useMemo(
    () => getTemplateFieldConfig(templateSlug),
    [templateSlug],
  );

  const uploadFields = useMemo(() => {
    const uploadTypes = ["image", "religiousSign", "upload"];
    return (fieldConfig?.detailFields || []).filter((field) =>
      uploadTypes.includes(field.type),
    );
  }, [fieldConfig]);

  const detailFields = useMemo(() => {
    if (!editorData) return [];
    if (fieldConfig?.detailFields?.length) {
      const uploadFieldNames = new Set(uploadFields.map((field) => field.name));
      return fieldConfig.detailFields.filter(
        (field) => !uploadFieldNames.has(field.name),
      );
    }
    return Object.keys(editorData)
      .filter(
        (field) =>
          ![
            "whatsappNumber",
            "rsvpFields",
            "backgroundMusicUrl",
            "backgroundMusicFileName",
            "backgroundMusicTitle",
          ].includes(field),
      )
      .map((name) => ({
        name,
        label: name
          .replace(/([A-Z])/g, " $1")
          .replace(/_/g, " ")
          .replace(/^./, (str) => str.toUpperCase()),
        type:
          typeof editorData[name] === "string" && editorData[name].length > 120
            ? "textarea"
            : "text",
      }));
  }, [editorData, fieldConfig, uploadFields]);

  const detailFieldSections = useMemo(() => {
    if (!fieldConfig?.detailFields?.length) {
      return [{ type: "editor", fields: detailFields }];
    }

    const uploadFieldNames = new Set(uploadFields.map((field) => field.name));
    const sections = [];
    let editorSection = [];

    fieldConfig.detailFields.forEach((field) => {
      if (uploadFieldNames.has(field.name)) {
        if (editorSection.length) {
          sections.push({ type: "editor", fields: editorSection });
          editorSection = [];
        }
        sections.push({ type: "upload", field });
      } else {
        editorSection.push(field);
      }
    });

    if (editorSection.length) {
      sections.push({ type: "editor", fields: editorSection });
    }

    return sections;
  }, [detailFields, fieldConfig, uploadFields]);

  const eventFields = useMemo(() => {
    if (fieldConfig?.eventFields?.length) return fieldConfig.eventFields;
    if (!Array.isArray(editorData?.events) || !editorData.events.length)
      return [];
    return Object.keys(editorData.events[0]).map((name) => ({
      name,
      label: name
        .replace(/([A-Z])/g, " $1")
        .replace(/_/g, " ")
        .replace(/^./, (str) => str.toUpperCase()),
      type: name === "venue_address" || name === "theme" ? "textarea" : "text",
    }));
  }, [editorData, fieldConfig]);

  const coupleMessageFields = useMemo(() => {
    if (fieldConfig?.coupleMessageFields?.length)
      return fieldConfig.coupleMessageFields;
    return [];
  }, [fieldConfig]);

  const ivoryTabFields = fieldConfig?.IvoryTabFields || [];

  const rsvpFields = useMemo(() => {
    if (!Array.isArray(editorData?.rsvpFields)) return [];
    return editorData.rsvpFields;
  }, [editorData]);

  // Template-defined field configs (from each template's fields.js)
  const templateRsvpFields = fieldConfig?.rsvpFields || [];
  // const templateCountdownFields = fieldConfig?.countdownFields || [];

  const eventItems = useMemo(() => {
    if (!Array.isArray(editorData?.events)) return [];
    return editorData.events;
  }, [editorData]);

  const formatFieldLabel = (label, value) => {
    if (value === undefined || value === null || value === "") return label;
    let displayValue =
      typeof value === "object" ? JSON.stringify(value) : String(value);
    if (displayValue.length > 80) {
      displayValue = `${displayValue.slice(0, 77)}...`;
    }
    return `${label}: ${displayValue}`;
  };

  const fieldIcons = {
    familyName: <LuUsers />,
    headline: <PiPencilSimpleLineDuotone />,
    inviteLine: <TfiEmail />,
    eventIntro: <BsCalendar2Event />,
    groomName: <LuUserRound />,
    brideName: <LuUserRound />,
    groomDetails: <LuUserRound />,
    brideDetails: <LuUserRound />,
    brideGrandParents: <LuUserRound />,
  };

  const getFieldIcon = (name) => fieldIcons[name] || "✎";

  const updateEventField = (index, field, rawValue) => {
    const trimmed = typeof rawValue === "string" ? rawValue.trim() : rawValue;
    let value = rawValue;

    if (typeof trimmed === "string") {
      if (
        (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
        (trimmed.startsWith("[") && trimmed.endsWith("]"))
      ) {
        try {
          value = JSON.parse(trimmed);
        } catch {
          value = rawValue;
        }
      }
    }

    setEditorData((prev) => {
      const events = Array.isArray(prev.events) ? [...prev.events] : [];
      events[index] = {
        ...events[index],
        [field]: value,
      };
      return {
        ...prev,
        events,
      };
    });
  };

  const addEventItem = () => {
    setEditorData((prev) => ({
      ...prev,
      events: [
        ...(Array.isArray(prev.events) ? prev.events : []),
        templateSlug === "bliss"
          ? {
              title_ceremony: "New Event",
              date: "",
              time: "",
              venue: "",
              description: "",
              link: "",
              image: "",
            }
          : {
          title_ceremony: "New Event",
          date: "Date",
          venue: "Royal Palace",
          venue_address:
            "Bund Garden Road, Agarkar Nagar Pune, Maharashtra, 411001",
          time: "6pm Onwards",
          theme: "Pretty in Pink: Florals, Pastels & Pink Hues Royal Palace",
          link: "https://maps.app.goo.gl/4GdkKFJfvdJCszja9",
          image:
            "https://res.cloudinary.com/drl4fmhrq/image/upload/v1783490546/Group_2147225087_hyxljf.png",
            },
      ],
    }));
  };

  const removeEventItem = (index) => {
    setEditorData((prev) => {
      const events = Array.isArray(prev.events) ? [...prev.events] : [];
      events.splice(index, 1);
      return {
        ...prev,
        events,
      };
    });
  };

  const readFileAsDataUrl = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

  const handleEventImageUpload = async (index, event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const imageUrl = await uploadImage(file, "invitearc/events");

      setEditorData((prev) => {
        const events = [...(prev.events || [])];

        events[index] = {
          ...events[index],
          image: imageUrl,
          imageFileName: file.name,
        };

        return {
          ...prev,
          events,
        };
      });
    } catch (error) {
      console.error("Failed to upload event image:", error);
    }
  };

  const updateField = (field, rawValue) => {
    const trimmed = typeof rawValue === "string" ? rawValue.trim() : rawValue;
    let value = rawValue;

    if (typeof trimmed === "string") {
      if (
        (trimmed.startsWith("{") && trimmed.endsWith("}")) ||
        (trimmed.startsWith("[") && trimmed.endsWith("]"))
      ) {
        try {
          value = JSON.parse(trimmed);
        } catch {
          value = rawValue;
        }
      }
    }

    setEditorData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const updateRsvpField = (index, key, value) => {
    setEditorData((prev) => {
      const updatedFields = Array.isArray(prev.rsvpFields)
        ? [...prev.rsvpFields]
        : [];
      updatedFields[index] = {
        ...updatedFields[index],
        [key]: value,
      };
      return {
        ...prev,
        rsvpFields: updatedFields,
      };
    });
  };

  const addRsvpField = () => {
    setEditorData((prev) => ({
      ...prev,
      rsvpFields: [
        ...(Array.isArray(prev.rsvpFields) ? prev.rsvpFields : []),
        { label: "New field", type: "text" },
      ],
    }));
  };

  const removeRsvpField = (index) => {
    setEditorData((prev) => {
      const updatedFields = Array.isArray(prev.rsvpFields)
        ? [...prev.rsvpFields]
        : [];
      updatedFields.splice(index, 1);
      return {
        ...prev,
        rsvpFields: updatedFields,
      };
    });
  };

  const handleMusicUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsMusicUploading(true);

    try {
      const musicUrl = await uploadFile(file, "invitearc/music", "video");

      setEditorData((prev) => ({
        ...prev,
        backgroundMusicUrl: musicUrl,
        backgroundMusicFileName: file.name,
      }));

      event.target.value = "";
    } catch (error) {
      console.error(error);
    } finally {
      setIsMusicUploading(false);
    }
  };

  const updateCoupleMessageField = (field, value) => {
    setEditorData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validatePreviewImageFile = async (file) => {
    if (!file) {
      return "No file selected.";
    }

    if (!file.type.startsWith("image/")) {
      return "Please upload a valid image file.";
    }

    if (file.size > 200 * 1024) {
      return "Preview image must be below 200 KB.";
    }

    try {
      const { width, height } = await getImageDimensions(file);

      if (width !== 1200 || height !== 630) {
        return "Preview image must be exactly 1200 × 630 pixels.";
      }
    } catch (error) {
      return "Unable to validate image dimensions.";
    }

    return null;
  };

  const getImageDimensions = (file) =>
    new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(url);
        resolve({ width: img.naturalWidth, height: img.naturalHeight });
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Unable to read image dimensions."));
      };
      img.src = url;
    });

  const handlePreviewImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const error = await validatePreviewImageFile(file);

    if (error) {
      toast.error(error);
      event.target.value = "";
      return;
    }

    try {
      setPreviewUploading(true);

      const imageUrl = await uploadImage(file, "invitearc/preview-images");

      setEditorData((prev) => ({
        ...prev,
        sharePreviewImage: imageUrl,
      }));

      toast.success("Preview image uploaded successfully.");
    } catch (error) {
      console.error(error);
      toast.error("Unable to upload preview image. Please try again.");
    } finally {
      setPreviewUploading(false);
      event.target.value = "";
    }
  };

  const validateCoupleImageFile = (file) => {
    if (!file) return "No file selected.";

    if (!file.type.startsWith("image/")) {
      return "Please upload a valid image.";
    }

    if (file.size > 2 * 1024 * 1024) {
      return "Image must be below 2MB.";
    }

    return null;
  };

  const handleCoupleImageUpload = async (event, imageKey, fieldName = null) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const error = validateCoupleImageFile(file);

    if (error) {
      toast.error(error);
      event.target.value = "";
      return;
    }

    try {
      setPreviewUploading(true);

      const imageUrl = await uploadImage(file, "invitearc/couple-images");

      setEditorData((prev) => {
        if (fieldName && !fieldName.includes(".")) {
          return {
            ...prev,
            [fieldName]: imageUrl,
          };
        }

        return {
          ...prev,
          coupleMessageImages: {
            ...(prev.coupleMessageImages || {}),
            [imageKey]: imageUrl,
          },
        };
      });

      toast.success("Image uploaded successfully.");
    } catch (err) {
      console.error(err);
      toast.error("Unable to upload image.");
    } finally {
      setPreviewUploading(false);
      event.target.value = "";
    }
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const error = validateCoupleImageFile(file);

    if (error) {
      toast.error(error);
      return;
    }

    try {
      const imageUrl = await uploadImage(file, "invitearc/logo-images");

      setEditorData((prev) => ({
        ...prev,
        Logo: imageUrl,
      }));

      toast.success("Logo uploaded successfully.");
    } catch (err) {
      toast.error("Unable to upload logo.");
    }
  };

  const handleImageFieldUpload = async (fieldName, event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const error = validateCoupleImageFile(file);
    if (error) {
      toast.error(error);
      event.target.value = "";
      return;
    }

    try {
      const imageUrl = await uploadImage(
        file,
        `invitearc/${fieldName.toLowerCase()}-images`,
      );

      setEditorData((prev) => ({
        ...prev,
        [fieldName]: imageUrl,
      }));

      toast.success(`${fieldName} uploaded successfully.`);
    } catch (error) {
      console.error(error);
      toast.error(`Unable to upload ${fieldName}.`);
    } finally {
      event.target.value = "";
    }
  };

  const handleCoupleMessageImageUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const existingImages = Array.isArray(editorData.coupleMessageCarouselImages)
      ? editorData.coupleMessageCarouselImages
      : [];
    const minCoupleImages = 7;

    if (existingImages.length + files.length > 10) {
      toast.error("You can upload a maximum of 10 carousel images.");
      event.target.value = "";
      return;
    }

    if (existingImages.length + files.length < minCoupleImages) {
      toast.error(`Please upload at least ${minCoupleImages} couple images.`);
      event.target.value = "";
      return;
    }

    try {
      const uploadedImages = await Promise.all(
        files.map(async (file) => {
          const imageUrl = await uploadImage(file, "invitearc/couple-carousel");

          return {
            image: imageUrl,
            imageFileName: file.name,
          };
        }),
      );

      setEditorData((prev) => ({
        ...prev,
        coupleMessageCarouselImages: [
          ...(Array.isArray(prev.coupleMessageCarouselImages)
            ? prev.coupleMessageCarouselImages
            : []),
          ...uploadedImages,
        ],
      }));

      event.target.value = "";
    } catch (error) {
      console.error("Failed to upload couple message image files:", error);
      toast.error("Unable to upload couple images. Please try again.");
    }
  };

  const removeCoupleMessageImage = (index) => {
    setEditorData((prev) => ({
      ...prev,
      coupleMessageCarouselImages: (Array.isArray(
        prev.coupleMessageCarouselImages,
      )
        ? prev.coupleMessageCarouselImages
        : []
      ).filter((_, imageIndex) => imageIndex !== index),
    }));
  };

  const saveEditorChanges = async () => {
    if (!templateId) return;

    setSaving(true);

    try {
      const response = await axios.put(
        `${config.api.baseUrl}/api/client-templates/${templateId}`,
        {
          customData: editorData,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        },
      );

      setClientTemplate(response.data.data);
      toast.success("Saved successfully.");
    } catch (error) {
      console.error(error);
      toast.error("Unable to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const publishTemplate = async () => {
    if (!token || !templateId) return;
    setPublishing(true);
    try {
      const response = await axios.put(
        `${config.api.baseUrl}/api/client-templates/${templateId}/publish`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        },
      );
      setClientTemplate(response.data.data);
      toast.success("Template published. Share the link with clients.");
    } catch (error) {
      toast.error("Unable to publish. Please try again.");
    } finally {
      setPublishing(false);
    }
  };

  const saveSharePrefix = async () => {
    if (!token || !templateId || !sharePrefix) return;
    setShareSaving(true);
    try {
      const response = await axios.put(
        `${config.api.baseUrl}/api/client-templates/${templateId}/update-share`,
        { prefix: sharePrefix },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        },
      );
      const updatedTemplate = response.data.data;
      setClientTemplate((prev) => {
        const previousTemplateId = prev?.templateId;
        const newTemplateId = updatedTemplate.templateId;
        const templateIdToUse =
          newTemplateId && newTemplateId.slug
            ? newTemplateId
            : previousTemplateId;
        return {
          ...updatedTemplate,
          templateId: templateIdToUse,
        };
      });
      // Update sharePrefix with the new value from the server
      setSharePrefix(updatedTemplate?.shareSlug?.split("-")?.[0] || "");
      toast.success("Share link updated successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to update share link.",
      );
    } finally {
      setShareSaving(false);
    }
  };

  const copyShareLink = async () => {
    const link = `${baseUrl}/share/${clientTemplate?.shareSlug || ""}`;
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Share link copied to clipboard.");
    } catch (error) {
      toast.error("Unable to copy share link.");
    }
  };

  const upgradeToTeamEdit = () => {
    const url =
      country === "IN"
        ? "https://wa.me/919910130963"
        : "https://calendar.app.google/npDiJTLU9kriV6us8";
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const [activeTab, setActiveTab] = useState("details");
  const [selectedEventIndex, setSelectedEventIndex] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setBaseUrl(window.location.origin);

      const updateViewForViewport = () => {
        if (window.innerWidth < 768) {
          setView("mobile");
        } else if (window.innerWidth < 1024) {
          setView("tablet");
        } else {
          setView("desktop");
        }
      };

      updateViewForViewport();
      window.addEventListener("resize", updateViewForViewport);

      return () => window.removeEventListener("resize", updateViewForViewport);
    }
  }, []);

  const handleEditFromThumbnail = (index) => {
    setSelectedEventIndex(index);
    setActiveTab("events");
  };

  return (
    <main className="bg-slate-50 min-h-screen text-slate-900">
      <section className="mx-auto w-full  px-4 py-10 sm:px-8 lg:px-12">
        <div className="flex min-h-screen flex-col gap-6 rounded-3xl lg:bg-white  lg:shadow-sm lg:p-8">
          <div className="flex flex-col gap-5">
            <div className="grid gap-4 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:items-center">
              <div className="flex justify-between md:gap-0 ">
                <button
                  type="button"
                  onClick={() => router.push("/dashboard")}
                  className="flex  gap-2 justify-center items-center rounded-full border-2 border-[#861E1D] bg-white px-4 py-2 text-sm font-semibold text-[#861E1D] transition hover:bg-slate-100 cursor-pointer"
                >
                  <IoMdArrowRoundBack />
                  Back to dashboard
                </button>

                <div className="flex flex-wrap items-center gap-3 md:hidden">
                  <button
                    type="button"
                    onClick={saveEditorChanges}
                    disabled={saving}
                    className="inline-flex items-center justify-center rounded-full border-2 border-[#861E1D] cursor-pointer bg-[#861E1D] px-5 py-3 text-sm font-semibold 
                text-white transition hover:bg-slate-100 disabled:opacity-50 hover:border-2 hover:border-[#861E1D] hover:text-[#861E1D] "
                  >
                    {saving ? "Saving..." : "Save changes"}
                  </button>
                </div>
              </div>

              {!clientTemplate?.teamEditPurchased && (
                <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-between gap-4 rounded-2xl border border-[#f7bd7c] bg-gradient-to-r from-[#fff5dd] to-[#fffaf0] px-4 py-4 sm:flex-row sm:px-5">
                  <div className="flex items-center gap-3 text-center sm:text-left">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fff0d3] text-[#a52a27]">
                      <LuUsers className="h-6 w-6" />
                    </span>
                    <span className="text-sm font-semibold text-[#861E1D] sm:text-base">
                          Upgrade Plan – Team Edit –  (One-time)
                          {/* Just{" "}
                          {country === "IN" ? "₹999" : "$45"}{" "} */}
                      {/* <span className="font-normal">(One-time)</span> */}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={upgradeToTeamEdit}
                    disabled={!countryLoaded}
                    className="cursor-pointer inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#861E1D] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#6f191c] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {!countryLoaded ? "Loading..." : "⚡ Upgrade Now"}
                  </button>
                </div>
              )}

              {clientTemplate?.teamEditPurchased && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mx-auto flex w-full max-w-4xl items-center justify-center gap-4 rounded-full border border-emerald-200 bg-emerald-50 px-5 py-4 text-emerald-800"
                >
                  <LuUsers className="h-8 w-8 shrink-0" />
                  <span className="h-8 w-px bg-emerald-200" aria-hidden="true" />
                  <span className="text-center text-base font-bold sm:text-xl">
                    Team Edit Access – Active
                  </span>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 md:block hidden">
                <button
                  type="button"
                  onClick={saveEditorChanges}
                  disabled={saving}
                  className="inline-flex items-center justify-center rounded-full border-2 border-[#861E1D] cursor-pointer bg-[#861E1D] px-5 py-3 text-sm font-semibold 
                text-white transition hover:bg-slate-100 disabled:opacity-50 hover:border-2 hover:border-[#861E1D] hover:text-[#861E1D] "
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-[#861E1D] font-georgia text-center md:mt-0 mt-6">
                Template editor
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#861E1D] sm:text-4xl font-georgia text-center">
                Edit your purchased template
              </h1>
            </div>

            <div className="mt-4 mb-4 block md:hidden">
              <div className="relative overflow-hidden rounded-2xl border border-[#E8CACA] bg-[#FFF8F8] px-4 py-4">
                {/* Decorative circle */}
                <div className="absolute -right-8 -top-8 h-20 w-20 rounded-full bg-[#F7E3E3]" />

                <div className="relative flex items-start gap-3">
                  {/* Mobile Icon */}
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F7E3E3] text-[#8C1E1E]">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-5 w-5"
                    >
                      <rect x="6" y="2.5" width="12" height="19" rx="2" />
                      <path d="M10 18.5h4" />
                    </svg>
                  </div>

                  {/* Content */}
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-[#8C1E1E]">
                      Editing on mobile?
                    </p>

                    <p className="mt-1 text-[13px] leading-5 text-[#4B5563]">
                      Scroll down{" "}
                      <span className="font-bold text-[#8C1E1E]">↓</span> to see
                      your live preview.
                    </p>

                    <div className="mt-2 flex items-center gap-1.5">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-4 w-4 text-[#8C1E1E]"
                      >
                        <rect x="3" y="5" width="18" height="13" rx="1.5" />
                        <path d="M8 21h8M12 18v3" />
                      </svg>

                      <p className="text-[11px] leading-4 text-gray-500">
                        Best editing experience on desktop.
                      </p>
                    </div>
                  </div>

                  {/* Scroll Arrow */}
                  <div
                    className="ml-auto mt-1 shrink-0 text-[#8C1E1E] cursor-pointer"
                    onClick={() => {
                      document.getElementById("preview-mode")?.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                      });
                    }}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="h-5 w-5 animate-bounce"
                    >
                      <path d="M12 5v14" />
                      <path d="m6 13 6 6 6-6" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[minmax(350px,400px)_1fr] 3xl:grid-cols-[minmax(450px,500px)_1fr] md:mt-6 lg:items-stretch lg:h-[calc(100vh)] 3xl:h-[calc(100vh-5rem)]">
            <aside className="rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden lg:sticky lg:top-8 lg:h-[calc(100vh)] 3xl:h-[calc(100vh-5rem)] ">
              <div className="flex h-full min-h-0">
                <Sidebar
                  tabs={fieldConfig?.tabs}
                  activeTab={activeTab}
                  setActiveTab={setActiveTab}
                  onDetailsClick={scrollToDetails}
                  onEventsClick={scrollToEvents}
                  onCoupleClick={scrollToCouple}
                  onRsvpClick={scrollToRsvp}
                  onCountdownClick={scrollToCountdown}
                />
                <div className="flex-1 overflow-y-auto p-6 min-h-0">
                  <div className="mb-6 text-center">
                    <p className="text-[18px] uppercase tracking-widest text-[#861E1D] font-extrabold font-georgia">
                      {activeTab === "details"
                        ? "Template Details"
                        : activeTab === "events"
                          ? "Events Details"
                          : activeTab === "coupleMessage"
                            ? "Couple Message Details"
                            : activeTab === "rsvp"
                              ? "RSVP Details"
                              : activeTab === "countdown"
                                ? "Countdown Details"
                                : activeTab === "music"
                                  ? "Music Details"
                                          : activeTab === "visibility"
                                            ? "Section Visibility"
                                          : activeTab === "IvoryTab"
                                            ? "IvoryTab Details"
                                  : "Publish & Share"}
                    </p>

                    <p className="mt-3 text-sm text-slate-600">
                      {activeTab === "details"
                        ? "Edit all template content fields from your purchased template."
                        : activeTab === "events"
                          ? "Manage event images, details, and add or remove events."
                          : activeTab === "coupleMessage"
                            ? "Customize the couple message section, carousel images, and things-to-know content."
                            : activeTab === "rsvp"
                              ? "Configure WhatsApp RSVP or RSVP form fields for guests."
                              : activeTab === "countdown"
                                ? "Set the countdown title, target date, and description for the marriage countdown section."
                                : activeTab === "music"
                                  ? "Upload background music for your invitation."
                                  : activeTab === "visibility"
                                    ? "Choose which sections to show or hide on your invitation."
                                  : activeTab === "IvoryTab"
                                    ? "Edit Ivory template fields."
                                  : "Publish your template and update the share link, preview image, title, and description."}
                    </p>
                  </div>

                  <div className="space-y-6">
                    {activeTab === "rsvp" && (
                      <RsvpEditor
                        editorData={editorData}
                        templateRsvpFields={templateRsvpFields}
                        updateField={updateField}
                        formatFieldLabel={formatFieldLabel}
                        scrollToPreview={scrollToPreviewField}
                        showButtonVisibilityToggle={
                          fieldConfig?.rsvpButtonShowHideToggle
                        }
                      />
                    )}

                    {activeTab === "countdown" && (
                      <CountdownEditor
                        editorData={editorData}
                        updateCoupleMessageField={updateCoupleMessageField}
                         scrollToPreview={scrollToPreviewField}
                         showDateVisibilityToggle={
                           fieldConfig?.countdownDateShowHideToggle
                         }
                        // templateCountdownFields={templateCountdownFields}
                      />
                    )}

                    {activeTab === "music" && (
                      <MusicEditor
                        editorData={editorData}
                        updateField={updateField}
                        handleMusicUpload={handleMusicUpload}
                        isMusicUploading={isMusicUploading}
                      />
                    )}

                    {activeTab === "visibility" && (
                      <VisibilityEditor
                        sections={fieldConfig?.visibilitySections}
                        editorData={editorData}
                        updateField={updateField}
                      />
                    )}

                    {activeTab === "publish" && (
                      <PublishShareEditor
                        editorData={editorData}
                        clientTemplate={clientTemplate}
                        baseUrl={baseUrl}
                        sharePrefix={sharePrefix}
                        setSharePrefix={setSharePrefix}
                        shareSaving={shareSaving}
                        saveSharePrefix={saveSharePrefix}
                        copyShareLink={copyShareLink}
                        handlePreviewImageUpload={handlePreviewImageUpload}
                        previewUploading={previewUploading}
                        updateField={updateField}
                        publishTemplate={publishTemplate}
                        publishing={publishing}
                      />
                    )}
                  </div>

                  {activeTab === "details" && (
                    <div className="space-y-1">
                      {detailFieldSections.map((section, index) => {
                        if (section.type === "editor") {
                          return (
                            <DetailsEditor
                              key={`editor-${index}`}
                              detailFields={section.fields}
                              editorData={editorData}
                              updateField={updateField}
                              formatFieldLabel={formatFieldLabel}
                              getFieldIcon={getFieldIcon}
                              handleLogoUpload={handleLogoUpload}
                              defaultLogo={defaultLogo}
                              scrollToPreview={scrollToPreviewField}
                            />
                          );
                        }

                        const field = section.field;
                        const value = editorData?.[field.name];
                        const defaultImage =
                          field.defaultValue ||
                          (templateSlug === "jodi" &&
                          field.name === "religiousSign"
                            ? templateAssets?.jodi?.vachan
                            : templateSlug === "starlight" &&
                              field.name === "religiousSign"
                              ? starlightAssets.symbol
                              : templateSlug === "hitched" &&
                                  field.name === "religiousSign"
                                ? templateAssets?.hitched?.ganesh
                                : "");
                        const previewImage =
                          value === null ? "" : value || defaultImage;

                        return (
                          <div
                            key={field.name}
                            className="flex gap-4 space-y-4 py-2"
                          >
                            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F7EAEA] text-[#861E1D] text-lg">
                              ✎
                            </div>
                            <div className="flex-1 space-y-2">
                              <label className="text-sm font-semibold text-slate-800">
                                {field.label || field.name}
                              </label>
                              <div className="mt-3">
                                <div className="relative h-32 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white">
                                  {previewImage ? (
                                    <img
                                      src={previewImage}
                                      alt={field.label || field.name}
                                      className="h-full w-full object-contain"
                                    />
                                  ) : (
                                    <div className="flex h-full items-center justify-center text-xs text-slate-400">
                                      No image selected
                                    </div>
                                  )}
                                  {
                                  // templateSlug === "hitched" &&
                                    field.name === "religiousSign" &&
                                    previewImage && (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateField(field.name, null)
                                        }
                                        aria-label={`Remove ${field.label || field.name} from the invitation`}
                                        title="Remove image from invitation"
                                        className="absolute right-1 top-1 rounded-full border border-slate-200 bg-white/90 p-1 text-slate-700 shadow-sm transition hover:bg-white cursor-pointer"
                                      >
                                        <X size={14} />
                                      </button>
                                    )}
                                </div>
                                <label className="mt-3 inline-flex cursor-pointer items-center justify-center rounded-xl bg-[#861E1D] px-4 py-2 text-sm font-medium text-white hover:bg-[#6f191c]">
                                  {value
                                    ? field.changeLabel ||
                                      `Change ${field.label || field.name}`
                                    : field.chooseLabel ||
                                      `Choose ${field.label || field.name}`}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(event) =>
                                      handleImageFieldUpload(field.name, event)
                                    }
                                  />
                                </label>
                                <p className="mt-2 text-xs text-slate-500">
                                  {value === null
                                    ? "Image removed"
                                    : value
                                    ? "Custom image uploaded"
                                    : "Using default image"}
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {activeTab === "IvoryTab" && (
                    <DetailsEditor
                      detailFields={ivoryTabFields}
                      editorData={editorData}
                      updateField={updateField}
                      formatFieldLabel={formatFieldLabel}
                      getFieldIcon={getFieldIcon}
                      handleLogoUpload={handleLogoUpload}
                      defaultLogo={defaultLogo}
                      scrollToPreview={scrollToPreviewField}
                    />
                  )}

                  {activeTab === "events" && (
                    <EventsEditor
                      editorData={editorData}
                      eventItems={eventItems}
                      eventFields={eventFields}
                      selectedEventIndex={selectedEventIndex}
                      setSelectedEventIndex={setSelectedEventIndex}
                      addEventItem={addEventItem}
                      removeEventItem={removeEventItem}
                      updateEventField={updateEventField}
                      handleEventImageUpload={handleEventImageUpload}
                      handleEditFromThumbnail={handleEditFromThumbnail}
                      formatFieldLabel={formatFieldLabel}
                      scrollToPreview={scrollToPreviewField}
                    />
                  )}

                  {activeTab === "coupleMessage" && (
                    <CoupleMessageEditor
                      coupleMessageFields={coupleMessageFields}
                      editorData={editorData}
                      defaultImages={templateImageDefaults?.[templateSlug] || {}}
                      updateCoupleMessageField={updateCoupleMessageField}
                      handleCoupleImageUpload={handleCoupleImageUpload}
                      handleCoupleMessageImageUpload={
                        handleCoupleMessageImageUpload
                      }
                      removeCoupleMessageImage={removeCoupleMessageImage}
                      scrollToPreview={scrollToPreviewField}
                    />
                  )}
                </div>
              </div>
            </aside>

            <section className="space-y-4 lg:h-[calc(100vh)] 3xl:h-[calc(100vh-5rem)] lg:flex lg:flex-col lg:min-h-0">
              <div className="rounded-3xl bg-white lg:p-6 p-4 shadow-sm flex flex-col gap-4 lg:flex-row items-center lg:justify-between lg:flex-shrink-0">
                <div id="preview-mode">
                  <p className="text-sm uppercase tracking-[0.08em] text-[#861E1D] font-semibold font-georgia">
                    Preview mode
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 rounded-2xl bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setView("mobile")}
                    className={`cursor-pointer inline-flex min-w-[110px] items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                      view === "mobile"
                        ? "border-[#861E1D] bg-[#861E1D] text-white shadow-sm"
                        : "border-transparent bg-transparent text-slate-600 hover:bg-white"
                    }`}
                  >
                    <HiDevicePhoneMobile className="text-lg" />
                    <span>Mobile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("tablet")}
                    className={`hidden md:inline-flex min-w-[110px] items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                      view === "tablet"
                        ? "border-[#861E1D] bg-[#861E1D] text-white shadow-sm"
                        : "border-transparent bg-transparent text-slate-600 hover:bg-white"
                    }`}
                  >
                    <MdTabletMac />
                    <span>Tablet</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setView("desktop")}
                    className={`hidden lg:inline-flex min-w-[110px] items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                      view === "desktop"
                        ? "border-[#861E1D] bg-[#861E1D] text-white shadow-sm"
                        : "border-transparent bg-transparent text-slate-600 hover:bg-white"
                    }`}
                  >
                    <IoDesktopOutline />
                    <span>Desktop</span>
                  </button>
                </div>
              </div>

              <div
                className="mx-auto mt-6 lg:mt-0 w-full overflow-hidden rounded-4xl border-[6px] bg-white shadow-xl transition-all lg:sticky lg:top-8 lg:flex-1 lg:min-h-0"
                style={{
                  width: "100%",
                  maxWidth:
                    view === "mobile"
                      ? "393px"
                      : view === "tablet"
                        ? "820px"
                        : typeof window !== "undefined" &&
                            window.innerWidth >= 1600
                          ? "1300px"
                          : "950px",
                  height: view === "mobile" ? "calc(100vh - 180px)" : undefined,
                }}
              >
                <div className="h-full overflow-y-auto overflow-x-hidden bg-slate-100">
                  <iframe
                    ref={iframeRef}
                    src={`/preview/${templateId}`}
                    className="w-full h-full min-h-full border-0 bg-white"
                  />
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}
