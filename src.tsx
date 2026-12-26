import React from "react";
import {createRoot} from "react-dom/client";
import "./base.css";
import Game from "./pages/_index";
createRoot(document.getElementById("root")!).render(<Game/>);
