export interface ColorScheme {
  primary: string;
  secondary?: string;
  background?: string;
}

export interface Company {
  name: string;
  website: string;
  email?: string;
  logo?: string;
  color?: ColorScheme;
}
