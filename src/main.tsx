import loaderUrl from "@builder.io/qwik/qwikloader.js?url";

import { render } from "@builder.io/qwik";
import { App } from "./app.tsx";

const root = document.getElementById("app") as HTMLElement;
const loader = document.createElement("script");
loader.src = loaderUrl;
loader.onload = () => {
  root.replaceChildren();
  render(root, <App />);
};
loader.onerror = () => {
  root.textContent =
    "Não foi possível carregar o estúdio. Recarregue a página para tentar novamente.";
};
document.head.appendChild(loader);
