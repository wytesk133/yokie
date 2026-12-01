import { Loading } from "solid-js";
import { TopBar } from "./components/top_bar";
import { Router } from "./router";

import "./App.css";

export default function App() {
  return (
    <Router>
      {(props) => (
        <Loading fallback={<main>Loading…</main>}>
          <header>
            <TopBar />
          </header>
          {props.children}
        </Loading>
      )}
    </Router>
  );
}
