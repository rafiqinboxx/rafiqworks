import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";

// Note: StrictMode is intentionally omitted. Its double-invoked effects break
// Framer Motion's AnimatePresence exit animations (a documented interaction),
// which this site leans on heavily for overlays and the journey.
ReactDOM.createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
