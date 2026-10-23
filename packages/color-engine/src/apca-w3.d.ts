declare module "apca-w3" {
  export function APCAcontrast(
    textY: number,
    backgroundY: number,
    places?: number,
  ): number;
  export function sRGBtoY(rgb: readonly [number, number, number]): number;
  export function displayP3toY(rgb: readonly [number, number, number]): number;
  export function adobeRGBtoY(rgb: readonly [number, number, number]): number;
  export function calcAPCA(fg: string, bg: string): number;
  export function reverseAPCA(
    contrast: number,
    backgroundY: number,
    places?: number,
  ): number;
  export function alphaBlend(
    fg: readonly [number, number, number],
    bg: readonly [number, number, number],
    alpha: number,
  ): [number, number, number];
  export function fontLookupAPCA(contrast: number): number[];
}
