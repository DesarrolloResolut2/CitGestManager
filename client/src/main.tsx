import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Montamos la aplicación en el elemento con id "root"
createRoot(document.getElementById("root")!).render(<App />);
