import { Loading } from "solid-js";
import { NavigationBar } from "./components/navigation_bar";
import { Router } from "./router";

import "./App.css";

export default function App() {
  return (
    <Router>
      {(props) => (
        <Loading fallback={<main>Loading…</main>}>
          <NavigationBar />
          {props.children}
        </Loading>
      )}
    </Router>
  );
}
