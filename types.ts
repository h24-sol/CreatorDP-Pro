
export enum EditMode {
  DP = 'DP',
  COVER = 'COVER'
}

export interface CreatorStyle {
  id: string;
  name: string;
  description: string;
  promptSuffix: string;
  aspectRatio: "1:1" | "16:9" | "3:4" | "4:3" | "9:16";
}

export interface GeneratedImage {
  id: string;
  url: string;
  styleId: string;
}
