import { useEffect } from "react";
import { Link, NavLink, Route, Routes } from "react-router";
import { observer, useConnection } from "@vantage-ui/client/react";
import { dropToken, getToken, signOut } from "./db";
import { SignIn } from "./pages/SignIn";
import { Leaderboard } from "./pages/Leaderboard";
import { CatPage } from "./pages/CatPage";
import { Rooms } from "./pages/Rooms";
import { Bortis } from "./pages/Bortis";
import { AddCat } from "./pages/AddCat";
import { Biscuit } from "./pages/Biscuit";
import { PatTheBiscuit } from "./pages/PatTheBiscuit";

function nameOf(principal: unknown): string | null {
  if (typeof principal === "string") return principal;
  if (principal && typeof principal === "object" && "name" in principal) {
    const n = (principal as { name: unknown }).name;
    return typeof n === "string" ? n : null;
  }
  return null;
}

export const App = observer(() => {
  const { status, error, principal } = useConnection();
  const name = nameOf(principal);
  // A dropped connection (`closed`) keeps the person on their screen while the client reconnects.
  const signedIn = (status === "open" || status === "closed") && !!getToken() && name !== null && name !== "anonymous";

  // A stored token the server refuses (expired, signed out elsewhere): forget it.
  useEffect(() => {
    if (status === "refused" && getToken()) void dropToken();
  }, [status]);

  if (status === "protocol_mismatch") return <p className="loading">This page is out of date. Reload it. ({error})</p>;
  if (status === "connecting") return <p className="loading">Herding cats…</p>;
  if (!signedIn) return <SignIn />;

  return (
    <div className="shell">
      <header className="top">
        <span className="brand">🐾 Scratch Map</span>
        <button className="link" onClick={() => void signOut()}>
          {name?.split(" ")[0]}, flee
        </button>
      </header>
      {status === "closed" && <p className="banner">Lost the signal. A cat is probably sitting on the router…</p>}
      <main>
        <Routes>
          <Route path="/" element={<Leaderboard />} />
          <Route path="/cats/new" element={<AddCat />} />
          <Route path="/cats/:id" element={<CatPage />} />
          <Route path="/rooms" element={<Rooms />} />
          <Route path="/bortis" element={<Bortis />} />
          <Route path="/biscuit" element={<Biscuit />} />
          <Route path="/biscuit/game" element={<PatTheBiscuit />} />
          <Route
            path="*"
            element={
              <section className="center lost">
                <div className="hero">🙀</div>
                <h1>This page ran off</h1>
                <p className="sub">Probably under the bench with Shadow.</p>
                <Link to="/" className="play-button">Back to the Most Wanted</Link>
              </section>
            }
          />
        </Routes>
      </main>
      <nav className="tabs">
        <NavLink to="/" end>🏆<span>Menaces</span></NavLink>
        <NavLink to="/rooms">🗺️<span>Rooms</span></NavLink>
        <NavLink to="/bortis">🍊<span>Bortis</span></NavLink>
        <NavLink to="/biscuit">💛<span>Biscuit</span></NavLink>
        <NavLink to="/cats/new">➕<span>New cat</span></NavLink>
      </nav>
    </div>
  );
});
