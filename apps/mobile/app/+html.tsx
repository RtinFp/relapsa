import { ScrollViewStyleReset } from "expo-router/html";
import type { ReactNode } from "react";

export default function Root({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        <title>Relapsa — ریلپسا</title>
        <meta name="theme-color" content="#0C0D0A" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: relapsaWebCss }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

const relapsaWebCss = `
html, body, #root {
  background-color: #0C0D0A;
  color: #F5F2E9;
  direction: rtl;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
input, textarea {
  outline: none;
}
`;
