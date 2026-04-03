import { useEffect, useState } from "react";
import { LoginLanding } from "./components/LoginLanding";
import DashboardApp from "./components/dashboard/DashboardApp";

type AppRoute = "login" | "dashboard";

function parseHash(): AppRoute {
  const raw = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
  if (raw === "dashboard" || raw === "app" || raw === "workspace") {
    return "dashboard";
  }
  return "login";
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(parseHash);

  useEffect(() => {
    const sync = () => setRoute(parseHash());
    if (
      window.location.hash === "" ||
      window.location.hash === "#" ||
      window.location.hash === "#/"
    ) {
      window.location.hash = "#/login";
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    document.title =
      route === "login" ? "登录 — AI for Security" : "工作台 — AI for Security";
  }, [route]);

  return route === "login" ? <LoginLanding /> : <DashboardApp />;
}
