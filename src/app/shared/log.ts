// цветной шилдик компонента в консоли: logRender('AppComponent', '#7c4dff')
export function logRender(label: string, bg: string): void {
  console.log(
    `%c${label}`,
    `background:${bg};color:#fff;padding:2px 6px;border-radius:3px;font-weight:600`,
  );
}
