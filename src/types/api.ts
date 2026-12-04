export type Identificador = string | number;

export type ApiResponse<TData = unknown> = {
  success?: boolean;
  message?: string;
  data?: TData | null;
};

export type ApiErrorResponse = {
  message?: string;
};

export type ArchivoLocal = {
  uri: string;
  name?: string;
  type?: string;
  file?: Blob;
};

export type CampoFormulario = string | number | boolean | null | undefined;
export type CamposFormulario = Record<string, CampoFormulario>;
