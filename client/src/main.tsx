import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { Toaster } from "@/components/ui/toaster";

// Add document title
document.title = "CiteRight - NZLSG Citation Generator";

// Add meta description for SEO
const metaDescription = document.createElement('meta');
metaDescription.name = 'description';
metaDescription.content = 'Generate properly formatted NZLSG citations for legal documents, cases, and references. Save, manage, and export your citations with ease.';
document.head.appendChild(metaDescription);

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    <Toaster />
  </>
);
