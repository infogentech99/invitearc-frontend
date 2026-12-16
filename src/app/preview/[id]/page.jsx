"use client";

import { useContext, useEffect, useRef, useState } from "react";
import { useParams } from "next/navigation";
import axios from "axios";

import config from "../../../config/config";
import { AuthContext } from "../../../context/AuthContext";
import { templateComponents } from "../../templates/templateLoader";
import { prepareTemplateData } from "../../templates/prepareTemplateData";

export default function PreviewPage() {
  const { token, loading: authLoading } = useContext(AuthContext);
const [liveData, setLiveData] = useState(null);
  const templatePreviewRef = useRef(null);
  const originalDisplaysRef = useRef(new WeakMap());
  const params = useParams();
  const templateId = params.id;

  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!token || !templateId) {
      setLoading(false);
      return;
    }

    const fetchTemplate = async () => {
      try {
        const response = await axios.get(
          `${config.api.baseUrl}/api/client-templates/${templateId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            withCredentials: true,
          }
        );

        setTemplate(response.data.data);
      } catch (error) {
        console.error("Preview fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplate();
  }, [token, templateId, authLoading]);

//   useEffect(() => {
//   const handleMessage = (event) => {
//     if (event.origin !== window.location.origin) return;

//     if (event.data?.type === "EDITOR_UPDATE") {
//       setLiveData(event.data.data);
//     }
//   };

//   window.addEventListener("message", handleMessage);

//   return () => {
//     window.removeEventListener("message", handleMessage);
//   };
// }, []);


useEffect(() => {
  const handleMessage = (event) => {
    if (event.origin !== window.location.origin) return;

    if (event.data?.type === "EDITOR_UPDATE") {
      setLiveData(event.data.data);
    }

    if (event.data?.type === "SCROLL_TO_DETAILS") {
      const element = document.getElementById("details-section");

      if (!element) {
        console.log("details-section not found");
        return;
      }

      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }

    if (event.data?.type === "SCROLL_TO_PREVIEW_FIELD") {
      const fieldName = event.data.fieldName;
      if (typeof fieldName !== "string") return;

      const element = Array.from(
        document.querySelectorAll("[data-preview-field]"),
      ).find((field) => field.dataset.previewField === fieldName);

      element?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }

// for event tab
if (event.data?.type === "SCROLL_TO_EVENTS") {
      const element = document.getElementById("events-section");

      element?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }


// for couple tab

if (event.data?.type === "SCROLL_TO_COUPLE") {
      const element = document.getElementById("couple-section");

      element?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }


 // for rsvp tab   

if (event.data?.type === "SCROLL_TO_RSVP") {
      const element = document.getElementById("rsvp-section");

      element?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }

// countdown tab


if (event.data?.type === "SCROLL_TO_COUNTDOWN") {
      const element = document.getElementById("countdown-section");

      element?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }

  };

  window.addEventListener("message", handleMessage);

  return () => {
    window.removeEventListener("message", handleMessage);
  };
}, []);

useEffect(() => {
  const root = templatePreviewRef.current;
  if (!root) return;

  const textElements = "h1,h2,h3,h4,h5,h6,p,span,a,li,label,small";
  const meaningfulChildren = "img,svg,video,canvas,iframe,input,button,hr";
  const originalDisplays = originalDisplaysRef.current;

  const hideEmptyText = () => {
    root.querySelectorAll(textElements).forEach((element) => {
      const isEmpty =
        !element.textContent?.trim() &&
        !element.querySelector(meaningfulChildren);

      if (isEmpty) {
        if (!originalDisplays.has(element)) {
          originalDisplays.set(
            element,
            {
              value: element.style.getPropertyValue("display"),
              priority: element.style.getPropertyPriority("display"),
            },
          );
        }
        element.style.setProperty("display", "none", "important");
      } else if (originalDisplays.has(element)) {
        const originalDisplay = originalDisplays.get(element);
        element.style.removeProperty("display");
        if (originalDisplay.value) {
          element.style.setProperty(
            "display",
            originalDisplay.value,
            originalDisplay.priority,
          );
        }
        originalDisplays.delete(element);
      }
    });

  };

  hideEmptyText();

  const observer = new MutationObserver(hideEmptyText);
  observer.observe(root, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  return () => observer.disconnect();
}, [template, liveData]);





  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Loading Preview...
      </div>
    );
  }

  if (!template) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Template not found
      </div>
    );
  }

  const TemplateComponent =
    templateComponents[template.templateId?.slug];

  if (!TemplateComponent) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Template component not found
      </div>
    );
  }

  const templateSlug = template.templateId?.slug;
  const templateData = prepareTemplateData(
    {
      ...template.templateId.defaultData,
      ...template.customData,
      ...(liveData || {}),
    },
    templateSlug,
  );

  return (
    <div ref={templatePreviewRef} style={{ display: "contents" }}>
      <TemplateComponent
        data={templateData}
        token={token}
        templateId={templateId}
        isOwner={true}
      />
    </div>
  );
}